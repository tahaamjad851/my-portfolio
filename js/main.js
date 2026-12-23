/* Navigation, filters, case-study pages, the resume viewer and the copy button. */
(() => {
  const D = window.PORTFOLIO, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const home = $("#main"), caseView = $("#case"), top = $(".top"), menuBtn = $(".menu-btn");
  const homeTitle = document.title;

  /* ---- project filters ---- */
  const FILTERS = ["All", "Full stack", "E-commerce", "Client work", "AI automation"];
  $(".filters").innerHTML = FILTERS.map((f) => `<button type="button" aria-pressed="${f === "All"}">${f}</button>`).join("");
  function filter(name) {
    $$(".filters button").forEach((b) => b.setAttribute("aria-pressed", b.textContent === name));
    const n = Render.cards(name);
    $("#filter-status").textContent = `${n} ${n === 1 ? "project" : "projects"} shown for ${name}`;
    Motion.cards(); Motion.refresh();
  }
  Render.cards("All");
  $(".filters").addEventListener("click", (e) => { if (e.target.matches("button")) filter(e.target.textContent); });
  $("[data-reset]").addEventListener("click", () => { filter("All"); $(".filters button").focus(); });

  /* ---- mobile menu ---- */
  function menu(open) {
    top.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.textContent = open ? "Close" : "Menu";
    home.inert = caseView.inert = open; $("footer").inert = open;
    Motion.pause(open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  menuBtn.addEventListener("click", () => menu(!top.classList.contains("open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && top.classList.contains("open")) { menu(false); menuBtn.focus(); } });
  matchMedia("(min-width:1001px)").addEventListener("change", () => menu(false));

  /* ---- moving between sections and case studies ----
     #work, #about ... scroll to a section. #case-<id> opens that case study. */
  function sectionTop(el) {
    // A pinned section sits inside a spacer, so measure the spacer.
    const box = el.parentElement.classList.contains("pin-spacer") ? el.parentElement : el;
    return el.id === "home" ? 0 : Math.max(0, box.getBoundingClientRect().top + scrollY - (el.id === "work" ? 10 : 0));
  }
  function route(smooth) {
    const id = location.hash.slice(1);
    if (id.startsWith("case-")) {
      const name = Render.caseStudy(id.slice(5));
      home.hidden = true; caseView.hidden = false;
      document.title = `${name}, case study by Taha Amjad`;
      Motion.refresh(); Motion.goTo(0); caseView.focus({ preventScroll: true });
    } else {
      const wasCase = home.hidden;
      home.hidden = false; caseView.hidden = true; document.title = homeTitle;
      if (wasCase) { Dots.resize(); Motion.refresh(); }
      const el = id && document.getElementById(id);
      if (el && home.contains(el)) {
        Motion.goTo(sectionTop(el), smooth && !wasCase);
        el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true });
      } else if (wasCase) Motion.goTo(0);
    }
    mark();
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.classList.contains("skip")) return;
    e.preventDefault();
    if (top.classList.contains("open")) menu(false);
    if (location.hash !== a.hash) location.hash = a.hash; // hashchange calls route()
    else route(true);
  });
  addEventListener("hashchange", () => route(true));

  /* ---- active section, solid top bar, back-to-top ---- */
  const links = $$("#menu a"), sections = links.map((a) => $(a.hash));
  function mark() {
    top.classList.toggle("solid", scrollY > 60);
    $(".to-top").classList.toggle("show", scrollY > innerHeight);
    let now = -1;
    if (!home.hidden) {
      let best = -Infinity;
      sections.forEach((s, i) => { const y = s.getBoundingClientRect().top; if (y < innerHeight * 0.4 && y > best) { best = y; now = i; } });
      if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) now = links.length - 1;
    } else now = 0;
    links.forEach((a, i) => i === now ? a.setAttribute("aria-current", home.hidden ? "page" : "location") : a.removeAttribute("aria-current"));
  }
  addEventListener("scroll", mark, { passive: true });

  /* ---- resume: the buttons open it on the page, and still link to the PDF without JavaScript ---- */
  const paper = $("#resume-view");
  document.querySelectorAll("[data-resume]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); paper.showModal(); }));
  paper.addEventListener("click", (e) => { if (e.target === paper || e.target.closest("[data-close]")) paper.close(); });

  /* ---- copy the email address (for visitors without an email app) ---- */
  $(".copy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText(e.target.dataset.copy); e.target.textContent = "Copied"; }
    catch { e.target.textContent = "Select it to copy"; }
    setTimeout(() => { e.target.textContent = "Copy"; }, 2500);
  });

  /* ---- animation: on, unless the visitor's system asks for reduced motion ---- */
  $$("details").forEach((d) => d.addEventListener("toggle", () => Motion.refresh()));
  if (Motion.ready && !matchMedia("(prefers-reduced-motion: reduce)").matches) Motion.start();
  document.fonts.ready.then(() => { Motion.refresh(); if (location.hash) route(false); });
  mark();
})();
