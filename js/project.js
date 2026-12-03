/* Project pages: hero intro, scroll reveals, gallery + lightbox, marquee */
(function () {
  "use strict";
  var DV = window.DV, reduce = DV.reduce;
  var slug = document.body.getAttribute("data-slug");
  var P = (window.PROJECTS || []).filter(function (x) { return x.slug === slug; })[0];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!P) return;

  /* ---------- Hero background photo (first gallery image, if any) ---------- */
  if (P.images && P.images.length) {
    $(".hero-bg").style.backgroundImage = "url('../" + P.images[0] + "')";
  } else { $(".hero-bg").style.display = "none"; }

  /* ---------- Gallery ---------- */
  var grid = $("#gallery-grid");
  var shots = [];
  if (P.images && P.images.length) {
    P.images.forEach(function (src, i) {
      var f = document.createElement("figure");
      f.className = "shot"; f.setAttribute("data-cursor", ""); f.tabIndex = 0;
      f.innerHTML = '<img loading="lazy" decoding="async" alt="' + P.title + ' photo ' + (i + 1) + '" src="../' + src + '"><figcaption>' + String(i + 1).padStart(2, "0") + "</figcaption>";
      f.addEventListener("click", function () { openLB(i); });
      f.addEventListener("keydown", function (e) { if (e.key === "Enter") openLB(i); });
      grid.appendChild(f); shots.push(f);
    });
  } else {
    ["a", "b", "c", "d", "b", "a"].forEach(function (k, i) {
      var f = document.createElement("div");
      f.className = "shot ph " + k;
      f.textContent = "Photo " + String(i + 1).padStart(2, "0") + " - coming soon";
      grid.appendChild(f); shots.push(f);
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = $("#lightbox"), lbImg = $("img", lb), lbCount = $(".lb-count", lb), cur = 0;
  function show(i) {
    cur = (i + P.images.length) % P.images.length;
    lbImg.src = "../" + P.images[cur];
    lbCount.textContent = String(cur + 1).padStart(2, "0") + " / " + String(P.images.length).padStart(2, "0");
    gsap.fromTo(lbImg, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out" });
  }
  function openLB(i) {
    lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
    gsap.to(lb, { opacity: 1, duration: 0.4 }); show(i);
    if (DV.lenis) DV.lenis.stop();
  }
  function closeLB() {
    gsap.to(lb, { opacity: 0, duration: 0.3, onComplete: function () { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); } });
    if (DV.lenis) DV.lenis.start();
  }
  $(".lb-close", lb).addEventListener("click", closeLB);
  $(".lb-prev", lb).addEventListener("click", function () { show(cur - 1); });
  $(".lb-next", lb).addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(); });
  window.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });

  /* ---------- Reduced motion ---------- */
  if (reduce) {
    shots.forEach(function (s) { s.style.clipPath = "none"; });
    $$(".shot img").forEach(function (i) { i.style.transform = "none"; });
    return;
  }

  /* ---------- Hero intro ---------- */
  gsap.set(".p-title .mask > span", { yPercent: 115 });
  gsap.set([".hero-kicker", ".hero-tag", ".hero-year", ".hero-scroll"], { opacity: 0 });
  var delay = DV.arrived ? 1.0 : 0.2;
  var tl = gsap.timeline({ delay: delay, defaults: { ease: "power4.out" } });
  tl.to(".hero-kicker", { opacity: 1, y: 0, duration: 1 }, 0)
    .to(".p-title .mask > span", { yPercent: 0, duration: 1.6, stagger: 0.14 }, 0.1)
    .to(".hero-tag", { opacity: 1, duration: 1.2 }, 0.9)
    .to(".hero-year", { opacity: body_year_opacity(), duration: 1.2 }, 1.0)
    .to(".hero-scroll", { opacity: 1, duration: 1 }, 1.3);
  function body_year_opacity() { return 1; }

  /* Hero parallax as you scroll away */
  gsap.to(".hero-inner", { yPercent: 28, opacity: 0.0, ease: "none", scrollTrigger: { trigger: ".p-hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero-bg", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".p-hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".deco", { opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".p-hero", start: "30% top", end: "bottom top", scrub: true } });

  /* ---------- Story reveals ---------- */
  $$(".reveal").forEach(function (el, i) {
    gsap.from(el, { y: 60, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  gsap.from(".story-grid .eyebrow", { opacity: 0, x: -30, duration: 1, scrollTrigger: { trigger: ".p-story", start: "top 75%" } });

  /* ---------- Marquee: scroll-linked drift ---------- */
  var mq = $(".p-marquee-inner");
  gsap.fromTo(mq, { xPercent: 0 }, { xPercent: -50, ease: "none", scrollTrigger: { trigger: ".p-marquee", start: "top bottom", end: "bottom top", scrub: 0.6 } });

  /* ---------- Gallery: staggered clip reveals + image parallax ---------- */
  gsap.from(".gallery-head h2", { y: 80, opacity: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".gallery-head", start: "top 82%" } });
  shots.forEach(function (s) {
    gsap.to(s, { clipPath: "inset(0 0 0% 0)", duration: 1.4, ease: "power4.inOut", scrollTrigger: { trigger: s, start: "top 90%" } });
    var img = $("img", s);
    if (img) {
      gsap.to(img, { scale: 1, duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: s, start: "top 90%" } });
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true } });
    }
  });

  /* ---------- Next project ---------- */
  gsap.from(".p-next .next-title", { y: 80, opacity: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".p-next", start: "top 75%" } });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
