// Anti-FOUC theme bootstrap: applies the saved theme before first paint.
// Injected via <script dangerouslySetInnerHTML> in the [locale] layout head.
export const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem('agrifeed-theme');if(t==='grayscale'||t==='slate'||t==='bronze'||t==='green'){document.documentElement.dataset.theme=t;}}catch(e){}})();`;
