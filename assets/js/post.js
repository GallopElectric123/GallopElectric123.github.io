/**
 * post.js — 文章详情页
 *
 * 约定：
 *   post.html?slug=<slug>        读取 posts/index.json 中的同 slug 条目
 *   正文文件                      posts/<slug>.<lang>.md，缺失时回退 posts/<slug>.md
 *
 * 标题、日期、标签来自清单；正文由 markdown.js 渲染。
 */
(() => {
  const root = document.querySelector('[data-post]');
  if (!root) return;

  const titleEl = document.querySelector('[data-post-title]');
  const metaEl = document.querySelector('[data-post-meta]');
  const bodyEl = document.querySelector('[data-post-body]');
  const noticeEl = document.querySelector('[data-post-notice]');

  const slug = (new URLSearchParams(location.search).get('slug') || '').trim();

  const t = (key) => (window.i18n ? window.i18n.get(key, '') : '');
  const lang = () => (window.i18n ? window.i18n.currentLang() : 'zh');

  let manifestPromise = null;
  let renderToken = 0;

  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = fetch('posts/index.json', { cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((json) => (Array.isArray(json) ? json : []))
        .catch((err) => {
          console.warn(`[post] posts/index.json 读取失败：${err.message}`);
          return [];
        });
    }
    return manifestPromise;
  }

  function localizedText(field) {
    if (typeof field === 'string') return field.trim();
    if (field && typeof field === 'object') {
      const key = lang();
      return String(field[key] || field.zh || field.en || '').trim();
    }
    return '';
  }

  function showNotice(message) {
    if (!noticeEl) return;
    noticeEl.textContent = message;
    noticeEl.hidden = !message;
  }

  async function fetchFirstAvailable(paths) {
    for (const path of paths) {
      try {
        const res = await fetch(path, { cache: 'no-cache' });
        if (res.ok) return { path, text: await res.text() };
      } catch (err) {
        /* 继续尝试下一个候选路径 */
      }
    }
    return null;
  }

  function renderMeta(entry) {
    if (!metaEl) return;
    metaEl.innerHTML = '';

    const date = localizedText(entry.date);
    if (date) {
      const node = document.createElement('time');
      node.dateTime = date;
      node.textContent = date;
      metaEl.appendChild(node);
    }

    if (Array.isArray(entry.tags)) {
      entry.tags.forEach((tag) => {
        const label = String(tag || '').trim();
        if (!label) return;
        const node = document.createElement('span');
        node.className = 'post-tag';
        node.textContent = label;
        metaEl.appendChild(node);
      });
    }
  }

  function renderNotFound() {
    root.hidden = true;
    showNotice(t('post.notFound'));
    if (titleEl) titleEl.textContent = t('post.notFound');
    document.title = t('post.notFound') || '404';
  }

  async function render() {
    const token = ++renderToken;
    const currentLang = lang();

    if (!slug) {
      renderNotFound();
      return;
    }

    const posts = await loadManifest();
    if (token !== renderToken) return;

    const entry = posts.find((item) => item && item.slug === slug);
    if (!entry) {
      renderNotFound();
      return;
    }

    const title = localizedText(entry.title);
    const siteName = t('meta.title') || 'Blog';

    root.hidden = false;
    showNotice('');

    if (titleEl) titleEl.textContent = title || slug;
    document.title = title ? `${title} · ${siteName}` : siteName;

    renderMeta(entry);

    if (bodyEl) bodyEl.innerHTML = '';

    const file = await fetchFirstAvailable([
      `posts/${slug}.${currentLang}.md`,
      `posts/${slug}.md`,
    ]);
    if (token !== renderToken) return;

    if (!file || !file.text.trim()) {
      showNotice(t('post.noBody'));
      return;
    }

    if (bodyEl) bodyEl.innerHTML = window.renderMarkdown(file.text);
  }

  function init() {
    const ready = window.i18n && window.i18n.ready ? window.i18n.ready : Promise.resolve();
    Promise.resolve(ready)
      .catch(() => {})
      .then(render);

    window.addEventListener('i18nLoaded', render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
