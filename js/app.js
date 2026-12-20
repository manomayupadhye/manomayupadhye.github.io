/* ==========================================================================
   Portfolio renderer.
   You should not need to edit this file. All content lives in js/data.js.
   ========================================================================== */
(function () {
  'use strict';

  const SITE = window.SITE;
  const appEl = document.getElementById('app');

  if (!SITE) {
    appEl.innerHTML =
      '<div class="config-error">js/data.js did not load or has a syntax error.\n\n' +
      'Open the browser console (F12) to see the exact line.\n' +
      'Common causes: a missing comma between two items, or a missing closing quote or bracket.</div>';
    return;
  }

  /* ------------------------------------------------------------------ helpers */
  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const pad = (n) => (n < 10 ? '0' : '') + n;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ESC[c]);

  // Prose only (never file paths): turns straight apostrophes inside words into curly ones.
  const tx = (v) => esc(v).replace(/(\w)&#39;(\w)/g, '$1\u2019$2');

  const slugify = (s) => String(s || '').toLowerCase()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  // Only allow http(s), mailto, tel and relative links.
  const safeUrl = (u) => {
    u = String(u || '').trim();
    const m = u.match(/^([a-z][a-z0-9+.-]*):/i);
    if (!m) return u;
    return /^(https?|mailto|tel)$/i.test(m[1]) ? u : '#';
  };

  const isDev = location.protocol === 'file:' ||
    /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(location.hostname) || /\.local$/.test(location.hostname);

  const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // "photo.jpg" + folder "images/x/" -> "images/x/photo.jpg". Full paths and URLs pass through.
  const mediaUrl = (src, folder) => {
    if (!src) return '';
    src = String(src).trim();
    if (folder && src.indexOf('/') === -1 && !/^[a-z]+:/i.test(src)) {
      src = String(folder).replace(/\/?$/, '/') + src;
    }
    return /\s/.test(src) ? encodeURI(src) : src;
  };
  const isVideo = (src) => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(String(src || ''));

  const htmlToEl = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };

  const icon = (deg) =>
    '<svg class="icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true" focusable="false"' +
    (deg ? ' style="transform:rotate(' + deg + 'deg)"' : '') + '><path d="M3 12h17M13 5l7 7-7 7"/></svg>';
  const ARROW = icon();

  const placeholder = (code, path) =>
    '<div class="ph" aria-hidden="true"><span class="mono">' + esc(code || '') + '</span>' +
    (isDev && path ? '<span class="mono ph__path">Missing: ' + esc(path) + '</span>' : '') + '</div>';

  /* ------------------------------------------------------------------ data */
  const sections = (Array.isArray(SITE.sections) && SITE.sections.length)
    ? SITE.sections : [{ id: 'design', label: 'Design' }];
  const sectionLabel = (id) => (sections.filter((s) => s.id === id)[0] || sections[0]).label;

  const projects = (function () {
    const used = {};
    const list = (Array.isArray(SITE.projects) ? SITE.projects : [])
      .filter((p) => p && p.title && p.hidden !== true);

    return list.map((p, i) => {
      let slug = slugify(p.slug || p.title) || ('project-' + (i + 1));
      const base = slug;
      let n = 2;
      while (used[slug]) slug = base + '-' + (n++);
      used[slug] = true;

      const folder = p.folder || '';
      const cover = mediaUrl(p.cover, folder);
      const hero = mediaUrl(p.hero, folder) || cover;

      const gallery = (Array.isArray(p.gallery) ? p.gallery : [])
        .map((g) => (typeof g === 'string' ? { src: g } : g))
        .filter((g) => g && g.src)
        .map((g) => {
          const src = mediaUrl(g.src, folder);
          const video = isVideo(src);
          return { src: src, video: video, caption: g.caption || '', wide: g.wide === undefined ? video : !!g.wide };
        });

      const links = Array.isArray(p.links) ? p.links.slice() : [];
      if (p.link) links.push({ label: 'View live', url: p.link });

      return {
        slug: slug,
        no: pad(i + 1),
        code: 'P\u2014' + pad(i + 1),
        title: String(p.title),
        subtitle: p.subtitle || '',
        section: sections.some((s) => s.id === p.section) ? p.section : sections[0].id,
        tags: Array.isArray(p.tags) ? p.tags : [],
        summary: p.summary || '',
        description: (Array.isArray(p.description) ? p.description : [p.description]).filter(Boolean),
        cover: cover, hero: hero, gallery: gallery,
        coverPosition: p.coverPosition || '',
        coverFit: p.coverFit === 'contain' ? 'contain' : 'cover',
        year: p.year || '', role: p.role || '', tools: p.tools || '',
        links: links.filter((l) => l && l.url),
        featured: !!p.featured
      };
    });
  })();

  const state = { filter: 'all' };

  /* ------------------------------------------------------------------ shared fragments */
  const CROPS = '<i class="crop crop--tl"></i><i class="crop crop--tr"></i><i class="crop crop--bl"></i><i class="crop crop--br"></i>';

  const label = (left, right) =>
    '<div class="label"><span class="mono">' + left + '</span><span class="label__rule"></span>' +
    (right ? '<span class="mono">' + right + '</span>' : '') + '</div>';

  function coverImg(p) {
    if (!p.cover) return placeholder(p.code);
    const style = 'object-fit:' + p.coverFit + (p.coverPosition ? ';object-position:' + esc(p.coverPosition) : '');
    return '<img data-role="cover" data-code="' + esc(p.code) + '" src="' + esc(p.cover) + '" alt="" loading="lazy" decoding="async" style="' + style + '">';
  }

  function card(p, o) {
    o = o || {};
    return '<a class="card reveal" href="#/project/' + p.slug + '" data-section="' + esc(p.section) + '" style="--d:' + (o.delay || 0) + 'ms">' +
      '<div class="card__media' + (o.square ? ' card__media--square' : '') + '">' + coverImg(p) + CROPS + '</div>' +
      '<div class="card__meta mono"><span class="card__no">' + p.code + '</span><span>' + esc(p.tags[0] || sectionLabel(p.section)) + '</span><span>' + esc(p.year) + '</span></div>' +
      '<h3 class="card__title display"><span>' + esc(p.title) + '</span>' + ARROW + '</h3>' +
      (p.summary ? '<p class="card__summary">' + tx(p.summary) + '</p>' : '') +
      '</a>';
  }

  const DRAWING =
    '<svg class="hero__drawing" viewBox="0 0 600 600" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true" focusable="false">' +
    '<path class="faint" d="M300 36V564M36 300H564" stroke-dasharray="16 4 2 4"/>' +
    '<circle cx="300" cy="300" r="210"/><circle cx="300" cy="300" r="130"/><circle cx="300" cy="300" r="62"/>' +
    '<circle class="faint" cx="300" cy="300" r="170" stroke-dasharray="6 5"/>' +
    '<circle cx="470" cy="300" r="16"/><circle cx="385" cy="447.2" r="16"/><circle cx="215" cy="447.2" r="16"/>' +
    '<circle cx="130" cy="300" r="16"/><circle cx="215" cy="152.8" r="16"/><circle cx="385" cy="152.8" r="16"/>' +
    '<path class="faint" d="M90 306V560M510 306V560"/>' +
    '<path d="M90 548H510M84 554L96 542M504 554L516 542"/>' +
    '<text class="acc" x="300" y="538" text-anchor="middle">\u00D8 420</text>' +
    '<path class="acc-line" d="M392 208L470 130H548"/><text x="476" y="123">R 130</text>' +
    '<path d="M400 566H588V594H400ZM400 580H588M470 566V594"/>' +
    '<text x="408" y="576">SHEET 01</text><text x="478" y="576">SCALE 1:5</text><text x="408" y="590">DWG A-01</text>' +
    '</svg>';

  /* ------------------------------------------------------------------ pages */
  function pageHome() {
    const H = SITE.home || {};
    const lines = [].concat(H.heading || SITE.title || '');
    const meta = (Array.isArray(H.meta) ? H.meta : []).map((m) => ({
      label: m.label, value: String(m.value || '').replace('{count}', pad(projects.length))
    }));

    const media = mediaUrl(H.media);
    let mediaHtml = '';
    if (media) {
      mediaHtml = '<div class="hero__media">' + (isVideo(media)
        ? '<video data-role="heromedia" src="' + esc(media) + '" ' + (reduceMotion() ? '' : 'autoplay ') + 'muted loop playsinline preload="auto" aria-hidden="true"></video>'
        : '<img data-role="heromedia" src="' + esc(media) + '" alt="" decoding="async" fetchpriority="high">') + '</div>';
    }

    let html = '<section class="hero' + (media ? ' hero--media' : '') + '">' +
      mediaHtml +
      '<div class="hero__grid" aria-hidden="true"></div>' + DRAWING +
      '<h1 class="hero__title display">' +
        lines.map((l, i) => '<span class="line" style="--i:' + i + '"><span>' + esc(l) + '</span></span>').join('') +
      '</h1>' +
      (H.subtext ? '<p class="hero__sub">' + tx(H.subtext) + '</p>' : '') +
      '<div class="hero__meta">' +
        meta.map((m) => '<div><span class="hero__k mono">' + esc(m.label) + '</span><span class="hero__v">' + esc(m.value) + '</span></div>').join('') +
        '<div class="hero__scroll mono" aria-hidden="true">Scroll ' + icon(90) + '</div>' +
      '</div>' +
      '</section>';

    // Principles
    const pr = Array.isArray(H.principles) ? H.principles : [];
    if (pr.length) {
      html += '<section class="section principles"><div class="principles__grid">' +
        pr.map((x, i) =>
          '<div class="principle reveal" style="--d:' + (i * 90) + 'ms"><span class="principle__no mono">' + pad(i + 1) + '</span>' +
          '<h3 class="display">' + esc(x.title) + '</h3><p>' + tx(x.text) + '</p></div>').join('') +
        '</div></section>';
    }

    // Selected work
    const feat = projects.filter((p) => p.featured);
    const list = feat.length ? feat : projects.slice(0, 4);
    if (list.length) {
      html += '<section class="section section--paper work">' +
        label('[ 01 ] Selected work', '<a href="#/projects">All projects ' + ARROW + '</a>') +
        '<div class="work__grid">' +
        list.map((p, i) => card(p, { square: i % 4 === 1 || i % 4 === 2, delay: (i % 2) * 120 })).join('') +
        '</div></section>';
    }

    // Statement
    if (H.statement) {
      html += '<section class="section statement"><p class="statement__text reveal">' + tx(H.statement) + '</p>' +
        '<a class="link-arrow mono reveal" href="#/about">About me ' + ARROW + '</a></section>';
    }

    // Call to action
    const C = SITE.contact || {};
    html += '<section class="section cta">' + label('[ 02 ] Contact') +
      '<a class="cta__link display reveal" href="#/contact"><span>' + esc(C.heading || 'Get in touch.') + '</span>' + ARROW + '</a>' +
      (C.subtext ? '<p class="cta__sub reveal">' + tx(C.subtext) + '</p>' : '') + '</section>';

    return { html: html, title: '' };
  }

  function pageProjects() {
    const used = sections.filter((s) => projects.some((p) => p.section === s.id));
    if (used.length < 2 || (state.filter !== 'all' && !used.some((s) => s.id === state.filter))) state.filter = 'all';

    const filters = used.length > 1
      ? '<div class="filters" role="group" aria-label="Filter projects">' +
        '<button class="chip" type="button" data-filter="all" aria-pressed="true">All</button>' +
        used.map((s) => '<button class="chip" type="button" data-filter="' + esc(s.id) + '" aria-pressed="false">' + esc(s.label) + '</button>').join('') +
        '</div>'
      : '';

    const html =
      '<section class="section index-head">' + label('[ 01 ] Index') +
        '<h1 class="index-head__title display page-title"><span>Projects</span><span class="index-head__count mono" id="idxCount">(' + pad(projects.length) + ')</span></h1>' +
        filters +
      '</section>' +
      '<section class="index-grid" style="padding-left:var(--gutter);padding-right:var(--gutter);padding-bottom:clamp(72px,10vw,148px)">' +
        (projects.length
          ? projects.map((p, i) => card(p, { delay: (i % 2) * 100 })).join('')
          : '<p class="mono" style="grid-column:1/-1;color:var(--text-faint)">No projects yet. Add one in js/data.js.</p>') +
      '</section>';

    return { html: html, title: 'Projects', after: applyFilter };
  }

  function galleryHtml(p) {
    if (!p.gallery.length) return '';

    // Group items into rows: wide items alone, everything else in pairs.
    // If a run is odd, its first item goes alone so the rows below it pair up cleanly.
    const rows = [];
    let run = [];
    const flush = () => {
      if (!run.length) return;
      const items = run.slice();
      if (items.length % 2 === 1) rows.push([items.shift()]);
      while (items.length) rows.push(items.splice(0, 2));
      run = [];
    };
    p.gallery.forEach((g, i) => {
      const item = { g: g, n: i + 1 };
      if (g.wide) { flush(); rows.push([item]); } else { run.push(item); }
    });
    flush();

    const itemHtml = (it) => {
      const g = it.g;
      const alt = g.caption || (p.title + ', image ' + it.n);
      const cap = g.caption ? '<figcaption class="gal__cap mono">' + esc(g.caption) + '</figcaption>' : '';
      if (g.video) {
        return '<figure class="gal__item" style="--r:1.7778"><video data-role="galvideo" src="' + esc(g.src) + '" controls muted loop playsinline preload="metadata"></video>' + cap + '</figure>';
      }
      return '<figure class="gal__item" style="--r:1.5"><button class="gal__btn" type="button" data-caption="' + esc(g.caption) + '" aria-label="Enlarge: ' + esc(alt) + '">' +
        '<img data-role="gallery" data-code="' + esc(p.code) + '" src="' + esc(g.src) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async"></button>' + cap + '</figure>';
    };

    return '<section class="gallery">' +
      label('[ 02 ] Gallery', pad(p.gallery.length) + (p.gallery.length === 1 ? ' item' : ' items')) +
      rows.map((r, i) =>
        '<div class="gal__row reveal' + (r.length === 1 ? ' gal__row--solo' : '') + '" style="--d:' + (i % 2 ? 60 : 0) + 'ms">' + r.map(itemHtml).join('') + '</div>'
      ).join('') + '</section>';
  }

  function pageProject(slug) {
    let idx = -1;
    projects.forEach((p, i) => { if (p.slug === slug) idx = i; });
    if (idx < 0) return pageNotFound();
    const p = projects[idx];
    const next = projects[(idx + 1) % projects.length];

    const row = (k, v) => (v ? '<div class="spec"><dt class="mono">' + k + '</dt><dd>' + v + '</dd></div>' : '');
    const links = p.links.map((l) =>
      '<a href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label || 'Link') + '</a>').join('<br>');

    const heroInner = p.hero
      ? '<img data-role="hero" data-code="' + esc(p.code) + '" src="' + esc(p.hero) + '" alt="' + esc(p.title) + '" decoding="async" fetchpriority="high">'
      : placeholder(p.code);

    const html =
      '<article class="pd">' +
        '<header class="section pd__head">' +
          '<a class="back mono" href="#/projects">' + ARROW + ' All projects</a>' +
          '<div class="pd__kicker mono"><span>' + p.code + '</span><span>' + esc(sectionLabel(p.section)) + '</span>' + (p.year ? '<span>' + esc(p.year) + '</span>' : '') + '</div>' +
          '<h1 class="pd__title display">' + esc(p.title) + '</h1>' +
          (p.subtitle ? '<p class="pd__sub">' + tx(p.subtitle) + '</p>' : '') +
        '</header>' +
        '<div class="pd__heroBox is-framed">' + heroInner + CROPS + '</div>' +
        '<div class="pd__body">' +
          '<dl class="pd__specs">' +
            row('Year', esc(p.year)) + row('Role', esc(p.role)) + row('Tools', esc(p.tools)) +
            row('Category', esc(sectionLabel(p.section))) +
            row('Tags', p.tags.map(esc).join(' / ')) +
            row('Links', links) +
          '</dl>' +
          '<div class="pd__text">' + p.description.map((t) => '<p class="reveal">' + tx(t) + '</p>').join('') + '</div>' +
        '</div>' +
        galleryHtml(p) +
        (projects.length > 1
          ? '<a class="next" href="#/project/' + next.slug + '"><span class="next__label mono">Next project \u2014 ' + next.no + ' / ' + pad(projects.length) + '</span>' +
            '<span class="next__title display">' + esc(next.title) + '</span>' + ARROW + '</a>'
          : '') +
      '</article>';

    return { html: html, title: p.title };
  }

  function pageAbout() {
    const A = SITE.about || {};
    const skills = Array.isArray(A.skills) ? A.skills : [];
    const tl = Array.isArray(A.timeline) ? A.timeline : [];
    const photo = mediaUrl(A.photo);

    const html =
      '<section class="section about">' + label('[ 01 ] About') +
        '<h1 class="display page-title">' + esc(A.heading || 'About me') + '</h1>' +
        '<div class="about__grid">' +
          '<figure class="about__photo reveal"><div class="about__frame is-framed">' +
            (photo ? '<img data-role="photo" data-code="" src="' + esc(photo) + '" alt="Portrait" decoding="async">' : placeholder('')) +
            CROPS + '</div>' +
            (A.photoCaption ? '<figcaption class="about__cap mono">' + esc(A.photoCaption) + '</figcaption>' : '') +
          '</figure>' +
          '<div class="about__text">' +
            (A.paragraphs || []).map((t) => '<p class="reveal">' + tx(t) + '</p>').join('') +
            (A.cv ? '<p class="about__cv"><a class="link-arrow mono" href="' + esc(safeUrl(mediaUrl(A.cv))) + '" target="_blank" rel="noopener noreferrer">Download CV ' + ARROW + '</a></p>' : '') +
            (skills.length
              ? '<div class="skills">' + skills.map((g) =>
                  '<div class="reveal"><h2 class="mono">' + esc(g.heading) + '</h2><ul>' +
                  (g.items || []).map((it, i) => '<li><span>' + pad(i + 1) + '</span>' + esc(it) + '</li>').join('') + '</ul></div>').join('') + '</div>'
              : '') +
            (tl.length
              ? '<div class="timeline reveal"><h2 class="mono">Experience</h2><dl>' +
                tl.map((t) => '<div class="tl"><dt class="mono">' + esc(t.when) + '</dt><dd>' + esc(t.what) + (t.where ? ' <span style="color:var(--text-faint)">\u2014 ' + esc(t.where) + '</span>' : '') + '</dd></div>').join('') +
                '</dl></div>'
              : '') +
          '</div>' +
        '</div>' +
      '</section>';

    return { html: html, title: 'About' };
  }

  function pageContact() {
    const C = SITE.contact || {};
    const links = Array.isArray(C.links) ? C.links : [];

    const html =
      '<section class="section contact">' + label('[ 01 ] Contact') +
        '<h1 class="display page-title">' + esc(C.heading || 'Get in touch.') + '</h1>' +
        (C.subtext ? '<p class="contact__sub">' + tx(C.subtext) + '</p>' : '') +
        (C.email ? '<a class="contact__email display" href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a>' : '') +
        '<div class="contact__grid">' +
          '<form class="form" data-contact>' +
            '<label class="mono" for="cf-name">Name</label><input id="cf-name" name="name" type="text" autocomplete="name" placeholder="Your name" required>' +
            '<label class="mono" for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>' +
            '<label class="mono" for="cf-msg">Message</label><textarea id="cf-msg" name="message" placeholder="Tell me what you\u2019re working on\u2026" required></textarea>' +
            '<div class="hp" aria-hidden="true"><label>Leave empty<input name="_gotcha" type="text" tabindex="-1" autocomplete="off"></label></div>' +
            '<button class="btn" type="submit">Send message ' + ARROW + '</button>' +
            '<p class="form__status mono" role="status" aria-live="polite"></p>' +
          '</form>' +
          '<div class="contact__links"><h2 class="mono">Elsewhere</h2><ul>' +
            links.map((l) =>
              '<li><a href="' + esc(safeUrl(l.url)) + '"' + (/^https?:/i.test(l.url) ? ' target="_blank" rel="noopener noreferrer"' : '') + '><span>' + esc(l.label) + '</span>' + icon(-45) + '</a></li>').join('') +
          '</ul></div>' +
        '</div>' +
      '</section>';

    return { html: html, title: 'Contact' };
  }

  function pageNotFound() {
    return {
      html: '<section class="section index-head"><div class="label"><span class="mono">404</span><span class="label__rule"></span></div>' +
        '<h1 class="display page-title">Not found</h1>' +
        '<p class="contact__sub">That page doesn\u2019t exist.</p>' +
        '<p style="margin-top:32px"><a class="link-arrow mono" href="#/">Back home ' + ARROW + '</a></p></section>',
      title: 'Not found'
    };
  }

  /* ------------------------------------------------------------------ footer + header */
  function renderFooter() {
    const C = SITE.contact || {};
    const links = (Array.isArray(C.links) ? C.links : []);
    $('#footer').innerHTML =
      '<div class="footer__grid">' +
        '<div><p class="footer__brand display">' + esc(SITE.logoText || SITE.title) + '</p></div>' +
        '<div><h2 class="mono">Pages</h2><ul>' +
          '<li><a href="#/">Home</a></li><li><a href="#/projects">Projects</a></li><li><a href="#/about">About</a></li><li><a href="#/contact">Contact</a></li></ul></div>' +
        '<div><h2 class="mono">Elsewhere</h2><ul>' +
          (C.email ? '<li><a href="mailto:' + esc(C.email) + '">Email</a></li>' : '') +
          links.map((l) => '<li><a href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(String(l.label).replace(/\s+/g, ' ')) + '</a></li>').join('') +
        '</ul></div>' +
      '</div>' +
      '<div class="footer__bar mono"><span>\u00A9 ' + new Date().getFullYear() + ' ' + esc(SITE.name || SITE.title) + '</span>' +
      '<button type="button" data-top>Top ' + icon() + '</button></div>';
  }

  function initHeader() {
    const logo = $('#logo');
    if (SITE.logoImage) {
      logo.innerHTML = '<img data-role="logo" src="' + esc(mediaUrl(SITE.logoImage)) + '" alt="' + esc(SITE.logoText || SITE.title) + '">';
      if (SITE.logoInvert !== false) logo.classList.add('logo--invert');
    } else {
      logo.innerHTML = '<span class="logo__text display">' + esc(SITE.logoText || SITE.title) + '</span>';
    }
    if (SITE.favicon) {
      const f = $('#favicon');
      f.href = mediaUrl(SITE.favicon);
      if (/\.svg(\?|$)/i.test(SITE.favicon)) f.type = 'image/svg+xml';
      else if (/\.png(\?|$)/i.test(SITE.favicon)) f.type = 'image/png';
    }
    const onScroll = () => $('#header').classList.toggle('is-solid', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------ media handling */
  function removeGalleryItem(fig) {
    const gal = fig.closest('.gallery');
    const row = fig.closest('.gal__row');
    fig.remove();
    if (row) {
      const left = row.querySelectorAll('.gal__item').length;
      if (!left) row.remove(); else { if (left === 1) row.classList.add('gal__row--solo'); updateRow(row.querySelector('.gal__item')); }
    }
    if (gal) {
      const n = gal.querySelectorAll('.gal__item').length;
      if (!n) { gal.remove(); return; }
      const lab = gal.querySelector('.label .mono:last-child');
      if (lab) lab.textContent = pad(n) + (n === 1 ? ' item' : ' items');
    }
  }

  function handleMediaError(el) {
    if (!el.dataset || !el.dataset.role || el.dataset.failed) return;
    el.dataset.failed = '1';
    const path = el.getAttribute('src') || '';
    if (window.console) console.warn('[portfolio] Could not load "' + path + '". Check the file name, folder and capital letters.');

    switch (el.dataset.role) {
      case 'logo': {
        const logo = $('#logo');
        logo.classList.remove('logo--invert');
        logo.innerHTML = '<span class="logo__text display">' + esc(SITE.logoText || SITE.title) + '</span>';
        break;
      }
      case 'heromedia': {
        const hero = el.closest('.hero');
        if (hero) hero.classList.remove('hero--media');
        if (el.parentNode) el.parentNode.remove();
        break;
      }
      case 'gallery':
      case 'galvideo': {
        const fig = el.closest('.gal__item');
        if (!fig) break;
        if (isDev) {
          const holder = htmlToEl('<div class="gal__ph">' + placeholder(el.dataset.code, path) + '</div>');
          (el.closest('.gal__btn') || el).replaceWith(holder);
        } else {
          removeGalleryItem(fig);
        }
        break;
      }
      default: {
        el.replaceWith(htmlToEl(placeholder(el.dataset.code, path)));
      }
    }
  }

  // Errors don't bubble, so listen in the capture phase.
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && (t.tagName === 'IMG' || t.tagName === 'VIDEO')) handleMediaError(t);
  }, true);

  // A row is never taller than ~one screen: cap its width to (sum of aspect ratios) x 86vh.
  function updateRow(item) {
    const row = item && item.closest('.gal__row');
    if (!row) return;
    const items = $$('.gal__item', row);
    const sum = items.reduce((a, el) => a + (parseFloat(el.style.getPropertyValue('--r')) || 1.5), 0);
    row.style.setProperty('--sum', sum.toFixed(4));
    row.style.setProperty('--n', String(items.length));
  }

  function onImageLoaded(img) {
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return;
    const r = w / h;
    const role = img.dataset.role;
    if (role === 'gallery') {
      const it = img.closest('.gal__item');
      if (it) { it.style.setProperty('--r', r.toFixed(4)); updateRow(it); }
    } else if (role === 'hero') {
      // Frame matches the image (within limits). Outside the limits it letterboxes instead of cropping.
      const box = img.parentNode;
      const c = Math.min(Math.max(r, 1.5), 2.4);
      box.style.aspectRatio = c.toFixed(4);
      img.style.objectFit = Math.abs(r - c) < 0.02 ? 'cover' : 'contain';
    }
  }

  function initMedia() {
    $$('img[data-role]', appEl).forEach((img) => {
      if (img.complete && img.naturalWidth) onImageLoaded(img);
      else img.addEventListener('load', () => onImageLoaded(img), { once: true });
    });
    $$('video[data-role="galvideo"]', appEl).forEach((v) => {
      const set = () => {
        const it = v.closest('.gal__item');
        if (it && v.videoWidth) { it.style.setProperty('--r', (v.videoWidth / v.videoHeight).toFixed(4)); updateRow(it); }
      };
      if (v.readyState >= 1) set(); else v.addEventListener('loadedmetadata', set, { once: true });
    });
  }

  let revealObserver = null;
  function initReveal() {
    const els = $$('.reveal', appEl);
    if (revealObserver) revealObserver.disconnect();
    if (!('IntersectionObserver' in window) || reduceMotion()) {
      els.forEach((e) => e.classList.add('is-in'));
      return;
    }
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    els.forEach((e) => revealObserver.observe(e));
  }

  /* ------------------------------------------------------------------ filter */
  function applyFilter() {
    const f = state.filter;
    let shown = 0;
    $$('.index-grid .card', appEl).forEach((c) => {
      const ok = f === 'all' || c.getAttribute('data-section') === f;
      c.hidden = !ok;
      if (ok) shown++;
    });
    $$('.chip', appEl).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === f)));
    const cnt = $('#idxCount');
    if (cnt) cnt.textContent = '(' + pad(shown) + ')';
  }

  /* ------------------------------------------------------------------ contact form */
  function setStatus(form, msg, isError) {
    const s = $('.form__status', form);
    s.textContent = msg;
    s.classList.toggle('is-error', !!isError);
  }

  function submitContact(form) {
    const C = SITE.contact || {};
    const data = new FormData(form);
    if (data.get('_gotcha')) return; // bots fill the hidden field
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const btn = $('button[type="submit"]', form);

    if (C.formEndpoint) {
      btn.disabled = true;
      setStatus(form, 'Sending\u2026');
      fetch(C.formEndpoint, { method: 'POST', headers: { 'Accept': 'application/json' }, body: data })
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.reset();
          setStatus(form, 'Thanks, your message is on its way.');
        })
        .catch(() => setStatus(form, 'Something went wrong. Please email ' + (C.email || 'me') + ' directly.', true))
        .then(() => { btn.disabled = false; });
      return;
    }

    if (!C.email) { setStatus(form, 'No contact email is set up yet.', true); return; }
    setStatus(form, 'Opening your email app\u2026');
    window.location.href = 'mailto:' + C.email +
      '?subject=' + encodeURIComponent('Portfolio enquiry from ' + name) +
      '&body=' + encodeURIComponent(message + '\n\n' + name + '\n' + email);
  }

  /* ------------------------------------------------------------------ lightbox */
  const lb = { open: false, items: [], i: 0, opener: null };

  function buildLightbox() {
    const el = htmlToEl(
      '<div class="lb" role="dialog" aria-modal="true" aria-label="Image viewer" hidden>' +
        '<span class="lb__count mono"></span>' +
        '<button class="lb__btn lb__close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
        '<button class="lb__btn lb__prev" type="button" aria-label="Previous image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></button>' +
        '<button class="lb__btn lb__next" type="button" aria-label="Next image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></button>' +
        '<figure class="lb__fig"><img class="lb__img" alt=""><figcaption class="lb__cap mono"></figcaption></figure>' +
      '</div>');
    document.body.appendChild(el);
    lb.el = el;
    lb.img = $('.lb__img', el);
    lb.cap = $('.lb__cap', el);
    lb.count = $('.lb__count', el);
    lb.close = $('.lb__close', el);
    lb.prev = $('.lb__prev', el);
    lb.next = $('.lb__next', el);

    lb.close.addEventListener('click', closeLightbox);
    lb.prev.addEventListener('click', () => showLightbox(lb.i - 1));
    lb.next.addEventListener('click', () => showLightbox(lb.i + 1));
    el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('lb__fig')) closeLightbox(); });

    let x0 = null;
    el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) showLightbox(lb.i + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  function showLightbox(i) {
    const n = lb.items.length;
    lb.i = (i + n) % n;
    const it = lb.items[lb.i];
    lb.img.src = it.src;
    lb.img.alt = it.alt;
    lb.cap.textContent = it.caption;
    lb.count.textContent = pad(lb.i + 1) + ' / ' + pad(n);
    const multi = n > 1;
    lb.prev.style.display = lb.next.style.display = multi ? '' : 'none';
    if (multi) { const pre = new Image(); pre.src = lb.items[(lb.i + 1) % n].src; }
  }

  function openLightbox(btn) {
    const btns = $$('.gal__btn', appEl);
    lb.items = btns.map((b) => {
      const im = $('img', b);
      return { src: im.currentSrc || im.src, alt: im.alt, caption: b.getAttribute('data-caption') || '' };
    });
    lb.opener = btn;
    lb.open = true;
    lb.el.hidden = false;
    document.documentElement.classList.add('no-scroll');
    showLightbox(btns.indexOf(btn));
    lb.close.focus();
  }

  function closeLightbox() {
    if (!lb.open) return;
    lb.open = false;
    lb.el.hidden = true;
    lb.img.removeAttribute('src');
    document.documentElement.classList.remove('no-scroll');
    if (lb.opener && document.contains(lb.opener)) lb.opener.focus();
  }

  /* ------------------------------------------------------------------ menu (mobile) */
  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    document.documentElement.classList.toggle('no-scroll', open || lb.open);
    const b = $('#menuBtn');
    b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? 'Close' : 'Menu';
  }

  /* ------------------------------------------------------------------ router */
  function parseRoute() {
    let h = location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
    let parts;
    try { parts = h ? h.split('/').map(decodeURIComponent) : []; } catch (e) { parts = ['?']; }
    if (!parts.length) return { name: 'home' };
    if (parts[0] === 'projects') return { name: 'projects' };
    if (parts[0] === 'project' && parts[1]) return { name: 'project', slug: parts[1] };
    if (parts[0] === 'about' || parts[0] === 'contact') return { name: parts[0] };
    return { name: 'notfound' };
  }

  let prevKey = null, prevRoute = null, firstRender = true;
  const scrollMemo = {};

  function render() {
    const key = location.hash || '#/';
    if (prevKey !== null) scrollMemo[prevKey] = window.scrollY;

    closeLightbox();
    setMenu(false);

    const route = parseRoute();
    let page;
    try {
      switch (route.name) {
        case 'home':     page = pageHome(); break;
        case 'projects': page = pageProjects(); break;
        case 'project':  page = pageProject(route.slug); break;
        case 'about':    page = pageAbout(); break;
        case 'contact':  page = pageContact(); break;
        default:         page = pageNotFound();
      }
      appEl.innerHTML = page.html;
    } catch (err) {
      if (window.console) console.error(err);
      appEl.innerHTML = '<div class="config-error">Something in js/data.js could not be read.\n\n' + esc(err && err.message) +
        '\n\nCheck the project you edited last. Every project needs a "title", and lists like gallery: [ ... ] need commas between items.</div>';
      page = { title: 'Error' };
    }

    document.body.setAttribute('data-route', route.name);
    document.title = page.title ? page.title + ' \u2014 ' + SITE.title : SITE.title;

    $$('.site-nav a').forEach((a) => {
      const on = a.getAttribute('data-route') === route.name || (route.name === 'project' && a.getAttribute('data-route') === 'projects');
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    if (page.after) page.after();
    initMedia();
    initReveal();

    // Back from a project: return to where you were in the list. Otherwise start at the top.
    const restore = prevRoute && prevRoute.name === 'project' &&
      (route.name === 'projects' || route.name === 'home') && scrollMemo[key] != null;
    window.scrollTo(0, restore ? scrollMemo[key] : 0);
    $('#header').classList.toggle('is-solid', window.scrollY > 24);

    appEl.classList.remove('is-entering');
    void appEl.offsetWidth;
    appEl.classList.add('is-entering');
    if (!firstRender) appEl.focus({ preventScroll: true });
    firstRender = false;

    prevKey = key;
    prevRoute = route;
  }

  /* ------------------------------------------------------------------ events + boot */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const g = t.closest && t.closest('.gal__btn');
    if (g) { openLightbox(g); return; }
    const f = t.closest && t.closest('[data-filter]');
    if (f) { state.filter = f.getAttribute('data-filter'); applyFilter(); return; }
    if (t.closest && t.closest('[data-top]')) { window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); return; }
    // Tapping the link to the page you're already on closes the mobile menu.
    if (t.closest && t.closest('.site-nav a')) setMenu(false);
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest && e.target.closest('form[data-contact]');
    if (!form) return;
    e.preventDefault();
    submitContact(form);
  });

  document.addEventListener('keydown', (e) => {
    if (lb.open) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showLightbox(lb.i - 1);
      else if (e.key === 'ArrowRight') showLightbox(lb.i + 1);
      else if (e.key === 'Tab') {
        const f = [lb.close, lb.prev, lb.next].filter((b) => b.style.display !== 'none');
        const at = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
      return;
    }
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setMenu(false); $('#menuBtn').focus(); }
  });

  $('#menuBtn').addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  window.addEventListener('resize', () => { if (window.innerWidth > 760 && document.body.classList.contains('nav-open')) setMenu(false); });
  window.addEventListener('hashchange', render);

  initHeader();
  buildLightbox();
  renderFooter();
  render();
})();
