/*
  モバイルメニュー、実績の絞り込み、画像の拡大表示。
  実績の追加や削除は index.html 側で行います。このファイルは通常、編集不要です。
*/
(function () {
  "use strict";

  function init() {
    setupNav();
    setupFilters();
    setupLightbox();
  }

  function setupNav() {
    var nav = document.querySelector("#site-nav");
    var toggle = document.querySelector(".nav-toggle");
    if (!nav || !toggle) return;

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    }

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!open);
      if (!open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var dialog = document.querySelector("#lightbox");
      if (dialog && dialog.open) return;
      if (!nav.classList.contains("is-open")) return;
      setOpen(false);
      toggle.focus();
    });

    var desktop = window.matchMedia("(min-width: 768px)");
    var onChange = function (event) {
      if (event.matches) setOpen(false);
    };
    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", onChange);
    } else if (typeof desktop.addListener === "function") {
      desktop.addListener(onChange);
    }
  }

  function setupFilters() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".filter"));
    var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
    var status = document.querySelector("#filter-status");
    var countEl = document.querySelector("#filter-count");
    var empty = document.querySelector("#gallery-empty");
    var dialog = document.querySelector("#lightbox");
    if (!buttons.length) return;

    function labelFor(name) {
      var button = buttons.filter(function (item) {
        return item.getAttribute("data-filter") === name;
      })[0];
      return button ? button.textContent.replace(/\s+/g, " ").trim() : name;
    }

    function applyFilter(name, announce) {
      var visible = 0;
      items.forEach(function (item) {
        var show = name === "all" || item.getAttribute("data-category") === name;
        item.hidden = !show;
        if (show) visible += 1;
      });

      buttons.forEach(function (button) {
        var active = button.getAttribute("data-filter") === name;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (countEl) countEl.textContent = visible + "件";
      if (empty) empty.hidden = visible !== 0;
      if (announce && dialog && dialog.open) dialog.close();
      if (announce && status) {
        status.textContent = name === "all"
          ? "すべての実績を表示しています。" + visible + "件です。"
          : labelFor(name) + "を表示しています。" + visible + "件です。";
      }
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.getAttribute("data-filter"), true);
      });
    });

    applyFilter("all", false);
  }

  function setupLightbox() {
    var dialog = document.querySelector("#lightbox");
    if (!dialog || typeof dialog.showModal !== "function") return;

    var image = document.querySelector("#lightbox-image");
    var title = document.querySelector("#lightbox-title");
    var category = document.querySelector("#lightbox-category");
    var detail = document.querySelector("#lightbox-detail");
    var count = document.querySelector("#lightbox-count");
    var closeButton = document.querySelector("#lightbox-close");
    var prevButton = document.querySelector("#lightbox-prev");
    var nextButton = document.querySelector("#lightbox-next");
    var current = 0;

    function text(node) {
      return node ? node.textContent.replace(/\s+/g, " ").trim() : "";
    }

    function cards() {
      return Array.prototype.slice.call(document.querySelectorAll(".gallery-card")).filter(function (card) {
        var item = card.closest(".gallery-item");
        return item && !item.hidden;
      });
    }

    function show(card) {
      var list = cards();
      var index = list.indexOf(card);
      if (index < 0) return;
      current = index;
      var source = card.querySelector("img");
      if (source && image) {
        image.src = source.getAttribute("src");
        image.alt = source.getAttribute("alt") || "";
      }
      if (title) title.textContent = text(card.querySelector(".gallery-title"));
      if (category) category.textContent = text(card.querySelector(".gallery-category"));
      if (detail) detail.textContent = text(card.querySelector(".gallery-detail"));
      if (count) count.textContent = (index + 1) + " / " + list.length;
      if (!dialog.open) dialog.showModal();
    }

    function step(delta) {
      var list = cards();
      if (!list.length) return;
      var next = (current + delta + list.length) % list.length;
      show(list[next]);
    }

    document.querySelectorAll(".gallery-card").forEach(function (card) {
      card.addEventListener("click", function (event) {
        event.preventDefault();
        show(card);
      });
    });

    if (closeButton) {
      closeButton.addEventListener("click", function () {
        dialog.close();
      });
    }
    if (prevButton) prevButton.addEventListener("click", function () { step(-1); });
    if (nextButton) nextButton.addEventListener("click", function () { step(1); });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
