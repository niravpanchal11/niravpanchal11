// Portfolio assistant widget
(function () {
  "use strict";

  var CFG = window.PORTFOLIO_CONFIG || { API_BASE: "", API_KEY: "" };
  var API = CFG.API_BASE + "/chat";
  var PHOTO = "./image/my_profile_photo.jpg";
  var SUGGESTIONS = ["What does Nirav do?", "AI/ML experience", "Data engineering", "Certifications", "How to contact?"];
  var GREETING = "Hi! 👋 I'm Nirav's assistant. Ask me about his AI/ML and data engineering work, skills, certifications or how to get in touch.";

  function apiHeaders() {
    var h = { "Content-Type": "application/json" };
    if (CFG.API_KEY) { h.apikey = CFG.API_KEY; }
    return h;
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  // Escape HTML, then turn URLs and emails into links
  function format(text) {
    var safe = String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
    safe = safe.replace(/\b(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    safe = safe.replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.]+)/g, '$1<a href="mailto:$2">$2</a>');
    return safe;
  }

  function Chatbot() {
    this.open = false;
    this.busy = false;
    this.build();
  }

  Chatbot.prototype.build = function () {
    if (document.getElementById("chatbot-widget")) return;
    var self = this;

    var root = el("div");
    root.id = "chatbot-widget";
    root.innerHTML =
      '<div class="chatbot-container" id="chatbot-container" role="dialog" aria-label="Chat with Nirav\'s assistant" aria-modal="false">' +
        '<div class="chatbot-header">' +
          '<div class="chatbot-avatar"><img src="' + PHOTO + '" alt=""></div>' +
          '<div class="chatbot-title"><h3>Ask about Nirav</h3><p>Online · instant answers</p></div>' +
          '<button class="chatbot-icon-btn" id="chatbot-reset" type="button" aria-label="Restart conversation" title="Restart"><i class="bi bi-arrow-counterclockwise"></i></button>' +
          '<button class="chatbot-icon-btn" id="chatbot-close" type="button" aria-label="Close chat"><i class="bi bi-x-lg"></i></button>' +
        '</div>' +
        '<div class="chatbot-messages" id="chatbot-messages" aria-live="polite"></div>' +
        '<div class="chatbot-suggestions" id="chatbot-suggestions"></div>' +
        '<form class="chatbot-input-area" id="chatbot-form">' +
          '<input type="text" id="chatbot-input" class="chatbot-input" placeholder="Ask a question…" autocomplete="off" maxlength="500" aria-label="Message">' +
          '<button id="chatbot-send" class="chatbot-send-btn" type="submit" aria-label="Send" disabled><i class="bi bi-arrow-up"></i></button>' +
        '</form>' +
        '<div class="chatbot-footnote">Automated assistant — for anything specific, email Nirav directly.</div>' +
      '</div>' +
      '<button id="chatbot-toggle" class="chatbot-toggle" type="button" aria-label="Open chat" aria-expanded="false" aria-controls="chatbot-container">' +
        '<i class="bi bi-chat-text-fill icon-open"></i><i class="bi bi-x-lg icon-close"></i><span class="chatbot-badge"></span>' +
      '</button>';
    document.body.appendChild(root);

    this.root = root;
    this.messages = root.querySelector("#chatbot-messages");
    this.suggestions = root.querySelector("#chatbot-suggestions");
    this.input = root.querySelector("#chatbot-input");
    this.send = root.querySelector("#chatbot-send");
    this.toggleBtn = root.querySelector("#chatbot-toggle");

    this.reset();

    this.toggleBtn.addEventListener("click", function () { self.setOpen(!self.open); });
    root.querySelector("#chatbot-close").addEventListener("click", function () { self.setOpen(false); });
    root.querySelector("#chatbot-reset").addEventListener("click", function () { self.reset(); self.input.focus(); });
    this.input.addEventListener("input", function () { self.send.disabled = !self.input.value.trim() || self.busy; });
    root.querySelector("#chatbot-form").addEventListener("submit", function (e) {
      e.preventDefault();
      self.ask(self.input.value);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && self.open) { self.setOpen(false); self.toggleBtn.focus(); }
    });
  };

  Chatbot.prototype.reset = function () {
    this.messages.innerHTML = "";
    this.add(GREETING, "bot");
    this.renderSuggestions(SUGGESTIONS);
  };

  Chatbot.prototype.setOpen = function (open) {
    this.open = open;
    this.root.classList.toggle("open", open);
    this.root.classList.add("seen");
    this.toggleBtn.setAttribute("aria-expanded", String(open));
    this.toggleBtn.setAttribute("aria-label", open ? "Close chat" : "Open chat");
    if (open) { var i = this.input; setTimeout(function () { i.focus(); }, 150); }
  };

  Chatbot.prototype.renderSuggestions = function (list) {
    var self = this;
    this.suggestions.innerHTML = "";
    list.forEach(function (text) {
      var chip = el("button", "chatbot-chip");
      chip.type = "button";
      chip.textContent = text;
      chip.addEventListener("click", function () { self.ask(text); });
      self.suggestions.appendChild(chip);
    });
    this.suggestions.style.display = list.length ? "" : "none";
  };

  Chatbot.prototype.add = function (text, who) {
    var row = el("div", "chatbot-message " + who + "-message");
    row.appendChild(el("div", "bubble", format(text)));
    this.messages.appendChild(row);
    this.messages.scrollTop = this.messages.scrollHeight;
    return row;
  };

  Chatbot.prototype.ask = async function (raw) {
    var text = String(raw || "").trim();
    if (!text || this.busy) return;

    this.busy = true;
    this.add(text, "user");
    this.input.value = "";
    this.send.disabled = true;
    this.renderSuggestions([]);

    var typing = el("div", "chatbot-message bot-message typing-indicator");
    typing.appendChild(el("div", "bubble", "<span></span><span></span><span></span>"));
    this.messages.appendChild(typing);
    this.messages.scrollTop = this.messages.scrollHeight;

    var reply;
    try {
      var res = await fetch(API, {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify({ message: text })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      reply = (await res.json()).response;
    } catch (err) {
      reply = "Sorry, I can't reach the server right now. You can email Nirav directly at niravpanchal9980@gmail.com.";
    }

    typing.remove();
    this.add(reply, "bot");
    this.busy = false;
    this.renderSuggestions(SUGGESTIONS.filter(function (s) { return s !== text; }).slice(0, 3));
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { new Chatbot(); });
  } else {
    new Chatbot();
  }
})();
