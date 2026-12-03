/* Shared behaviour: smooth scroll, progress bar, cursor, menu, page-transition wipe */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DV = (window.DV = { reduce: reduce, lenis: null });
  var html = document.documentElement;

  gsap.registerPlugin(ScrollTrigger);

  /* ---- Smooth scrolling (Lenis driven by the GSAP ticker) ---- */
  if (!reduce && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    DV.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  DV.scrollTo = function (target, opts) {
    if (DV.lenis) DV.lenis.scrollTo(target, opts || { duration: 1.6 });
    else { var el = typeof target === "string" ? document.querySelector(target) : target; if (el && el.scrollIntoView) el.scrollIntoView(); }
  };

  /* ---- Scroll progress ---- */
  var bar = document.createElement("div");
  bar.className = "progress";
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

  /* ---- Cursor ---- */
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce) {
    var cur = document.createElement("div");
    cur.className = "cursor";
    document.body.appendChild(cur);
    var xTo = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" });
    var yTo = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
    window.addEventListener("mousemove", function (e) { cur.classList.add("on"); xTo(e.clientX); yTo(e.clientY); });
    document.addEventListener("mouseover", function (e) {
      cur.classList.toggle("big", !!e.target.closest("[data-cursor], a, button"));
    });
  }

  /* ---- Mobile menu ---- */
  var burger = document.querySelector(".nav-burger");
  var menu = document.querySelector(".menu");
  if (burger && menu) {
    var open = false;
    var items = menu.querySelectorAll("a span");
    burger.addEventListener("click", function () {
      open = !open;
      document.body.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", open);
      if (open) {
        gsap.set(menu, { visibility: "visible" });
        gsap.to(menu, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" });
        gsap.to(items, { yPercent: -105, duration: 0.8, ease: "power4.out", stagger: 0.07, delay: 0.25 });
        if (DV.lenis) DV.lenis.stop();
      } else {
        gsap.to(menu, { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: "power4.inOut", onComplete: function () { gsap.set(menu, { visibility: "hidden" }); gsap.set(items, { yPercent: 0 }); } });
        if (DV.lenis) DV.lenis.start();
      }
    });
    menu.querySelectorAll("a[href^='#']").forEach(function (a) {
      a.addEventListener("click", function () { if (open) burger.click(); });
    });
  }

  /* ---- In-page anchors ---- */
  document.querySelectorAll("a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); DV.scrollTo(id); }
    });
  });

  /* ---- Page transitions: colour wipe between pages ---- */
  var wipe = document.createElement("div");
  wipe.className = "wipe";
  document.body.appendChild(wipe);
  DV.arrived = html.classList.contains("arriving");

  function reveal() {
    gsap.set(wipe, { yPercent: 0 });
    html.classList.remove("arriving");
    gsap.fromTo(wipe, { yPercent: 0 }, { yPercent: -100, duration: 0.9, ease: "power4.inOut", delay: 0.1, onComplete: function () { gsap.set(wipe, { yPercent: 100 }); } });
    try { sessionStorage.removeItem("dvWipe"); } catch (e) {}
  }
  if (DV.arrived) reveal();

  window.addEventListener("pageshow", function (e) {
    if (e.persisted) { gsap.set(wipe, { yPercent: 100 }); html.classList.remove("arriving"); }
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-wipe]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reduce) return;
    e.preventDefault();
    var color = a.getAttribute("data-wipe") || "#000";
    wipe.style.setProperty("--wipe", color);
    try { sessionStorage.setItem("dvWipe", color); } catch (err) {}
    gsap.fromTo(wipe, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: "power4.inOut", onComplete: function () { window.location.href = a.href; } });
  });

  /* ---- Tiny helpers shared by page scripts ---- */
  DV.splitWords = function (el) {
    var text = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    return text.map(function (w) {
      var s = document.createElement("span");
      s.className = "w";
      s.textContent = w;
      el.appendChild(s);
      el.appendChild(document.createTextNode(" "));
      return s;
    });
  };
  DV.splitChars = function (el) {
    var out = [];
    var text = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", text);
    text.split(" ").forEach(function (word, wi, arr) {
      var wrap = document.createElement("span");
      wrap.className = "word";
      wrap.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) {
        var m = document.createElement("span");
        m.className = "mask";
        var c = document.createElement("span");
        c.className = "ch";
        c.textContent = ch;
        m.appendChild(c);
        wrap.appendChild(m);
        out.push(c);
      });
      el.appendChild(wrap);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return out;
  };
})();
