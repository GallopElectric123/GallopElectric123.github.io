/**
 * markdown.js — 轻量 Markdown 渲染器（零依赖）
 *
 * 仅覆盖博客常用语法，全部先转义再渲染，避免正文注入 HTML：
 *   标题 # ~ ######、加粗、斜体、删除线、行内代码、代码块、
 *   链接、图片、引用、无序/有序列表、分隔线、表格（简单管道表格）
 *
 * 不支持：嵌套列表、缩进代码块、脚注、HTML 内嵌。
 * 用法：const html = window.renderMarkdown(text);
 */
(() => {
  const ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  const escapeHtml = (str) => String(str).replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);

  const DANGEROUS_SCHEME = /^(?:javascript|data|vbscript|file):/i;

  /** 允许 http(s)、mailto、tel 与站内相对路径；拒绝脚本类协议 */
  function safeUrl(url) {
    let value = String(url || '').trim();
    if (!value) return '';
    if (DANGEROUS_SCHEME.test(value)) return '';
    if (value.startsWith('//')) value = `https:${value}`;
    return value;
  }

  function renderInline(raw) {
    let text = escapeHtml(raw);

    // 行内代码先抽出来，避免其中的符号被当成格式
    const codes = [];
    text = text.replace(/`([^`]+)`/g, (_, code) => {
      codes.push(`<code>${code}</code>`);
      return `\u0000${codes.length - 1}\u0000`;
    });

    // 图片 ![alt](src "title")
    text = text.replace(
      /!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
      (match, alt, src, title) => {
        const url = safeUrl(src);
        if (!url) return match;
        const titleAttr = title ? ` title="${title}"` : '';
        return `<img src="${url}" alt="${alt}"${titleAttr} loading="lazy">`;
      },
    );

    // 链接 [text](href "title")
    text = text.replace(
      /\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
      (match, label, href, title) => {
        const url = safeUrl(href);
        if (!url) return match;
        const external = /^https?:\/\//i.test(url);
        const titleAttr = title ? ` title="${title}"` : '';
        const targetAttr = external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${url}"${titleAttr}${targetAttr}>${label}</a>`;
      },
    );

    // 加粗 / 斜体 / 删除线
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    // 还原行内代码
    text = text.replace(/\u0000(\d+)\u0000/g, (_, idx) => codes[Number(idx)] || '');
    return text;
  }

  const isFence = (line) => /^\s*```/.test(line);
  const isHeading = (line) => /^#{1,6}\s+\S/.test(line);
  const isHr = (line) => /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
  const isQuote = (line) => /^\s*>\s?/.test(line);
  const isUl = (line) => /^\s{0,3}[-*+]\s+\S/.test(line);
  const isOl = (line) => /^\s{0,3}\d+[.)]\s+\S/.test(line);
  const isTableSeparator = (line) =>
    /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);

  const startsBlock = (line) =>
    isFence(line) || isHeading(line) || isHr(line) || isQuote(line) || isUl(line) || isOl(line);

  function splitRow(line) {
    return line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());
  }

  function renderBlocks(source) {
    const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // 空行
      if (!line.trim()) {
        i += 1;
        continue;
      }

      // 代码块
      if (isFence(line)) {
        const lang = (line.match(/^\s*```\s*([\w+#-]*)/) || [])[1] || '';
        const buffer = [];
        i += 1;
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
          buffer.push(lines[i]);
          i += 1;
        }
        i += 1; // 跳过结束围栏
        const cls = lang ? ` class="language-${lang}"` : '';
        out.push(`<pre><code${cls}>${escapeHtml(buffer.join('\n'))}</code></pre>`);
        continue;
      }

      // 标题
      const heading = line.match(/^(#{1,6})\s+(.*)$/);
      if (heading) {
        const level = heading[1].length;
        out.push(`<h${level}>${renderInline(heading[2].trim())}</h${level}>`);
        i += 1;
        continue;
      }

      // 分隔线
      if (isHr(line)) {
        out.push('<hr>');
        i += 1;
        continue;
      }

      // 引用
      if (isQuote(line)) {
        const buffer = [];
        while (i < lines.length && isQuote(lines[i])) {
          buffer.push(lines[i].replace(/^\s*>\s?/, ''));
          i += 1;
        }
        out.push(`<blockquote>${renderBlocks(buffer.join('\n'))}</blockquote>`);
        continue;
      }

      // 简单管道表格
      if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        const headers = splitRow(line);
        const rows = [];
        i += 2;
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          rows.push(splitRow(lines[i]));
          i += 1;
        }
        const headHtml = headers.map((cell) => `<th>${renderInline(cell)}</th>`).join('');
        const bodyHtml = rows
          .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`)
          .join('');
        out.push(`<table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`);
        continue;
      }

      // 列表（单层）
      if (isUl(line) || isOl(line)) {
        const ordered = isOl(line);
        const items = [];
        const itemPattern = ordered ? /^\s{0,3}\d+[.)]\s+(.*)$/ : /^\s{0,3}[-*+]\s+(.*)$/;

        while (i < lines.length) {
          const itemMatch = lines[i].match(itemPattern);
          if (!itemMatch) break;

          let content = itemMatch[1];
          i += 1;

          // 续行：缩进文本并入当前条目
          while (
            i < lines.length &&
            lines[i].trim() &&
            !startsBlock(lines[i]) &&
            !(ordered ? isOl(lines[i]) : isUl(lines[i])) &&
            !isTableSeparator(lines[i])
          ) {
            content += `\n${lines[i].trim()}`;
            i += 1;
          }

          items.push(`<li>${renderInline(content.trim())}</li>`);
        }

        out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`);
        continue;
      }

      // 段落
      const paragraph = [];
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) {
        // 段落中出现表格分隔线时停止，交给下一轮表格分支
        if (lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) break;
        paragraph.push(lines[i]);
        i += 1;
      }
      if (paragraph.length) {
        out.push(`<p>${renderInline(paragraph.join('\n').trim())}</p>`);
      }
    }

    return out.join('\n');
  }

  function renderMarkdown(source) {
    if (typeof source !== 'string' || !source.trim()) return '';
    return renderBlocks(source);
  }

  window.renderMarkdown = renderMarkdown;
})();
