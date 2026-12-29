# native-lazy-loading changelog

## 2.1.0 - Dec 29, 2026

### Fix

- With `compatibility`, images and iframes that get `loading="eager"` keep their `src`, so they load straight away.
- With `compatibility`, `srcset` is moved to `data-srcset`, including on the `<source>` tags of a `<picture>`. Before, the browser still loaded the `srcset` image straight away.
- Class names separated by tabs or new lines are now read correctly.
- The named export `nativeLazyLoading` and the default import, which the TypeScript types describe, now work.
- TypeScript: `auto`, `lazy`, `eager` and `notAllowed` are lists of strings.

### Maintenance

- Updated `posthtml-parser` to 0.13.2, which fixes the security issues in its `htmlparser2` and `domutils` dependencies.
- Updated the development tools (ESLint 10, TypeScript 5.9, tsd 0.33), moved the tests to Node.js's built-in test runner and removed the old Travis CI and AppVeyor setup.
- Updated lazysizes in the README to 5.3.2.
- Package details now point to TrunkCode.
- Requires Node.js 20.19 or newer.

## 2.0.0 - Jan 18, 2022

### Enhancement

- Migrated from `JS` to `TS`
