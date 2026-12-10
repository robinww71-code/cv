(function () {
  var root = document.documentElement;
  var stored = localStorage.getItem("cv-theme");
  if (stored === "light" || stored === "dark") root.dataset.theme = stored;
  else root.dataset.theme = "dark";

  var themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      localStorage.setItem("cv-theme", next);
      themeBtn.setAttribute("aria-label", next === "dark" ? "切换到浅色" : "切换到深色");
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
        copyBtn.textContent = "已复制";
        setTimeout(function () { copyBtn.textContent = "复制链接"; }, 1600);
      });
    });
  }
})();
