/**
 * main.js — 首页渲染
 *
 * 内容全部来自两处：
 *   1. 本文件顶部的数据数组（项目、时间轴、技术栈、联系方式）
 *   2. posts/index.json（文章清单，站内文章指向 posts/<slug>.<lang>.md）
 *
 * 数组为空时页面保留区块骨架，但不渲染任何卡片。
 * 不含任何示例数据；填入数据即生效。
 */
(() => {
  // ===== 数据区：按需填写 =====

  /** 项目：{ img?, imageFit?: 'cover', titleKey, descKey, tags: string[], links: [{ href, labelKey?, label?, icon? }] } */
  const PROJECTS = [
    {
      img: 'assets/images/rewriting-dongpo-cover.jpg',
      gallery: ['assets/images/rewriting-dongpo-stats.jpg'],
      titleKey: 'projects.dongpo.title',
      descKey: 'projects.dongpo.desc',
      tags: ['AI-Assisted Development', 'TapTapMaker', 'Codex', 'Game Design'],
      links: [
        {
          href: 'https://www.taptap.cn/app/914085?utm_medium=&utm_source=copy&share_id=&os=pc',
          labelKey: 'projects.links.taptap',
          icon: 'globe',
        },
      ],
    },
    {
      img: 'assets/images/twilightomb-cover.jpg',
      imageFit: 'cover',
      gallery: ['assets/images/twilightomb-jam.jpg', 'assets/images/twilightomb-gameplay.jpg'],
      titleKey: 'projects.twilightomb.title',
      descKey: 'projects.twilightomb.desc',
      tags: ['Godot', 'C#', 'DSHarness', 'Codex', 'GameJam'],
      links: [
        { href: 'https://github.com/Bipilian/GameJam', labelKey: 'projects.links.code', icon: 'github' },
      ],
    },
    {
      titleKey: 'projects.canglong.title',
      descKey: 'projects.canglong.desc',
      tags: ['Game Design', 'PvE', 'PC Game', 'Level Design', 'Narrative Design'],
      links: [],
    },
    {
      titleKey: 'projects.yuanassist.title',
      descKey: 'projects.yuanassist.desc',
      tags: ['Android', 'Product'],
      links: [],
    },
    {
      titleKey: 'projects.team.title',
      descKey: 'projects.team.desc',
      tags: ['Game Design'],
      links: [],
    },
  ];

  /** 时间轴：lang 文案键，如 'timeline.event1'，展示顺序即数组顺序 */
  const TIMELINE_EVENTS = [
    'timeline.event1',
    'timeline.event2',
    'timeline.event3',
    'timeline.event4',
    'timeline.event5',
    'timeline.event6',
    'timeline.event7',
    'timeline.event8',
    'timeline.event9',
  ];

  /** 技术栈：{ categoryKey, items: [{ name, icon? }] } */
  const TECH_STACK = [
    {
      categoryKey: 'skills.gameDev',
      items: [
        { name: 'Godot', icon: 'code' },
        { name: 'C#', icon: 'code' },
        { name: 'TapTapMaker', icon: 'code' },
      ],
    },
    {
      categoryKey: 'skills.aiTools',
      items: [
        { name: 'Codex', icon: 'code' },
        { name: 'ChatGPT', icon: 'code' },
        { name: 'Claude Code', icon: 'code' },
        { name: 'Gemini', icon: 'code' },
        { name: 'Kimi', icon: 'code' },
        { name: 'DSHarness', icon: 'code' },
        { name: 'AI-Assisted Development', icon: 'code' },
      ],
    },
    {
      categoryKey: 'skills.engineering',
      items: [
        { name: 'Python', icon: 'code' },
        { name: 'Full-stack Development', icon: 'code' },
        { name: 'AI-Native Full-stack', icon: 'code' },
      ],
    },
    {
      categoryKey: 'skills.design',
      items: [
        { name: 'Figma', icon: 'doc' },
        { name: 'Game Design', icon: 'doc' },
        { name: 'Level Design', icon: 'doc' },
        { name: 'System Design', icon: 'doc' },
        { name: 'Product Planning', icon: 'doc' },
        { name: 'Prototyping', icon: 'doc' },
      ],
    },
  ];

  /** 联系方式：{ icon?, labelKey, href } */
  const CONTACT_LINKS = [
    { href: 'mailto:3153327430@qq.com', labelKey: 'contact.email', icon: 'mail' },
    { href: 'https://github.com/GallopElectric123', labelKey: 'contact.github', icon: 'github' },
  ];

  const POSTS_MANIFEST = 'posts/index.json';

  // ===== 基础工具 =====

  const ICONS = {
    link: '<path d="M10 13a5 5 0 0 0 7.07 0l3.54-3.54a5 5 0 0 0-7.07-7.07L11.9 4.03"/><path d="M14 11a5 5 0 0 0-7.07 0L3.4 14.54a5 5 0 0 0 7.07 7.07L12.1 20"/>',
    external:
      '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    code: '<path d="m8 6-6 6 6 6"/><path d="m16 6 6 6-6 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18"/>',
    video: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M4 17h15"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>',
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    github:
      '<path d="M9 19c-4 1.5-4-2.5-6-3m12 6v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V22"/>',
  };

  function icon(name) {
    const body = ICONS[name] || ICONS.link;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  const t = (key) => (window.i18n ? window.i18n.get(key, '') : '');

  const qs = (selector, root = document) => root.querySelector(selector);

  function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** 多语言字段：支持 "文本" 或 { "zh": "...", "en": "..." } */
  function localizedText(field) {
    if (typeof field === 'string') return field.trim();
    if (field && typeof field === 'object') {
      const lang = window.i18n ? window.i18n.currentLang() : 'zh';
      return String(field[lang] || field.zh || field.en || '').trim();
    }
    return '';
  }

  function appendTags(container, tags) {
    if (!Array.isArray(tags) || !tags.length) return;
    const row = create('div', 'project-tags');
    tags.forEach((tag) => {
      const label = String(tag || '').trim();
      if (label) row.appendChild(create('span', 'project-tag', label));
    });
    if (row.childElementCount) container.appendChild(row);
  }

  function appendActions(container, links) {
    if (!Array.isArray(links) || !links.length) return;
    const row = create('div', 'project-actions');
    links.forEach((link) => {
      if (!link || !link.href) return;
      const label = link.labelKey ? t(link.labelKey) : String(link.label || '');
      if (!label) return;
      const anchor = create('a', 'project-action');
      anchor.href = link.href;
      if (/^https?:\/\//i.test(link.href)) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }
      anchor.setAttribute('aria-label', label);
      anchor.innerHTML = icon(link.icon || 'link');
      anchor.appendChild(create('span', '', label));
      row.appendChild(anchor);
    });
    if (row.childElementCount) container.appendChild(row);
  }

  // ===== 各区块渲染 =====

  function renderProjects() {
    const grid = qs('.projects-grid');
    if (!grid) return;
    grid.innerHTML = '';

    PROJECTS.forEach((project) => {
      if (!project || !project.titleKey) return;
      const card = create('article', 'card project-card');

      if (project.img) {
        const wrapper = create('div', 'project-thumbnail-wrapper');
        const img = create('img', `project-thumbnail${project.imageFit === 'cover' ? ' project-thumbnail--cover' : ''}`);
        img.src = project.img;
        img.alt = t('projects.imgAlt');
        img.loading = 'lazy';
        wrapper.appendChild(img);
        card.appendChild(wrapper);
      } else {
        card.classList.add('project-card--text-only');
      }

      if (Array.isArray(project.gallery) && project.gallery.length) {
        const strip = create('div', 'project-gallery');
        project.gallery.forEach((src, index) => {
          if (!src) return;
          const link = create('a', 'project-gallery-item');
          link.href = src;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          const thumb = create('img');
          thumb.src = src;
          thumb.alt = `${t(project.titleKey)} ${index + 1}`;
          thumb.loading = 'lazy';
          link.appendChild(thumb);
          strip.appendChild(link);
        });
        if (strip.childElementCount) card.appendChild(strip);
      }

      const info = create('div', 'project-info');
      info.appendChild(create('h3', '', t(project.titleKey)));
      info.appendChild(create('p', '', t(project.descKey)));

      const meta = create('div', 'project-meta-row');
      appendTags(meta, project.tags);
      appendActions(meta, project.links);
      info.appendChild(meta);

      card.appendChild(info);
      grid.appendChild(card);
    });
  }

  let manifestPromise = null;

  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = fetch(POSTS_MANIFEST, { cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((json) => (Array.isArray(json) ? json : []))
        .catch((err) => {
          console.warn(`[main] ${POSTS_MANIFEST} 读取失败：${err.message}`);
          return [];
        });
    }
    return manifestPromise;
  }

  async function renderArticles() {
    const grid = qs('.documents-grid');
    if (!grid) return;

    const posts = await loadManifest();
    grid.innerHTML = '';

    posts.forEach((post) => {
      if (!post) return;
      const title = localizedText(post.title);
      const desc = localizedText(post.desc);
      const isExternal = Boolean(post.external);

      const card = create('article', 'card project-card project-card--text-only');
      const info = create('div', 'project-info');

      const heading = create('h3');
      const permalink = isExternal ? post.external : post.slug ? `post.html?slug=${encodeURIComponent(post.slug)}` : '';
      if (permalink) {
        const anchor = create('a', '', title || '');
        anchor.href = permalink;
        if (isExternal) {
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
        }
        heading.appendChild(anchor);
      } else {
        heading.textContent = title || '';
      }
      info.appendChild(heading);

      if (desc) info.appendChild(create('p', '', desc));

      const meta = create('div', 'project-meta-row');
      appendTags(meta, post.tags);

      const links = [];
      if (post.slug) links.push({ href: `post.html?slug=${encodeURIComponent(post.slug)}`, labelKey: 'articles.read', icon: 'doc' });
      if (isExternal) links.push({ href: post.external, labelKey: 'articles.source', icon: 'external' });
      appendActions(meta, links);
      info.appendChild(meta);

      card.appendChild(info);
      grid.appendChild(card);
    });
  }

  function renderTimeline() {
    const container = qs('.timeline-container');
    if (!container) return;
    container.innerHTML = '';

    TIMELINE_EVENTS.forEach((key) => {
      if (!key) return;
      const item = create('div', 'timeline-item');
      item.innerHTML = '<div class="timeline-dot"></div>';
      item.appendChild(create('span', 'timeline-date', t(`${key}.date`)));

      const content = create('div', 'timeline-content');
      content.appendChild(create('h3', '', t(`${key}.title`)));
      content.appendChild(create('p', '', t(`${key}.desc`)));
      item.appendChild(content);

      container.appendChild(item);
    });
  }

  function renderTechStack() {
    const container = qs('.skills-wrapper');
    if (!container) return;
    container.innerHTML = '';

    TECH_STACK.forEach((group) => {
      if (!group || !group.categoryKey) return;
      const column = create('div', 'skill-category');
      column.appendChild(create('h3', '', t(group.categoryKey)));

      const list = create('div', 'skill-list');
      (group.items || []).forEach((item) => {
        if (!item || !item.name) return;
        const badge = create('span', 'skill-badge');
        badge.innerHTML = icon(item.icon || 'code');
        badge.appendChild(document.createTextNode(item.name));
        list.appendChild(badge);
      });

      column.appendChild(list);
      container.appendChild(column);
    });
  }

  function renderContactLinks() {
    const container = qs('.intro-contact-links');
    if (!container) return;
    container.innerHTML = '';

    CONTACT_LINKS.forEach((contact) => {
      if (!contact || !contact.href) return;
      const label = contact.labelKey ? t(contact.labelKey) : String(contact.label || '');
      if (!label) return;

      const anchor = create('a', 'intro-contact-link');
      anchor.href = contact.href;
      if (/^https?:\/\//i.test(contact.href)) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }
      anchor.setAttribute('aria-label', label);
      anchor.innerHTML = icon(contact.icon || 'link');
      anchor.appendChild(create('span', '', label));
      container.appendChild(anchor);
    });
  }

  /** 隐藏文案为空的元素；首屏全空时整块隐藏，避免留下空白带 */
  function syncEmptyFields() {
    document.querySelectorAll('[data-hide-when-empty]').forEach((el) => {
      el.hidden = !(el.textContent || '').trim();
    });

    const intro = qs('.intro');
    if (!intro) return;

    const avatar = qs('.avatar-container', intro);
    const title = qs('.gradient-text', intro);
    const desc = qs('.subtitle', intro);
    const contacts = qs('.intro-contact-links', intro);

    const hasContent =
      Boolean(avatar && !avatar.hidden) ||
      Boolean(title && !title.hidden && title.textContent.trim()) ||
      Boolean(desc && !desc.hidden && desc.textContent.trim()) ||
      Boolean(contacts && contacts.childElementCount > 0);

    intro.hidden = !hasContent;
  }

  function applyReveal() {
    const targets = [
      ...document.querySelectorAll('.projects-grid .card'),
      ...document.querySelectorAll('.documents-grid .card'),
      ...document.querySelectorAll('.timeline-container .timeline-item'),
      ...document.querySelectorAll('.skills-wrapper .skill-category'),
    ];
    if (!targets.length) return;

    targets.forEach((el, index) => {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', `${(index % 6) * 60}ms`);
    });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealAll = () => targets.forEach((el) => el.classList.add('is-visible'));

    if (reduced || typeof IntersectionObserver === 'undefined') {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );

    targets.forEach((el) => observer.observe(el));

    // 兜底：无渲染帧或后台标签页可能不派发 IntersectionObserver，超时后直接显示
    window.setTimeout(revealAll, 1200);
  }

  // ===== 交互 =====

  function initThemeToggle() {
    const btn = qs('.theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const html = document.documentElement;
      const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      html.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (err) {
        /* 忽略隐私模式下的写入失败 */
      }
    });
  }

  function initLangToggle() {
    const btn = qs('.lang-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const next = window.i18n.currentLang() === 'en' ? 'zh' : 'en';
      window.i18n.changeLang(next);
    });
  }

  function initScrollSpy() {
    const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    if (!links.length || typeof IntersectionObserver === 'undefined') return;

    const map = new Map();
    links.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const section = document.getElementById(id);
      if (section) map.set(section, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = map.get(entry.target);
          if (!link) return;
          if (entry.isIntersecting) {
            links.forEach((item) => item.classList.remove('active'));
            link.classList.add('active');
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );

    map.forEach((_, section) => observer.observe(section));
  }

  // ===== 启动 =====

  function renderAll() {
    renderProjects();
    renderArticles();
    renderTimeline();
    renderTechStack();
    renderContactLinks();
    syncEmptyFields();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initLangToggle();
    initScrollSpy();

    const ready = window.i18n && window.i18n.ready ? window.i18n.ready : Promise.resolve();
    Promise.resolve(ready)
      .catch(() => {})
      .then(() => {
        renderAll();
        applyReveal();
      });
  });

  // 语言切换后重绘；延迟到文案落盘后执行
  window.addEventListener('i18nLoaded', () => {
    renderAll();
    applyReveal();
  });
})();
