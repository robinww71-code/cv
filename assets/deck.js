(function () {
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var index = 0;
  var startX = 0;
  var startTarget = null;

  function fromHash() {
    var n = parseInt(String(location.hash || "").replace("#", ""), 10);
    if (n >= 1 && n <= slides.length) return n - 1;
    return 0;
  }

  function show(i) {
    index = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach(function (el, n) { el.classList.toggle("is-off", n !== index); });
    document.querySelectorAll("[data-deck-dot]").forEach(function (dot, n) {
      dot.setAttribute("aria-current", n === index ? "true" : "false");
    });
    var count = document.querySelector("[data-deck-count]");
    if (count) count.textContent = (index + 1) + " / " + slides.length;
    var prev = document.querySelector("[data-deck-prev]");
    var next = document.querySelector("[data-deck-next]");
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === slides.length - 1;
    var hash = "#" + (index + 1);
    if (location.hash !== hash) {
      history.replaceState(null, "", location.pathname + location.search + hash);
    }
  }

  var dots = document.querySelector("[data-deck-dots]");
  slides.forEach(function (_, n) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "deck-dot";
    button.setAttribute("data-deck-dot", "");
    button.setAttribute("aria-label", String(n + 1));
    button.addEventListener("click", function () { show(n); });
    dots.appendChild(button);
  });

  document.querySelector("[data-deck-prev]").addEventListener("click", function () { show(index - 1); });
  document.querySelector("[data-deck-next]").addEventListener("click", function () { show(index + 1); });

  document.addEventListener("keydown", function (event) {
    var tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      show(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === "Home") {
      show(0);
    } else if (event.key === "End") {
      show(slides.length - 1);
    }
  });

  document.addEventListener("pointerdown", function (event) {
    startX = event.clientX;
    startTarget = event.target;
  });
  document.addEventListener("pointerup", function (event) {
    if (startTarget && startTarget.closest && startTarget.closest("button, a, input")) return;
    var delta = event.clientX - startX;
    if (Math.abs(delta) < 60) return;
    show(delta < 0 ? index + 1 : index - 1);
  });

  function navLabels() {
    var lang = localStorage.getItem("cv-lang") || "zh-CN";
    var table = (window.CV_I18N && window.CV_I18N[lang]) || {};
    var prev = document.querySelector("[data-deck-prev]");
    var next = document.querySelector("[data-deck-next]");
    var nav = document.querySelector(".deck-nav");
    if (prev && table["deck.prev"]) prev.setAttribute("aria-label", table["deck.prev"]);
    if (next && table["deck.next"]) next.setAttribute("aria-label", table["deck.next"]);
    if (nav && table["deck.nav"]) nav.setAttribute("aria-label", table["deck.nav"]);
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", navLabels);
  });

  window.addEventListener("hashchange", function () { show(fromHash()); });
  navLabels();
  show(fromHash());
})();
