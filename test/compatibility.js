'use strict';

const assert = require('node:assert');
const { describe, it } = require('node:test');
const nativeLazyLoading = require('../index');

describe('Test `compatibility` mode', () => {
  it('moves src to data-src and adds the lazyload class', () => {
    assert.strictEqual(nativeLazyLoading('<img src="a.jpg" alt="A">', {}, true), '<img alt="A" loading="lazy" data-src="a.jpg" class="native-lazy-loading lazy-loading lazyload">');
  });

  it('moves srcset to data-srcset', () => {
    assert.strictEqual(nativeLazyLoading('<img src="a.jpg" srcset="a-2x.jpg 2x">', {}, true), '<img loading="lazy" data-src="a.jpg" data-srcset="a-2x.jpg 2x" class="native-lazy-loading lazy-loading lazyload">');
  });

  it('defers the <source> tags of a deferred <img> in a <picture>', () => {
    assert.strictEqual(nativeLazyLoading('<picture><source srcset="a.webp" type="image/webp"><img src="a.jpg"></picture>', {}, true), '<picture><source type="image/webp" data-srcset="a.webp"><img loading="lazy" data-src="a.jpg" class="native-lazy-loading lazy-loading lazyload"></picture>');
  });

  it('keeps src on eager images, from the options or the HTML', () => {
    assert.strictEqual(nativeLazyLoading('<img src="hero.jpg" class="hero">', { eager: ['hero'] }, true), '<img src="hero.jpg" class="hero native-lazy-loading lazy-loading" loading="eager">');
    assert.strictEqual(nativeLazyLoading('<img src="a.jpg" loading="eager">', {}, true), '<img src="a.jpg" loading="eager">');
  });

  it('skips tags with a class in notAllowed', () => {
    assert.strictEqual(nativeLazyLoading('<img src="a.jpg" class="no-js">', {}, true, { notAllowed: ['no-js'] }), '<img src="a.jpg" class="no-js native-lazy-loading lazy-loading" loading="lazy">');
  });

  it('uses the newSrc placeholder and a custom class', () => {
    assert.strictEqual(nativeLazyLoading('<iframe src="https://example.com"></iframe>', {}, true, { newSrc: 'about:blank', class: 'lazy' }), '<iframe src="about:blank" loading="lazy" data-src="https://example.com" class="native-lazy-loading lazy-loading lazy"></iframe>');
  });

  it('leaves the HTML alone when compatibility is off', () => {
    assert.strictEqual(nativeLazyLoading('<img src="a.jpg" srcset="a-2x.jpg 2x">'), '<img src="a.jpg" srcset="a-2x.jpg 2x" loading="lazy" class="native-lazy-loading lazy-loading">');
  });
});

describe('Other fixes', () => {
  it('reads class names separated by tabs or new lines', () => {
    assert.strictEqual(nativeLazyLoading('<img src="a.jpg" class="x\tkeep">', { eager: ['keep'] }), '<img src="a.jpg" class="x\tkeep native-lazy-loading lazy-loading" loading="eager">');
  });

  it('works with require, a default import and a named import', () => {
    assert.strictEqual(nativeLazyLoading.default, nativeLazyLoading);
    assert.strictEqual(nativeLazyLoading.nativeLazyLoading, nativeLazyLoading);
  });

  it('returns empty input unchanged', () => {
    assert.strictEqual(nativeLazyLoading(''), '');
  });
});
