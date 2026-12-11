(function () {
  var style = document.createElement("style")
  style.textContent = [
    ".user-menu .menu{border:0!important;transform-origin:top right;animation:umIn .18s cubic-bezier(.25,.8,.25,1) both}",
    ".user-menu.is-closing .menu{animation:umOut .14s ease both}",
    ".user-menu summary{transition:background .2s ease,border-color .2s ease,transform .2s ease}",
    ".user-menu summary:active{transform:scale(.97)}",
    "@keyframes umIn{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}",
    "@keyframes umOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-4px) scale(.98)}}",
    ".cat-panel{transform-origin:top left;animation:catIn .22s cubic-bezier(.25,.8,.25,1) both}",
    ".cat-menu.is-closing .cat-panel{animation:catOut .16s ease both}",
    ".cat-menu summary .chev{transition:transform .22s cubic-bezier(.25,.8,.25,1)}",
    ".cat-menu summary{transition:background-color .2s ease,color .2s ease,box-shadow .2s ease,transform .2s ease}",
    ".cat-menu summary:active{transform:scale(.98)}",
    ".cat-link,.cat-tile{transition:background-color .2s ease,color .2s ease,transform .2s ease}",
    ".cat-link:hover,.cat-tile:hover{transform:translateY(-1px)}",
    "@keyframes catIn{from{opacity:0;transform:translateY(-8px) scale(.98)}to{opacity:1;transform:none}}",
    "@keyframes catOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-6px) scale(.99)}}",
    ".lang-pop:not([hidden]){transform-origin:top right;animation:langIn .2s cubic-bezier(.25,.8,.25,1) both}",
    ".lang-pop.is-closing{animation:langOut .15s ease both}",
    ".lang-btn{transition:background-color .2s ease,color .2s ease,border-color .2s ease,transform .2s ease}",
    ".lang-btn:active{transform:scale(.97)}",
    ".lang-btn .chev{transition:transform .2s ease}",
    ".lang-btn[aria-expanded=\"true\"] .chev{transform:rotate(180deg)}",
    "@keyframes langIn{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}",
    "@keyframes langOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-4px) scale(.98)}}",
  ].join("")
  document.head.appendChild(style)

  var CLOSE_MS = 150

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
        }, 180)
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
