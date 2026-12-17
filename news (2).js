/* Shared helpers for the news section: slug, date, sorting and cards. */
(function () {
  'use strict';
  /* The pages mark the empty state with the hidden attribute; keep it hidden
     even where a display rule would otherwise win. */
  var style = document.createElement('style');
  style.textContent = '[hidden]{display:none!important}';
  (document.head || document.documentElement).appendChild(style);

  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  function slugify(title) {
    return String(title || '')
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
  }

  function formatDate(value) {
    var d = new Date(value);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function sortPosts(posts) {
    return posts.slice().sort(function (a, b) {
      return new Date(b.date || 0) - new Date(a.date || 0);
    });
  }

  function withDot(file) {
    var value = String(file || '').trim();
    if (!value) return value;
    if (/^(https?:)?\/\//i.test(value)) return value;
    if (value.startsWith('./') || value.startsWith('../')) return value;
    return './' + value.replace(/^\/+/, '');
  }

  function webSafe(file) {
    return withDot(file).replace(/\.(heic|heif)$/i, '.webp');
  }

  function card(post) {
    var a = document.createElement('a');
    a.className = 'news-card';
    a.href = './post.html?p=' + encodeURIComponent(slugify(post.title));
    if (post.cover) {
      var img = document.createElement('img');
      img.src = webSafe(post.cover);
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = function () {
        img.onerror = null;
        var original = withDot(post.cover);
        if (img.getAttribute('src') !== original) img.setAttribute('src', original);
        else img.remove();
      };
      a.appendChild(img);
    }
    var body = document.createElement('div');
    body.className = 'n-body';
    var date = document.createElement('span');
    date.className = 'news-date';
    date.textContent = formatDate(post.date);
    body.appendChild(date);
    var title = document.createElement('h3');
    title.textContent = post.title || '';
    body.appendChild(title);
    if (post.summary) {
      var summary = document.createElement('p');
      summary.textContent = post.summary;
      body.appendChild(summary);
    }
    var more = document.createElement('span');
    more.className = 'news-more';
    more.textContent = 'اقرأ الموضوع ←';
    body.appendChild(more);
    a.appendChild(body);
    return a;
  }

  function renderBody(text, container) {
    var blocks = String(text || '').replace(/\r\n/g, '\n').split(/\n{2,}/);
    blocks.forEach(function (raw) {
      var block = raw.trim();
      if (!block) return;
      if (/^##\s+/.test(block)) {
        var h2 = document.createElement('h2');
        h2.textContent = block.replace(/^##\s+/, '');
        container.appendChild(h2);
        return;
      }
      var lines = block.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var bullets = lines.filter(function (l) { return /^[-•*]\s+/.test(l); });
      if (lines.length && bullets.length === lines.length) {
        var ul = document.createElement('ul');
        ul.className = 'post-list';
        lines.forEach(function (l) {
          var li = document.createElement('li');
          li.textContent = l.replace(/^[-•*]\s+/, '');
          ul.appendChild(li);
        });
        container.appendChild(ul);
        return;
      }
      var p = document.createElement('p');
      p.textContent = lines.join(' ');
      container.appendChild(p);
    });
  }

  window.ClinicNews = {
    slugify: slugify,
    formatDate: formatDate,
    sortPosts: sortPosts,
    withDot: withDot,
    webSafe: webSafe,
    card: card,
    renderBody: renderBody
  };
})();
