/* AKEI site chat widget — talks to the Cloudflare Worker, never sees the API key. */
(function () {
  "use strict";

  var WORKER_URL = "https://akei-site-bot.andruha77.workers.dev/";
  var PHONE_DISPLAY = "+371 29 760 588";
  var PHONE_TEL = "+37129760588";
  var WA = "37129760588";
  var EMAIL = "info@akei.lv";

  var lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  var STR = {
    en: {
      title: "AKEI Assistant",
      sub: "Automotive electronics",
      ph: "Ask about a repair…",
      greet: "Hi! I can answer questions about automotive electronics and ECU/module repair at AKEI. How can I help?",
      contact: "Contact the master",
      off: "The assistant is briefly unavailable. Please contact the master directly:",
      open: "Chat with us"
    },
    ru: {
      title: "Помощник AKEI",
      sub: "Автоэлектроника",
      ph: "Спросите про ремонт…",
      greet: "Здравствуйте! Отвечу на вопросы по автоэлектронике и ремонту блоков в AKEI. Чем могу помочь?",
      contact: "Связаться с мастером",
      off: "Помощник ненадолго недоступен. Свяжитесь с мастером напрямую:",
      open: "Чат с нами"
    },
    lv: {
      title: "AKEI asistents",
      sub: "Auto elektronika",
      ph: "Jautājiet par remontu…",
      greet: "Sveiki! Atbildēšu uz jautājumiem par auto elektroniku un bloku remontu AKEI. Kā varu palīdzēt?",
      contact: "Sazināties ar meistaru",
      off: "Asistents īslaicīgi nav pieejams. Lūdzu, sazinieties ar meistaru tieši:",
      open: "Čats ar mums"
    }
  };
  var t = STR[lang] || STR.en;

  var css =
    "#akei-bot *{box-sizing:border-box;margin:0;padding:0;font-family:'DM Sans',system-ui,Arial,sans-serif;}" +
    "#akei-bot-launch{position:fixed;right:20px;bottom:20px;z-index:99998;display:flex;align-items:center;gap:9px;" +
      "background:#f0ad2e;color:#111;border:none;border-radius:40px;padding:12px 18px;cursor:pointer;" +
      "font-weight:600;font-size:15px;box-shadow:0 6px 22px rgba(0,0,0,.35);transition:transform .15s;}" +
    "#akei-bot-launch:hover{transform:translateY(-2px);}" +
    "#akei-bot-launch svg{width:20px;height:20px;}" +
    "#akei-bot{position:fixed;right:20px;bottom:20px;z-index:99999;width:370px;max-width:calc(100vw - 32px);" +
      "height:560px;max-height:calc(100vh - 32px);background:#111;border:1px solid #333;border-radius:16px;" +
      "display:none;flex-direction:column;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.5);}" +
    "#akei-bot.open{display:flex;}" +
    "#akei-bot .hd{background:#181818;border-bottom:1px solid #333;padding:14px 16px;display:flex;align-items:center;gap:11px;}" +
    "#akei-bot .hd .logo{width:34px;height:34px;border-radius:8px;background:#f0ad2e;color:#111;display:flex;" +
      "align-items:center;justify-content:center;font-family:'Bebas Neue',sans-serif;font-size:19px;font-weight:700;letter-spacing:1px;}" +
    "#akei-bot .hd .ttl{flex:1;}" +
    "#akei-bot .hd .ttl b{color:#eee;font-size:15px;display:block;line-height:1.2;}" +
    "#akei-bot .hd .ttl span{color:#b8b8b8;font-size:12px;}" +
    "#akei-bot .hd .x{background:none;border:none;color:#b8b8b8;font-size:22px;cursor:pointer;line-height:1;padding:0 4px;}" +
    "#akei-bot .hd .x:hover{color:#fff;}" +
    "#akei-bot .msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#0f0f0f;}" +
    "#akei-bot .m{max-width:85%;padding:10px 13px;border-radius:12px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word;}" +
    "#akei-bot .m.bot{background:#1e1e1e;color:#eee;border:1px solid #2c2c2c;align-self:flex-start;border-bottom-left-radius:4px;}" +
    "#akei-bot .m.me{background:#f0ad2e;color:#111;align-self:flex-end;border-bottom-right-radius:4px;font-weight:500;}" +
    "#akei-bot .m a{color:#f0ad2e;}" +
    "#akei-bot .m.me a{color:#5a3d00;}" +
    "#akei-bot .typing{display:flex;gap:4px;align-self:flex-start;padding:12px 14px;background:#1e1e1e;border:1px solid #2c2c2c;border-radius:12px;}" +
    "#akei-bot .typing span{width:7px;height:7px;border-radius:50%;background:#888;animation:akblink 1.2s infinite;}" +
    "#akei-bot .typing span:nth-child(2){animation-delay:.2s;}#akei-bot .typing span:nth-child(3){animation-delay:.4s;}" +
    "@keyframes akblink{0%,60%,100%{opacity:.25;}30%{opacity:1;}}" +
    "#akei-bot .cta{padding:8px 16px;background:#161616;border-top:1px solid #2a2a2a;display:flex;gap:8px;flex-wrap:wrap;}" +
    "#akei-bot .cta a{flex:1;min-width:0;text-align:center;font-size:12.5px;font-weight:600;text-decoration:none;" +
      "padding:8px 6px;border-radius:8px;border:1px solid #333;color:#eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
    "#akei-bot .cta a.wa{background:#1f7a3d;border-color:#1f7a3d;color:#fff;}" +
    "#akei-bot .cta a.mail{background:#222;}" +
    "#akei-bot .inp{display:flex;gap:8px;padding:12px;background:#181818;border-top:1px solid #333;}" +
    "#akei-bot .inp textarea{flex:1;resize:none;height:42px;max-height:110px;background:#0f0f0f;border:1px solid #333;" +
      "border-radius:10px;color:#eee;padding:11px 12px;font-size:14px;outline:none;}" +
    "#akei-bot .inp textarea:focus{border-color:#f0ad2e;}" +
    "#akei-bot .inp button{background:#f0ad2e;border:none;border-radius:10px;width:44px;cursor:pointer;color:#111;display:flex;align-items:center;justify-content:center;}" +
    "#akei-bot .inp button:disabled{opacity:.5;cursor:default;}" +
    "#akei-bot .inp button svg{width:20px;height:20px;}" +
    "@media(max-width:480px){#akei-bot{right:8px;bottom:8px;max-height:calc(100vh - 16px);}#akei-bot-launch{right:12px;bottom:12px;}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement("div");
  wrap.id = "akei-bot-root";
  wrap.innerHTML =
    '<button id="akei-bot-launch" aria-label="' + t.open + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 21 11.5z"/></svg>' +
      '<span>' + t.open + '</span>' +
    '</button>' +
    '<div id="akei-bot" role="dialog" aria-label="' + t.title + '">' +
      '<div class="hd"><div class="logo">AK</div>' +
        '<div class="ttl"><b>' + t.title + '</b><span>' + t.sub + '</span></div>' +
        '<button class="x" aria-label="close">&times;</button></div>' +
      '<div class="msgs" id="akei-msgs"></div>' +
      '<div class="cta">' +
        '<a class="wa" href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a href="tel:' + PHONE_TEL + '">' + PHONE_DISPLAY + '</a>' +
        '<a class="mail" href="mailto:' + EMAIL + '">E-mail</a>' +
      '</div>' +
      '<div class="inp"><textarea id="akei-in" placeholder="' + t.ph + '" rows="1"></textarea>' +
        '<button id="akei-send" aria-label="send"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 11l18-8-8 18-2-7-8-3z"/></svg></button></div>' +
    '</div>';
  document.body.appendChild(wrap);

  var panel = document.getElementById("akei-bot");
  var launch = document.getElementById("akei-bot-launch");
  var msgsEl = document.getElementById("akei-msgs");
  var inEl = document.getElementById("akei-in");
  var sendBtn = document.getElementById("akei-send");
  var history = [];
  var busy = false;
  var greeted = false;

  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function linkify(s) {
    s = esc(s);
    s = s.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/(info@akei\.lv)/g, '<a href="mailto:$1">$1</a>');
    s = s.replace(/(\+371[\s\d]{6,})/g, function (m) { return '<a href="tel:' + m.replace(/\s/g, "") + '">' + m.trim() + "</a>"; });
    return s;
  }
  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "m " + who;
    d.innerHTML = who === "bot" ? linkify(text) : esc(text);
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  function showTyping() {
    var d = document.createElement("div");
    d.className = "typing";
    d.id = "akei-typing";
    d.innerHTML = "<span></span><span></span><span></span>";
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  function hideTyping() { var e = document.getElementById("akei-typing"); if (e) e.remove(); }

  function openPanel() {
    panel.classList.add("open");
    launch.style.display = "none";
    if (!greeted) { addMsg(t.greet, "bot"); greeted = true; }
    setTimeout(function () { inEl.focus(); }, 100);
  }
  function closePanel() { panel.classList.remove("open"); launch.style.display = "flex"; }

  launch.addEventListener("click", openPanel);
  panel.querySelector(".x").addEventListener("click", closePanel);

  inEl.addEventListener("input", function () {
    inEl.style.height = "42px";
    inEl.style.height = Math.min(inEl.scrollHeight, 110) + "px";
  });
  inEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  });
  sendBtn.addEventListener("click", send);

  function send() {
    if (busy) return;
    var text = inEl.value.trim();
    if (!text) return;
    addMsg(text, "me");
    history.push({ role: "user", content: text });
    inEl.value = "";
    inEl.style.height = "42px";
    busy = true; sendBtn.disabled = true;
    showTyping();

    fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-20) })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        hideTyping();
        if (data && data.reply) {
          addMsg(data.reply, "bot");
          history.push({ role: "assistant", content: data.reply });
        } else {
          addMsg(t.off + "\n" + PHONE_DISPLAY + " · " + EMAIL, "bot");
        }
      })
      .catch(function () {
        hideTyping();
        addMsg(t.off + "\n" + PHONE_DISPLAY + " · " + EMAIL, "bot");
      })
      .finally(function () { busy = false; sendBtn.disabled = false; inEl.focus(); });
  }
})();
