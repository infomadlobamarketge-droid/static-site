(function () {
  var T = {
    ka: { langLabel: 'ენის არჩევა', badge: 'მზადების ეტაპზე', title: 'მადლობა მარკეტ.ge\nმალე გაიხსნება', lead: 'ვაწყობთ ქართულ მარკეტპლეისს — გამყიდველებს, პროდუქტებს და ერთ კალათას. სატესტო ვერსია ჯერ მხოლოდ ჩვენი გუნდისთვისაა ღია.', user: 'მომხმარებელი', pass: 'პაროლი', showLabel: 'პაროლის ჩვენება', btn: 'გუნდის შესვლა', help: 'გჭირდება წვდომა?', empty: 'შეავსე მომხმარებელი და პაროლი.', closed: 'გუნდის შესვლა ჯერ არ არის ჩართული. წვდომისთვის მოგვწერე: info.madlobamarket.ge@gmail.com', perk1: 'ერთი კალათა — უამრავი პროდუქტი', perk2: 'გადამოწმებული გამყიდველები', perk3: 'მიწოდება მთელ საქართველოში' },
    en: { langLabel: 'Choose language', badge: 'Getting ready', title: 'Madloba Market.ge\nis opening soon', lead: 'We are building a Georgian marketplace — sellers, products and one shared cart. The test version is open to our team only for now.', user: 'Username', pass: 'Password', showLabel: 'Show password', btn: 'Team sign-in', help: 'Need access?', empty: 'Enter your username and password.', closed: 'Team sign-in is not switched on yet. For access, write to info.madlobamarket.ge@gmail.com', perk1: 'One cart — many products', perk2: 'Verified sellers', perk3: 'Delivery across Georgia' }
  };
  var lang = 'ka';
  try { if (localStorage.getItem('madloba.lang') === 'en') lang = 'en'; } catch (e) {}
  var user = document.getElementById('user'), pass = document.getElementById('pass');
  var msg = document.getElementById('msg'), eye = document.getElementById('eye');
  var lastMsg = null;

  function setLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = T[l][n.getAttribute('data-i18n')]; });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', T[l][n.getAttribute('data-i18n-aria')]); });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    if (lastMsg) msg.textContent = T[l][lastMsg];
    try { localStorage.setItem('madloba.lang', l); } catch (e) {}
  }
  function show(key, kind) {
    lastMsg = key;
    msg.className = 'msg ' + kind;
    msg.textContent = T[lang][key];
    msg.hidden = false;
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });
  eye.addEventListener('click', function () {
    var on = pass.type === 'password';
    pass.type = on ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(on));
  });
  document.getElementById('login').addEventListener('submit', function (e) {
    e.preventDefault();
    var noUser = !user.value.trim(), noPass = !pass.value;
    user.setAttribute('aria-invalid', String(noUser));
    pass.setAttribute('aria-invalid', String(noPass));
    // shortcut: no server behind this page, so sign-in only explains how to get access; put Cloudflare Access in front for a real login
    if (noUser || noPass) show('empty', 'err'); else show('closed', 'info');
  });
  setLang(lang);
})();
