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

    // dropdowns open softly
    '.lang-pop:not([hidden]),.user-menu[open] .menu,.cat-menu[open]>:not(summary){animation:mm-drop .22s cubic-bezier(.2,.8,.25,1);transform-origin:top right}' +

    '@keyframes mm-heartbeat{0%,100%{transform:scale(1)}15%{transform:scale(1.22)}30%{transform:scale(.96)}45%{transform:scale(1.14)}60%{transform:scale(1)}}' +
    '@keyframes mm-cart{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-2px) rotate(-8deg)}55%{transform:translateX(3px) rotate(5deg)}80%{transform:translateX(-1px) rotate(-2deg)}}' +
    '@keyframes mm-theme-in{from{transform:rotate(-120deg) scale(.4);opacity:0}to{transform:none;opacity:1}}' +
    '@keyframes mm-pop{from{transform:scale(0)}to{transform:scale(1)}}' +
    '@keyframes mm-bump{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}' +
    '@keyframes mm-drop{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}' +

    // "Reduce motion" on: keep the soft lift, colour and fade, drop the spinning, wiggling and looping
    '@media (prefers-reduced-motion:reduce){' +
    '.site-header :is(.icon-btn,.lang-btn) .icon{animation:none!important;transform:none!important}' +
    '.badge-count.mm-bump,.badge-count:not([hidden]){animation:none!important}' +
    '.lang-pop:not([hidden]),.user-menu[open] .menu,.cat-menu[open]>:not(summary){animation-name:mm-fade!important}' +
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
    '[data-theme=dark] .mm-tip{color:#04150c;background:linear-gradient(180deg,#4fd088,#2aa563);border-color:#6fdc9f;' +
    'box-shadow:0 12px 30px -10px rgba(0,0,0,.8),0 0 0 1px rgba(0,0,0,.25)}' +
    '[data-theme=dark] .mm-tip::before{background:#4fd088;border-color:#6fdc9f}' +
    '[data-theme=dark] .mm-tip.is-above::before{background:#2aa563}' +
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
