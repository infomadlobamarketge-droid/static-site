/*
 * მადლობა მარკეტ.ge — AI shopping assistant widget
 *
 * Usage (put before </body>):
 *   <script src="/ai-assistant-widget.js" defer
 *     data-api="/api/assistant/chat"
 *     data-mode="marketplace"></script>
 *
 * Store-specific assistant (needs a seller slug/id):
 *   <script src="/ai-assistant-widget.js" defer
 *     data-api="/api/assistant/chat"
 *     data-mode="store"
 *     data-store="seller-id"></script>
 *
 * Data sources, in order:
 *  1. POST {data-api} — the Cloudflare Worker route in src/assistant-chat.js
 *     (D1 catalog + optional Gemini). Used when a backend answers.
 *  2. The browser's own demo catalog (localStorage "madloba.db.v1") — used
 *     automatically while the site runs without a backend, so the assistant
 *     always answers with real product names and prices from this site.
 */
(function () {
  "use strict";

  const script = document.currentScript;
  if (!script) return;

  const API_URL = script.dataset.api || "/api/assistant/chat";
  const MODE = script.dataset.mode === "store" ? "store" : "marketplace";
  const STORE_SLUG = (script.dataset.store || "").trim();
  const DB_KEY = "madloba.db.v1";
  const LANG_KEY = "madloba.lang";

  if (MODE === "store" && !STORE_SLUG) {
    console.error("AI assistant: data-store is required for store mode.");
    return;
  }

  const COPY = {
    ka: {
      title: "AI ასისტენტი",
      subtitle: "ონლაინ ასისტენტი",
      placeholder: "დაწერე კითხვა...",
      note: "პასუხები ეფუძნება კატალოგის მონაცემებს.",
      greetingStore: "გამარჯობა! მე ამ მაღაზიის AI ასისტენტი ვარ. რით შემიძლია დაგეხმარო?",
      greeting: "გამარჯობა! მე მადლობა მარკეტ.ge-ს AI ასისტენტი ვარ. მომწერე, რა პროდუქტს ეძებ ან რა ბიუჯეტი გაქვს.",
      thinking: "ასისტენტი ფიქრობს...",
      found: (n) => `მოვძებნე ${n} შესაბამისი პროდუქტი. დეტალები ქვემოთ ნახე.`,
      none: "ამ მოთხოვნაზე შესაბამისი პროდუქტი ვერ მოვძებნე. სცადე პროდუქტის სახელი, კატეგორია ან ბრენდი.",
      priceUnknown: "ფასი გადასამოწმებელია",
      available: "მარაგშია",
      out: "ამჟამად არ არის მარაგში",
      unverified: "მარაგი გადასამოწმებელია",
      error: "დაფიქსირდა შეცდომა. გთხოვ, სცადე მოგვიანებით.",
      open: "ჩატის გახსნა",
      close: "ჩატის დახურვა",
      send: "გაგზავნა",
    },
    en: {
      title: "AI assistant",
      subtitle: "Online assistant",
      placeholder: "Ask a question...",
      note: "Answers are based on the product catalog.",
      greetingStore: "Hello! I am this store's AI assistant. How can I help?",
      greeting: "Hello! I am the madloba.ge AI assistant. Tell me what you are looking for or your budget.",
      thinking: "Assistant is thinking...",
      found: (n) => `I found ${n} matching products. Details below.`,
      none: "I could not find a matching product. Try a product name, category or brand.",
      priceUnknown: "Price to be confirmed",
      available: "In stock",
      out: "Currently out of stock",
      unverified: "Stock to be confirmed",
      error: "Something went wrong. Please try again later.",
      open: "Open chat",
      close: "Close chat",
      send: "Send",
    },
    ru: {
      title: "AI-ассистент",
      subtitle: "Онлайн-помощник",
      placeholder: "Напишите вопрос...",
      note: "Ответы основаны на данных каталога.",
      greetingStore: "Здравствуйте! Я AI-ассистент этого магазина. Чем помочь?",
      greeting: "Здравствуйте! Я AI-ассистент madloba.ge. Напишите, что ищете или какой у вас бюджет.",
      thinking: "Ассистент печатает...",
      found: (n) => `Нашёл ${n} подходящих товаров. Подробности ниже.`,
      none: "Подходящий товар не найден. Укажите название, категорию или бренд.",
      priceUnknown: "Цена уточняется",
      available: "В наличии",
      out: "Сейчас нет в наличии",
      unverified: "Наличие уточняется",
      error: "Произошла ошибка. Попробуйте позже.",
      open: "Открыть чат",
      close: "Закрыть чат",
      send: "Отправить",
    },
  };

  function currentLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && COPY[saved]) return saved;
    } catch (_) {}
    return "ka";
  }

  const lang = currentLang();
  const text = COPY[lang];
  const TITLE = script.dataset.title || text.title;

  const STOP_WORDS = [
    "მინდა", "მაქვს", "არის", "რომელიც", "სად", "რა", "გთხოვ", "გამარჯობა", "მომძებნე", "მაჩვენე",
    "პროდუქტი", "პროდუქტები", "ფასი", "ღირს", "ლარი", "ლარად", "მაღაზია", "შეგიძლია",
    "please", "with", "the", "and", "want", "need", "looking", "for", "show", "find", "me", "price",
    "хочу", "нужно", "пожалуйста", "цена", "найди", "покажи", "товар", "товары",
  ];

  const css = `
    #mb-ai-root, #mb-ai-root * { box-sizing: border-box; }
    #mb-ai-root {
      --mb-accent: var(--brand, #16834a);
      --mb-accent-2: var(--brand-2, #0f6339);
      --mb-surface: var(--surface, #ffffff);
      --mb-soft: var(--surface-2, #f2f5f0);
      --mb-line: var(--line, #dfe6df);
      --mb-ink: var(--ink, #14251b);
      --mb-muted: var(--muted, #5f7265);
      position: fixed; right: 22px; bottom: 22px; z-index: 900;
      font-family: 'Noto Sans Georgian', system-ui, -apple-system, 'Segoe UI', sans-serif;
      font-size: 14px; color: var(--mb-ink);
    }
    body.has-cookie-banner #mb-ai-root { bottom: 96px; }
    #mb-ai-toggle {
      border: 0; border-radius: 999px; padding: 13px 18px;
      background: var(--mb-accent); color: #fff;
      box-shadow: 0 10px 28px -12px rgba(11, 45, 27, .6);
      cursor: pointer; font: inherit; font-size: 14px; font-weight: 700;
      display: flex; align-items: center; gap: 9px;
      transition: background .2s ease, transform .2s ease, box-shadow .2s ease;
    }
    #mb-ai-toggle:hover { background: var(--mb-accent-2); transform: translateY(-1px); box-shadow: 0 14px 30px -12px rgba(11, 45, 27, .65); }
    #mb-ai-toggle:active { transform: scale(.98); }
    #mb-ai-toggle:focus-visible, #mb-ai-send:focus-visible, #mb-ai-close:focus-visible, #mb-ai-input:focus-visible {
      outline: 3px solid var(--orange, #f28c28); outline-offset: 2px;
    }
    #mb-ai-panel {
      display: flex; flex-direction: column; position: absolute; right: 0; bottom: 64px;
      width: min(390px, calc(100vw - 28px)); height: min(590px, calc(100vh - 140px));
      min-height: 370px; background: var(--mb-surface); color: var(--mb-ink);
      border: 1px solid var(--mb-line); border-radius: 18px; overflow: hidden;
      box-shadow: 0 24px 60px -34px rgba(11, 45, 27, .55);
      opacity: 0; visibility: hidden; pointer-events: none;
      transform: translateY(14px) scale(.96); transform-origin: bottom right;
      transition: opacity .2s ease, transform .24s cubic-bezier(.25,.8,.25,1), visibility 0s linear .24s;
    }
    #mb-ai-panel.mb-open {
      opacity: 1; visibility: visible; pointer-events: auto; transform: none;
      transition: opacity .22s ease, transform .26s cubic-bezier(.25,.8,.25,1), visibility 0s;
    }
    #mb-ai-head { background: var(--mb-accent); color: #fff; padding: 14px 16px; display: flex; align-items: center; gap: 10px; }
    #mb-ai-avatar { width: 37px; height: 37px; border-radius: 50%; background: rgba(255,255,255,.18); display: grid; place-items: center; font-size: 18px; }
    #mb-ai-headcopy { min-width: 0; flex: 1; }
    #mb-ai-title { font-size: 14px; font-weight: 700; }
    #mb-ai-subtitle { font-size: 11px; opacity: .85; margin-top: 3px; }
    #mb-ai-close { background: transparent; border: 0; color: #fff; font-size: 24px; cursor: pointer; line-height: 1; padding: 3px 6px; }
    #mb-ai-messages { flex: 1; overflow-y: auto; padding: 14px; background: var(--mb-soft); display: flex; flex-direction: column; gap: 10px; }
    .mb-ai-row { display: flex; width: 100%; }
    .mb-ai-row.user { justify-content: flex-end; }
    .mb-ai-bubble { max-width: 88%; padding: 10px 12px; border-radius: 14px; background: var(--mb-surface); border: 1px solid var(--mb-line); font-size: 13px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
    .mb-ai-row.user .mb-ai-bubble { background: var(--mb-accent); border-color: var(--mb-accent); color: #fff; }
    .mb-ai-products { display: grid; gap: 8px; width: 100%; }
    .mb-ai-product { display: grid; grid-template-columns: 62px 1fr; gap: 10px; background: var(--mb-surface); border: 1px solid var(--mb-line); border-radius: 12px; padding: 9px; color: inherit; text-decoration: none; }
    .mb-ai-product:hover { border-color: var(--mb-accent); }
    .mb-ai-product img, .mb-ai-ph { width: 62px; height: 62px; object-fit: cover; border-radius: 8px; background: var(--mb-soft); }
    .mb-ai-ph { display: grid; place-items: center; color: var(--mb-muted); font-size: 22px; }
    .mb-ai-productname { font-size: 12px; font-weight: 700; line-height: 1.4; }
    .mb-ai-productmeta { font-size: 11px; color: var(--mb-muted); margin-top: 3px; }
    .mb-ai-productprice { font-size: 12px; font-weight: 700; margin-top: 5px; color: var(--mb-accent-2); }
    .mb-ai-stock { font-size: 10px; margin-top: 3px; }
    #mb-ai-compose { display: flex; gap: 8px; padding: 11px; background: var(--mb-surface); border-top: 1px solid var(--mb-line); }
    #mb-ai-input { min-width: 0; flex: 1; min-height: 42px; max-height: 100px; resize: none; border: 1px solid var(--mb-line); border-radius: 12px; padding: 10px 11px; color: var(--mb-ink); background: var(--mb-surface); font: inherit; font-size: 13px; outline: none; }
    #mb-ai-send { border: 0; border-radius: 12px; min-width: 46px; padding: 0 13px; background: var(--mb-accent); color: #fff; cursor: pointer; font-size: 17px; }
    #mb-ai-send:hover { background: var(--mb-accent-2); }
    #mb-ai-send:disabled { opacity: .55; cursor: wait; }
    #mb-ai-note { padding: 0 12px 9px; font-size: 10px; color: var(--mb-muted); background: var(--mb-surface); }
    .mb-ai-typing { color: var(--mb-muted); font-size: 12px; padding: 5px 2px; }
    @media (max-width: 640px) {
      #mb-ai-root { right: 12px; bottom: 12px; }
      body.has-cookie-banner #mb-ai-root { bottom: 174px; }
      #mb-ai-panel { position: fixed; left: 8px; right: 8px; width: auto; bottom: 76px; height: min(76vh, 650px); }
      body.has-cookie-banner #mb-ai-panel { bottom: 236px; height: min(62vh, 520px); }
      #mb-ai-toggle { padding: 12px 15px; }
    }
  `;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "mb-ai-root";
  root.innerHTML = `
    <section id="mb-ai-panel" role="dialog" aria-label="${escapeAttribute(TITLE)}" aria-modal="false">
      <header id="mb-ai-head">
        <div id="mb-ai-avatar" aria-hidden="true">✦</div>
        <div id="mb-ai-headcopy">
          <div id="mb-ai-title">${escapeHTML(TITLE)}</div>
          <div id="mb-ai-subtitle">${escapeHTML(text.subtitle)}</div>
        </div>
        <button id="mb-ai-close" type="button" aria-label="${escapeAttribute(text.close)}">×</button>
      </header>
      <div id="mb-ai-messages" role="log" aria-live="polite"></div>
      <form id="mb-ai-compose">
        <textarea id="mb-ai-input" rows="1" maxlength="1200" placeholder="${escapeAttribute(text.placeholder)}" aria-label="${escapeAttribute(text.placeholder)}"></textarea>
        <button id="mb-ai-send" type="submit" aria-label="${escapeAttribute(text.send)}">➤</button>
      </form>
      <div id="mb-ai-note">${escapeHTML(text.note)}</div>
    </section>
    <button id="mb-ai-toggle" type="button" aria-expanded="false" aria-label="${escapeAttribute(text.open)}">
      <span aria-hidden="true">✦</span><span>${escapeHTML(text.title)}</span>
    </button>
  `;
  document.body.appendChild(root);

  const panel = root.querySelector("#mb-ai-panel");
  const toggle = root.querySelector("#mb-ai-toggle");
  const close = root.querySelector("#mb-ai-close");
  const messages = root.querySelector("#mb-ai-messages");
  const form = root.querySelector("#mb-ai-compose");
  const input = root.querySelector("#mb-ai-input");
  const send = root.querySelector("#mb-ai-send");

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
  }
  function escapeAttribute(value) { return escapeHTML(value); }

  function openPanel() {
    panel.classList.add("mb-open");
    toggle.setAttribute("aria-expanded", "true");
    input.focus();
  }
  function closePanel() {
    panel.classList.remove("mb-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }
  function addMessage(value, who) {
    const row = document.createElement("div");
    row.className = `mb-ai-row ${who}`;
    const bubble = document.createElement("div");
    bubble.className = "mb-ai-bubble";
    bubble.textContent = value;
    row.appendChild(bubble);
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  }
  function addProducts(products) {
    if (!Array.isArray(products) || !products.length) return;
    const wrap = document.createElement("div");
    wrap.className = "mb-ai-products";
    products.slice(0, 6).forEach((product) => {
      const card = document.createElement("a");
      card.className = "mb-ai-product";
      const url = safeUrl(product.productUrl);
      if (url) {
        card.href = url;
        card.rel = "noopener";
      } else {
        card.href = "#";
        card.addEventListener("click", (event) => event.preventDefault());
      }

      const imageUrl = product.imageUrl ? safeUrl(product.imageUrl) : null;
      if (imageUrl) {
        const img = document.createElement("img");
        img.src = imageUrl;
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => { img.style.visibility = "hidden"; };
        card.appendChild(img);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "mb-ai-ph";
        placeholder.textContent = "□";
        card.appendChild(placeholder);
      }

      const details = document.createElement("div");
      const name = document.createElement("div");
      name.className = "mb-ai-productname";
      name.textContent = product.name || "—";
      details.appendChild(name);

      if (product.storeName) {
        const store = document.createElement("div");
        store.className = "mb-ai-productmeta";
        store.textContent = product.storeName;
        details.appendChild(store);
      }

      const price = document.createElement("div");
      price.className = "mb-ai-productprice";
      price.textContent = product.priceVerified && Number.isFinite(Number(product.price))
        ? `${Number(product.price).toLocaleString("ka-GE")} ₾`
        : text.priceUnknown;
      details.appendChild(price);

      const stock = document.createElement("div");
      stock.className = "mb-ai-stock";
      if (product.stockStatus === "available") {
        stock.textContent = text.available;
        stock.style.color = "#15803d";
      } else if (product.stockStatus === "out_of_stock") {
        stock.textContent = text.out;
        stock.style.color = "#b45309";
      } else {
        stock.textContent = text.unverified;
        stock.style.color = "#a16207";
      }
      details.appendChild(stock);

      card.appendChild(details);
      wrap.appendChild(card);
    });
    messages.appendChild(wrap);
    messages.scrollTop = messages.scrollHeight;
  }
  function safeUrl(value) {
    try {
      const url = new URL(value, window.location.origin);
      return ["https:", "http:"].includes(url.protocol) ? url.href : null;
    } catch (_) { return null; }
  }
  function showTyping() {
    const el = document.createElement("div");
    el.className = "mb-ai-typing";
    el.textContent = text.thinking;
    el.dataset.typing = "1";
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }
  function removeTyping() {
    const el = messages.querySelector("[data-typing='1']");
    if (el) el.remove();
  }

  /* ---------------------- local catalog (no backend) ---------------------- */

  function readLocalDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      const db = raw ? JSON.parse(raw) : null;
      return db && Array.isArray(db.products) ? db : null;
    } catch (_) {
      return null;
    }
  }

  function searchLocal(message) {
    const db = readLocalDb();
    if (!db) return { reply: text.none, products: [] };

    const sellers = Array.isArray(db.sellers) ? db.sellers : [];
    const categories = Array.isArray(db.categories) ? db.categories : [];
    const sellerById = (id) => sellers.find((entry) => entry.id === id) || null;
    const categoryLabel = (id) => categories.find((entry) => entry.id === id)?.label || "";

    const terms = [...new Set(
      (message.toLowerCase().match(/[a-zა-ჰ0-9]{2,}/giu) || [])
        .filter((term) => !STOP_WORDS.includes(term)),
    )];

    let products = db.products.filter((product) => product.status !== "rejected");
    if (MODE === "store" && STORE_SLUG) {
      products = products.filter((product) => {
        const seller = sellerById(product.sellerId);
        if (!seller) return false;
        return seller.id === STORE_SLUG
          || String(seller.name || "").toLowerCase() === STORE_SLUG.toLowerCase();
      });
    }

    const ranked = products
      .map((product) => {
        const haystack = [
          product.title,
          product.description,
          product.brand,
          categoryLabel(product.category),
          sellerById(product.sellerId)?.name,
        ].join(" ").toLowerCase();
        let score = 0;
        terms.forEach((term) => { if (haystack.includes(term)) score += 1; });
        return { product, score };
      })
      .filter((entry) => (terms.length ? entry.score > 0 : true))
      .sort((a, b) => b.score - a.score || (b.product.sold || 0) - (a.product.sold || 0))
      .slice(0, 6)
      .map(({ product }) => {
        const seller = sellerById(product.sellerId);
        return {
          id: String(product.id),
          name: product.title,
          description: product.description || "",
          price: Number.isFinite(Number(product.price)) ? Number(product.price) : null,
          currency: "GEL",
          priceVerified: Number.isFinite(Number(product.price)),
          stockStatus: Number(product.stock) > 0 ? "available" : "out_of_stock",
          storeName: seller ? `${seller.name}${seller.city ? ` · ${seller.city}` : ""}` : "",
          imageUrl: product.image || "",
          productUrl: `/product.html?id=${product.id}`,
        };
      });

    return {
      reply: ranked.length ? text.found(ranked.length) : text.none,
      products: ranked,
    };
  }

  /* -------------------------------- sending -------------------------------- */

  let sending = false;
  // null = not tried yet, true = backend answered before, false = no backend here.
  let apiAvailable = null;

  async function askServer(message) {
    const response = await fetch(API_URL, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        assistantType: MODE,
        storeSlug: MODE === "store" ? STORE_SLUG : null,
      }),
    });
    if (!response.ok) throw new Error("assistant api unavailable");
    const data = await response.json();
    if (!data || (!data.reply && !(data.products || []).length)) throw new Error("empty reply");
    return { reply: data.reply, products: data.products || [] };
  }

  addMessage(MODE === "store" ? text.greetingStore : text.greeting, "assistant");

  toggle.addEventListener("click", () => panel.classList.contains("mb-open") ? closePanel() : openPanel());
  close.addEventListener("click", closePanel);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("mb-open")) closePanel();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || sending) return;

    addMessage(message, "user");
    input.value = "";
    sending = true;
    send.disabled = true;
    showTyping();

    let result = null;
    if (apiAvailable !== false) {
      try {
        result = await askServer(message);
        apiAvailable = true;
      } catch (_) {
        apiAvailable = false;
      }
    }
    // No backend yet (static demo) or the API is unreachable — answer from this
    // site's own catalog instead of showing an error.
    if (!result) result = searchLocal(message);

    removeTyping();
    addMessage(result.reply || text.error, "assistant");
    addProducts(result.products);
    sending = false;
    send.disabled = false;
    input.focus();
  });
})();
