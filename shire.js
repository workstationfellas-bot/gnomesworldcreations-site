/* GnomesWorldCreations — the village's motion (a fixed project file; GSAP 3, Standard "no charge" licence).
   The page is complete without this file: every word is in the HTML. Nothing moves for visitors who ask their device
   for reduced motion. Nothing here reads, stores or sends anything. */
(function () {
  "use strict";
  var g = window.gsap;
  if (!g || !window.ScrollTrigger || !window.SplitText) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  g.registerPlugin(window.ScrollTrigger, window.SplitText);
  var $ = function (sel) { return document.querySelector(sel); };
  var all = function (sel) { return g.utils.toArray(sel); };

  // The headline writes itself in, letter by letter, once its font is ready (so the letters do not jump).
  var h1 = $(".hero h1");
  if (h1) {
    g.set(h1, { autoAlpha: 0 });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      var split = window.SplitText.create(h1, { type: "words,chars", aria: "auto" });
      g.set(h1, { autoAlpha: 1 });
      g.from(split.chars, { autoAlpha: 0, y: 22, rotate: -8, duration: 0.7, ease: "back.out(2.2)", stagger: 0.028 });
    });
    g.from(".hero .eyebrow, .hero .ornament, .hero .lede, .hero .button", {
      autoAlpha: 0, y: 14, duration: 0.8, delay: 0.5, stagger: 0.12, ease: "power2.out",
    });
  }

  // The round door opens onto the scene; the windows follow.
  if ($(".door")) {
    g.from(".door > img, .door .pane", { scale: 0.86, rotate: -8, autoAlpha: 0, duration: 1.1, ease: "power3.out", delay: 0.2 });
    g.from(".door .window", { scale: 0.5, autoAlpha: 0, duration: 0.8, ease: "back.out(2)", delay: 0.7, stagger: 0.15 });
  }

  // The hills drift at their own pace as the page scrolls: far ones slowest.
  all(".hero .hills .far, .hero .hills .mid, .hero .hills .burrow").forEach(function (el, i) {
    g.to(el, { yPercent: 6 + i * 3, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  });

  // The realm map: the road is drawn across it, then each place's pin drops in.
  if ($(".realm")) {
    var tl = g.timeline({ scrollTrigger: { trigger: ".realm", start: "top 80%", once: true } });
    tl.from(".realm .road", { clipPath: "inset(0 100% 0 0)", duration: 1.2, ease: "power1.inOut" })
      .from(".realm li", { y: -26, autoAlpha: 0, duration: 0.5, ease: "bounce.out", stagger: 0.12 }, 0.2);
  }

  // The designs are pinned up a few at a time as they come into view.
  var sheets = all(".sheet");
  if (sheets.length) {
    g.set(sheets, { autoAlpha: 0, y: 36 });
    window.ScrollTrigger.batch(sheets, {
      start: "top 92%",
      once: true,
      onEnter: function (batch) { g.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.09, clearProps: "y" }); },
    });
  }

  // The journey: on wide screens the section stays in place while its three waystones appear one by one.
  var mm = g.matchMedia();
  mm.add("(min-width: 901px)", function () {
    var section = $(".journey[data-pin]");
    if (!section) return;
    var stones = all(".journey[data-pin] .stones li");
    if (!stones.length) return;
    // The first waystone is there as the section comes up the screen; the others appear while it stays in place.
    g.from(stones[0], { autoAlpha: 0, y: 40, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: section, start: "top 70%", once: true } });
    var road = g.timeline({
      scrollTrigger: { trigger: section, start: "top top", end: "+=" + (stones.length - 1) * 60 + "%", pin: true, scrub: 0.6 },
    });
    stones.slice(1).forEach(function (li, i) {
      road.from(li, { autoAlpha: 0, y: 40, duration: 1 }, i);
    });
  });
  mm.add("(max-width: 900px)", function () {
    all(".journey .stones li").forEach(function (li) {
      g.from(li, { autoAlpha: 0, x: -24, duration: 0.6, ease: "power2.out", scrollTrigger: { trigger: li, start: "top 88%", once: true } });
    });
  });

  // About: the book page settles in.
  if ($(".about")) {
    g.from(".about .wrap > *", { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.08, scrollTrigger: { trigger: ".about", start: "top 80%", once: true } });
  }
})();
