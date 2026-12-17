/* GnomesWorldCreations — the walk from the hill into the workshop (a fixed project file; GSAP 3, Standard "no charge"
   licence). The page is complete without this file: every word is in the HTML, and with no script the hill is simply
   followed by the workshop. Nothing moves for visitors who ask their device for reduced motion. Nothing here reads,
   stores or sends anything. */
(function () {
  "use strict";
  var g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST || !window.SplitText) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  g.registerPlugin(ST, window.SplitText);
  var root = document.documentElement;
  var $ = function (sel) { return document.querySelector(sel); };
  var all = function (sel) { return g.utils.toArray(sel); };
  var clamp01 = g.utils.clamp(0, 1);
  var mm = g.matchMedia();
  var WIDE = "(min-width: 901px) and (min-height: 620px)", SMALL = "(max-width: 900px), (max-height: 619px)";

  // The headline writes itself in, letter by letter, once its font is ready (so the letters do not jump). A slow font
  // never holds it back for long.
  var h1 = $(".hero h1");
  if (h1) {
    g.set(h1, { opacity: 0 });
    Promise.race([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise(function (done) { window.setTimeout(done, 1200); }),
    ]).then(function () {
      var split = window.SplitText.create(h1, { type: "words,chars", aria: "auto" });
      g.set(h1, { opacity: 1 });
      g.from(split.chars, { opacity: 0, y: 22, rotate: -8, duration: 0.7, ease: "back.out(2.2)", stagger: 0.028 });
    });
    g.from(".hero .eyebrow, .hero .ornament, .hero .lede, .hero .button", {
      opacity: 0, y: 14, duration: 0.8, delay: 0.5, stagger: 0.12, ease: "power2.out",
    });
  }

  var stage = $(".threshold"), hero = $(".hero"), scene = $(".scene"), hill = $(".hill");
  var entry = $(".entry"), room = $(".room"), doorway = $(".hill .doorway"), leaf = $(".hill .leaf");
  var signsIn = null;  // the signboard's signs swinging into place
  // What waits to appear is only see-through, never taken away: its links stay in the Tab order, and a link that
  // gets the focus scrolls into view, which makes it appear.

  function signs(paused) {
    if (!$(".signs li")) return null;
    return g.from(".signs li", { rotation: -9, y: -18, opacity: 0, duration: 0.9, ease: "elastic.out(1, 0.55)", stagger: 0.07, paused: paused });
  }

  // ── Wide screens: the hill stays in place while the page scrolls. The door swings in, the view pushes through it,
  //    and the workshop grows out of the doorway until it is the whole screen.
  mm.add(WIDE, function () {
    if (!stage || !scene || !hill || !entry || !room || !doorway || !leaf) return;
    if (room.scrollHeight > window.innerHeight) return;  // the first screen of the workshop must fit one screen
    root.classList.add("journey-on");
    var box = hill.viewBox.baseVal, door = { x: doorway.cx.baseVal.value, y: doorway.cy.baseVal.value, r: doorway.r.baseVal.value };
    var geo = { x: 0, y: 0, r: 1, cover: 1, w: 1, h: 1 }, cam = { p: 0 }, PUSH = 5.5, shown = false, walking = false, st = null;
    var words = room.querySelector(".wrap");
    g.set(scene, { transformOrigin: (door.x / box.width * 100) + "% " + (door.y / box.height * 100) + "%" });
    g.set(room, { transformOrigin: "50% 50%" });

    function measure() {  // where the doorway is on the stage (layout sizes: they ignore the scene's own zoom)
      var k = scene.offsetWidth / box.width;
      geo.w = stage.offsetWidth; geo.h = stage.offsetHeight;
      geo.x = scene.offsetLeft + door.x * k; geo.y = scene.offsetTop + door.y * k; geo.r = door.r * k;
      geo.cover = Math.hypot(Math.max(geo.x, geo.w - geo.x), Math.max(geo.y, geo.h - geo.y)) + 4;
      entry.style.setProperty("--x", geo.x + "px"); entry.style.setProperty("--y", geo.y + "px");
    }
    function apply() {
      var p = cam.p, zoom = 1 + (PUSH - 1) * Math.pow(p, 2.3);  // slow at the gate, fast through the door
      var burst = clamp01((p - 0.68) / 0.32); burst *= burst;    // at the end the opening outruns its frame
      var r = geo.r * zoom * (1 + burst * (geo.cover / (geo.r * PUSH) - 1));
      var q0 = Math.min(1, 2.1 * geo.r / geo.h), q = Math.min(1, 2.1 * r / geo.h), far = q0 < 1 ? (1 - q) / (1 - q0) : 0;
      g.set(scene, { scale: zoom, visibility: p > 0.985 ? "hidden" : "visible" });
      g.set(room, { scale: q, x: (geo.x - geo.w / 2) * far, y: (geo.y - geo.h / 2) * far });  // a small room in the doorway, then the room itself
      g.set(words, { opacity: clamp01((q - 0.3) / 0.4) });  // its words wait until they are big enough to read
      entry.style.setProperty("--r", r + "px");
      entry.style.setProperty("--far", far);
      hero.style.setProperty("--dusk", burst * 0.85);
      entry.style.opacity = clamp01((p - 0.05) / 0.07);
      entry.style.pointerEvents = p > 0.9 ? "auto" : "none";
      if (signsIn && p > 0.78 && !shown) { shown = true; signsIn.play(); }
      if (signsIn && p < 0.4 && shown) { shown = false; signsIn.pause(0); }
    }

    measure();
    signsIn = signs(true);
    var tl = g.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: stage, start: "top top", end: "+=170%", pin: true, scrub: 0.6, anticipatePin: 1, refreshPriority: 1,
        onRefresh: function () { measure(); apply(); },
      },
    });
    st = tl.scrollTrigger;
    tl.to(".hero .words", { autoAlpha: 0, y: -36, duration: 0.12 }, 0)
      .to(leaf, { scaleX: 0.07, transformOrigin: "0% 50%", duration: 0.13, ease: "power1.inOut" }, 0)
      .to(".hill .leaf circle:first-child", { fill: "#1d3320", duration: 0.13 }, 0)
      .to(cam, { p: 1, duration: 0.9, onUpdate: apply }, 0.02)
      .to({}, { duration: 0.08 });  // a moment in the workshop before the page moves on
    apply();

    // Nothing is hidden from the keyboard: a link reached with Tab brings its part of the story on screen, and the
    // links to the shop open the door all the way.
    function jump(top, smooth) { window.scrollTo({ top: top, behavior: smooth ? "smooth" : "instant" }); }
    function onEntryFocus() { if (!walking && st.progress < 0.99) jump(st.end, false); }
    function onHeroFocus() { if (!walking && st.progress > 0.01) jump(st.start, false); }
    function onClick(e) {
      var a = e.target.closest ? e.target.closest('a[href="#prints"]') : null;
      if (!a) return;
      e.preventDefault();
      walking = true;
      jump(st.end, true);
      window.history.replaceState(null, "", "#prints");
      var h = $(".entry h2");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      window.setTimeout(function () { walking = false; }, 1600);
    }
    entry.addEventListener("focusin", onEntryFocus);
    hero.addEventListener("focusin", onHeroFocus);
    document.addEventListener("click", onClick);
    // A page opened at a section: the stage adds scrolling above it, so go there again once it is measured.
    var target = window.location.hash.length > 1 ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target === entry) jump(st.end, false);
    else if (target && !stage.contains(target)) target.scrollIntoView({ behavior: "instant" });

    // The hill is alive while it is in sight: clouds drift, chimney smoke rises, the lamp at the gate flickers.
    var air = [
      g.to(".hill .drift", { x: 26, duration: 24, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 3, from: "random" } }),
      g.fromTo(".hill .smoke path", { y: 8, opacity: 1 }, { y: -16, opacity: 0, duration: 4.5, ease: "sine.out", repeat: -1, stagger: 2 }),
      g.to(".hill .lamp", { opacity: 0.7, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 }),
    ];
    var watch = ST.create({
      trigger: stage, start: "top bottom", end: "bottom top",
      onToggle: function (self) { air.forEach(function (t) { t.paused(!self.isActive); }); },
    });

    return function () {  // the window became small: back to the plain page
      entry.removeEventListener("focusin", onEntryFocus);
      hero.removeEventListener("focusin", onHeroFocus);
      document.removeEventListener("click", onClick);
      air.forEach(function (t) { t.kill(); });
      watch.kill();
      root.classList.remove("journey-on");
      ["--x", "--y", "--r", "--far"].forEach(function (v) { entry.style.removeProperty(v); });
      hero.style.removeProperty("--dusk");
      entry.style.opacity = ""; entry.style.pointerEvents = "";
      g.set([scene, room, words], { clearProps: "all" });
      signsIn = null;
    };
  });

  // ── Phones and low windows: no stage. The door swings in as the gnome home comes up the screen, and the signs
  //    swing into place when the workshop does.
  mm.add(SMALL, function () {
    if (leaf && scene) {
      g.to(leaf, { scaleX: 0.07, transformOrigin: "0% 50%", ease: "none", scrollTrigger: { trigger: scene, start: "center 70%", end: "center 30%", scrub: 0.4 } });
    }
    if ($(".signs")) {
      signsIn = signs(true);
      ST.create({ trigger: ".signs", start: "top 88%", once: true, onEnter: function () { if (signsIn) signsIn.play(); } });
    }
  });

  // The designs are set down on their shelves a few at a time as they come into view.
  var sheets = all(".sheet");
  if (sheets.length) {
    g.set(sheets, { opacity: 0, y: -22 });
    ST.batch(sheets, {
      start: "top 92%",
      once: true,
      onEnter: function (batch) { g.to(batch, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08, clearProps: "transform" }); },
    });
  }

  // The journey: on wide screens the section stays in place while its three waystones appear one by one.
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
    g.from(".about .wrap > *", { opacity: 0, y: 18, duration: 0.7, stagger: 0.08, scrollTrigger: { trigger: ".about", start: "top 80%", once: true } });
  }
})();
