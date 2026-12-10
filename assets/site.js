(function () {
  var LANGS = ["zh-CN", "zh-TW", "en"];
  var VERSIONS = ["pm", "pd", "tm"];
  var root = document.documentElement;
  var page = document.body.getAttribute("data-page") || "home";
  var current = "zh-CN";

  var themeStored = localStorage.getItem("cv-theme");
  if (themeStored === "light" || themeStored === "dark") root.dataset.theme = themeStored;
  else root.dataset.theme = "dark";

  function dict() {
    return (window.CV_I18N && window.CV_I18N[current]) || {};
  }

  function t(key) {
    var table = dict();
    return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : "";
  }

  function readLang() {
    var fromUrl = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(fromUrl) >= 0) return fromUrl;
    var stored = localStorage.getItem("cv-lang");
    if (LANGS.indexOf(stored) >= 0) return stored;
    return "zh-CN";
  }

  function writeUrl(lang) {
    var params = new URLSearchParams(location.search);
    if (lang === "zh-CN") params.delete("lang");
    else params.set("lang", lang);
    var query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
  }

  function withLang(href) {
    var url = new URL(href, location.href);
    if (current === "zh-CN") url.searchParams.delete("lang");
    else url.searchParams.set("lang", current);
    return url.pathname.split("/").pop() + url.search;
  }

  function apply(lang) {
    current = lang;
    var table = dict();
    root.lang = table.htmlLang || lang;
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var value = t(node.getAttribute("data-i18n"));
      if (value) node.textContent = value;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (node) {
      var value = t(node.getAttribute("data-i18n-html"));
      if (value) node.innerHTML = value;
    });
    document.querySelectorAll("[data-lang-href]").forEach(function (node) {
      node.setAttribute("href", withLang(node.getAttribute("data-lang-href")));
    });
    var title = t(page + ".title");
    if (title) document.title = title;
    var desc = document.querySelector('meta[name="description"]');
    var description = t(page + ".description");
    if (desc && description) desc.setAttribute("content", description);
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (node) {
      var value = t(node.getAttribute("data-i18n-aria"));
      if (value) node.setAttribute("aria-label", value);
    });
    applyVersion();
    var themeBtn = document.querySelector("[data-theme-toggle]");
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", root.dataset.theme === "dark" ? t("theme.toLight") : t("theme.toDark"));
    }
    var shareBtn = document.querySelector("[data-share-open]");
    if (shareBtn) shareBtn.setAttribute("aria-label", t("share.aria"));
    var copyBtn = document.querySelector("[data-share-copy]");
    if (copyBtn) copyBtn.textContent = t("share.copy");
    root.removeAttribute("data-i18n-pending");
  }

  function readVersion() {
    var v = new URLSearchParams(location.search).get("v");
    return VERSIONS.indexOf(v) >= 0 ? v : "";
  }

  function applyVersion() {
    var v = readVersion();
    document.querySelectorAll("[data-version]").forEach(function (btn) {
      var selected = v ? btn.getAttribute("data-version") === v : btn.getAttribute("data-version") === "all";
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    if (page !== "resume" || !v) return;
    var role = document.querySelector("[data-i18n='resume.role']");
    var target = document.querySelector("[data-i18n='resume.target']");
    var summary = document.querySelector("[data-i18n='resume.summary']");
    if (role) role.textContent = t("v." + v + ".role");
    if (target) target.textContent = t("v." + v + ".target");
    if (summary) summary.textContent = t("v." + v + ".summary");
    var title = t("v." + v + ".title");
    if (title) document.title = title;
  }

  document.querySelectorAll("[data-version]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-version");
      var params = new URLSearchParams(location.search);
      if (!v || v === "all") params.delete("v");
      else params.set("v", v);
      var query = params.toString();
      history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
      apply(current);
    });
  });

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lang = btn.getAttribute("data-lang");
      localStorage.setItem("cv-lang", lang);
      writeUrl(lang);
      apply(lang);
    });
  });

  var themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      localStorage.setItem("cv-theme", next);
      themeBtn.setAttribute("aria-label", next === "dark" ? t("theme.toLight") : t("theme.toDark"));
    });
  }

  var modal = document.querySelector("[data-share-modal]");
  var openBtn = document.querySelector("[data-share-open]");
  var linkBox = document.querySelector("[data-share-link]");
  if (openBtn && modal) {
    openBtn.addEventListener("click", function () {
      if (linkBox) linkBox.value = location.href;
      modal.classList.add("open");
      if (linkBox) linkBox.focus();
    });
  }
  document.querySelectorAll("[data-share-close]").forEach(function (btn) {
    btn.addEventListener("click", function () { modal.classList.remove("open"); });
  });
  var copyBtn = document.querySelector("[data-share-copy]");
  if (copyBtn && linkBox) {
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(linkBox.value).then(function () {
        copyBtn.textContent = t("share.copied");
        setTimeout(function () { copyBtn.textContent = t("share.copy"); }, 1600);
      });
    });
  }

  var initial = readLang();
  if (new URLSearchParams(location.search).get("lang")) {
    localStorage.setItem("cv-lang", initial);
  }
  apply(initial);
})();
