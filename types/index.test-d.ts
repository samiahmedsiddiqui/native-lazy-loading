import { expectType } from 'tsd';
import nativeLazyLoading, { nativeLazyLoading as named } from '.';

expectType<string>(nativeLazyLoading('<img src="a.jpg">'));
expectType<string>(named('<img src="a.jpg">', { eager: ['hero'] }));
expectType<string>(nativeLazyLoading('<img src="a.jpg">', { defaultValue: 'lazy', auto: ['a'], lazy: ['b'] }, true, { class: 'lazyload', newSrc: '/blank.gif', notAllowed: ['no-js'] }));
