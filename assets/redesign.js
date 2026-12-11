/* მადლობა მარკეტ.ge — redesign features.
   Works on top of the existing page scripts and reads only their DOM and
   the local "madloba.db.v1" store:
   - photo credits in the footer
   - quick view on product cards
   - mini-cart drawer when something is added to the cart
   - search suggestions under the header search
   - recently viewed products (stored on this device only)
   - catalog grid/list view and removable applied-filter chips
   - sticky buy bar on the product page */
(function () {
  if (window.__madlobaRedesign) return;
  window.__madlobaRedesign = true;

  var doc = document;
  var page = (doc.body && doc.body.getAttribute('data-page')) || '';
  var lang = 'ka';
  try { lang = localStorage.getItem('madloba.lang') || 'ka'; } catch (e) {}

  var T = {
    quick: ['სწრაფი ნახვა', 'Quick view', 'Быстрый просмотр'],
    close: ['დახურვა', 'Close', 'Закрыть'],
    addCart: ['კალათაში დამატება', 'Add to cart', 'В корзину'],
    details: ['სრულად ნახვა', 'View details', 'Подробнее'],
    added: ['დაემატა კალათაში', 'Added to cart', 'Добавлено в корзину'],
    cart: ['კალათა', 'Cart', 'Корзина'],
    goCart: ['კალათაზე გადასვლა', 'Go to cart', 'В корзину'],
    keepShopping: ['შოპინგის გაგრძელება', 'Keep shopping', 'Продолжить покупки'],
    categories: ['კატეგორიები', 'Categories', 'Категории'],
    products: ['პროდუქტები', 'Products', 'Товары'],
    recent: ['ბოლოს ნანახი', 'Recently viewed', 'Недавно просмотренные'],
    noMatch: ['ვერაფერი მოიძებნა', 'Nothing found', 'Ничего не найдено'],
    clearRecent: ['ისტორიის გასუფთავება', 'Clear history', 'Очистить историю'],
    recentNote: ['ინახება მხოლოდ შენს მოწყობილობაზე', 'Saved on this device only', 'Хранится только на этом устройстве'],
    grid: ['ბადის ხედი', 'Grid view', 'Сетка'],
    list: ['სიის ხედი', 'List view', 'Список'],
    remove: ['ფილტრის მოხსნა', 'Remove filter', 'Убрать фильтр'],
    clearAll: ['ყველას გასუფთავება', 'Clear all', 'Сбросить всё'],
    search: ['ძებნა', 'Search', 'Поиск'],
    inStock: ['მარაგშია', 'In stock', 'В наличии'],
    bg: ['ფონი', 'Background', 'Фон']
  };
  var LI = lang === 'en' ? 1 : lang === 'ru' ? 2 : 0;
  function t(k) { return (T[k] && T[k][LI]) || T[k][0]; }

  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return n;
  }
  function svg(path, size) {
    var s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', size || 18); s.setAttribute('height', size || 18);
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.9');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = path;
    return s;
  }
  var ICON_X = '<path d="M6 6l12 12M18 6 6 18"></path>';
  function whenReady(sel, cb, root) {
    var found = (root || doc).querySelector(sel);
    if (found) return cb(found);
    var mo = new MutationObserver(function () {
      var f = (root || doc).querySelector(sel);
      if (f) { mo.disconnect(); cb(f); }
    });
    mo.observe(root || doc.body, { childList: true, subtree: true });
  }
  function readDb() {
    try { return JSON.parse(localStorage.getItem('madloba.db.v1')) || {}; } catch (e) { return {}; }
  }
  function money(v) { return (Math.round(Number(v) * 100) / 100) + ' ₾'; }
  function label(item) {
    if (!item) return '';
    if (typeof item === 'string') return item;
    return item.name || item.title || item.label || item.ka || '';
  }

  /* ---------- 1. photo credits ---------- */
  var CREDITS = {
    'plitvice.jpg': ['პლიტვიცის ტბები, ხორვატია', 'Tesla Delacroix', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Plitvice_Lakes1.jpg'],
    'matterhorn.jpg': ['მატერჰორნი, შვეიცარია', 'Deralpinbergsteiger', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Matterhorn_reflection_in_the_Riffelsee_at_sunrise.jpg'],
    'tre-cime.jpg': ['ტრე-ჩიმე, იტალია', 'Eric Kilby', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Tre_Cime_at_sunset.jpg'],
    'fitz-roy.jpg': ['ფიც-როი, არგენტინა', 'Almonroth', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Fitz_Roy_El_Chalten_sunrise-13.jpg'],
    'torres-del-paine.jpg': ['ტორეს-დელ-პაინე, ჩილე', 'Pedro Szekely', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Cuernos_del_Paine_in_Torres_del_Paine_National_Park.jpg'],
    'chola-lake.jpg': ['ჩოლას ტბა, ნეპალი', 'Vyacheslav Argenberg', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Chola_Mountain_Lake,_Nepal.jpg'],
    'yosemite.jpg': ['იოსემიტი, აშშ', 'Diliff', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Tunnel_View,_Yosemite_Valley,_Yosemite_NP_-_Diliff.jpg'],
    'bled.jpg': ['ბლედის კუნძული, სლოვენია', 'Petar Milošević', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Blejski_otok,_Bled,_Slovenija_(2025).jpg']
  };
  function addCredit(footer) {
    // The photo's licence asks for the author's name: it is shown only on the "about" page, not over the background.
    if (doc.body.getAttribute('data-doc') !== 'about') return;
    if (footer.querySelector('.rd-credit')) return;
    var bgVal = getComputedStyle(doc.body).getPropertyValue('--rd-bg-img') || '';
    var m = bgVal.match(/bg\/([a-z]+(?:-[a-z]+)*?)(?:-mobile)?\.jpg/);
    var c = m && CREDITS[m[1] + '.jpg'];
    if (!c) return;
    var host = footer.querySelector('.container') || footer;
    host.appendChild(el('p', { class: 'rd-credit' }, [
      t('bg') + ': ' + c[0] + ' · ',
      el('a', { href: c[3], target: '_blank', rel: 'noopener', text: c[1] }),
      ' · ' + c[2] + ' · Wikimedia Commons'
    ]));
  }
  whenReady('.site-footer', addCredit);

  /* ---------- overlay helper ---------- */
  var lastFocus = null;
  function openOverlay(node, onClose) {
    lastFocus = doc.activeElement;
    var bd = el('div', { class: 'rd-backdrop' }, [node]);
    function close() {
      doc.removeEventListener('keydown', onKey, true);
      bd.remove();
      if (onClose) onClose();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    bd.addEventListener('mousedown', function (e) { if (e.target === bd) close(); });
    doc.addEventListener('keydown', onKey, true);
    doc.body.appendChild(bd);
    var f = node.querySelector('button, a[href]');
    if (f) f.focus({ preventScroll: true });
    return close;
  }

  /* ---------- 2. quick view ---------- */
  function cardData(card) {
    var link = card.querySelector('.product-title a') || card.querySelector('.product-media a');
    var img = card.querySelector('.product-media img');
    return {
      card: card,
      href: link ? link.getAttribute('href') : '#',
      title: (card.querySelector('.product-title') || {}).textContent || '',
      img: img ? img.currentSrc || img.src : '',
      seller: (card.querySelector('.product-seller') || {}).textContent || '',
      stock: card.querySelector('.stock'),
      price: card.querySelector('.product-price'),
      add: card.querySelector('.product-actions .btn')
    };
  }
  function quickView(card) {
    var d = cardData(card);
    var addBtn = el('button', { type: 'button', class: 'btn btn-primary' }, [d.add ? d.add.textContent.trim() || t('addCart') : t('addCart')]);
    if (!d.add || d.add.disabled) addBtn.disabled = true;
    var box = el('div', { class: 'rd-qv', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('quick') + ': ' + d.title.trim() }, [
      el('div', { class: 'rd-qv-media' }, [el('img', { src: d.img, alt: d.title.trim() })]),
      el('div', { class: 'rd-qv-body' }, [
        el('div', { class: 'rd-qv-top' }, [el('button', { type: 'button', class: 'rd-close', 'aria-label': t('close') }, [svg(ICON_X)])]),
        el('h2', { class: 'rd-qv-title', text: d.title.trim() }),
        d.seller.trim() ? el('p', { class: 'rd-qv-seller', text: d.seller.trim() }) : null,
        d.stock ? d.stock.cloneNode(true) : null,
        d.price ? (function () { var p = d.price.cloneNode(true); p.className += ' rd-qv-price'; return p; })() : null,
        el('div', { class: 'rd-qv-actions' }, [addBtn, el('a', { class: 'btn btn-outline', href: d.href, text: t('details') })])
      ])
    ]);
    var close = openOverlay(box);
    box.querySelector('.rd-close').addEventListener('click', close);
    addBtn.addEventListener('click', function () {
      if (d.add) { lastAdded = d; d.add.click(); }
      close();
    });
  }
  function decorateCards(root) {
    (root || doc).querySelectorAll('.product-card .product-media').forEach(function (m) {
      if (m.querySelector('.rd-qv-btn')) return;
      var card = m.closest('.product-card');
      m.appendChild(el('button', {
        type: 'button', class: 'rd-qv-btn', text: t('quick'),
        onclick: function (e) { e.preventDefault(); e.stopPropagation(); quickView(card); }
      }));
    });
  }

  /* ---------- 3. mini-cart drawer ---------- */
  var lastAdded = null, drawer = null, drawerTimer = 0;
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.product-card .product-actions .btn, #add-to-cart, #buy-now');
    if (!b) return;
    var card = b.closest('.product-card');
    if (card) lastAdded = cardData(card);
    else {
      var img = doc.getElementById('product-image');
      lastAdded = { title: (doc.getElementById('product-title') || {}).textContent || '', img: img ? img.currentSrc || img.src : '' };
    }
  }, true);
  function cartCount() {
    var n = doc.querySelector('[data-cart-count]');
    return n ? parseInt(n.textContent, 10) || 0 : 0;
  }
  function closeDrawer() {
    clearTimeout(drawerTimer);
    if (drawer) { drawer.remove(); drawer = null; }
    doc.body.classList.remove('rd-drawer-open');
  }
  function showDrawer() {
    if (page === 'cart' || page === 'checkout' || !lastAdded) return;
    closeDrawer();
    var count = cartCount();
    drawer = el('aside', { class: 'rd-drawer', role: 'status', 'aria-live': 'polite', 'aria-label': t('cart') }, [
      el('div', { class: 'rd-drawer-head' }, [
        el('span', { text: t('cart') + ' · ' + count }),
        el('button', { type: 'button', class: 'rd-close', 'aria-label': t('close'), onclick: closeDrawer }, [svg(ICON_X)])
      ]),
      el('div', { class: 'rd-drawer-item' }, [
        lastAdded.img ? el('img', { src: lastAdded.img, alt: '' }) : null,
        el('div', {}, [el('span', { class: 'rd-drawer-ok', text: '✓ ' + t('added') }), el('strong', { text: (lastAdded.title || '').trim() })])
      ]),
      el('div', { class: 'rd-drawer-actions' }, [
        el('button', { type: 'button', class: 'btn btn-outline', text: t('keepShopping'), onclick: closeDrawer }),
        el('a', { class: 'btn btn-primary', href: 'cart.html', text: t('goCart') })
      ])
    ]);
    drawer.addEventListener('mouseenter', function () { clearTimeout(drawerTimer); });
    drawer.addEventListener('mouseleave', function () { drawerTimer = setTimeout(closeDrawer, 2500); });
    doc.body.appendChild(drawer);
    doc.body.classList.add('rd-drawer-open');
    drawerTimer = setTimeout(closeDrawer, 6000);
  }
  whenReady('[data-cart-count]', function (badge) {
    var prev = cartCount();
    new MutationObserver(function () {
      var now = cartCount();
      if (now > prev) showDrawer();
      prev = now;
    }).observe(badge, { childList: true, characterData: true, subtree: true });
  });

  /* ---------- 4. search suggestions ---------- */
  whenReady('#header-query', function (input) {
    var form = input.closest('form');
    if (!form) return;
    var box = null, hideTimer = 0;
    input.setAttribute('autocomplete', 'off');
    function hide() { if (box) { box.remove(); box = null; input.setAttribute('aria-expanded', 'false'); } }
    function mark(text, q) {
      var frag = doc.createDocumentFragment();
      var i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
      if (i < 0) { frag.appendChild(doc.createTextNode(text)); return frag; }
      frag.appendChild(doc.createTextNode(text.slice(0, i)));
      frag.appendChild(el('mark', { text: text.slice(i, i + q.length) }));
      frag.appendChild(doc.createTextNode(text.slice(i + q.length)));
      return frag;
    }
    function render() {
      var q = input.value.trim();
      var db = readDb();
      var products = (db.products || []).filter(function (p) { return !p.status || p.status === 'active'; });
      var cats = [];
      doc.querySelectorAll('.cat-panel a[href*="category="]').forEach(function (a) { cats.push({ href: a.getAttribute('href'), name: a.textContent.trim() }); });
      if (!cats.length && db.categories) (db.categories || []).forEach(function (c) { cats.push({ href: 'catalog.html?category=' + encodeURIComponent(c.id || c.slug || ''), name: label(c) }); });
      var ql = q.toLowerCase();
      var catHits = (q ? cats.filter(function (c) { return c.name.toLowerCase().indexOf(ql) >= 0; }) : cats).slice(0, 6);
      var prodHits;
      var prodHead = t('products');
      if (q) {
        prodHits = products.filter(function (p) {
          return (p.title || '').toLowerCase().indexOf(ql) >= 0 || (p.brand || '').toLowerCase().indexOf(ql) >= 0;
        }).slice(0, 5).map(function (p) { return { href: 'product.html?id=' + encodeURIComponent(p.id), title: p.title, img: p.image, price: money(p.price) }; });
      } else {
        prodHits = recentList().slice(0, 5);
        prodHead = t('recent');
        if (!prodHits.length) {
          prodHead = t('products');
          prodHits = products.filter(function (p) { return p.featured; }).slice(0, 5).map(function (p) { return { href: 'product.html?id=' + encodeURIComponent(p.id), title: p.title, img: p.image, price: money(p.price) }; });
        }
      }
      if (!box) {
        box = el('div', { class: 'rd-suggest', id: 'rd-suggest' });
        box.addEventListener('mousedown', function (e) { e.preventDefault(); });
        form.appendChild(box);
        input.setAttribute('aria-controls', 'rd-suggest');
        input.setAttribute('aria-expanded', 'true');
      }
      box.textContent = '';
      var c1 = el('div', { class: 'rd-suggest-col' }, [el('span', { class: 'rd-suggest-h', text: t('categories') })]);
      catHits.forEach(function (c) { var a = el('a', { href: c.href }); a.appendChild(el('span', { class: 'rd-s-name' }, [mark(c.name, q)])); c1.appendChild(a); });
      var showCats = catHits.length > 0;
      box.style.gridTemplateColumns = showCats ? '' : '1fr';
      var c2 = el('div', { class: 'rd-suggest-col' }, [el('span', { class: 'rd-suggest-h', text: prodHead })]);
      prodHits.forEach(function (p) {
        c2.appendChild(el('a', { href: p.href }, [
          p.img ? el('img', { src: p.img, alt: '' }) : null,
          el('span', { class: 'rd-s-name' }, [mark(p.title || '', q)]),
          p.price ? el('span', { class: 'rd-s-price', text: p.price }) : null
        ]));
      });
      if (!prodHits.length) c2.appendChild(el('span', { class: 'rd-suggest-empty', text: t('noMatch') }));
      if (showCats) box.appendChild(c1);
      box.appendChild(c2);
    }
    input.addEventListener('focus', function () { clearTimeout(hideTimer); render(); });
    input.addEventListener('input', render);
    doc.addEventListener('pointerdown', function (e) { if (box && !form.contains(e.target)) hide(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowDown' && box) { var a = box.querySelector('a'); if (a) { e.preventDefault(); a.focus(); } }
    });
    form.addEventListener('focusout', function (e) { if (!form.contains(e.relatedTarget)) hideTimer = setTimeout(hide, 120); });
    form.addEventListener('focusin', function () { clearTimeout(hideTimer); });
    form.addEventListener('keydown', function (e) {
      if (!box || !box.contains(doc.activeElement)) return;
      var links = [].slice.call(box.querySelectorAll('a'));
      var i = links.indexOf(doc.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0]).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) input.focus(); else links[i - 1].focus(); }
      if (e.key === 'Escape') { input.focus(); hide(); }
    });
  });

  /* ---------- 5. recently viewed ---------- */
  var RKEY = 'madloba.recent.v1';
  function recentList() { try { return JSON.parse(localStorage.getItem(RKEY)) || []; } catch (e) { return []; } }
  function saveRecent(list) { try { localStorage.setItem(RKEY, JSON.stringify(list.slice(0, 12))); } catch (e) {} }
  function recordProduct() {
    var id = new URLSearchParams(location.search).get('id');
    if (!id) return;
    whenReady('#product-title', function () {
      setTimeout(function () {
        var title = (doc.getElementById('product-title') || {}).textContent || '';
        if (!title.trim()) return;
        var img = doc.getElementById('product-image');
        var price = (doc.getElementById('product-price') || {}).textContent || '';
        var href = 'product.html?id=' + encodeURIComponent(id);
        var list = recentList().filter(function (r) { return r.href !== href; });
        list.unshift({ href: href, title: title.trim(), img: img ? img.getAttribute('src') : '', price: price.trim() });
        saveRecent(list);
      }, 400);
    });
  }
  function renderRecent(after) {
    var here = 'product.html?id=' + encodeURIComponent(new URLSearchParams(location.search).get('id') || '');
    var list = recentList().filter(function (r) { return r.href !== here; }).slice(0, 8);
    if (!list.length || doc.querySelector('.rd-recent')) return;
    var sec = el('section', { class: 'container rd-recent', 'aria-labelledby': 'rd-recent-h' }, [
      el('div', { class: 'rd-recent-head' }, [
        el('div', {}, [el('h2', { id: 'rd-recent-h', text: t('recent') }), el('p', { class: 'muted small', text: t('recentNote') })]),
        el('button', { type: 'button', text: t('clearRecent'), onclick: function () { saveRecent([]); sec.remove(); } })
      ]),
      el('div', { class: 'rd-recent-list' }, list.map(function (r) {
        return el('a', { href: r.href }, [
          r.img ? el('img', { src: r.img, alt: '' }) : null,
          el('span', {}, [el('strong', { text: r.title }), r.price ? el('em', { text: r.price }) : null])
        ]);
      }))
    ]);
    after.parentNode.insertBefore(sec, after.nextSibling);
  }

  /* ---------- 6. catalog: view toggle + chips ---------- */
  function setupCatalog() {
    whenReady('.results-bar', function (bar) {
      var grid = doc.getElementById('product-grid');
      if (!grid) return;
      var VKEY = 'madloba.catalogView';
      var view = 'grid';
      try { view = localStorage.getItem(VKEY) || 'grid'; } catch (e) {}
      var gBtn = el('button', { type: 'button', 'aria-label': t('grid'), title: t('grid') }, [svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"></rect><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"></rect><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"></rect><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"></rect>', 16)]);
      var lBtn = el('button', { type: 'button', 'aria-label': t('list'), title: t('list') }, [svg('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"></path>', 16)]);
      function apply(v) {
        view = v;
        grid.classList.toggle('rd-list', v === 'list');
        gBtn.setAttribute('aria-pressed', v === 'grid' ? 'true' : 'false');
        lBtn.setAttribute('aria-pressed', v === 'list' ? 'true' : 'false');
        try { localStorage.setItem(VKEY, v); } catch (e) {}
      }
      gBtn.addEventListener('click', function () { apply('grid'); });
      lBtn.addEventListener('click', function () { apply('list'); });
      var sort = bar.querySelector('.sort');
      var wrap = el('div', { class: 'rd-view', role: 'group', 'aria-label': t('grid') + ' / ' + t('list') }, [gBtn, lBtn]);
      if (sort) sort.parentNode.insertBefore(wrap, sort.nextSibling); else bar.appendChild(wrap);
      apply(view);

      var chips = el('div', { class: 'rd-chips', 'aria-live': 'polite' });
      bar.parentNode.insertBefore(chips, bar.nextSibling);
      function fire(n) { n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }
      function selText(s) {
        var o = s.options[s.selectedIndex];
        var txt = o ? o.textContent.trim() : '';
        var parts = txt.split(' — ');
        return parts.length > 1 ? parts[parts.length - 1] : txt;
      }
      function fieldLabel(n) {
        var f = n.closest('.filter-field');
        var l = f && f.querySelector('label');
        return l ? l.textContent.trim().replace(/[:：]\s*$/, '') : '';
      }
      function chip(text, onRemove) {
        return el('button', { type: 'button', class: 'rd-chip', 'aria-label': t('remove') + ': ' + text, onclick: onRemove }, [text, el('span', {}, [svg(ICON_X, 11)])]);
      }
      function renderChips() {
        chips.textContent = '';
        var list = [];
        var q = doc.getElementById('filter-q');
        if (q && q.value.trim()) list.push(chip('“' + q.value.trim() + '”', function () { q.value = ''; fire(q); }));
        ['filter-category', 'filter-brand', 'filter-condition'].forEach(function (id) {
          var s = doc.getElementById(id);
          if (s && s.value) list.push(chip(selText(s), function () { s.value = ''; if (s.value) s.selectedIndex = 0; fire(s); }));
        });
        var mn = doc.getElementById('filter-min'), mx = doc.getElementById('filter-max');
        if ((mn && mn.value) || (mx && mx.value)) {
          var txt = (mn && mn.value ? mn.value : '0') + '–' + (mx && mx.value ? mx.value : '∞') + ' ₾';
          list.push(chip(txt, function () { if (mn) { mn.value = ''; fire(mn); } if (mx) { mx.value = ''; fire(mx); } }));
        }
        var st = doc.getElementById('filter-stock');
        if (st && st.checked) {
          var stl = st.parentNode.textContent.trim();
          list.push(chip(stl, function () { st.checked = false; fire(st); }));
        }
        list.forEach(function (c) { chips.appendChild(c); });
        if (list.length > 1) {
          var reset = doc.getElementById('filters-reset');
          if (reset) chips.appendChild(el('button', { type: 'button', class: 'rd-chip rd-chip-clear', text: t('clearAll'), onclick: function () { reset.click(); } }));
        }
      }
      var filters = doc.querySelector('.filters');
      if (filters) {
        filters.addEventListener('input', function () { setTimeout(renderChips, 0); });
        filters.addEventListener('change', function () { setTimeout(renderChips, 0); });
        filters.addEventListener('click', function () { setTimeout(renderChips, 0); });
      }
      var summary = doc.getElementById('results-summary');
      if (summary) new MutationObserver(renderChips).observe(summary, { childList: true, characterData: true, subtree: true });
      renderChips();
    });
  }

  /* ---------- 7. product page: sticky buy bar ---------- */
  function setupBuyBar() {
    whenReady('#add-to-cart', function (add) {
      if (!('IntersectionObserver' in window)) return;
      var bar = null;
      function build() {
        var img = doc.getElementById('product-image');
        var price = doc.getElementById('product-price');
        var btn = el('button', { type: 'button', class: 'btn btn-primary', onclick: function () { add.click(); } }, [add.textContent.trim() || t('addCart')]);
        bar = el('div', { class: 'rd-buybar', 'aria-hidden': 'true' }, [
          img ? el('img', { src: img.currentSrc || img.src, alt: '' }) : null,
          el('span', { class: 'rd-buybar-title', text: ((doc.getElementById('product-title') || {}).textContent || '').trim() }),
          el('span', { class: 'rd-buybar-price', text: price ? price.textContent.trim() : '' }),
          btn
        ]);
        btn.tabIndex = -1;
        doc.body.appendChild(bar);
      }
      var panel = add.closest('.buy-panel') || add;
      new IntersectionObserver(function (entries) {
        var hidden = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
        if (hidden && !add.disabled) {
          if (!bar) build();
          else {
            var p = doc.getElementById('product-price');
            bar.querySelector('.rd-buybar-price').textContent = p ? p.textContent.trim() : '';
          }
          bar.classList.add('is-on'); bar.setAttribute('aria-hidden', 'false'); bar.querySelector('button').tabIndex = 0;
          doc.body.classList.add('rd-has-buybar');
        } else if (bar) {
          bar.classList.remove('is-on'); bar.setAttribute('aria-hidden', 'true'); bar.querySelector('button').tabIndex = -1;
          doc.body.classList.remove('rd-has-buybar');
        }
      }).observe(panel);
    });
  }

  /* ---------- 8. design layout pieces ---------- */
  var L = function (ka, en, ru) { return LI === 1 ? en : LI === 2 ? ru : ka; };

  function headerScroll() {
    whenReady('.site-header', function (h) {
      var on = false;
      function check() {
        var s = (window.scrollY || 0) > 12;
        if (s !== on) { on = s; h.classList.toggle('rd-scrolled', s); }
      }
      window.addEventListener('scroll', check, { passive: true });
      check();
    });
  }

  function tabBar() {
    if (doc.querySelector('.rd-tabbar')) return;
    var items = [
      ['index.html', L('მთავარი', 'Home', 'Главная'), '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"></path>', page === 'home'],
      ['catalog.html', L('კატალოგი', 'Catalog', 'Каталог'), '<rect x="3.5" y="3.5" width="7" height="7" rx="2"></rect><rect x="13.5" y="3.5" width="7" height="7" rx="2"></rect><rect x="3.5" y="13.5" width="7" height="7" rx="2"></rect><rect x="13.5" y="13.5" width="7" height="7" rx="2"></rect>', page === 'catalog' && !/view=favorites/.test(location.search)],
      ['catalog.html?view=favorites', L('რჩეული', 'Favorites', 'Избранное'), '<path d="M12 20.4S3.6 15.2 3.6 9.4A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.4 3.3c0 5.8-8.4 11-8.4 11Z"></path>', /view=favorites/.test(location.search)],
      ['account.html', L('ანგარიში', 'Account', 'Профиль'), '<path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"></path><circle cx="12" cy="7" r="4"></circle>', page === 'account']
    ];
    var nav = el('nav', { class: 'rd-tabbar', 'aria-label': L('მთავარი მენიუ', 'Main menu', 'Главное меню') });
    items.forEach(function (it) {
      var a = el('a', { href: it[0] }, [svg(it[2], 20), it[1]]);
      if (it[3]) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    doc.body.appendChild(nav);
  }

  var CAT_PHOTO = {
    electronics: 'images/shop-tech.jpg', food: 'images/shop-wine.jpg', home: 'images/shop-ceramics.jpg',
    handmade: 'images/shop-jewelry.jpg', garden: 'images/shop-florist.jpg', gourmet: 'images/shop-pantry.jpg'
  };
  function catPhotos(root) {
    root.querySelectorAll('.cat-tile').forEach(function (tile) {
      var icon = tile.querySelector('.cat-icon');
      if (!icon || icon.classList.contains('rd-photo') || icon.classList.contains('rd-checked')) return;
      icon.classList.add('rd-checked');
      var m = (tile.getAttribute('href') || '').match(/category=([^&]+)/);
      var src = m && CAT_PHOTO[decodeURIComponent(m[1])];
      if (!src) return;
      icon.classList.add('rd-photo');
      icon.textContent = '';
      icon.appendChild(el('img', { src: src, alt: '', loading: 'lazy' }));
    });
  }
  function eyebrow(section, text) {
    var head = section && section.querySelector('.section-head > div');
    if (!head || head.querySelector('.rd-eyebrow')) return;
    head.insertBefore(el('span', { class: 'rd-eyebrow', text: text }), head.firstChild);
  }
  function findCat(label) {
    var cats = readDb().categories || [];
    for (var i = 0; i < cats.length; i++) if (cats[i].label === label) return cats[i].id;
    return '';
  }
  function setupHome() {
    var copy = doc.querySelector('.hero-copy');
    if (copy && !copy.querySelector('.rd-hero-chip')) copy.insertBefore(el('span', { class: 'rd-hero-chip', text: L('ქართული მარკეტპლეისი', 'Georgian marketplace', 'Грузинский маркетплейс') }), copy.firstChild);

    var grid = doc.getElementById('category-grid');
    if (grid) {
      eyebrow(grid.closest('section'), L('კატეგორიები', 'Categories', 'Категории'));
      catPhotos(grid);
      new MutationObserver(function () { catPhotos(grid); }).observe(grid, { childList: true });
    }
    [['featured-grid', L('რჩეული', 'Featured', 'Избранное')], ['new-grid', L('სიახლე', 'New', 'Новинки')], ['popular-grid', L('პოპულარული', 'Popular', 'Популярное')]].forEach(function (p) {
      var g = doc.getElementById(p[0]);
      if (g) eyebrow(g.closest('section'), p[1]);
    });

    var offers = doc.getElementById('offers');
    if (offers && !offers.querySelector('.rd-mosaic')) {
      var head = offers.querySelector('.section-head');
      var title = head ? (head.querySelector('h2') || {}).textContent || '' : '';
      var sub = head ? (head.querySelector('p') || {}).textContent || '' : '';
      var link = head && head.querySelector('a');
      var gourmet = findCat('გურმანული პროდუქტები') || 'gourmet';
      var decor = findCat('დეკორი და ტექსტილი') || 'home';
      var mosaic = el('div', { class: 'rd-mosaic' }, [
        el('a', { class: 'rd-m-big', href: link ? link.getAttribute('href') : 'catalog.html?offers=1' }, [
          el('img', { src: 'images/shop-jewelry.jpg', alt: '', loading: 'lazy' }),
          el('span', { class: 'rd-m-text' }, [
            el('span', { class: 'rd-m-eyebrow', text: L('აქციები', 'Offers', 'Акции') }),
            el('span', { class: 'rd-m-title', text: title.trim() }),
            el('span', { class: 'rd-m-sub', text: sub.trim() }),
            el('span', { class: 'rd-m-cta', text: (link ? link.textContent.trim() : '') + ' →' })
          ])
        ]),
        el('div', { class: 'rd-mosaic-col' }, [
          el('a', { class: 'rd-m-small', href: 'catalog.html?category=' + encodeURIComponent(gourmet) }, [
            el('img', { src: 'images/shop-pantry.jpg', alt: '', loading: 'lazy' }),
            el('span', { class: 'rd-m-text', text: L('გურმანული პროდუქტები', 'Gourmet products', 'Деликатесы') })
          ]),
          el('a', { class: 'rd-m-small', href: 'catalog.html?category=' + encodeURIComponent(decor) }, [
            el('img', { src: 'images/shop-ceramics.jpg', alt: '', loading: 'lazy' }),
            el('span', { class: 'rd-m-text', text: L('დეკორი და ტექსტილი', 'Decor and textiles', 'Декор и текстиль') })
          ])
        ])
      ]);
      if (head) { head.style.display = 'none'; head.parentNode.insertBefore(mosaic, head.nextSibling); }
      else offers.insertBefore(mosaic, offers.firstChild);
    }

    var band = doc.querySelector('.seller-band');
    if (band && !doc.querySelector('.rd-how')) {
      var steps = [
        ['01', L('აირჩიე', 'Choose', 'Выберите'), L('დაათვალიერე სხვადასხვა გამყიდველის პროდუქტები და დაამატე ერთ კალათაში.', 'Browse products from different sellers and add them to one cart.', 'Просматривайте товары разных продавцов и добавляйте их в одну корзину.')],
        ['02', L('გადაიხადე', 'Pay', 'Оплатите'), L('ერთი გადახდა ქართულ ლარში — ყველა მაღაზიისთვის ერთად.', 'One payment in Georgian lari — for all shops at once.', 'Одна оплата в грузинских лари — сразу за все магазины.')],
        ['03', L('მიიღე', 'Receive', 'Получите'), L('თვალი ადევნე შეკვეთის სტატუსს და მიიღე მიწოდება მთელ საქართველოში.', 'Track your order status and get delivery across Georgia.', 'Следите за статусом заказа и получайте доставку по всей Грузии.')]
      ];
      var how = el('section', { class: 'container section', id: 'how' }, [
        el('div', { class: 'rd-how' }, [
          el('div', {}, [el('span', { class: 'rd-eyebrow', text: L('როგორ მუშაობს', 'How it works', 'Как это работает') }), el('h2', { text: L('სამი ნაბიჯი შენს შეკვეთამდე', 'Three steps to your order', 'Три шага до заказа') })]),
          el('div', { class: 'rd-how-steps' }, steps.map(function (s) {
            return el('div', { class: 'rd-how-step' }, [el('b', { text: s[0] }), el('h3', { text: s[1] }), el('p', { text: s[2] })]);
          }))
        ])
      ]);
      var bandSection = band.closest('section');
      bandSection.parentNode.insertBefore(how, bandSection);
    }
  }

  function setupPriceChips() {
    var mn = doc.getElementById('filter-min'), mx = doc.getElementById('filter-max');
    if (!mn || !mx || doc.querySelector('.rd-price-chips')) return;
    var range = mn.closest('.price-range');
    var ranges = [['', '', L('ყველა', 'All', 'Все')], ['0', '50', '0–50'], ['50', '100', '50–100'], ['100', '200', '100–200'], ['200', '', '200+']];
    var box = el('div', { class: 'rd-price-chips', role: 'group' });
    function fire(n) { n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }
    function sync() {
      [].forEach.call(box.children, function (b, i) {
        var r = ranges[i];
        b.setAttribute('aria-pressed', (mn.value || '') === r[0] && (mx.value || '') === r[1] ? 'true' : 'false');
      });
    }
    ranges.forEach(function (r) {
      box.appendChild(el('button', { type: 'button', text: r[2], onclick: function () { mn.value = r[0]; mx.value = r[1]; fire(mn); fire(mx); sync(); } }));
    });
    range.parentNode.insertBefore(box, range);
    var f = range.closest('.filter-field');
    if (f) f.setAttribute('role', 'group');
    mn.addEventListener('input', sync); mx.addEventListener('input', sync);
    var reset = doc.getElementById('filters-reset');
    if (reset) reset.addEventListener('click', function () { setTimeout(sync, 0); });
    sync();
  }

  function setupProductLayout() {
    whenReady('#product-price', function () {
      var tries = 0;
      (function wait() {
        var price = doc.getElementById('product-price');
        if ((!price || !price.textContent.trim()) && tries++ < 40) return setTimeout(wait, 100);
        build();
      })();
    });
    function num(n) { return n ? parseFloat(String(n.textContent).replace(/[^\d.,]/g, '').replace(',', '.')) : NaN; }
    function build() {
      // savings badge
      var p = doc.getElementById('product-price'), o = doc.getElementById('product-old-price');
      var pv = num(p), ov = num(o);
      if (o && !o.hidden && ov > pv && !doc.querySelector('.rd-save')) {
        o.parentNode.appendChild(el('span', { class: 'rd-save', text: L('დაზოგე ', 'Save ', 'Экономия ') + (Math.round((ov - pv) * 100) / 100) + ' ₾' }));
      }
      // gallery with crops of the product photo
      var media = doc.querySelector('.detail-media');
      var img = doc.getElementById('product-image');
      if (media && img && !doc.querySelector('.rd-gallery')) {
        var crops = ['50% 50%', '15% 60%', '85% 40%', '50% 90%'];
        var gallery = el('div', { class: 'rd-gallery' });
        var thumbs = el('div', { class: 'rd-thumbs' });
        var counter = el('span', { class: 'rd-counter', text: '01 / 04' });
        crops.forEach(function (c, i) {
          var b = el('button', { type: 'button', 'aria-label': L('ფოტო ', 'Photo ', 'Фото ') + (i + 1), 'aria-pressed': i === 0 ? 'true' : 'false' }, [el('img', { src: img.getAttribute('src'), alt: '' })]);
          b.querySelector('img').style.objectPosition = c;
          b.addEventListener('click', function () {
            img.style.objectPosition = c;
            counter.textContent = '0' + (i + 1) + ' / 04';
            [].forEach.call(thumbs.children, function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
          });
          thumbs.appendChild(b);
        });
        media.parentNode.insertBefore(gallery, media);
        gallery.appendChild(thumbs);
        gallery.appendChild(media);
        media.appendChild(counter);
      }
      // three info tiles under the seller box
      var seller = doc.getElementById('seller-box');
      if (seller && !doc.querySelector('.rd-tiles')) {
        var tiles = [
          ['<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"></path><circle cx="7" cy="18" r="1.6"></circle><circle cx="17" cy="18" r="1.6"></circle>', L('მიწოდება', 'Delivery', 'Доставка'), L('მთელ საქართველოში', 'Across Georgia', 'По всей Грузии')],
          ['<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"></path>', L('დაბრუნება', 'Returns', 'Возврат'), L('წესების მიხედვით', 'Per the rules', 'По правилам')],
          ['<path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6Z"></path><path d="m9 12 2 2 4-4"></path>', L('გადახდა', 'Payment', 'Оплата'), L('ქართულ ლარში', 'In Georgian lari', 'В грузинских лари')]
        ];
        seller.parentNode.insertBefore(el('div', { class: 'rd-tiles' }, tiles.map(function (x) {
          return el('div', {}, [svg(x[0], 20), el('strong', { text: x[1] }), el('span', { text: x[2] })]);
        })), seller.nextSibling);
      }
      // description / specs / delivery as tabs
      var copy = doc.querySelector('.detail-copy');
      var layout = doc.querySelector('.detail-layout');
      if (copy && layout && !doc.querySelector('.rd-tabs')) {
        var cards = [].slice.call(copy.querySelectorAll(':scope > .form-card'));
        if (cards.length) {
          var tabs = el('section', { class: 'rd-glass rd-tabs' });
          var list = el('div', { class: 'rd-tablist', role: 'tablist' });
          tabs.appendChild(list);
          cards.forEach(function (card, i) {
            var h = card.querySelector('h2');
            var id = 'rd-tab-' + i;
            card.id = card.id || 'rd-panel-' + i;
            card.setAttribute('role', 'tabpanel');
            card.setAttribute('aria-labelledby', id);
            var b = el('button', { type: 'button', role: 'tab', id: id, 'aria-controls': card.id, 'aria-selected': i === 0 ? 'true' : 'false' }, [el('b', { text: '0' + (i + 1) }), h ? h.textContent.trim() : '']);
            b.tabIndex = i === 0 ? 0 : -1;
            b.addEventListener('click', function () { select(i); });
            b.addEventListener('keydown', function (e) {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault();
                var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length;
                select(n); list.children[n].focus();
              }
            });
            list.appendChild(b);
            card.hidden = i !== 0;
            tabs.appendChild(card);
          });
          function select(n) {
            cards.forEach(function (c, j) {
              c.hidden = j !== n;
              list.children[j].setAttribute('aria-selected', j === n ? 'true' : 'false');
              list.children[j].tabIndex = j === n ? 0 : -1;
            });
          }
          layout.parentNode.insertBefore(tabs, layout.nextSibling);
        }
      }
    }
  }

  function setupCartSteps() {
    var head = doc.querySelector('.page-head');
    if (!head || head.querySelector('.rd-steps')) return;
    var active = page === 'checkout' ? 1 : 0;
    var names = [L('კალათა', 'Cart', 'Корзина'), L('მიწოდება', 'Delivery', 'Доставка'), L('გადახდა', 'Payment', 'Оплата')];
    var ol = el('ol', { class: 'rd-steps', 'aria-label': L('შეკვეთის ეტაპები', 'Order steps', 'Этапы заказа') }, names.map(function (n, i) {
      var li = el('li', { class: i === active ? 'is-on' : '' }, [el('b', { text: '0' + (i + 1) }), ' ' + n]);
      if (i === active) li.setAttribute('aria-current', 'step');
      return li;
    }));
    var crumbs = head.querySelector('.breadcrumbs');
    head.insertBefore(ol, crumbs ? crumbs.nextSibling : head.firstChild);
    var summary = doc.getElementById('cart-summary');
    if (summary && !summary.querySelector('.rd-trust')) {
      summary.appendChild(el('ul', { class: 'rd-trust' }, [
        el('li', { text: L('ერთი კალათა — უამრავი პროდუქტი', 'One cart — many products', 'Одна корзина — много товаров') }),
        el('li', { text: L('შეკვეთის სტატუსი და ისტორია', 'Order status and history', 'Статус и история заказов') }),
        el('li', { text: L('გადამოწმებული გამყიდველები', 'Verified sellers', 'Проверенные продавцы') })
      ]));
    }
  }

  /* ---------- wire up ---------- */
  function start() {
    // dark theme only: keep it dark even if something tries to switch it
    var root = doc.documentElement;
    new MutationObserver(function () { if (root.dataset.theme !== 'dark') root.dataset.theme = 'dark'; }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    whenReady('[data-theme-toggle]', function (btn) { btn.remove(); });
    headerScroll();
    tabBar();
    if (page === 'home') setupHome();
    if (page === 'catalog') setupPriceChips();
    if (page === 'product') setupProductLayout();
    if (page === 'cart' || page === 'checkout') setupCartSteps();
    decorateCards();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].addedNodes.length) { decorateCards(); break; }
      }
    }).observe(doc.getElementById('main') || doc.body, { childList: true, subtree: true });

    if (page === 'product') { recordProduct(); setupBuyBar(); whenReady('#related-grid', function () { var s = doc.getElementById('related-grid').closest('section'); if (s) renderRecent(s); }); }
    if (page === 'catalog') { setupCatalog(); var lay = doc.querySelector('.catalog-layout'); if (lay) renderRecent(lay); }
    if (page === 'home') {
      var sections = doc.querySelectorAll('#main > section.section-panel');
      if (sections.length) renderRecent(sections[sections.length - 1]);
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
