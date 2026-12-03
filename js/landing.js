/* Landing page: preloader, hero expand, text reveals, pinned horizontal gallery, stacking cards, marquee, footer */
(function () {
  "use strict";
  var DV = window.DV;
  var SITE = window.SITE || { links: {} };
  var PROJECTS = window.PROJECTS || [];
  var reduce = DV.reduce;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Build project cards + load their fonts ---------- */
  var track = $("#workTrack");
  var fontHref = "https://fonts.googleapis.com/css2?" +
    PROJECTS.map(function (p) { return p.fonts.split("|").map(function (f) { return "family=" + f; }).join("&"); }).join("&") + "&display=swap";
  var fl = document.createElement("link");
  fl.rel = "stylesheet"; fl.href = fontHref;
  document.head.appendChild(fl);

  PROJECTS.forEach(function (p, i) {
    var a = document.createElement("a");
    a.className = "card";
    a.href = "projects/" + p.slug + ".html";
    a.setAttribute("data-wipe", p.colors[1]);
    a.setAttribute("data-cursor", "");
    a.style.setProperty("--c0", p.colors[0]);
    a.style.setProperty("--c1", p.colors[1]);
    a.style.setProperty("--c2", p.colors[2]);
    a.style.setProperty("--cf", p.titleFont);
    var bg = '<div class="card-bg' + (p.cover ? " has-img" : "") + '"' + (p.cover ? ' style="background-image:url(\'' + p.cover + '\')"' : "") + "></div>";
    a.innerHTML = bg +
      (p.logo ? '<img class="card-logo" src="' + p.logo + '" alt="" loading="lazy">' : "") +
      '<div class="card-top"><span>' + String(i + 1).padStart(2, "0") + "</span><span>" + (p.year || p.category) + "</span></div>" +
      '<div class="card-bottom"><h3 class="card-title">' + p.title + '</h3><p class="card-tag">' + p.tagline + '</p>' +
      '<span class="card-go">View project <i></i></span></div>';
    track.appendChild(a);
  });
  var pc = $("#projCount");
  if (pc) { pc.textContent = PROJECTS.length; pc.setAttribute("data-count", PROJECTS.length); }

  /* ---------- Contact links ---------- */
  var L = SITE.links || {};
  var wrap = $("#contactLinks");
  var defs = [
    ["email", "Email me", function (v) { return "mailto:" + v; }],
    ["instagram", "Instagram", function (v) { return v; }],
    ["facebook", "Facebook", function (v) { return v; }],
    ["whatsapp", "WhatsApp", function (v) { return v; }],
    ["portfolio", "Portfolio site", function (v) { return v; }]
  ];
  defs.forEach(function (d) {
    if (!L[d[0]]) return;
    var a = document.createElement("a");
    a.className = "btn"; a.href = d[2](L[d[0]]); a.textContent = d[1];
    a.setAttribute("data-cursor", "");
    if (d[0] !== "email") { a.target = "_blank"; a.rel = "noopener"; }
    wrap.appendChild(a);
  });
  $("#yr").textContent = new Date().getFullYear();

  /* ---------- Magnetic buttons ---------- */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: "power3" });
      });
      b.addEventListener("mouseleave", function () { gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,.4)" }); });
    });
  }

  /* ---------- Reduced motion: show everything, skip the choreography ---------- */
  if (reduce) {
    $(".loader").style.display = "none";
    $(".hero-frame").style.clipPath = "none";
    $(".hero-frame img").style.transform = "none";
    $$(".statement-text .w").forEach(function (w) { w.style.opacity = 1; });
    $(".portrait").style.clipPath = "none";
    $(".portrait img").style.filter = "none";
    return;
  }

  /* ---------- Initial hidden states ---------- */
  gsap.set(".hero-line .mask > span", { yPercent: 115 });
  gsap.set([".hero-meta"], { opacity: 0, y: 20 });

  function heroIn() {
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.to(".hero-line .mask > span", { yPercent: 0, duration: 1.5, stagger: 0.12 }, 0)
      .fromTo(".hero-frame", { clipPath: "inset(48% 46% 48% 46% round 6px)" }, { clipPath: "inset(18% 32% 18% 32% round 6px)", duration: 1.6, ease: "power4.inOut" }, 0)
      .to(".hero-meta", { opacity: 1, y: 0, duration: 1 }, 0.8)
      .add(function () { if (DV.lenis) DV.lenis.start(); initScroll(); }, 0.6);
  }

  /* ---------- Preloader ---------- */
  var loader = $(".loader");
  if (DV.arrived) {
    loader.style.display = "none";
    gsap.delayedCall(0.6, heroIn);
  } else {
    if (DV.lenis) DV.lenis.stop();
    var cnt = { v: 0 }, num = $(".loader-count b");
    gsap.timeline()
      .to(cnt, { v: 100, duration: 1.8, ease: "power2.inOut", onUpdate: function () { num.textContent = Math.round(cnt.v); } })
      .to(".loader-inner", { y: -30, opacity: 0, duration: 0.5, ease: "power2.in" })
      .to(loader, { yPercent: -100, duration: 1, ease: "power4.inOut" }, "-=.1")
      .add(heroIn, "-=.55")
      .set(loader, { display: "none" });
  }

  /* ---------- Scroll choreography ---------- */
  var started = false;
  function initScroll() {
    if (started) return; started = true;

    /* Hero: frame expands to full-bleed, headline lines split apart */
    var h = gsap.timeline({ scrollTrigger: { trigger: "#hero", start: "top top", end: "+=170%", scrub: 1, pin: true, anticipatePin: 1 } });
    h.to(".hero-frame", { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" }, 0)
     .to(".hero-frame img", { scale: 1, ease: "none" }, 0)
     .to(".hero-line.l1", { xPercent: -26, ease: "none" }, 0)
     .to(".hero-line.l2", { xPercent: 22, ease: "none" }, 0)
     .to(".hero-line.l3", { xPercent: -14, ease: "none" }, 0)
     .to(".hero-meta", { opacity: 0, y: -24, ease: "none", duration: 0.3 }, 0)
     .to(".hero-title", { scale: 1.12, opacity: 0, ease: "none", duration: 0.35 }, 0.7)
     .to(".hero-frame img", { filter: "grayscale(0) contrast(1.05) brightness(.9)", ease: "none", duration: 0.4 }, 0.6);

    /* Statement: words light up in sequence */
    var words = DV.splitWords($("#statementText"));
    gsap.to(words, { opacity: 1, stagger: 0.6, ease: "none", scrollTrigger: { trigger: ".statement-text", start: "top 82%", end: "bottom 58%", scrub: true } });

    /* About */
    ScrollTrigger.create({ trigger: ".about", start: "top 70%", once: true, onEnter: function () {
      gsap.to(".portrait", { clipPath: "inset(0% 0 0% 0)", duration: 1.6, ease: "power4.inOut" });
      gsap.to(".about-title .mask > span", { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.12, delay: 0.2 });
    } });
    gsap.set(".about-title .mask > span", { yPercent: 115 });
    gsap.to(".portrait img", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".portrait", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(".portrait img", { filter: "grayscale(1) contrast(1.05)" }, { filter: "grayscale(0) contrast(1.02)", ease: "none", scrollTrigger: { trigger: ".portrait", start: "top 60%", end: "center 30%", scrub: true } });
    $$(".reveal").forEach(function (el) {
      gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    $$("[data-count]").forEach(function (el) {
      var end = parseInt(el.getAttribute("data-count"), 10) || 0, o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: function () {
        gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v); } });
      } });
    });

    /* Work: pinned horizontal scroll (desktop) */
    ScrollTrigger.matchMedia({
      "(min-width: 901px)": function () {
        var head = $(".work-head"), tr = $("#workTrack");
        var dist = function () { return head.offsetWidth + tr.scrollWidth + parseFloat(getComputedStyle(tr).paddingRight) - window.innerWidth; };
        var move = gsap.to([head, tr], { x: function () { return -dist(); }, ease: "none",
          scrollTrigger: { trigger: "#work", start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
        $$(".card").forEach(function (c) {
          gsap.fromTo($(".card-bg", c), { xPercent: -7 }, { xPercent: 7, ease: "none",
            scrollTrigger: { trigger: c, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
        });
      },
      "(max-width: 900px)": function () {
        $$(".card").forEach(function (c) {
          gsap.from(c, { y: 70, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 88%" } });
        });
      }
    });

    /* Craft: cards sink back as the next one stacks on top */
    var caps = $$(".cap");
    caps.forEach(function (c, i) {
      if (i === caps.length - 1) return;
      gsap.to(c, { scale: 0.92, filter: "brightness(0.4)", ease: "none", scrollTrigger: { trigger: caps[i + 1], start: "top 85%", end: "top 20%", scrub: true } });
    });
    gsap.from(".craft-title", { yPercent: 40, opacity: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".craft-title", start: "top 88%" } });

    /* Marquee: drifts constantly, speeds up with scroll velocity */
    var tweens = $$(".marquee-inner").map(function (inner, i) {
      return gsap.fromTo(inner, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 38, ease: "none", repeat: -1 });
    });
    ScrollTrigger.create({ onUpdate: function (self) {
      var v = Math.min(Math.abs(self.getVelocity()) / 220, 7);
      gsap.to(tweens, { timeScale: 1 + v, duration: 0.25, overwrite: true });
      gsap.to(tweens, { timeScale: 1, duration: 1.2, delay: 0.25, overwrite: false });
    } });

    /* Contact: title rises, content parallax */
    gsap.from(".contact-title", { y: 90, opacity: 0, duration: 1.3, ease: "power4.out", scrollTrigger: { trigger: ".contact", start: "top 65%" } });
    gsap.from(".contact-links .btn", { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".contact-links", start: "top 92%" } });
    gsap.fromTo(".contact-inner", { yPercent: -10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 20%", scrub: true } });

    ScrollTrigger.refresh();
  }

  window.addEventListener("load", function () { setTimeout(function () { ScrollTrigger.refresh(); }, 300); });
})();
