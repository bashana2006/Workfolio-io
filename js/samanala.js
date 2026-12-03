/* Samanala Sankalana 2026 page: logo intro + tilt, scroll reveals, rules, colours, countdown, collage, lightbox */
(function () {
  "use strict";
  var DV = window.DV, reduce = DV.reduce;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Colour swatches: click to copy the hex code ---------- */
  var toast = $("#toast");
  function say(msg) {
    toast.textContent = msg;
    gsap.killTweensOf(toast);
    gsap.fromTo(toast, { y: 40, opacity: 0 }, { y: 0, xPercent: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
    gsap.to(toast, { y: 40, opacity: 0, duration: 0.4, delay: 1.8, ease: "power2.in" });
  }
  gsap.set(toast, { xPercent: -50 });
  $$(".swatch").forEach(function (s) {
    s.addEventListener("click", function () {
      var hex = s.getAttribute("data-hex");
      var done = function () { say("Copied " + hex); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(done, done);
      else done();
    });
  });

  /* ---------- Lightbox for the key photos ---------- */
  var imgs = $$(".kp img").map(function (i) { return { src: i.getAttribute("src"), alt: i.getAttribute("alt") }; });
  var lb = $("#lightbox"), lbImg = $("img", lb), lbCount = $(".lb-count", lb), cur = 0;
  function show(i) {
    cur = (i + imgs.length) % imgs.length;
    lbImg.src = imgs[cur].src; lbImg.alt = imgs[cur].alt;
    lbCount.textContent = String(cur + 1).padStart(2, "0") + " / " + String(imgs.length).padStart(2, "0");
    gsap.fromTo(lbImg, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out" });
  }
  function openLB(i) { lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); gsap.to(lb, { opacity: 1, duration: 0.4 }); show(i); if (DV.lenis) DV.lenis.stop(); }
  function closeLB() { gsap.to(lb, { opacity: 0, duration: 0.3, onComplete: function () { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); } }); if (DV.lenis) DV.lenis.start(); }
  $$(".kp").forEach(function (f, i) { f.tabIndex = 0; f.setAttribute("data-cursor", ""); f.addEventListener("click", function () { openLB(i); }); f.addEventListener("keydown", function (e) { if (e.key === "Enter") openLB(i); }); });
  $(".lb-close", lb).addEventListener("click", closeLB);
  $(".lb-prev", lb).addEventListener("click", function () { show(cur - 1); });
  $(".lb-next", lb).addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(); });
  window.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLB(); if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1);
  });

  if (reduce) { $$(".cd").forEach(function (c) { c.classList.add("on"); }); $(".cd-line i").style.transform = "none"; return; }

  /* ---------- Hero intro ---------- */
  var logo = $(".logo"), wrap = $("#logoWrap");
  gsap.set(logo, { opacity: 0, scale: 0.8, rotateX: 18, y: 40 });
  gsap.set([".hero-kicker", ".hero-sub", ".hero-chips li", ".hero-scroll"], { opacity: 0, y: 24 });
  var delay = DV.arrived ? 1.0 : 0.25;
  var tl = gsap.timeline({ delay: delay, defaults: { ease: "power4.out" } });
  tl.to(".hero-kicker", { opacity: 1, y: 0, duration: 1 }, 0)
    .to(logo, { opacity: 1, scale: 1, rotateX: 0, y: 0, duration: 1.9, ease: "expo.out" }, 0.1)
    .to(".hero-sub", { opacity: 1, y: 0, duration: 1.1 }, 1.0)
    .to(".hero-chips li", { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 1.2)
    .to(".hero-scroll", { opacity: 0.85, y: 0, duration: 1 }, 1.7)
    .add(function () { idle(); }, 1.9);

  /* idle float + mouse tilt: transforms only, never a shadow or glow on the logo */
  var floating;
  function idle() {
    floating = gsap.to(wrap, { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
      var rx = gsap.quickTo(logo, "rotateX", { duration: 0.8, ease: "power3" });
      var ry = gsap.quickTo(logo, "rotateY", { duration: 0.8, ease: "power3" });
      window.addEventListener("mousemove", function (e) {
        ry((e.clientX / innerWidth - 0.5) * 12);
        rx(-(e.clientY / innerHeight - 0.5) * 9);
      });
    }
  }

  /* hero leaves: logo drifts up and softens as the next section arrives */
  gsap.to(".hero-stage", { yPercent: -14, opacity: 0, ease: "none", scrollTrigger: { trigger: ".sk-hero", start: "top top", end: "bottom 15%", scrub: true } });
  gsap.to(".sk-hero .deco", { opacity: 0.15, ease: "none", scrollTrigger: { trigger: ".sk-hero", start: "40% top", end: "bottom top", scrub: true } });

  /* ---------- Banners wipe in from the left like the slide headers ---------- */
  $$(".banner").forEach(function (b) {
    gsap.from(b, { scaleX: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: b, start: "top 88%" } });
    gsap.from($("h2", b), { x: -60, opacity: 0, duration: 1.2, delay: 0.15, ease: "power4.out", scrollTrigger: { trigger: b, start: "top 88%" } });
  });

  /* ---------- Generic reveals ---------- */
  $$(".reveal").forEach(function (el) {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  gsap.from(".show", { y: 60, opacity: 0, scale: 0.92, duration: 1, stagger: 0.14, ease: "power3.out", scrollTrigger: { trigger: ".shows", start: "top 88%" } });
  $$(".id-head").forEach(function (h) {
    gsap.from(h, { x: -40, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 90%" } });
  });

  /* ---------- Logo rules: cards rise, then the tick / crosses pop ---------- */
  $$(".rule").forEach(function (r, i) {
    var st = { trigger: r, start: "top 88%" };
    gsap.from(r, { y: 80, opacity: 0, duration: 1.1, delay: i * 0.1, ease: "power3.out", scrollTrigger: st });
    gsap.from($(".badge", r), { scale: 0, rotate: -30, duration: 0.9, delay: 0.5 + i * 0.1, ease: "back.out(2.4)", scrollTrigger: st });
  });

  /* ---------- Colours: slide up, numbers count up ---------- */
  $$(".swatch").forEach(function (s, i) {
    gsap.from(s, { y: 90, opacity: 0, duration: 1.2, delay: i * 0.12, ease: "power4.out", scrollTrigger: { trigger: s, start: "top 88%" } });
    $$("em[data-n]", s).forEach(function (em) {
      var end = parseInt(em.getAttribute("data-n"), 10), o = { v: 0 };
      ScrollTrigger.create({ trigger: s, start: "top 85%", once: true, onEnter: function () {
        gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: function () { em.textContent = Math.round(o.v); } });
      } });
    });
  });

  /* ---------- Typography rows ---------- */
  $$(".type-row").forEach(function (row) {
    gsap.from(row, { y: 40, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: row, start: "top 90%" } });
    gsap.from($(".dd", row), { xPercent: -30, opacity: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: row, start: "top 90%" } });
  });

  /* ---------- Countdown: the line fills as you scroll, each day lights up in turn ---------- */
  var cds = $$(".cd");
  gsap.to(".cd-line i", { scaleX: 1, ease: "none", scrollTrigger: {
    trigger: ".countdown", start: "top 65%", end: "bottom 70%", scrub: 0.5,
    onUpdate: function (self) { cds.forEach(function (c, i) { c.classList.toggle("on", self.progress >= i / (cds.length - 1) - 0.001); }); }
  } });
  cds.forEach(function (c, i) {
    gsap.from($("img", c), { y: 80, opacity: 0, scale: 0.9, duration: 1.1, delay: i * 0.05, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 90%" } });
    gsap.from($("figcaption", c), { y: 20, opacity: 0, duration: 0.9, delay: 0.3, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 90%" } });
  });

  /* ---------- Tickets, crew pass, posts ---------- */
  gsap.fromTo(".tix-main img", { rotateX: 22, y: 60, opacity: 0.4 }, { rotateX: 0, y: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: ".tix-main", start: "top 92%", end: "top 40%", scrub: 0.6 } });
  gsap.from(".tix-crew", { rotateY: 40, opacity: 0, x: 60, duration: 1.3, ease: "power4.out", transformPerspective: 900, scrollTrigger: { trigger: ".tix-crew", start: "top 88%" } });
  gsap.from(".posts img", { y: 90, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".posts", start: "top 88%" } });

  /* ---------- Key photos: drift at different speeds as you scroll ---------- */
  $$(".kp").forEach(function (k, i) {
    gsap.from(k, { opacity: 0, y: 80, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: k, start: "top 92%" } });
    var sp = parseFloat(k.getAttribute("data-speed")) || 0.1;
    if (window.innerWidth > 900) gsap.to(k, { y: -sp * 400, ease: "none", scrollTrigger: { trigger: "#collage", start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- Credits ---------- */
  $$(".cr").forEach(function (c, i) {
    gsap.from(c, { y: 60, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 90%" } });
  });

  /* ---------- Next ---------- */
  gsap.from(".p-next .next-title", { y: 80, opacity: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".p-next", start: "top 75%" } });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
