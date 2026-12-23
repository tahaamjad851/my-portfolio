/* All scroll animation. The page is complete without it: start() adds movement,
   stop() takes every bit of it away again. */
window.Motion = (() => {
  const ready = window.gsap && window.ScrollTrigger;
  let lenis = null, ctx = null, cardCtx = null;
  if (ready) gsap.registerPlugin(ScrollTrigger);
  // The hero shows either the video or the dots, never both.
  const video = document.querySelector(".hero-video");
  let onScreen = true;
  const playVideo = () => { if (ctx && onScreen) video.play().catch(() => {}); else video.pause(); };
  if (video) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; playVideo(); }).observe(video);
  // The company recording plays by itself only while it is on screen. Its own controls always work.
  const film = document.querySelector(".film video");
  let filmSeen = false;
  const playFilm = () => { if (ctx && filmSeen) film.play().catch(() => {}); else film.pause(); };
  new IntersectionObserver(([e]) => { filmSeen = e.isIntersecting; playFilm(); }, { threshold: 0.35 }).observe(film);
  const raf = (t) => lenis && lenis.raf(t * 1000);

  function cards() {
    if (!ready || !ctx) return;
    if (cardCtx) cardCtx.revert();
    cardCtx = gsap.context(() => {
      const all = gsap.utils.toArray(".card");
      all.forEach((card, i) => {
        const steps = card.querySelectorAll(".flow li"), img = card.querySelector("img");
        if (steps.length) gsap.from(steps, { x: 40, opacity: 0, stagger: 0.12, duration: 0.5, scrollTrigger: { trigger: card, start: "top 65%" } });
        if (img) gsap.fromTo(img, { xPercent: 14 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 15%", scrub: true } });
        // On large screens the cards stack, and the one behind steps back.
        if (all[i + 1] && matchMedia("(min-width:1000px) and (min-height:680px)").matches)
          gsap.to(card, { scale: 0.93, opacity: 0.35, ease: "none", scrollTrigger: { trigger: all[i + 1], start: "top 85%", end: "top 100px", scrub: true } });
      });
    });
  }

  function start() {
    if (!ready || ctx) return;
    document.documentElement.classList.add("moving");
    if (!video) Dots.start();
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
      gsap.from(".role,.hero .lead,.hero .row,.stack-line", { y: 24, opacity: 0, duration: 0.7, stagger: 0.09, delay: 0.45, ease: "power2.out" });
      gsap.to(".hero-in", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
      gsap.to(".ribbon-in", { xPercent: -50, ease: "none", scrollTrigger: { trigger: ".ribbon", start: "top bottom", end: "+=2600", scrub: 0.6 } });

      // Big headings slide up as they arrive.
      gsap.utils.toArray("#main h2:not(.sr)").forEach((h) =>
        gsap.from(h, { y: 90, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 92%" } }));
      // The About statement lights up word by word.
      gsap.fromTo(".say span", { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".say", start: "top 78%", end: "bottom 45%", scrub: true } });
      gsap.utils.toArray(".offers li,.strengths div,.skill,.bench div,.entry,#compare tr").forEach((el) =>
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
          const stage = e.target.closest(".stage"), st = slide.scrollTrigger;
          view.scrollLeft = 0;
          if (stage && st) scrollTo(st.start + Math.min(distance(), Math.max(0, stage.offsetLeft - 120)));
        };
        road.addEventListener("focusin", onFocus);
        return () => { section.classList.remove("pinned"); road.removeEventListener("focusin", onFocus); };
      });
    });
    if (video) playVideo();
    playFilm();
    cards();
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  function stop() {
    document.documentElement.classList.remove("moving");
    if (!video) Dots.stop();
    Depth.stop();
    if (cardCtx) cardCtx.revert();
    if (ctx) ctx.revert();
    if (lenis) { gsap.ticker.remove(raf); lenis.destroy(); }
    lenis = ctx = cardCtx = null;
    if (video) playVideo();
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
