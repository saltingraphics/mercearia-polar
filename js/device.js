// Celular ou tablet: liga os controles de toque e a versão leve do cenário. "?leve" força no computador.
const mm = q => typeof matchMedia === 'function' && matchMedia(q).matches;
export const TOUCH = mm('(pointer:coarse)'), LITE = TOUCH || (typeof location === 'object' && /[?&]leve\b/.test(location.search || ''));
