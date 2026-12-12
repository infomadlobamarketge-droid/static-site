// Loaded in <head> without defer: sets theme and language before the page paints.
;(function () {
  var root = document.documentElement
  root.classList.add('no-fouc')
  setTimeout(function () { root.classList.remove('no-fouc') }, 1500)
  try {
    localStorage.setItem('madloba.theme', 'dark')
    root.dataset.theme = 'dark'
    var lang = localStorage.getItem('madloba.lang')
    if (lang) root.lang = lang
  } catch (error) {
    root.dataset.theme = 'dark'
  }
})()
