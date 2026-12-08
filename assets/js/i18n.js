/**
 * i18n.js — 文案加载与语言切换
 *
 * 文案全部放在 lang/zh.json 与 lang/en.json，键路径用 `.` 分隔，
 * 例如 nav.projects、articles.title、post.notFound。
 *
 * 页面元素通过属性声明式绑定：
 *   <h2 data-i18n="articles.title"></h2>       → 写入 textContent
 *   <a data-i18n-aria="nav.projects"></a>       → 写入 aria-label
 *
 * 语言切换后会在 window 上派发 `i18nLoaded` 事件，业务渲染代码监听该事件重绘。
 */
(() => {
  const SUPPORTED = ['zh', 'en'];
  const DEFAULT_LANG = 'zh';
  const STORAGE_KEY = 'lang';

  const cache = new Map();
  let current = DEFAULT_LANG;
  let data = {};

  function detectLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (err) {
      /* localStorage 不可用时忽略 */
    }
    const navLang = String(navigator.language || '').toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  }

  async function load(lang) {
    const target = SUPPORTED.includes(lang) ? lang : DEFAULT_LANG;
    if (cache.has(target)) return cache.get(target);

    const res = await fetch(`lang/${target}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`lang/${target}.json 加载失败（HTTP ${res.status}）`);

    const json = await res.json();
    cache.set(target, json);
    return json;
  }

  /** 读取文案；键不存在或值为空时返回 fallback（默认为空字符串） */
  function get(key, fallback = '') {
    const parts = String(key).split('.');
    let node = data;

    for (const part of parts) {
      if (node === null || typeof node !== 'object' || !(part in node)) return fallback;
      node = node[part];
    }

    return typeof node === 'string' ? node : fallback;
  }

  function has(key) {
    return get(key, '') !== '';
  }

  function applyStatic() {
    const html = document.documentElement;
    html.lang = current === 'zh' ? 'zh-CN' : 'en';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const text = get(el.dataset.i18n, '');
      if (text) el.textContent = text;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const text = get(el.dataset.i18nAria, '');
      if (text) el.setAttribute('aria-label', text);
    });

    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      const text = get(titleEl.dataset.i18n, '');
      if (text) titleEl.textContent = text;
    }

    const langBtn = document.querySelector('.lang-toggle');
    if (langBtn) {
      langBtn.textContent = current === 'zh' ? 'EN' : '中文';
      const label = get('lang.switch', '');
      if (label) langBtn.setAttribute('aria-label', label);
    }
  }

  async function changeLang(lang) {
    const target = SUPPORTED.includes(lang) ? lang : DEFAULT_LANG;

    try {
      data = await load(target);
    } catch (err) {
      console.warn('[i18n]', err.message);
      if (!cache.size) {
        // 文案加载失败时保留 HTML 中的默认文字，不阻塞其余功能
        current = target;
        applyStatic();
        window.dispatchEvent(new CustomEvent('i18nLoaded', { detail: { lang: current } }));
        return;
      }
      data = cache.get(current) || {};
    }

    current = target;
    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch (err) {
      /* 忽略隐私模式下的写入失败 */
    }

    applyStatic();
    window.dispatchEvent(new CustomEvent('i18nLoaded', { detail: { lang: current } }));
  }

  function currentLang() {
    return current;
  }

  window.i18n = {
    get,
    has,
    load,
    changeLang,
    currentLang,
    applyStatic,
    supported: SUPPORTED.slice(),
  };

  // 首屏即加载文案；ready 供业务代码 await
  window.i18n.ready = changeLang(detectLang());
})();
