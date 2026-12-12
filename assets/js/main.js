(function () {
  "use strict";

  var header = document.getElementById("header");
  var menu = document.getElementById("mobile-menu");
  var burger = document.querySelector(".burger");
  var menuClose = menu ? menu.querySelector(".mobile-menu__close") : null;
  var lastFocused = null;

  /* Header state + active navigation */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = ["about", "services", "gallery", "reviews", "contacts"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 22);

    var marker = window.scrollY + window.innerHeight * 0.32;
    var current = "";

    sections.forEach(function (section) {
      if (section.offsetTop <= marker) current = section.id;
    });

    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + current);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  function focusableIn(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function openMenu() {
    if (!menu || !burger) return;
    lastFocused = document.activeElement;
    menu.hidden = false;
    burger.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    window.requestAnimationFrame(function () {
      menu.classList.add("is-open");
      window.setTimeout(function () {
        if (menuClose) menuClose.focus({ preventScroll: true });
      }, 40);
    });
    document.addEventListener("keydown", onMenuKeydown);
  }

  function closeMenu(restoreFocus) {
    if (!menu || !burger) return;
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    document.removeEventListener("keydown", onMenuKeydown);

    window.setTimeout(function () {
      menu.hidden = true;
    }, 380);

    if (restoreFocus !== false && lastFocused) {
      lastFocused.focus({ preventScroll: true });
    }
  }

  function onMenuKeydown(event) {
    if (event.key === "Escape") {
      closeMenu();
      return;
    }

    if (event.key !== "Tab" || !menu) return;

    var items = focusableIn(menu);
    if (!items.length) return;

    var first = items[0];
    var last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (burger) {
    burger.addEventListener("click", function () {
      if (burger.getAttribute("aria-expanded") === "true") closeMenu();
      else openMenu();
    });
  }

  if (menuClose) {
    menuClose.addEventListener("click", function () { closeMenu(); });
  }

  if (menu) {
    Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]')).forEach(function (link) {
      link.addEventListener("click", function () { closeMenu(false); });
    });
  }

  /* Scroll reveal */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-in"); });
  }

  /* Price tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));

  function selectTab(tab, setFocus) {
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    panels.forEach(function (panel) {
      panel.hidden = panel.id !== tab.getAttribute("aria-controls");
    });

    if (setFocus) tab.focus();
  }

  var tabsBar = document.querySelector(".tabs");

  function updateTabsFade() {
    if (!tabsBar) return;
    var atEnd = tabsBar.scrollLeft + tabsBar.clientWidth >= tabsBar.scrollWidth - 4;
    tabsBar.classList.toggle("is-at-end", atEnd);
  }

  if (tabsBar) {
    tabsBar.addEventListener("scroll", updateTabsFade, { passive: true });
    window.addEventListener("resize", updateTabsFade);
    updateTabsFade();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { selectTab(tab, false); });

    tab.addEventListener("keydown", function (event) {
      var nextIndex = index;

      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;

      event.preventDefault();
      selectTab(tabs[nextIndex], true);
    });
  });

  /* Reviews slider */
  var viewport = document.getElementById("reviews-viewport");
  var sliderPrev = document.querySelector("[data-slider-prev]");
  var sliderNext = document.querySelector("[data-slider-next]");

  function sliderStep() {
    if (!viewport) return 320;
    var card = viewport.querySelector(".review-card");
    return card ? card.getBoundingClientRect().width + 16 : 320;
  }

  function updateSlider() {
    if (!viewport || !sliderPrev || !sliderNext) return;
    var max = viewport.scrollWidth - viewport.clientWidth;
    sliderPrev.disabled = viewport.scrollLeft <= 2;
    sliderNext.disabled = viewport.scrollLeft >= max - 2;
  }

  if (viewport && sliderPrev && sliderNext) {
    sliderPrev.addEventListener("click", function () {
      viewport.scrollBy({ left: -sliderStep(), behavior: "smooth" });
    });

    sliderNext.addEventListener("click", function () {
      viewport.scrollBy({ left: sliderStep(), behavior: "smooth" });
    });

    viewport.addEventListener("scroll", updateSlider, { passive: true });
    window.addEventListener("resize", updateSlider);
    window.addEventListener("load", updateSlider);

    viewport.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      viewport.scrollBy({
        left: event.key === "ArrowRight" ? sliderStep() : -sliderStep(),
        behavior: "smooth"
      });
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateSlider);
    }

    window.requestAnimationFrame(updateSlider);
  }

  /* Gallery lightbox */
  var lightbox = document.getElementById("lightbox");
  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery__item"));
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxCounter = document.getElementById("lightbox-counter");
  var lightboxTrigger = null;
  var currentPhoto = 0;

  function pad(number) {
    return number < 10 ? "0" + number : String(number);
  }

  function renderPhoto() {
    var item = items[currentPhoto];
    if (!item) return;
    var source = item.querySelector("img");

    lightboxImg.src = source.currentSrc || source.src;
    lightboxImg.alt = source.alt;
    lightboxCaption.textContent = item.getAttribute("data-caption") || "";
    lightboxCounter.textContent = pad(currentPhoto + 1) + " / " + pad(items.length);

    var nextItem = items[(currentPhoto + 1) % items.length];
    if (nextItem) {
      var preload = new Image();
      preload.src = nextItem.querySelector("img").src;
    }
  }

  function openLightbox(index, trigger) {
    if (!lightbox || !lightboxImg || typeof lightbox.showModal !== "function") return false;
    currentPhoto = index;
    lightboxTrigger = trigger;
    renderPhoto();
    document.body.classList.add("lightbox-open");
    lightbox.showModal();
    return true;
  }

  function stepPhoto(direction) {
    currentPhoto = (currentPhoto + direction + items.length) % items.length;
    renderPhoto();
  }

  items.forEach(function (item, index) {
    item.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (openLightbox(index, item)) event.preventDefault();
    });
  });

  if (lightbox) {
    var closeButton = lightbox.querySelector(".lightbox__close");
    var prevButton = lightbox.querySelector(".lightbox__nav--prev");
    var nextButton = lightbox.querySelector(".lightbox__nav--next");

    if (closeButton) closeButton.addEventListener("click", function () { lightbox.close(); });
    if (prevButton) prevButton.addEventListener("click", function () { stepPhoto(-1); });
    if (nextButton) nextButton.addEventListener("click", function () { stepPhoto(1); });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepPhoto(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepPhoto(1);
      }
    });

    lightbox.addEventListener("close", function () {
      document.body.classList.remove("lightbox-open");
      if (lightboxTrigger) lightboxTrigger.focus({ preventScroll: true });
    });
  }

  /* Year */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
