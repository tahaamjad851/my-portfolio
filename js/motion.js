/* All scroll animation. The page is complete without it: start() adds movement,
   stop() takes every bit of it away again. */
window.Motion = (() => {
  const ready = window.gsap && window.ScrollTrigger;
  let lenis = null, ctx = null, cardCtx = null;
  if (ready) gsap.registerPlugin(ScrollTrigger);
  // Each video plays only while it is on screen.
  const video = document.querySelector(".hero-video");
  let onScreen = true;
  const playVideo = () => { if (ctx && onScreen) video.play().catch(() => {}); else video.pause(); };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; playVideo(); }).observe(video);
  const film = document.querySelector(".film");
  let filmSeen = false;
  const playFilm = () => { if (ctx && filmSeen) film.play().catch(() => {}); else film.pause(); };
  new IntersectionObserver(([e]) => { filmSeen = e.isIntersecting; playFilm(); }, { threshold: 0.35 }).observe(film);
  const raf = (t) => lenis && lenis.raf(t * 1000);

  function cards() {
    if (!ready || !ctx) return;
    if (cardCtx) cardCtx.revert();
    cardCtx = gsap.context(() => {
      const all = gsap.utils.toArray(".card");
      all.forEach((card) => {
        const steps = card.querySelectorAll(".flow li"), img = card.querySelector("img");
        if (steps.length) gsap.from(steps, { x: 40, opacity: 0, stagger: 0.12, duration: 0.5, scrollTrigger: { trigger: card, start: "top 65%" } });
        if (img) gsap.fromTo(card.querySelector(".frame"), { y: 70, opacity: 0.25 }, { y: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: card, start: "top 95%", end: "top 45%", scrub: true } });
      });
    });
  }

  function start() {
    if (!ready || ctx) return;
    document.documentElement.classList.add("moving");
    Backdrop.start();
    Depth.start();
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }
    ctx = gsap.context(() => {
      // Hero letters rise out of their line.
      document.querySelectorAll(".hero .line").forEach((line) => {
        line.innerHTML = [...line.textContent].map((c) => `<i>${c}</i>`).join("");
      });
      gsap.from(".hero .line i", { yPercent: 110, duration: 0.9, stagger: 0.055, ease: "power4.out" });
      gsap.from(".hero .role,.hero .lead,.hero .row,.id-facts div", { y: 24, opacity: 0, duration: 0.7, stagger: 0.09, delay: 0.45, ease: "power2.out" });

      // The thin line on the left fills up as you scroll.
      gsap.to(".progress", { scaleY: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

      // Big headings slide up as they arrive.
      gsap.utils.toArray("#main h2:not(.sr)").forEach((h) =>
        gsap.from(h, { y: 40, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 92%" } }));
      // The About statement lights up word by word.
      gsap.fromTo(".say span", { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".say", start: "top 78%", end: "bottom 45%", scrub: true } });
      gsap.utils.toArray(".strengths div,.skill,.tags li,.more").forEach((el) =>
        gsap.from(el, { y: 34, opacity: 0, duration: 0.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 94%" } }));

      // Roadmap: on large screens the section holds still while the stages pass sideways.
      gsap.matchMedia().add("(min-width:1000px) and (min-height:740px)", () => {
        const section = document.querySelector(".roadmap"), road = document.querySelector(".road"), view = document.querySelector(".road-view");
        const distance = () => Math.max(0, road.scrollWidth - innerWidth);
        section.classList.add("pinned");
        const slide = gsap.to(road, { x: () => -distance(), ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: () => "+=" + distance(), pin: true, scrub: 0.4, invalidateOnRefresh: true } });
        // Tabbing to a link in a stage moves the page to where that stage is visible.
        const onFocus = (e) => {
          if (!e.target.matches(":focus-visible")) return; // mouse clicks do not move the page
          const stage = e.target.closest(".stage"), st = slide.scrollTrigger;
          view.scrollLeft = 0;
          if (stage && st) scrollTo(0, st.start + Math.min(distance(), Math.max(0, stage.offsetLeft - 120)));
        };
        road.addEventListener("focusin", onFocus);
        return () => { section.classList.remove("pinned"); road.removeEventListener("focusin", onFocus); };
      });
    });
    playVideo();
    playFilm();
    cards();
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  function stop() {
    document.documentElement.classList.remove("moving");
    Backdrop.stop();
    Depth.stop();
    if (cardCtx) cardCtx.revert();
    if (ctx) ctx.revert();
    if (lenis) { gsap.ticker.remove(raf); lenis.destroy(); }
    lenis = ctx = cardCtx = null;
    playVideo();
    playFilm();
  }

  return {
    ready, start, stop, cards,
    get on() { return !!ctx; },
    refresh() { if (ctx) ScrollTrigger.refresh(); },
    pause(p) { if (lenis) p ? lenis.stop() : lenis.start(); },
    goTo(y, smooth) {
      if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: !smooth, force: true }); }
      else scrollTo(0, y);
    }
  };
})();
