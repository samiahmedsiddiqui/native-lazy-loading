import * as types from '../types/index.d';
import { parser, Node, NodeTag } from 'posthtml-parser';
import { render } from 'posthtml-render';

const DEFAULT_CLASS = 'native-lazy-loading';
const LOADING_CLASS = 'lazy-loading';

/**
 * Splits a class attribute into its class names.
 * @param value The class attribute.
 * @returns The class names.
 */
function classList(value: unknown): string[] {
  if (typeof value !== 'string') {
    return [];
  }

  return value.trim().split(/\s+/).filter(Boolean);
}

/**
 * Adds class names to a tag.
 * @param tag The tag.
 * @param names The class names to add.
 */
function addClasses(tag: NodeTag, names: string[]): void {
  if (names.length === 0) {
    return;
  }

  const attrs = tag.attrs as Record<string, string | boolean>;
  if (attrs.class && typeof attrs.class === 'string') {
    attrs.class += ' ' + names.join(' ');
  } else {
    attrs.class = names.join(' ');
  }
}

/**
 * Moves `src` to `data-src` and `srcset` to `data-srcset`, for a lazyload library.
 * @param tag The tag.
 * @param newSrc A placeholder to use as the new `src`, or '' to remove `src`.
 * @returns Whether anything was moved.
 */
function deferSources(tag: NodeTag, newSrc: string): boolean {
  const attrs = tag.attrs as Record<string, string | boolean>;
  let deferred = false;

  if (!attrs['data-src'] && attrs.src) {
    attrs['data-src'] = attrs.src;
    deferred = true;

    if (newSrc !== '') {
      attrs.src = newSrc;
    } else {
      delete attrs.src;
    }
  }

  if (!attrs['data-srcset'] && attrs.srcset) {
    attrs['data-srcset'] = attrs.srcset;
    delete attrs.srcset;
    deferred = true;
  }

  return deferred || Boolean(attrs['data-src'] || attrs['data-srcset']);
}

function contentTree(treeObj: NodeTag, applyOpt: types.treeOptions, compatibility: boolean, library: Required<types.library>, deferred: WeakSet<NodeTag>): NodeTag {
  if (Array.isArray(treeObj.content)) {
    for (let loopInit = 0; loopInit < treeObj.content.length; loopInit += 1) {
      const child = treeObj.content[loopInit];
      if (child && typeof child === 'object' && !Array.isArray(child) && (child as NodeTag).tag) {
        treeObj.content[loopInit] = contentTree(child as NodeTag, applyOpt, compatibility, library, deferred);
      }
    }
  }

  if (typeof treeObj.tag !== 'string') {
    return treeObj;
  }

  const tagName = treeObj.tag.toLowerCase();

  // in a <picture>, a deferred <img> also needs its <source> tags deferred
  if (tagName === 'picture' && compatibility && Array.isArray(treeObj.content)) {
    const children = treeObj.content.filter((child) => child && typeof child === 'object' && !Array.isArray(child)) as NodeTag[];
    const hasDeferredImage = children.some((child) => deferred.has(child));

    if (hasDeferredImage) {
      children.forEach((child) => {
        if (typeof child.tag === 'string' && child.tag.toLowerCase() === 'source' && child.attrs) {
          deferSources(child, '');
        }
      });
    }

    return treeObj;
  }

  if (tagName !== 'iframe' && tagName !== 'img') {
    return treeObj;
  }

  if (!treeObj.attrs) {
    treeObj.attrs = {};
  }

  const attrs = treeObj.attrs as Record<string, string | boolean>;
  const classes = classList(attrs.class);
  const addClass: string[] = [];
  let loadingValue = typeof attrs.loading === 'string' ? attrs.loading.toLowerCase() : '';

  if (!attrs.loading) {
    loadingValue = applyOpt.defaultValue;

    for (const className of classes) {
      if (applyOpt.auto && applyOpt.auto.indexOf(className) !== -1) {
        loadingValue = 'auto';
      } else if (applyOpt.lazy && applyOpt.lazy.indexOf(className) !== -1) {
        loadingValue = 'lazy';
      } else if (applyOpt.eager && applyOpt.eager.indexOf(className) !== -1) {
        loadingValue = 'eager';
      }
    }

    if (loadingValue !== '') {
      attrs.loading = loadingValue;
      addClass.push(LOADING_CLASS);
    }
  }

  // eager tags must load straight away, so they keep their src
  if (compatibility && loadingValue !== 'eager') {
    const notAllowed = classes.some((className) => library.notAllowed.indexOf(className) !== -1);

    if (!notAllowed && deferSources(treeObj, library.newSrc)) {
      deferred.add(treeObj);

      if (library.class !== '') {
        addClass.push(library.class);
      }
    }
  }

  if (addClass.length > 0) {
    addClass.unshift(DEFAULT_CLASS);
    addClasses(treeObj, addClass);
  }

  return treeObj;
}

function nativeLazyLoading(html: string, options?: types.options, compatibility?: types.compatibility, library?: types.library): string {
  if (typeof html !== 'string' || html === '') {
    return html;
  }

  const lib: Required<types.library> = {
    class: 'lazyload',
    newSrc: '',
    notAllowed: [],
  };
  const treeOptions: types.treeOptions = {
    defaultValue: 'lazy',
  };

  if (options && typeof options === 'object') {
    if (typeof options.defaultValue === 'string') {
      treeOptions.defaultValue = options.defaultValue;
    }

    if (Array.isArray(options.auto) && options.auto.length > 0) {
      treeOptions.auto = options.auto.slice();
    }

    if (Array.isArray(options.lazy) && options.lazy.length > 0) {
      treeOptions.lazy = options.lazy.slice();
    }

    if (Array.isArray(options.eager) && options.eager.length > 0) {
      treeOptions.eager = options.eager.slice();
    }
  }

  if (library && typeof library === 'object') {
    if (typeof library.class === 'string' && library.class !== '') {
      lib.class = library.class;
    }

    if (typeof library.newSrc === 'string') {
      lib.newSrc = library.newSrc;
    }

    if (Array.isArray(library.notAllowed)) {
      lib.notAllowed = library.notAllowed.slice();
    }
  }

  const deferred = new WeakSet<NodeTag>();
  const htmlTree: Node[] = parser(html);
  const finalHTMLTree: Node[] = htmlTree.map(function (treePart: Node) {
    if (treePart && typeof treePart === 'object' && !Array.isArray(treePart)) {
      return contentTree(treePart as NodeTag, treeOptions, compatibility === true, lib, deferred);
    }

    return treePart;
  });

  return render(finalHTMLTree);
}

module.exports = nativeLazyLoading;
module.exports.default = nativeLazyLoading;
module.exports.nativeLazyLoading = nativeLazyLoading;
