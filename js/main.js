/* ===== საერთო სკრიპტები — ყველა გვერდი იყენებს ===== */

/* ----- page-transition.js ----- */
/* Soft page transitions: fade out, then open the next page, then fade it in. */
(function () {
  var root = document.documentElement;
  var body = document.body;
  if (!body) return;

  var leaving = false;
  var DELAY = 180;

  /* The head hides the page until the stylesheet is ready, so no raw HTML shows. */
  function reveal() {
    if (!root.classList.contains("no-fouc")) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.remove("no-fouc");
      });
    });
  }

  function reset() {
    leaving = false;
    body.classList.remove("is-leaving");
    reveal();
  }

  reveal();

  document.addEventListener("click", function (e) {
    if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return;

    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;

    e.preventDefault();
    leaving = true;
    body.classList.add("is-leaving");
    setTimeout(function () { location.href = url.href; }, DELAY);
  });

  window.addEventListener("load", reveal);
  window.addEventListener("pageshow", reset);
  window.addEventListener("pagehide", reset);
})();
;

/* ----- ui-effects.js ----- */
/* UI effects shared by every page:
   1. soft animations for the header buttons (theme, language, favourites, cart, account)
   2. custom tooltips that replace the browser's plain title box */

/* ---------- 1. Header button animations ---------- */
;(function () {
  if (window.__madlobaMotion) return
  window.__madlobaMotion = true

  var ease = 'cubic-bezier(.34,1.56,.64,1)' // soft overshoot
  var css =
    // smooth base transitions
    '.site-header :is(.icon-btn,.lang-btn,.user-menu summary,.cat-menu summary){' +
    'transition:transform .28s ' + ease + ',background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .25s ease}' +
    '.site-header :is(.icon-btn,.lang-btn) .icon{transition:transform .45s ' + ease + '}' +
    '.site-header .user-menu .avatar{transition:transform .3s ' + ease + '}' +

    // hover (mouse only)
    '@media (hover:hover){' +
    '.site-header :is(.icon-btn,.lang-btn,.user-menu summary):hover{transform:translateY(-2px);' +
    'box-shadow:0 8px 18px -10px color-mix(in srgb,var(--brand) 70%,transparent)!important}' +
    '.site-header .cat-menu summary:hover{transform:translateY(-1px)}' +
    '.site-header .theme-btn:hover .icon{transform:rotate(40deg) scale(1.08)}' +
    '.site-header .lang-btn:hover .icon:first-child{transform:rotate(-18deg)}' +
    '.site-header .tool-fav:hover .icon{animation:mm-heartbeat 1s ease-in-out infinite}' +
    '.site-header .tool-cart:hover .icon{animation:mm-cart .7s ease-in-out}' +
    '.site-header .user-menu summary:hover .avatar{transform:scale(1.1)}' +
    '}' +

    // press feedback
    '.site-header :is(.icon-btn,.lang-btn,.user-menu summary,.cat-menu summary):active{transform:scale(.92);transition-duration:.08s}' +

    // theme icon spins in whenever the theme changes
    '.site-header .theme-btn .icon{animation:mm-theme-in .55s ' + ease + '}' +

    // badge pop when the count changes
    '.badge-count:not([hidden]){animation:mm-pop .4s ' + ease + '}' +
    '.badge-count.mm-bump{animation:mm-bump .5s ' + ease + '}' +

    '@keyframes mm-heartbeat{0%,100%{transform:scale(1)}15%{transform:scale(1.22)}30%{transform:scale(.96)}45%{transform:scale(1.14)}60%{transform:scale(1)}}' +
    '@keyframes mm-cart{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-2px) rotate(-8deg)}55%{transform:translateX(3px) rotate(5deg)}80%{transform:translateX(-1px) rotate(-2deg)}}' +
    '@keyframes mm-theme-in{from{transform:rotate(-120deg) scale(.4);opacity:0}to{transform:none;opacity:1}}' +
    '@keyframes mm-pop{from{transform:scale(0)}to{transform:scale(1)}}' +
    '@keyframes mm-bump{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}' +

    // "Reduce motion" on: keep the soft lift, colour and fade, drop the spinning, wiggling and looping
    '@media (prefers-reduced-motion:reduce){' +
    '.site-header :is(.icon-btn,.lang-btn) .icon{animation:none!important;transform:none!important}' +
    '.badge-count.mm-bump,.badge-count:not([hidden]){animation:none!important}' +
    '}' +
    '@keyframes mm-fade{from{opacity:0}to{opacity:1}}'

  var style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)

  // Re-run the bump animation when a cart/favourite count changes.
  var last = new WeakMap()
  function bump(el) {
    var v = el.textContent
    if (last.has(el) && last.get(el) !== v && !el.hidden) {
      el.classList.remove('mm-bump')
      void el.offsetWidth
      el.classList.add('mm-bump')
    }
    last.set(el, v)
  }
  function scan() {
    document.querySelectorAll('[data-cart-count],[data-fav-count]').forEach(bump)
  }
  var queued = false
  function queueScan() {
    if (queued) return
    queued = true
    requestAnimationFrame(function () {
      queued = false
      scan()
    })
  }
  function start() {
    scan()
    new MutationObserver(queueScan).observe(document.body, { childList: true, subtree: true, characterData: true })
  }
  if (document.body) start()
  else document.addEventListener('DOMContentLoaded', start)
})()

/* ---------- 2. Custom tooltips ---------- */
;(function () {
  if (window.__madlobaTooltip) return
  window.__madlobaTooltip = true

  var css =
    '.mm-tip{position:fixed;z-index:9999;top:0;left:0;max-width:min(260px,calc(100vw - 16px));' +
    'padding:8px 13px;border-radius:11px;font:600 13px/1.35 "Noto Sans Georgian",system-ui,sans-serif;letter-spacing:.01em;' +
    'color:#fff;background:linear-gradient(180deg,#1d4a33,#14321f);border:1px solid #2f6b4a;' +
    'box-shadow:0 10px 28px -8px rgba(8,30,18,.55),0 2px 6px rgba(8,30,18,.25);' +
    'pointer-events:none;opacity:0;transform:translateY(-4px) scale(.96);' +
    'transition:opacity .16s ease,transform .18s cubic-bezier(.2,.8,.25,1);white-space:normal;text-align:center}' +
    '.mm-tip.is-above{transform:translateY(4px) scale(.96)}' +
    '.mm-tip.is-visible{opacity:1;transform:none}' +
    '.mm-tip::before{content:"";position:absolute;left:var(--arrow-x,50%);width:10px;height:10px;margin-left:-5px;' +
    'background:#1d4a33;border:1px solid #2f6b4a;border-right:0;border-bottom:0;top:-6px;transform:rotate(45deg);border-radius:2px 0 0 0}' +
    '.mm-tip.is-above::before{top:auto;bottom:-6px;background:#14321f;transform:rotate(225deg)}' +
    '[data-theme=dark] .mm-tip{color:#08130c;background:linear-gradient(180deg,#78c192,#4f9a6b);border-color:#8ccba2;' +
    'box-shadow:0 12px 30px -10px rgba(0,0,0,.8),0 0 0 1px rgba(0,0,0,.25)}' +
    '[data-theme=dark] .mm-tip::before{background:#78c192;border-color:#8ccba2}' +
    '[data-theme=dark] .mm-tip.is-above::before{background:#4f9a6b}' +
    '@media (prefers-reduced-motion:reduce){.mm-tip,.mm-tip.is-above{transition:opacity .1s;transform:none}}'

  var style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)

  var tip = null
  var target = null
  var timer = 0
  var GAP = 10

  function ensureTip() {
    if (tip) return tip
    tip = document.createElement('div')
    tip.className = 'mm-tip'
    tip.id = 'mm-tip'
    tip.setAttribute('role', 'tooltip')
    document.body.appendChild(tip)
    return tip
  }

  function findTarget(node) {
    while (node && node !== document.body && node.nodeType === 1) {
      if (node.tagName === 'IFRAME') return null
      if (node.hasAttribute('title') && node.getAttribute('title').trim()) return node
      if (node.hasAttribute('data-mm-tip')) return node
      node = node.parentNode
    }
    return null
  }

  // Move title into data-mm-tip so the native box never appears.
  function claim(el) {
    var t = el.getAttribute('title')
    if (t && t.trim()) {
      el.setAttribute('data-mm-tip', t)
      if (!el.hasAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', t)
      el.removeAttribute('title')
    }
    return el.getAttribute('data-mm-tip')
  }

  function release(el) {
    if (!el) return
    var t = el.getAttribute('data-mm-tip')
    // Code elsewhere may have set a fresh title meanwhile; keep that one.
    if (t && !el.hasAttribute('title')) el.setAttribute('title', t)
    el.removeAttribute('data-mm-tip')
    el.removeAttribute('aria-describedby')
  }

  function place(el) {
    var r = el.getBoundingClientRect()
    var tw = tip.offsetWidth
    var th = tip.offsetHeight
    var vw = document.documentElement.clientWidth
    var vh = window.innerHeight
    var cx = r.left + r.width / 2
    var left = Math.max(8, Math.min(cx - tw / 2, vw - tw - 8))
    var above = r.bottom + GAP + th > vh - 8 && r.top - GAP - th > 8
    var top = above ? r.top - GAP - th : r.bottom + GAP
    tip.classList.toggle('is-above', above)
    tip.style.left = Math.round(left) + 'px'
    tip.style.top = Math.round(top) + 'px'
    tip.style.setProperty('--arrow-x', Math.round(Math.max(14, Math.min(cx - left, tw - 14))) + 'px')
  }

  function show(el) {
    if (target === el) return
    if (target) hide()
    var text = claim(el)
    if (!text) return
    target = el
    clearTimeout(timer)
    timer = setTimeout(function () {
      if (target !== el || !el.isConnected) return
      ensureTip()
      tip.textContent = el.getAttribute('data-mm-tip') || text
      tip.classList.remove('is-visible')
      place(el)
      el.setAttribute('aria-describedby', 'mm-tip')
      requestAnimationFrame(function () {
        if (target === el) tip.classList.add('is-visible')
      })
    }, 280)
  }

  function hide() {
    clearTimeout(timer)
    if (tip) tip.classList.remove('is-visible')
    release(target)
    target = null
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return
    var el = findTarget(e.target)
    if (el) show(el)
    else if (target && !target.contains(e.target)) hide()
  })
  document.addEventListener('pointerout', function (e) {
    if (!target) return
    var to = e.relatedTarget
    if (!to || !target.contains(to)) hide()
  })
  document.addEventListener('focusin', function (e) {
    var el = findTarget(e.target)
    if (el && el.matches(':focus-visible')) show(el)
  })
  document.addEventListener('focusout', function () {
    if (target) hide()
  })
  document.addEventListener('pointerdown', hide, true)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hide()
  })
  window.addEventListener('scroll', function () { if (target) hide() }, { passive: true, capture: true })
  window.addEventListener('resize', function () { if (target) hide() })
})()

/* ---------- 3. Styled dropdowns ----------
   Every <select class="select"> gets a rounded, themed menu instead of the browser's list.
   The real <select> stays in the page (hidden), so forms, validation and the site's own
   scripts keep working: picking an item sets select.value and fires "change". */
;(function () {
  if (window.__madlobaSelect) return
  window.__madlobaSelect = true

  var css =
    '.csel{position:relative;display:block;width:100%;min-width:0}' +
    '.csel.is-inline{display:inline-block;width:auto;vertical-align:middle}' +
    '.csel>select.csel-native{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;opacity:0!important;pointer-events:none!important}' +
    '.csel-trigger{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;box-sizing:border-box;padding:0 12px 0 14px;border-radius:12px;' +
    'border:1px solid var(--line);background:var(--surface-2,var(--surface));color:var(--ink);font:inherit;font-size:.9rem;font-weight:600;line-height:1.3;' +
    'cursor:pointer;text-align:left;transition:border-color .2s ease,box-shadow .2s ease,background-color .2s ease}' +
    '.csel-trigger:hover{border-color:var(--line-strong);background:var(--surface-3,var(--surface-2))}' +
    '.csel-trigger:focus-visible,.csel.is-open .csel-trigger{outline:0;border-color:var(--brand);box-shadow:0 0 0 4px color-mix(in srgb,var(--brand) 20%,transparent)}' +
    '.csel-trigger:disabled{opacity:.55;cursor:not-allowed}' +
    '.csel-trigger .csel-ico{width:17px;height:17px;flex:none;color:var(--brand)}' +
    '.csel-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.csel-chev{width:15px;height:15px;flex:none;color:var(--muted);transition:transform .25s ease}' +
    '.csel.is-open .csel-chev{transform:rotate(180deg)}' +
    '.csel--sm .csel-trigger{min-height:36px;padding:0 10px 0 12px;font-size:.82rem;gap:8px;border-radius:10px}' +
    '.csel--sm .csel-ico{width:15px;height:15px}' +

    '.csel-pop{position:fixed;z-index:1200;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:6px;' +
    'background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:16px;' +
    'box-shadow:0 24px 50px -18px rgba(0,0,0,.55),0 2px 8px rgba(0,0,0,.12);font-family:inherit;animation:csel-in .18s cubic-bezier(.2,.8,.25,1)}' +
    '.csel-pop.is-up{animation-name:csel-in-up}' +
    '.csel-search{display:flex;align-items:center;gap:8px;height:40px;flex:none;padding:0 12px;border-radius:11px;background:var(--surface-2);border:1px solid var(--line)}' +
    '.csel-search:focus-within{border-color:var(--brand)}' +
    '.csel-search svg{width:16px;height:16px;flex:none;color:var(--muted)}' +
    '.csel-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:.85rem}' +
    '.csel-search input::placeholder{color:var(--muted)}' +
    '.csel-list{overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:2px;outline:0;padding-right:2px}' +
    '.csel-list::-webkit-scrollbar{width:10px}' +
    '.csel-list::-webkit-scrollbar-thumb{background:var(--line-strong);border-radius:99px;border:3px solid var(--surface)}' +
    '.csel-list::-webkit-scrollbar-track{background:transparent}' +
    '.csel-opt{display:flex;align-items:center;gap:10px;min-height:38px;box-sizing:border-box;padding:8px 12px;border-radius:10px;' +
    'font-size:.87rem;font-weight:500;line-height:1.35;color:var(--ink-soft);cursor:pointer;user-select:none;transition:background-color .12s ease,color .12s ease}' +
    '.csel-opt>span{flex:1;min-width:0}' +
    '.csel-opt.is-active{background:var(--surface-3,var(--surface-2));color:var(--ink)}' +
    '.csel-opt[aria-selected=true]{background:var(--brand-soft);color:var(--brand-ink);font-weight:700}' +
    '.csel-opt .csel-check{width:16px;height:16px;flex:none;visibility:hidden}' +
    '.csel-opt[aria-selected=true] .csel-check{visibility:visible}' +
    '.csel-opt[aria-disabled=true]{opacity:.45;cursor:not-allowed}' +
    '.csel-opt.is-child{padding-left:30px}' +
    '.csel-opt.is-child::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--line-strong);flex:none}' +
    '.csel-opt.is-child[aria-selected=true]::before{background:var(--brand)}' +
    '.csel-group{display:flex;align-items:center;gap:10px;padding:12px 12px 4px;font-size:.84rem;font-weight:800;color:var(--ink)}' +
    '.csel-group:first-child{padding-top:6px}' +
    '.csel-group::before{content:"";width:8px;height:8px;border-radius:3px;background:var(--brand);flex:none}' +
    '.csel-empty{padding:18px 12px;text-align:center;font-size:.85rem;color:var(--muted)}' +

    '.cseg{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line)}' +
    '.cseg button{flex:1;min-height:36px;border:0;border-radius:9px;background:transparent;color:var(--ink-soft);font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;' +
    'transition:background-color .2s ease,color .2s ease,box-shadow .2s ease}' +
    '.cseg button:hover{color:var(--ink);background:var(--surface-3)}' +
    '.cseg button[aria-pressed=true]{background:var(--brand);color:var(--on-brand,#fff);box-shadow:0 4px 12px -6px var(--brand)}' +
    '.cseg button:focus-visible{outline:2px solid var(--brand);outline-offset:2px}' +

    '.check:has(#filter-stock){justify-content:space-between;flex-direction:row-reverse;font-weight:600;color:var(--ink);min-height:36px}' +
    '#filter-stock{appearance:none;-webkit-appearance:none;position:relative;width:44px!important;height:26px!important;margin:0;flex:none;border-radius:99px;' +
    'background:var(--line-strong);cursor:pointer;transition:background-color .2s ease}' +
    '#filter-stock::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .22s cubic-bezier(.34,1.56,.64,1)}' +
    '#filter-stock:checked{background:var(--brand)}' +
    '#filter-stock:checked::after{transform:translateX(18px)}' +
    '#filter-stock:focus-visible{outline:2px solid var(--brand);outline-offset:3px}' +

    '@keyframes csel-in{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}' +
    '@keyframes csel-in-up{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.csel-pop,.csel-pop.is-up{animation-name:mm-fade}.csel-chev{transition:none}}'

  var style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)

  var SVG = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
  var ICONS = {
    category: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    brand: '<path d="M3.5 12.6V4.8a1.3 1.3 0 0 1 1.3-1.3h7.8l8 8a1.3 1.3 0 0 1 0 1.8l-7 7a1.3 1.3 0 0 1-1.8 0Z"/><circle cx="8.3" cy="8.3" r="1.4"/>',
    sort: '<path d="M7 4.5v15M3.5 16 7 19.5 10.5 16"/><path d="M13.5 6.5h7M13.5 11.5h5M13.5 16.5h3"/>',
    city: '<path d="M12 21s7-5.9 7-11a7 7 0 1 0-14 0c0 5.1 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    topic: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4.5 3.5v-3.5h-.5a2 2 0 0 1-2-2Z"/>'
  }
  var CHEV = '<svg class="csel-chev" ' + SVG.replace('1.8', '2') + '><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg>'
  var CHECK = '<svg class="csel-check" ' + SVG.replace('1.8', '2.2') + '><path d="m5 12.8 4.2 4.2L19 7.4"/></svg>'
  var SEARCH = '<svg ' + SVG + '><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>'
  var SEGMENTED = { 'filter-condition': true }
  var SEARCH_LABEL = { ka: 'ძებნა…', en: 'Search…', ru: 'Поиск…' }
  var EMPTY_LABEL = { ka: 'ვერაფერი მოიძებნა', en: 'Nothing found', ru: 'Ничего не найдено' }
  var uid = 0

  function lang() {
    var l = (document.documentElement.lang || 'ka').slice(0, 2)
    return SEARCH_LABEL[l] ? l : 'ka'
  }

  function iconFor(sel) {
    var id = (sel.id || '') + ' ' + (sel.name || '')
    if (/categ/i.test(id)) return 'category'
    if (/brand/i.test(id)) return 'brand'
    if (/sort/i.test(id)) return 'sort'
    if (/city/i.test(id)) return 'city'
    if (/topic/i.test(id)) return 'topic'
    return null
  }

  function labelText(sel, saved) {
    var l = (sel.labels && sel.labels[0]) || saved
    if (!l) return ''
    var span = l.querySelector('span')
    return ((l.contains(sel) && span ? span.textContent : l.textContent) || '').trim()
  }

  // Keep the custom control in step when site code sets select.value / selectedIndex.
  var valueDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')
  var indexDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex')
  function watchValue(sel, onSet) {
    ;[['value', valueDesc], ['selectedIndex', indexDesc]].forEach(function (p) {
      Object.defineProperty(sel, p[0], {
        configurable: true,
        get: function () { return p[1].get.call(this) },
        set: function (v) { p[1].set.call(this, v); onSet() }
      })
    })
  }

  function choose(sel, index) {
    if (sel.selectedIndex === index) return
    indexDesc.set.call(sel, index)
    sel.dispatchEvent(new Event('input', { bubbles: true }))
    sel.dispatchEvent(new Event('change', { bubbles: true }))
  }

  /* ----- segmented buttons (short lists such as "all / new / used") ----- */
  function makeSegmented(sel) {
    var labelEl = sel.labels && sel.labels[0]
    var wrap = document.createElement('div')
    wrap.className = 'csel'
    var group = document.createElement('div')
    group.className = 'cseg'
    group.setAttribute('role', 'group')
    sel.parentNode.insertBefore(wrap, sel)
    wrap.appendChild(group)
    wrap.appendChild(sel)
    sel.classList.add('csel-native')
    sel.tabIndex = -1
    sel.setAttribute('aria-hidden', 'true')

    function render() {
      var lt = labelText(sel, labelEl)
      if (lt) group.setAttribute('aria-label', lt)
      group.innerHTML = ''
      Array.prototype.forEach.call(sel.options, function (o, i) {
        if (o.hidden) return
        var b = document.createElement('button')
        b.type = 'button'
        b.textContent = o.textContent
        b.disabled = o.disabled || sel.disabled
        b.setAttribute('aria-pressed', i === sel.selectedIndex ? 'true' : 'false')
        b.addEventListener('click', function () { choose(sel, i); sync() })
        group.appendChild(b)
      })
    }
    function sync() {
      var bs = group.querySelectorAll('button')
      var n = 0
      Array.prototype.forEach.call(sel.options, function (o, i) {
        if (o.hidden) return
        if (bs[n]) bs[n].setAttribute('aria-pressed', i === sel.selectedIndex ? 'true' : 'false')
        n++
      })
    }
    render()
    watchValue(sel, sync)
    sel.addEventListener('change', sync)
    new MutationObserver(render).observe(sel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'hidden'] })
    sel.addEventListener('focus', function () { var b = group.querySelector('[aria-pressed=true]') || group.querySelector('button'); if (b) b.focus() })
  }

  /* ----- dropdown menu ----- */
  var openCtl = null

  function makeDropdown(sel) {
    var labelEl = sel.labels && sel.labels[0]
    var id = ++uid
    var cs = getComputedStyle(sel)
    var parentW = sel.parentNode.clientWidth - parseFloat(getComputedStyle(sel.parentNode).paddingLeft || 0) - parseFloat(getComputedStyle(sel.parentNode).paddingRight || 0)
    var inline = sel.offsetWidth > 0 && parentW > 0 && sel.offsetWidth < parentW * 0.9
    var small = sel.offsetHeight > 0 && sel.offsetHeight < 40

    var wrap = document.createElement('span')
    wrap.className = 'csel' + (inline ? ' is-inline' : '') + (small ? ' csel--sm' : '')
    if (inline && sel.offsetWidth) wrap.style.minWidth = Math.max(sel.offsetWidth, 120) + 'px'
    var trig = document.createElement('button')
    trig.type = 'button'
    trig.className = 'csel-trigger'
    trig.id = 'csel-t' + id
    trig.setAttribute('aria-haspopup', 'listbox')
    trig.setAttribute('aria-expanded', 'false')
    var ico = iconFor(sel)
    trig.innerHTML = (ico ? '<svg class="csel-ico" ' + SVG + '>' + ICONS[ico] + '</svg>' : '') + '<span class="csel-value"></span>' + CHEV
    var valueEl = trig.querySelector('.csel-value')

    sel.parentNode.insertBefore(wrap, sel)
    wrap.appendChild(trig)
    wrap.appendChild(sel)
    sel.classList.add('csel-native')
    sel.tabIndex = -1
    sel.setAttribute('aria-hidden', 'true')
    if (cs.display === 'none') wrap.style.display = 'none'

    var pop = null, list = null, search = null, optEls = [], active = -1

    function refresh() {
      var o = sel.options[sel.selectedIndex]
      valueEl.textContent = o ? o.textContent.trim() : ''
      trig.disabled = sel.disabled
      var lt = labelText(sel, labelEl)
      trig.setAttribute('aria-label', (lt ? lt + ': ' : '') + valueEl.textContent)
      if (pop) markSelected()
    }

    function markSelected() {
      optEls.forEach(function (el) {
        el.setAttribute('aria-selected', +el.dataset.index === sel.selectedIndex ? 'true' : 'false')
      })
    }

    function buildList() {
      var q = search ? search.value.trim().toLowerCase() : ''
      list.innerHTML = ''
      optEls = []
      function addOpt(o, child, groupHit) {
        if (o.hidden) return
        var text = o.textContent.trim()
        if (q && !groupHit && text.toLowerCase().indexOf(q) < 0) return
        var el = document.createElement('div')
        el.className = 'csel-opt' + (child ? ' is-child' : '')
        el.id = 'csel-o' + id + '-' + o.index
        el.setAttribute('role', 'option')
        el.dataset.index = o.index
        el.setAttribute('aria-selected', o.index === sel.selectedIndex ? 'true' : 'false')
        if (o.disabled) el.setAttribute('aria-disabled', 'true')
        el.innerHTML = '<span></span>' + CHECK
        el.firstChild.textContent = text
        list.appendChild(el)
        optEls.push(el)
      }
      Array.prototype.forEach.call(sel.children, function (node) {
        if (node.tagName === 'OPTION') addOpt(node, false, false)
        else if (node.tagName === 'OPTGROUP') {
          var gl = (node.label || '').trim()
          var groupHit = !!q && gl.toLowerCase().indexOf(q) >= 0
          var before = optEls.length
          var head = document.createElement('div')
          head.className = 'csel-group'
          head.setAttribute('role', 'presentation')
          head.textContent = gl
          list.appendChild(head)
          Array.prototype.forEach.call(node.children, function (o) { if (o.tagName === 'OPTION') addOpt(o, true, groupHit) })
          if (optEls.length === before) list.removeChild(head)
        }
      })
      if (!optEls.length) {
        var e = document.createElement('div')
        e.className = 'csel-empty'
        e.textContent = EMPTY_LABEL[lang()]
        list.appendChild(e)
      }
      var cur = optEls.findIndex(function (el) { return el.getAttribute('aria-selected') === 'true' })
      setActive(q ? firstEnabled(0, 1) : cur >= 0 ? cur : firstEnabled(0, 1), true)
    }

    function firstEnabled(from, dir) {
      for (var i = from; i >= 0 && i < optEls.length; i += dir) {
        if (optEls[i].getAttribute('aria-disabled') !== 'true') return i
      }
      return -1
    }

    function setActive(i, center) {
      if (optEls[active]) optEls[active].classList.remove('is-active')
      active = i
      var el = optEls[i]
      var owner = search || list
      if (!el) { owner.removeAttribute('aria-activedescendant'); return }
      el.classList.add('is-active')
      owner.setAttribute('aria-activedescendant', el.id)
      if (center) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2
      else el.scrollIntoView({ block: 'nearest' })
    }

    function place() {
      var r = trig.getBoundingClientRect()
      var vw = document.documentElement.clientWidth
      var vh = window.innerHeight
      var w = Math.min(Math.max(r.width, 290), vw - 16)
      var below = vh - r.bottom - 12
      var above = r.top - 12
      var up = below < 260 && above > below
      var room = Math.max(140, (up ? above : below) - 8)
      list.style.maxHeight = Math.min(360, room - (search ? 52 : 12)) + 'px'
      pop.style.width = w + 'px'
      pop.style.left = Math.round(Math.max(8, Math.min(r.left, vw - w - 8))) + 'px'
      pop.classList.toggle('is-up', up)
      if (up) { pop.style.top = 'auto'; pop.style.bottom = Math.round(vh - r.top + 6) + 'px' }
      else { pop.style.bottom = 'auto'; pop.style.top = Math.round(r.bottom + 6) + 'px' }
    }

    function open() {
      if (sel.disabled || pop) return
      if (openCtl) openCtl.close(false)
      openCtl = ctl
      pop = document.createElement('div')
      pop.className = 'csel-pop'
      var many = sel.options.length > 8
      if (many) {
        var box = document.createElement('div')
        box.className = 'csel-search'
        box.innerHTML = SEARCH + '<input type="text" autocomplete="off" spellcheck="false">'
        search = box.querySelector('input')
        search.placeholder = SEARCH_LABEL[lang()]
        search.setAttribute('aria-label', SEARCH_LABEL[lang()])
        search.setAttribute('role', 'combobox')
        search.setAttribute('aria-expanded', 'true')
        search.setAttribute('aria-controls', 'csel-l' + id)
        search.addEventListener('input', buildList)
        pop.appendChild(box)
      }
      list = document.createElement('div')
      list.className = 'csel-list'
      list.id = 'csel-l' + id
      list.setAttribute('role', 'listbox')
      list.tabIndex = -1
      var lt = labelText(sel, labelEl)
      if (lt) list.setAttribute('aria-label', lt)
      pop.appendChild(list)
      document.body.appendChild(pop)
      pop.addEventListener('mousedown', function (e) { if (e.target !== search) e.preventDefault() })
      list.addEventListener('click', function (e) {
        var el = e.target.closest('.csel-opt')
        if (!el || el.getAttribute('aria-disabled') === 'true') return
        pick(+el.dataset.index)
      })
      list.addEventListener('mousemove', function (e) {
        var el = e.target.closest('.csel-opt')
        var i = optEls.indexOf(el)
        if (i >= 0 && i !== active) setActive(i)
      })
      pop.addEventListener('keydown', onKey)
      trig.setAttribute('aria-expanded', 'true')
      trig.setAttribute('aria-controls', list.id)
      wrap.classList.add('is-open')
      buildList()
      place()
      ;(search || list).focus({ preventScroll: true })
    }

    function close(refocus) {
      if (!pop) return
      pop.remove()
      pop = list = search = null
      optEls = []
      active = -1
      trig.setAttribute('aria-expanded', 'false')
      trig.removeAttribute('aria-controls')
      wrap.classList.remove('is-open')
      if (openCtl === ctl) openCtl = null
      if (refocus) trig.focus({ preventScroll: true })
    }

    function pick(index) {
      choose(sel, index)
      refresh()
      close(true)
    }

    function onKey(e) {
      var k = e.key
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        e.preventDefault()
        var dir = k === 'ArrowDown' ? 1 : -1
        var n = firstEnabled(active + dir, dir)
        if (n >= 0) setActive(n)
      } else if (k === 'Home' || k === 'End') {
        if (e.target === search) return
        e.preventDefault()
        setActive(k === 'Home' ? firstEnabled(0, 1) : firstEnabled(optEls.length - 1, -1))
      } else if (k === 'Enter') {
        e.preventDefault()
        if (optEls[active]) pick(+optEls[active].dataset.index)
      } else if (k === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close(true)
      } else if (k === 'Tab') {
        close(false)
        trig.focus({ preventScroll: true })
      } else if (!search && k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var ch = k.toLowerCase()
        var start = active + 1
        for (var j = 0; j < optEls.length; j++) {
          var idx = (start + j) % optEls.length
          if (optEls[idx].textContent.trim().toLowerCase().indexOf(ch) === 0) { setActive(idx); break }
        }
      }
    }

    trig.addEventListener('click', function () { pop ? close(true) : open() })
    trig.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || ((e.key === 'Enter' || e.key === ' ') && !pop)) {
        e.preventDefault()
        open()
      }
    })
    sel.addEventListener('focus', function () { trig.focus() })
    sel.addEventListener('change', refresh)
    if (sel.form) sel.form.addEventListener('reset', function () { setTimeout(refresh, 0) })
    watchValue(sel, refresh)
    new MutationObserver(function () {
      refresh()
      if (pop) buildList()
    }).observe(sel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'label', 'hidden'] })

    var ctl = { close: close, pop: function () { return pop }, wrap: wrap, place: function () { if (pop) place() } }
    refresh()
  }

  function enhance(sel) {
    if (sel.__csel || sel.multiple || sel.size > 1 || !sel.parentNode) return
    sel.__csel = true
    if (SEGMENTED[sel.id] && sel.options.length <= 4) makeSegmented(sel)
    else makeDropdown(sel)
  }

  function scan(root) {
    if (root.matches && root.matches('select.select')) enhance(root)
    if (root.querySelectorAll) root.querySelectorAll('select.select').forEach(enhance)
  }

  document.addEventListener('pointerdown', function (e) {
    if (!openCtl) return
    var p = openCtl.pop()
    if (p && p.contains(e.target)) return
    if (openCtl.wrap.contains(e.target)) return
    openCtl.close(false)
  }, true)
  window.addEventListener('scroll', function (e) {
    if (!openCtl) return
    var p = openCtl.pop()
    if (p && p.contains(e.target)) return
    openCtl.place()
  }, { passive: true, capture: true })
  window.addEventListener('resize', function () { if (openCtl) openCtl.close(false) })

  function start() {
    scan(document.body)
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n) })
      })
    }).observe(document.body, { childList: true, subtree: true })
  }
  if (document.body) start()
  else document.addEventListener('DOMContentLoaded', start)
})()
;

/* ----- redesign.js ----- */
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
    'autumn-forest.jpg': ['შემოდგომის ტყე ზემოდან', 'Luca Bravo', 'Unsplash License', 'https://unsplash.com/photos/A-fubu9QJxE', 'Unsplash'],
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
      ' · ' + c[2] + ' · ' + (c[4] || 'Wikimedia Commons')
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
    function hide() {
      if (!box) return;
      var old = box; box = null;
      input.setAttribute('aria-expanded', 'false');
      old.classList.add('rd-out'); // fade out, then remove
      setTimeout(function () { old.remove(); }, 180);
    }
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
        box = el('div', { class: 'rd-suggest rd-in', id: 'rd-suggest' }); // rd-in: items cascade in on open only
        box.addEventListener('mousedown', function (e) { e.preventDefault(); });
        form.appendChild(box);
        input.setAttribute('aria-controls', 'rd-suggest');
        input.setAttribute('aria-expanded', 'true');
      }
      else box.classList.remove('rd-in'); // typing: no re-cascade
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
    // phones: filters fold behind one button so products show without a long scroll (CSS hides them only ≤760px)
    whenReady('.filters', function (f) {
      if (f.querySelector('.rd-filter-toggle')) return;
      var btn = el('button', { type: 'button', class: 'btn btn-ghost rd-filter-toggle', 'aria-expanded': 'false', text: L('ფილტრები', 'Filters', 'Фильтры') });
      btn.addEventListener('click', function () {
        var open = f.classList.toggle('rd-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      f.insertBefore(btn, f.firstChild);
    });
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
      // cards on screen morph between layouts; no API or reduced motion = instant switch
      function switchTo(v) {
        if (v === view) return;
        var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!doc.startViewTransition || reduce) return apply(v);
        var cards = Array.prototype.filter.call(grid.children, function (c) {
          var r = c.getBoundingClientRect();
          return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
        });
        cards.forEach(function (c, i) { c.style.viewTransitionName = 'rd-card-' + i; });
        doc.startViewTransition(function () { apply(v); }).finished.finally(function () {
          cards.forEach(function (c) { c.style.viewTransitionName = ''; });
        });
      }
      gBtn.addEventListener('click', function () { switchTo('grid'); });
      lBtn.addEventListener('click', function () { switchTo('list'); });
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

  // top strip, as in the design: three phrases split by "•", no icons
  function ticker() {
    whenReady('.ticker', function (bar) {
      var track = bar.querySelector('.ticker-track');
      if (!track || track.querySelector('.rd-tick')) return;
      var words = [
        L('მიწოდება მთელ საქართველოში', 'Delivery across Georgia', 'Доставка по всей Грузии'),
        L('ერთი კალათა — უამრავი პროდუქტი', 'One cart — many products', 'Одна корзина — множество товаров'),
        L('გადამოწმებული გამყიდველები', 'Verified sellers', 'Проверенные продавцы')
      ];
      bar.setAttribute('aria-label', words.join(', '));
      track.textContent = '';
      for (var g = 0; g < 2; g++) { // two equal halves, so the -50% loop is seamless
        var group = el('div', { class: 'rd-tick' });
        for (var r = 0; r < 3; r++) words.forEach(function (w) {
          group.appendChild(el('span', { text: w }));
          group.appendChild(el('span', { text: '•' }));
        });
        track.appendChild(group);
      }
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
  // Wrap each home rail in a frame and move its prev/next arrows to the rail's sides.
  function frameRails() {
    doc.querySelectorAll('.rail-track').forEach(function (track) {
      if (track.parentNode.classList.contains('rd-rail')) return;
      var section = track.closest('section');
      var nav = section && section.querySelector('.rail-nav');
      var wrap = el('div', { class: 'rd-rail' });
      track.parentNode.insertBefore(wrap, track);
      wrap.appendChild(track);
      if (nav) wrap.appendChild(nav);
      if (section) section.classList.add('rd-framed');
    });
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
      catPhotos(grid);
      new MutationObserver(function () { catPhotos(grid); }).observe(grid, { childList: true });
    }
    frameRails();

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
          el('div', {}, [el('h2',{ text: L('სამი ნაბიჯი შენს შეკვეთამდე', 'Three steps to your order', 'Три шага до заказа') })]),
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
            cur = i;
            img.style.objectPosition = c;
            counter.textContent = '0' + (i + 1) + ' / 04';
            [].forEach.call(thumbs.children, function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
            [].forEach.call(dots.children, function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
          });
          thumbs.appendChild(b);
        });
        // phones (thumbnails hidden): swipe the photo left/right, or tap the dots
        var cur = 0;
        function go(i) { thumbs.children[(i + crops.length) % crops.length].click(); }
        var dots = el('div', { class: 'rd-dots' }, crops.map(function (c, i) {
          return el('button', { type: 'button', 'aria-label': L('ფოტო ', 'Photo ', 'Фото ') + (i + 1), 'aria-pressed': i === 0 ? 'true' : 'false', onclick: function () { go(i); } });
        }));
        var sx = 0, sy = 0;
        media.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        media.addEventListener('touchend', function (e) {
          var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
        }, { passive: true });
        media.parentNode.insertBefore(gallery, media);
        gallery.appendChild(thumbs);
        gallery.appendChild(media);
        media.appendChild(counter);
        media.appendChild(dots);
      }
      // three info tiles under the seller box
      var seller = doc.getElementById('seller-box');
      if (seller && !doc.querySelector('.rd-tiles')) {
        var tiles = [
          ['<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"></path><circle cx="7" cy="18" r="1.6"></circle><circle cx="17" cy="18" r="1.6"></circle>', L('მიწოდება', 'Delivery', 'Доставка'), L('საქართველოს მასშტაბით', 'Across Georgia', 'По всей Грузии')],
          ['<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"></path>', L('დაბრუნება', 'Returns', 'Возврат'), L('კანონით დადგენილი პირობებით', 'On terms set by law', 'На условиях, установленных законом')],
          ['<path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6Z"></path><path d="m9 12 2 2 4-4"></path>', L('გადახდა', 'Payment', 'Оплата'), L('კურიერთან, მიღებისას', 'To the courier, on receipt', 'Курьеру, при получении')]
        ];
        seller.parentNode.insertBefore(el('div', { class: 'rd-tiles' }, tiles.map(function (x) {
          return el('div', {}, [svg(x[0], 20), el('strong', { text: x[1] }), el('span', { text: x[2] })]);
        })), seller.nextSibling);
      }
      // "about the seller" card under the photo: shop info, link to the shop, other products of the same seller
      var gal = doc.querySelector('.rd-gallery');
      if (gal && !doc.querySelector('.rd-seller')) {
        var db = {}; try { db = JSON.parse(localStorage.getItem('madloba.db.v1')) || {}; } catch (e) {}
        var pid = new URLSearchParams(location.search).get('id');
        var prod = (db.products || []).filter(function (x) { return x.id === pid; })[0];
        var shop = prod && (db.sellers || []).filter(function (x) { return x.id === prod.sellerId; })[0];
        if (shop) {
          var own = (db.products || []).filter(function (x) { return x.sellerId === shop.id && x.status === 'active'; });
          var others = own.filter(function (x) { return x.id !== pid; }).slice(0, 4);
          var since = new Date(shop.createdAt).getFullYear();
          var shopUrl = 'catalog.html?seller=' + encodeURIComponent(shop.id);
          var card = el('section', { class: 'rd-glass rd-seller' }, [
            el('h2', { text: L('გამყიდველის შესახებ', 'About the seller', 'О продавце') }),
            el('div', { class: 'rd-seller-head' }, [
              el('span', { class: 'rd-seller-logo', text: shop.name.charAt(0) }),
              el('div', { class: 'rd-seller-info' }, [
                el('strong', { text: shop.name }),
                el('span', {}, [svg('<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z"></path><circle cx="12" cy="10" r="2.5"></circle>', 14), ' ' + shop.city])
              ]),
              el('a', { class: 'btn btn-outline', href: shopUrl, text: L('მაღაზიის ნახვა', 'View shop', 'Открыть магазин') })
            ]),
            el('p', { class: 'rd-seller-desc', text: L(
              'მადლობა მარკეტ.ge-ზე ' + since + ' წლიდან · ' + own.length + ' პროდუქტი.',
              'On madloba.ge since ' + since + ' · ' + own.length + ' products.',
              'На madloba.ge с ' + since + ' года · товаров: ' + own.length + '.') })
          ]);
          if (others.length) {
            card.appendChild(el('h3', { text: L('ამ გამყიდველის სხვა პროდუქტები', 'More from this seller', 'Другие товары продавца') }));
            card.appendChild(el('div', { class: 'rd-seller-products' }, others.map(function (x) {
              return el('a', { href: 'product.html?id=' + encodeURIComponent(x.id) }, [
                el('img', { src: x.image, alt: '', loading: 'lazy' }),
                el('span', { text: x.title }),
                el('strong', { text: x.price + ' ₾' })
              ]);
            })));
          }
          gal.parentNode.insertBefore(card, gal.nextSibling);
        }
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
    // logo text in Mtavruli: CSS text-transform leaves Georgian alone in Chrome, so convert the text itself (".ge" stays as is)
    whenReady('.brand .brand-word', function () {
      doc.querySelectorAll('.brand .brand-word').forEach(function (w) {
        var t = w.firstChild;
        if (t && t.nodeType === 3) t.textContent = t.textContent.toUpperCase();
      });
    });
    // the header is built by each page's bundle; add "About us" here once for all pages
    whenReady('.main-nav ul', function (ul) {
      if (ul.querySelector('a[href="about.html"]')) return;
      var a = el('a', { href: 'about.html', text: L('ჩვენს შესახებ', 'About us', 'О нас') });
      if (doc.body.getAttribute('data-doc') === 'about') a.setAttribute('aria-current', 'page');
      ul.appendChild(el('li', {}, [a]));
    });
    ticker();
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
;

/* ----- i18n-data.js ----- */
/* Extra EN/RU translation layer.
   The page scripts hold the catalogue and some labels in Georgian.
   This file translates that text in the page for "en" and "ru".
   The logo (brand) is not touched. */
(() => {
  const lang = (() => {
    try {
      return localStorage.getItem("madloba.lang") || "ka";
    } catch (error) {
      return "ka";
    }
  })();
  if (lang !== "en" && lang !== "ru") return;

  const IDX = lang === "en" ? 0 : 1;

  /* Georgian source text: "english text|русский текст" */
  const D = {
    /* ---- categories ---- */
    "ელექტრონიკა": "Electronics|Электроника",
    "ტელეფონები და აქსესუარები": "Phones and accessories|Телефоны и аксессуары",
    "კომპიუტერები": "Computers|Компьютеры",
    "ტელევიზორები და აუდიო": "TVs and audio|Телевизоры и аудио",
    "სახლი და ავეჯი": "Home and furniture|Дом и мебель",
    "ავეჯი": "Furniture|Мебель",
    "სამზარეულოს ნივთები": "Kitchenware|Кухонные товары",
    "დეკორი და ტექსტილი": "Decor and textiles|Декор и текстиль",
    "მოდა": "Fashion|Мода",
    "ტანსაცმელი": "Clothing|Одежда",
    "ფეხსაცმელი": "Shoes|Обувь",
    "ჩანთები და აქსესუარები": "Bags and accessories|Сумки и аксессуары",
    "სილამაზე და ჯანმრთელობა": "Beauty and health|Красота и здоровье",
    "მოვლა და პირადი ჰიგიენა": "Care and personal hygiene|Уход и личная гигиена",
    "სურსათი და სასმელი": "Food and drinks|Продукты и напитки",
    "გურმანული პროდუქტები": "Gourmet products|Гурманские продукты",
    "ღვინო და სასმელები": "Wine and drinks|Вино и напитки",
    "სპორტი": "Sports|Спорт",
    "სათამაშოები და ბავშვების პროდუქტები": "Toys and kids goods|Игрушки и детские товары",
    "ავტომობილები": "Cars|Автомобили",
    "მშენებლობა და რემონტი": "Construction and repair|Строительство и ремонт",
    "სახლი და ბაღი": "Home and garden|Дом и сад",
    "ხელნაკეთი პროდუქტები": "Handmade goods|Изделия ручной работы",
    "სხვა პროდუქტები": "Other products|Другие товары",
    "სხვა": "Other|Другое",

    /* ---- cities, regions ---- */
    "თბილისი": "Tbilisi|Тбилиси",
    "ბათუმი": "Batumi|Батуми",
    "ქუთაისი": "Kutaisi|Кутаиси",
    "რუსთავი": "Rustavi|Рустави",
    "ზუგდიდი": "Zugdidi|Зугдиди",
    "გორი": "Gori|Гори",
    "თელავი": "Telavi|Телави",
    "ფოთი": "Poti|Поти",
    "სამტრედია": "Samtredia|Самтредиа",
    "ოზურგეთი": "Ozurgeti|Озургети",
    "სამეგრელო": "Samegrelo|Самегрело",

    /* ---- shops ---- */
    "ქართული გემო": "Georgian Taste|Грузинский вкус",
    "თიხის სახლი": "Clay House|Глиняный дом",
    "მარანი 1834": "Marani 1834|Марани 1834",
    "ვერცხლის სახელოსნო": "Silver Workshop|Серебряная мастерская",
    "ტექ ნუკი": "Tech Nook|Тех Нук",
    "პურის სახლი": "Bread House|Хлебный дом",
    "ხის სახელოსნო": "Wood Workshop|Столярная мастерская",
    "ველის ყვავილები": "Wildflowers|Полевые цветы",
    "მართვის გუნდი": "Management team|Команда управления",
    "ნინო ბერიძე": "Nino Beridze|Нино Беридзе",

    /* ---- products ---- */
    "USB-C დამტენი 65W": "USB-C charger 65W|Зарядное устройство USB-C 65W",
    "საფერავი, ქვევრის ღვინო 750 მლ": "Saperavi, qvevri wine 750 ml|Саперави, вино в квеври 750 мл",
    "მთის თაფლი, 500 გრ": "Mountain honey, 500 g|Горный мёд, 500 г",
    "ვერცხლის ბეჭედი, ხელნაკეთი": "Silver ring, handmade|Серебряное кольцо, ручная работа",
    "თიხის ჩაიდანი, 1 ლ": "Clay teapot, 1 l|Глиняный чайник, 1 л",
    "შოთის პური, 5 ცალი": "Shoti bread, 5 pcs|Хлеб шоти, 5 шт.",
    "ტელეფონის ქეისი, ტყავისებრი": "Phone case, leather-like|Чехол для телефона, под кожу",
    "უკაბელო ყურსასმენები, ANC": "Wireless earbuds, ANC|Беспроводные наушники, ANC",
    "რქაწითელი, ქვევრის ღვინო 750 მლ": "Rkatsiteli, qvevri wine 750 ml|Ркацители, вино в квеври 750 мл",
    "ჩურჩხელა, კლასიკური": "Churchkhela, classic|Чурчхела, классическая",
    "Bluetooth სპიკერი, 20W": "Bluetooth speaker, 20W|Bluetooth-колонка, 20 Вт",
    "ველური ყვავილების თაიგული": "Wild flower bouquet|Букет полевых цветов",
    "ჭაჭა, 500 მლ": "Chacha, 500 ml|Чача, 500 мл",
    "ხელით ნაძერწი თასი": "Hand-thrown bowl|Чаша ручной лепки",
    "USB-C კაბელი, 2 მ": "USB-C cable, 2 m|Кабель USB-C, 2 м",
    "ყველის ნაკრები, 3 სახე": "Cheese set, 3 kinds|Набор сыров, 3 вида",
    "სურნელოვანი სანთელი, ლავანდა": "Scented candle, lavender|Ароматическая свеча, лаванда",
    "უკაბელო კლავიატურა": "Wireless keyboard|Беспроводная клавиатура",
    "ვერცხლის საყურეები, მინანქრით": "Silver earrings, enamel|Серебряные серьги с эмалью",
    "ბამბის პირსახოცების ნაკრები": "Cotton towel set|Набор хлопковых полотенец",
    "მონიტორის სამაგრი, 17–32\"": "Monitor arm, 17–32\"|Кронштейн для монитора, 17–32\"",
    "ჩაის ნაკრები, 5 სახე": "Tea set, 5 kinds|Чайный набор, 5 видов",
    "თაიგული „ნარინჯისფერი დილა“": "Bouquet “Orange Morning”|Букет «Оранжевое утро»",
    "შალის პლედი, ტრადიციული": "Wool blanket, traditional|Шерстяной плед, традиционный",
    "კერამიკული ვაზა, ხელით მოხატული": "Ceramic vase, hand painted|Керамическая ваза, ручная роспись",
    "ხის სამუშაო მაგიდა, 120 სმ": "Wooden desk, 120 cm|Деревянный стол, 120 см",
    "ხის ჭრის დაფების ნაკრები": "Wooden cutting board set|Набор деревянных досок",

    /* ---- product details ---- */
    "მასალა": "Material|Материал",
    "მოცულობა": "Volume|Объём",
    "რაოდენობა": "Quantity|Количество",
    "შემადგენლობა": "Composition|Состав",
    "სიმძლავრე": "Power|Мощность",
    "ზომა": "Size|Размер",
    "წონა": "Weight|Вес",
    "ტიპი": "Type|Тип",
    "კავშირი": "Connection|Подключение",
    "რეგიონი": "Region|Регион",
    "შენახვის ვადა": "Shelf life|Срок хранения",
    "მოვლა": "Care|Уход",
    "დიამეტრი": "Diameter|Диаметр",
    "სიმაღლე": "Height|Высота",
    "სიგრძე": "Length|Длина",
    "გარანტია": "Warranty|Гарантия",
    "მუშაობის დრო": "Battery life|Время работы",
    "ხმაურის ჩახშობა": "Noise cancelling|Шумоподавление",
    "დაცვა": "Protection|Защита",
    "მოდელი": "Model|Модель",
    "დატენვა": "Charging|Зарядка",
    "განათება": "Backlight|Подсветка",
    "წარმოება": "Made by|Производство",
    "მოსავალი": "Vintage|Урожай",
    "წვის ხანგრძლივობა": "Burn time|Время горения",
    "ხელით": "Handmade|Вручную",
    "ლოკალური": "Local|Местный",
    "ცხობა": "Bakery|Выпечка",
    "ყოველდღიური": "Daily|Ежедневно",
    "ხელით რეცხვა": "Hand wash|Ручная стирка",
    "შამოტის თიხა": "Chamotte clay|Шамотная глина",
    "თიხა, მინანქარი": "Clay, enamel|Глина, эмаль",
    "კერამიკა": "Ceramics|Керамика",
    "100% ბამბა": "100% cotton|100% хлопок",
    "100% შალი": "100% wool|100% шерсть",
    "PU ტყავი": "PU leather|PU-кожа",
    "აკაცია": "Acacia|Акация",
    "მუხა": "Oak|Дуб",
    "თეთრი": "White|Белый",
    "საშუალო": "Medium|Средний",
    "სეზონური ყვავილები": "Seasonal flowers|Сезонные цветы",
    "ვარდი, ალსტრომერია, მწვანე": "Rose, alstroemeria, greens|Роза, альстромерия, зелень",
    "იმერული, სულგუნი, ჩედარი": "Imeruli, sulguni, cheddar|Имеретинский, сулугуни, чеддер",
    "წითელი მშრალი": "Dry red|Сухое красное",
    "თეთრი მშრალი": "Dry white|Сухое белое",
    "925 ვერცხლი": "925 silver|Серебро 925",
    "925 ვერცხლი, მინანქარი": "925 silver, enamel|Серебро 925, эмаль",
    "16–18 (რეგულირებადი)": "16–18 (adjustable)|16–18 (регулируется)",
    "32 საათი კეისით": "32 hours with case|32 часа с кейсом",
    "35 საათი": "35 hours|35 часов",
    "24 თვე": "24 months|24 месяца",
    "12 თვე": "12 months|12 месяцев",
    "500 გრ": "500 g|500 г",
    "900 გრ": "900 g|900 г",
    "220 გრ": "220 g|220 г",
    "500 მლ": "500 ml|500 мл",
    "750 მლ": "750 ml|750 мл",
    "1 ლ": "1 l|1 л",
    "2 მ": "2 m|2 м",
    "2 ცალი, 250 გრ": "2 pcs, 250 g|2 шт., 250 г",
    "3 ცალი": "3 pcs|3 шт.",
    "5 ცალი": "5 pcs|5 шт.",
    "5 × 40 გრ": "5 × 40 g|5 × 40 г",
    "16 სმ": "16 cm|16 см",
    "26 სმ": "26 cm|26 см",
    "120 × 60 × 75 სმ": "120 × 60 × 75 cm|120 × 60 × 75 см",
    "180 × 130 სმ": "180 × 130 cm|180 × 130 см",
    "9 კგ-მდე": "up to 9 kg|до 9 кг",
    "პროდუქტი დამატებულია გამყიდველის მიერ. დეტალური აღწერა, მასალა და ზომები მითითებულია მახასიათებლებში.": "This product is added by the seller. Details, material and sizes are listed in the specifications.|Товар добавлен продавцом. Подробное описание, материал и размеры указаны в характеристиках.",

    /* ---- order, seller and payment statuses ---- */
    "ახალი": "New|Новый",
    "დადასტურებული": "Confirmed|Подтверждён",
    "მზადდება": "Processing|Готовится",
    "გზაშია": "Shipped|В пути",
    "მიწოდებული": "Delivered|Доставлено",
    "გაუქმებული": "Cancelled|Отменён",
    "დაბრუნებული": "Refunded|Возвращён",
    "აქტიური": "Active|Активен",
    "მოდერაციაზე": "Under review|На модерации",
    "უარყოფილი": "Rejected|Отклонён",
    "ბარათი (ტესტი)": "Card (test)|Карта (тест)",
    "მიწოდებისას": "On delivery|При доставке",
    "ნაღდი გადახდა მიწოდებისას": "Cash on delivery|Оплата наличными при доставке",
    "ბარათი — ტესტ რეჟიმი": "Card — test mode|Карта — тестовый режим",
    "გადასახდელი": "To pay|К оплате",
    "გადახდილი (ტესტი)": "Paid (test)|Оплачено (тест)",
    "დაბრუნებული (ტესტი)": "Refunded (test)|Возвращено (тест)",
    "თვითგატანა": "Pickup|Самовывоз",
    "უფასო": "Free|Бесплатно",
    "მარაგშია": "In stock|В наличии",
    "არ არის მარაგში": "Out of stock|Нет в наличии",
    "ამჟამად არ არის მარაგში": "Currently out of stock|Сейчас нет в наличии",
    "ფასი გადასამოწმებელია": "Check the price|Цену уточняйте",
    "მარაგი გადასამოწმებელია": "Check the stock|Наличие уточняйте",
    "ფასდაკლება": "Discount|Скидка",

    /* ---- header, footer, shared labels ---- */
    "კონტენტზე გადასვლა": "Skip to content|Перейти к содержимому",
    "დახურვა": "Close|Закрыть",
    "მთავარი": "Home|Главная",
    "კატალოგი": "Catalog|Каталог",
    "შეკვეთები": "Orders|Заказы",
    "ჩემი შეკვეთები": "My orders|Мои заказы",
    "ანგარიში": "Account|Аккаунт",
    "ჩემი ანგარიში": "My account|Мой аккаунт",
    "კალათა": "Cart|Корзина",
    "პროდუქტი": "Product|Товар",
    "პროდუქტები": "Products|Товары",
    "გამყიდველი": "Seller|Продавец",
    "გამყიდველის პანელი": "Seller panel|Панель продавца",
    "გამყიდველის პროფილი": "Seller profile|Профиль продавца",
    "გახდი გამყიდველი": "Become a seller|Стать продавцом",
    "ადმინის პანელი": "Admin panel|Админ-панель",
    "რეგისტრაცია": "Create account|Регистрация",
    "ქართული": "Georgian|Грузинский",
    "სახელი": "Name|Имя",
    "ელფოსტა": "Email|Электронная почта",
    "ტელეფონი": "Phone|Телефон",
    "ქალაქი": "City|Город",
    "მისამართი": "Address|Адрес",
    "დასახელება": "Name|Название",
    "სტატუსი": "Status|Статус",
    "მოქმედება": "Action|Действие",
    "როლი": "Role|Роль",
    "მარაგი": "Stock|Наличие",
    "ფასი": "Price|Цена",
    "მაღაზია": "Store|Магазин",
    "შენახვა": "Save|Сохранить",
    "გაუქმება": "Cancel|Отмена",
    "წაშლა": "Delete|Удалить",
    "რედაქტირება": "Edit|Изменить",
    "შეჩერება": "Suspend|Приостановить",
    "აქტივაცია": "Activate|Активировать",
    "ბრენდი": "Brand|Бренд",
    "ფოტო": "Photo|Фото",
    "აღწერა": "Description|Описание",
    "მახასიათებლები": "Specifications|Характеристики",
    "პროდუქტის აღწერა": "Product description|Описание товара",
    "მიმოხილვა": "Overview|Обзор",
    "გამყიდველები": "Sellers|Продавцы",
    "მომხმარებლები": "Users|Пользователи",
    "ბრუნვა": "Revenue|Оборот",
    "ბოლო შეკვეთები": "Latest orders|Последние заказы",
    "შემოსავალი": "Revenue|Доход",
    "პარამეტრები": "Settings|Настройки",
    "აქტიური პროდუქტები": "Active products|Активные товары",
    "ახალი შეკვეთები": "New orders|Новые заказы",
    "მაღაზიის სახელი": "Store name|Название магазина",
    "განაცხადის გაგზავნა": "Send application|Отправить заявку",
    "დასადასტურებელი გამყიდველი": "Seller to approve|Продавец на подтверждение",
    "პროდუქტების მოდერაცია": "Product moderation|Модерация товаров",
    "განხილვის პროცესშია": "Under review|На рассмотрении",
    "შეტყობინებები": "Notifications|Уведомления",
    "შეტყობინებები ჯერ არ არის.": "No notifications yet.|Уведомлений пока нет.",
    "დახმარება": "Help|Помощь",
    "პირადი ინფორმაცია": "Personal information|Личная информация",
    "სახელი და გვარი": "Full name|Имя и фамилия",
    "ცვლილებები შენახულია.": "Changes saved.|Изменения сохранены.",
    "მიწოდების მისამართები": "Delivery addresses|Адреса доставки",
    "მისამართები ჯერ არ არის დამატებული.": "No addresses yet.|Адреса пока не добавлены.",
    "მისამართის დამატება": "Add address|Добавить адрес",
    "მისამართის წაშლა": "Delete address|Удалить адрес",
    "პაროლის შეცვლა": "Change password|Сменить пароль",
    "მიმდინარე პაროლი": "Current password|Текущий пароль",
    "ახალი პაროლი": "New password|Новый пароль",
    "გაიმეორე ახალი პაროლი": "Repeat new password|Повторите новый пароль",
    "პაროლის შეცვლილია.": "Password changed.|Пароль изменён.",
    "პაროლის განახლება": "Update password|Обновить пароль",
    "პაროლის ჩვენება": "Show password|Показать пароль",
    "მყიდველი": "Buyer|Покупатель",
    "მყიდველის ანგარიში": "Buyer account|Аккаунт покупателя",
    "ანგარიშის შექმნა": "Create account|Создать аккаунт",
    "რჩეული პროდუქტები": "Favorite products|Избранные товары",
    "რჩეულები ცარიელია": "No favorites yet|В избранном пусто",
    "რჩეულებშია": "In favorites|В избранном",
    "რჩეულებში შენახვა": "Save to favorites|Сохранить в избранное",
    "დაამატე პროდუქტები კატალოგიდან და დაბრუნდი აქ.": "Add products from the catalog and come back here.|Добавьте товары из каталога и вернитесь сюда.",
    "კატალოგში გადასვლა": "Go to catalog|Перейти в каталог",
    "კატალოგში დაბრუნება": "Back to catalog|Вернуться в каталог",
    "კალათა ცარიელია": "The cart is empty|Корзина пуста",
    "შეკვეთის გასაფორმებლად დაამატე პროდუქტები კატალოგიდან.": "Add products from the catalog to place an order.|Добавьте товары из каталога, чтобы оформить заказ.",
    "შეკვეთის შეჯამება": "Order summary|Состав заказа",
    "მიწოდება (კურიერი)": "Delivery (courier)|Доставка (курьер)",
    "სულ": "Total|Итого",
    "გადახდაზე გადასვლა": "Continue to payment|Перейти к оплате",
    "ყიდვის გაგრძელება": "Continue shopping|Продолжить покупки",
    "კალათაში დამატება": "Add to cart|В корзину",
    "ახლავე ყიდვა": "Buy now|Купить сейчас",
    "ახლავე შეძენა": "Buy now|Купить сейчас",
    "მოთხოვნილი რაოდენობა მარაგში არ არის.": "The requested quantity is not in stock.|Запрошенного количества нет в наличии.",
    "კალათიდან წაშლა": "Remove from cart|Удалить из корзины",
    "რაოდენობის შემცირება": "Decrease quantity|Уменьшить количество",
    "რაოდენობის გაზრდა": "Increase quantity|Увеличить количество",
    "მსგავსი პროდუქტები": "Similar products|Похожие товары",
    "ნავიგაცია": "Navigation|Навигация",
    "პროდუქტი ვერ მოიძებნა": "Product not found|Товар не найден",
    "შესაძლოა პროდუქტი წაშლილია ან ჯერ არ არის გამოქვეყნებული.": "The product may be deleted or not published yet.|Возможно, товар удалён или ещё не опубликован.",
    "შეკვეთები ჯერ არ არის": "No orders yet|Заказов пока нет",
    "როცა პირველ შეკვეთას გააფორმებ, ის აქ გამოჩნდება.": "Your first order will appear here.|Здесь появится ваш первый заказ.",
    "თვალი ადევნე შეკვეთის სტატუსს, ნახე შეძენილი პროდუქტები და სურვილისამებრ გააუქმე შეკვეთა.": "Track the order status, see the items you bought and cancel the order if you wish.|Следите за статусом заказа, смотрите купленные товары и при желании отменяйте заказ.",
    "მართე პირადი ინფორმაცია, მისამართები და გამყიდველის სტატუსი.": "Manage your personal information, addresses and seller status.|Управляйте личной информацией, адресами и статусом продавца.",
    "შექმენი მაღაზიის პროფილი. განაცხადს ადმინისტრატორი განიხილავს და დაადასტურებს.": "Create a store profile. An administrator will review and confirm the application.|Создайте профиль магазина. Администратор рассмотрит и подтвердит заявку.",
    "შექმენი გამყიდველის პროფილი — განაცხადს ადმინისტრატორი განიხილავს.": "Create a seller profile — an administrator will review the application.|Создайте профиль продавца — администратор рассмотрит заявку.",
    "მართე გამყიდველები, პროდუქტები, შეკვეთები და მომხმარებლები.": "Manage sellers, products, orders and users.|Управляйте продавцами, товарами, заказами и пользователями.",
    "მართე პროდუქტები, შეკვეთები და გაყიდვების სტატისტიკა პანელიდან.": "Manage products, orders and sales statistics from the panel.|Управляйте товарами, заказами и статистикой продаж из панели.",
    "შენი განაცხადი მოდერაციაზეა. დადასტურების შემდეგ შეძლებ პროდუქტების გამოქვეყნებას.": "Your application is under review. After approval you can publish products.|Ваша заявка на модерации. После подтверждения вы сможете публиковать товары.",
    "განაცხადი უარყოფილია. დაუკავშირდი მხარდაჭერას დეტალებისთვის.": "The application was rejected. Contact support for details.|Заявка отклонена. Свяжитесь с поддержкой для деталей.",
    "წვდომა შეზღუდულია": "Access denied|Доступ закрыт",
    "ეს გვერდი მხოლოდ ადმინისტრატორს ევალება.": "This page is for administrators only.|Эта страница доступна только администратору.",
    "მთავარზე დაბრუნება": "Back to home|На главную",
    "მაგ: სახლი, სამსახური": "e.g. Home, Work|напр. Дом, Работа",
    "ქუჩა, კორპუსი, ბინა": "Street, building, apartment|Улица, корпус, квартира",
    "მაგ: ტექ ნუკი": "e.g. Tech Nook|напр. Тех Нук",
    "შეავსე მონაცემები — ანგარიში მზად იქნება ერთ წუთში.": "Fill in the details — your account will be ready in a minute.|Заполните данные — аккаунт будет готов через минуту.",
    "შეკვეთების ჩამონათვალი": "Order list|Список заказов",
    "მიწოდება და დაბრუნება": "Delivery and returns|Доставка и возврат",
    "შეკვეთებთან დაკავშირებული კითხვები გადაწყვეტილია შეკვეთის გვერდიდან.": "Questions about orders are answered on the order page.|Вопросы по заказам решаются со страницы заказа.",
    "დააჭირე გულს პროდუქტის ბარათზე, რომ აქ შემოინახო.": "Tap the heart on a product card to save it here.|Нажмите на сердце на карточке товара, чтобы сохранить его здесь.",
    "პაროლი შეცვლილია.": "Password changed.|Пароль изменён.",
    "მართვის": "Management|Управление",
    "მონიტორის სამაგრი": "Monitor arm|Кронштейн для монитора",
    "ცალი": "pcs|шт.",
    "მაქს.": "Max.|Макс.",
    "მარაგშია —": "In stock —|В наличии —",
    "მინიმუმ": "minimum|минимум",
    "სახლი": "Home|Дом",
    "ვაჟა-ფშაველას 33, ბინა 12": "33 Vazha-Pshavela St, apt. 12|ул. Важа-Пшавела 33, кв. 12",

    /* ---- checkout, cart and orders ---- */
    "მიწოდებას უზრუნველყოფს გამყიდველი ან მის მიერ შერჩეული კურიერი. მიწოდების ვადა და ღირებულება განისაზღვრება გამყიდველის პირობებით და შეკვეთის დადასტურებამდე გეცნობება. დაბრუნება ხდება საქართველოს კანონმდებლობით დადგენილი პირობებით — დეტალები იხილე გვერდზე „დაბრუნება“.": "Delivery is provided by the seller or a courier they choose. Delivery time and cost are set by the seller and shown to you before the order is confirmed. Returns follow the conditions set by Georgian law — see the Returns page for details.|Доставку обеспечивает продавец или выбранный им курьер. Срок и стоимость доставки определяет продавец, они сообщаются до подтверждения заказа. Возврат осуществляется на условиях, установленных законодательством Грузии, — подробнее на странице «Возврат».",
    "მიწოდება ხდება გამყიდველის მიერ მითითებულ ქალაქში. კურიერის ღირებულება — 5 ₾, უფასოა 150 ₾-ზე მეტი შეკვეთისას. დაბრუნების პირობები განისაზღვრება გამყიდველის წესებით და შეკვეთის დეტალებშია მითითებული.": "Delivery is made by the seller in the listed city. Courier costs 5 ₾ and is free for orders over 150 ₾. Return terms follow the seller's rules and are shown in the order details.|Доставку выполняет продавец в указанном городе. Курьер стоит 5 ₾ и бесплатен при заказе от 150 ₾. Условия возврата определяются правилами продавца и указаны в деталях заказа.",
    "მადლობა მარკეტ.ge არის დამაკავშირებელი პლატფორმა მყიდველსა და გამყიდველს შორის. პროდუქტის გამყიდველია ამ გვერდზე მითითებული პარტნიორი. მიწოდებას უზრუნველყოფს გამყიდველი ან მის მიერ შერჩეული კურიერი. გადახდა ხდება კურიერთან, პროდუქტის მიღებისას.": "madloba.ge is a platform that connects buyers and sellers. The seller of this product is the partner shown on this page. Delivery is provided by the seller or a courier they choose. You pay the courier when you receive the product.|madloba.ge — платформа, которая связывает покупателя и продавца. Продавец товара — партнёр, указанный на этой странице. Доставку обеспечивает продавец или выбранный им курьер. Оплата производится курьеру при получении товара.",
    "შეკვეთა და გადახდა ხდება მადლობა მარკეტ.ge-ზე. პროდუქტის ხარისხსა და მარაგზე პასუხისმგებელია გამყიდველი.": "Ordering and payment happen on მადლობა მარკეტ.ge. The seller is responsible for product quality and stock.|Заказ и оплата происходят на მადლობა მარკეტ.ge. За качество товара и наличие отвечает продавец.",
    "ერთ კალათაში შეგიძლია რამდენიმე გამყიდველის პროდუქტი — შეკვეთა ავტომატურად დაიყოფა გამყიდველების მიხედვით.": "You can put products from several sellers in one cart — the order is split by seller automatically.|В одной корзине могут быть товары разных продавцов — заказ автоматически делится по продавцам.",
    "მიწოდება უფასოა 150 ₾-ზე მეტი შეკვეთისას თითოეულ გამყიდველთან.": "Delivery is free for orders over 150 ₾ with each seller.|Доставка бесплатна при заказе от 150 ₾ у каждого продавца.",
    "როცა პირველ შეკვეთას გააფორმებ, ის აქ გამოჩნდება.": "Your first order will appear here.|Здесь появится ваш первый заказ.",

    /* ---- terms dialog ---- */
    "მადლობა მარკეტ.ge — წესები და პირობები": "მადლობა მარკეტ.ge — Terms and conditions|მადლობა მარკეტ.ge — Правила и условия",
    "მოკლე ინფორმაცია პლატფორმის როლის შესახებ.": "Short information about the platform's role.|Краткая информация о роли платформы.",
    "შუამავალი პლატფორმა.": "Intermediary platform.|Платформа-посредник.",
    "მადლობა მარკეტ.ge არ აწარმოებს და არ ფლობს გამოქვეყნებულ პროდუქტებს.": "მადლობა მარკეტ.ge does not produce or own the listed products.|მადლობა მარკეტ.ge не производит и не владеет опубликованными товарами.",
    "გამყიდველის პასუხისმგებლობა.": "Seller responsibility.|Ответственность продавца.",
    "პროდუქტის აღწერა, მარაგი, შეფუთვა, მიწოდება და გარანტია გამყიდველის პასუხისმგებლობაა.": "The product description, stock, packaging, delivery and warranty are the seller's responsibility.|Описание товара, наличие, упаковка, доставка и гарантия — ответственность продавца.",
    "შეკვეთები.": "Orders.|Заказы.",
    "შეკვეთა იქმნება პლატფორმაზე, ერთ კალათაში შესაძლებელია რამდენიმე გამყიდველის პროდუქტი.": "The order is created on the platform, and one cart can hold products from several sellers.|Заказ создаётся на платформе, в одной корзине могут быть товары разных продавцов.",
    "გადახდა.": "Payment.|Оплата.",
    "ბარათით გადახდა ამ ვერსიაში ტესტ რეჟიმშია და რეალური ტრანზაქცია არ სრულდება.": "In this version card payment runs in test mode and no real transaction is made.|В этой версии оплата картой работает в тестовом режиме, реальная транзакция не проводится.",
    "მონაცემები.": "Data.|Данные.",
    "სადემონსტრაციო ანგარიშები და შეკვეთები ინახება მხოლოდ ამ ბრაუზერში.": "Demo accounts and orders are stored only in this browser.|Демонстрационные аккаунты и заказы хранятся только в этом браузере.",
    "გასაგებია": "Got it|Понятно",

    /* ---- assistant widget ---- */
    "AI ასისტენტი": "AI assistant|ИИ-ассистент",
    "ონლაინ ასისტენტი": "Online assistant|Онлайн-ассистент",
    "დაწერე კითხვა...": "Type your question...|Напишите вопрос...",
    "პასუხები ეფუძნება კატალოგის მონაცემებს.": "Answers are based on the catalog data.|Ответы основаны на данных каталога.",
    "გამარჯობა! მე ამ მაღაზიის AI ასისტენტი ვარ. რით შემიძლია დაგეხმარო?": "Hi! I am the AI assistant of this store. How can I help?|Здравствуйте! Я ИИ-ассистент этого магазина. Чем помочь?",
    "გამარჯობა! მე მადლობა მარკეტ.ge-ს AI ასისტენტი ვარ. მომწერე, რა პროდუქტს ეძებ ან რა ბიუჯეტი გაქვს.": "Hi! I am the AI assistant of მადლობა მარკეტ.ge. Tell me what product you need or your budget.|Здравствуйте! Я ИИ-ассистент მადლობა მარკეტ.ge. Напишите, какой товар ищете или какой у вас бюджет.",
    "ასისტენტი ფიქრობს...": "The assistant is thinking...|Ассистент думает...",
    "ამ მოთხოვნაზე შესაბამისი პროდუქტი ვერ მოვძებნე. სცადე პროდუქტის სახელი, კატეგორია ან ბრენდი.": "I could not find a matching product. Try a product name, category or brand.|Не нашёл подходящий товар. Попробуйте название товара, категорию или бренд.",
    "დაფიქსირდა შეცდომა. გთხოვ, სცადე მოგვიანებით.": "Something went wrong. Please try again later.|Произошла ошибка. Попробуйте позже.",
    "ჩატის გახსნა": "Open chat|Открыть чат",
    "ჩატის დახურვა": "Close chat|Закрыть чат",
    "გაგზავნა": "Send|Отправить",
    "მოვძებნე შესაბამისი პროდუქტი. დეტალები ქვემოთ ნახე.": "I found a matching product. See the details below.|Нашёл подходящий товар. Детали ниже.",

    /* ---- page titles ---- */
    "ქართული მარკეტპლეისი": "Georgian marketplace|грузинский маркетплейс",
    "ჩვენ შესახებ": "About us|О нас",
    "შეკვეთის გაფორმება": "Checkout|Оформление заказа",
    "კონტაქტი": "Contact|Контакты",
    "ქუქიების პოლიტიკა": "Cookie policy|Политика куки",
    "მიწოდება": "Delivery|Доставка",
    "კითხვები და დახმარება": "FAQ and help|Вопросы и помощь",
    "როგორ მუშაობს": "How it works|Как это работает",
    "შესვლა": "Log in|Вход",
    "კონფიდენციალურობის პოლიტიკა": "Privacy policy|Политика конфиденциальности",
    "დაბრუნების წესები": "Return rules|Правила возврата",
    "წესები და პირობები": "Terms and conditions|Правила и условия"
  };

  const map = new Map();
  for (const key in D) map.set(key, D[key].split("|")[IDX]);

  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const keys = [...map.keys()].sort((a, b) => b.length - a.length).filter((k) => k.length >= 4);
  const GEO_CHAR = "\\u10A0-\\u10FF";
  const pattern = keys.length
    ? new RegExp("(?<![" + GEO_CHAR + "])(?:" + keys.map((k) => esc(k).replace(/\s+/g, "\\s+")).join("|") + ")(?![" + GEO_CHAR + "])", "g")
    : null;
  const GEO = /[\u10A0-\u10FF]/;
  const SKIP = ".brand, .brand-word, .lang-name, script, style";
  const flat = new Map();
  for (const [key, value] of map) flat.set(key.replace(/\s+/g, " ").trim(), value);

  function translate(text) {
    if (!text || !GEO.test(text)) return text;
    const whole = flat.get(text.replace(/\s+/g, " ").trim());
    if (whole !== undefined) {
      const lead = text.match(/^\s*/)[0];
      const tail = text.match(/\s*$/)[0];
      return lead + whole + tail;
    }
    if (!pattern) return text;
    return text.replace(pattern, (hit) => flat.get(hit.replace(/\s+/g, " ").trim()) ?? hit);
  }

  function runText(node) {
    const parent = node.parentElement;
    if (parent && parent.closest(SKIP)) return;
    const next = translate(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  }

  function runAttrs(el) {
    if (el.closest(SKIP)) return;
    for (const name of ["placeholder", "aria-label", "title", "alt"]) {
      const value = el.getAttribute(name);
      if (!value) continue;
      const next = translate(value);
      if (next !== value) el.setAttribute(name, next);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      runText(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) runAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let node = walker.nextNode();
    while (node) {
      if (node.nodeType === 3) runText(node);
      else runAttrs(node);
      node = walker.nextNode();
    }
  }

  function pageTitle() {
    let title = document.title;
    if (!GEO.test(title)) return;
    const brand = " — მადლობა მარკეტ.ge";
    if (title.endsWith(brand)) {
      const head = title.slice(0, -brand.length);
      document.title = translate(head) + brand;
      return;
    }
    document.title = translate(title);
  }

  function runAll() {
    walk(document.body);
    pageTitle();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", runAll);
  else runAll();

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") runText(record.target);
      else for (const node of record.addedNodes) walk(node);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
;

/* ----- support-menu.js ----- */
(function () {
  var style = document.createElement("style")
  style.textContent = [
    /* dropdowns share the AI assistant panel's motion: a short rise + grow on its soft curve, mirrored on close */
    ".user-menu .menu{border:0!important;transform-origin:top right;animation:ddIn .48s cubic-bezier(.22,1,.36,1) both}",
    ".user-menu.is-closing .menu{animation:ddOut .36s cubic-bezier(.4,0,.2,1) both}",
    ".user-menu summary{transition:background .2s ease,border-color .2s ease,transform .2s ease}",
    ".user-menu summary:active{transform:scale(.97)}",
    "@keyframes ddIn{from{opacity:0;transform:translateY(-8px) scale(.97)}60%{opacity:1}to{opacity:1;transform:none}}",
    "@keyframes ddOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-6px) scale(.98)}}",
    ".cat-panel{transform-origin:top center;animation:ddIn .48s cubic-bezier(.22,1,.36,1) both}",
    ".cat-menu.is-closing .cat-panel{animation:ddOut .36s cubic-bezier(.4,0,.2,1) both}",
    ".cat-menu summary .chev{transition:transform .22s cubic-bezier(.25,.8,.25,1)}",
    ".cat-menu summary{transition:background-color .2s ease,color .2s ease,box-shadow .2s ease,transform .2s ease}",
    ".cat-menu summary:active{transform:scale(.98)}",
    ".cat-link,.cat-tile{transition:background-color .2s ease,color .2s ease,transform .2s ease}",
    ".cat-link:hover,.cat-tile:hover{transform:translateY(-1px)}",
    ".lang-pop:not([hidden]){transform-origin:top right;animation:ddIn .48s cubic-bezier(.22,1,.36,1) both}",
    ".lang-pop.is-closing{animation:ddOut .36s cubic-bezier(.4,0,.2,1) both}",
    ".lang-btn{transition:background-color .2s ease,color .2s ease,border-color .2s ease,transform .2s ease}",
    ".lang-btn:active{transform:scale(.97)}",
    ".lang-btn .chev{transition:transform .2s ease}",
    ".lang-btn[aria-expanded=\"true\"] .chev{transform:rotate(180deg)}",
    /* language switch: the page fades out softly before the reload and fades in after it */
    "body{transition:opacity .28s cubic-bezier(.4,0,.2,1)!important;animation:pgIn .35s ease both}",
    "@keyframes pgIn{from{opacity:0}to{opacity:1}}",
    "@media (prefers-reduced-motion:reduce){.user-menu .menu,.cat-panel,.lang-pop:not([hidden]){animation-name:ddFade!important}.user-menu.is-closing .menu,.cat-menu.is-closing .cat-panel,.lang-pop.is-closing{animation:ddFade .32s ease reverse both!important}}",
    "@keyframes ddFade{from{opacity:0}to{opacity:1}}",
  ].join("")
  document.head.appendChild(style)

  var CLOSE_MS = 360 // matches ddOut

  function langParts(menu) {
    return {
      pop: menu.querySelector(".lang-pop"),
      btn: menu.querySelector(".lang-btn"),
    }
  }

  function openLang(menu) {
    var p = langParts(menu)
    if (!p.pop) return
    p.pop.classList.remove("is-closing")
    p.pop.removeAttribute("hidden")
    if (p.btn) p.btn.setAttribute("aria-expanded", "true")
  }

  function closeLang(menu) {
    var p = langParts(menu)
    if (!p.pop || p.pop.hasAttribute("hidden") || p.pop.classList.contains("is-closing")) return
    p.pop.classList.add("is-closing")
    if (p.btn) p.btn.setAttribute("aria-expanded", "false")
    setTimeout(function () {
      p.pop.classList.remove("is-closing")
      p.pop.setAttribute("hidden", "")
    }, CLOSE_MS)
  }

  /* Run before the page scripts: we own the language button and the language pick. */
  document.addEventListener(
    "click",
    function (event) {
      var target = event.target
      if (!target || !target.closest) return

      var choice = target.closest("[data-lang]")
      if (choice) {
        var code = choice.getAttribute("data-lang")
        if (!code) return
        event.preventDefault()
        event.stopPropagation()
        try {
          localStorage.setItem("madloba.lang", code)
        } catch (error) {}
        document.documentElement.lang = code === "ru" ? "ru" : code === "en" ? "en" : "ka"
        if (document.body) document.body.classList.add("is-leaving")
        setTimeout(function () {
          location.reload()
        }, 280)
        return
      }

      var btn = target.closest(".lang-btn")
      if (!btn) return
      var menu = btn.closest(".lang-menu")
      if (!menu) return
      var parts = langParts(menu)
      if (!parts.pop) return
      event.preventDefault()
      event.stopPropagation()
      if (parts.pop.hasAttribute("hidden")) openLang(menu)
      else closeLang(menu)

      var others = document.querySelectorAll("details.user-menu[open], details.cat-menu[open]")
      for (var k = 0; k < others.length; k++) closeMenu(others[k])
    },
    true
  )

  function closeMenu(menu) {
    if (!menu.open || menu.classList.contains("is-closing")) return
    if (!window.requestAnimationFrame) {
      menu.open = false
      return
    }
    menu.classList.add("is-closing")
    setTimeout(function () {
      menu.classList.remove("is-closing")
      menu.open = false
    }, CLOSE_MS)
  }

  function openMenu(menu) {
    menu.classList.remove("is-closing")
    menu.open = true
  }

  document.addEventListener("click", function (event) {
    var target = event.target
    if (!target || !target.closest) return

    var userSummary = target.closest("details.user-menu > summary")
    var userMenu = target.closest("details.user-menu")
    if (userSummary && userMenu) {
      event.preventDefault()
      if (userMenu.open) closeMenu(userMenu)
      else openMenu(userMenu)
      return
    }

    var catSummary = target.closest("details.cat-menu > summary")
    var catMenu = target.closest("details.cat-menu")
    if (catSummary && catMenu) {
      event.preventDefault()
      if (catMenu.open) closeMenu(catMenu)
      else openMenu(catMenu)
      return
    }

    var openMenus = document.querySelectorAll("details.user-menu[open], details.cat-menu[open]")
    for (var i = 0; i < openMenus.length; i++) closeMenu(openMenus[i])

    if (!target.closest(".lang-menu")) {
      var langMenus = document.querySelectorAll(".lang-menu")
      for (var j = 0; j < langMenus.length; j++) closeLang(langMenus[j])
    }
  })
})()
;
