/* Navigation, filters, case-study pages, the resume viewer and the contact form. */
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

  /* ---- contact form ---- */
  const form = $("form"), result = $(".result");
  $("#form-note").textContent = "This form does not send messages by itself. It checks what you wrote and prepares an email that you send from your own email app. Nothing is stored.";
  const RULES = {
    name: (v) => v ? "" : "Please enter your name.",
    email: (v) => !v ? "Please enter your email address." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "This email looks incomplete. Example: name@example.com",
    subject: (v) => v ? "" : "Please add a subject.",
    message: (v) => !v ? "Please write a message." : v.length < 10 ? "Please write at least 10 characters." : ""
  };
  function check(name) {
    const input = form.elements[name], error = RULES[name](input.value.trim());
    $(`#${name}-e`).textContent = error;
    input.setAttribute("aria-invalid", !!error);
    return !error;
  }
  Object.keys(RULES).forEach((n) => form.elements[n].addEventListener("input", () => {
    if (form.elements[n].getAttribute("aria-invalid") === "true") check(n);
  }));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    result.textContent = "";
    const bad = Object.keys(RULES).filter((n) => !check(n));
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    const v = Object.fromEntries(Object.keys(RULES).map((n) => [n, form.elements[n].value.trim()]));
    const text = `${v.message}\n\n${v.name}\n${v.email}`;
    const p = document.createElement("p"), row = document.createElement("div"), open = document.createElement("a"), copy = document.createElement("button");
    p.textContent = `Your email is ready, but not sent yet. Open it in your email app, or copy the text and send it to ${D.email}.`;
    row.className = "row";
    open.className = "btn main"; open.textContent = "Open in email app";
    open.href = `mailto:${D.email}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(text)}`;
    copy.className = "btn"; copy.type = "button"; copy.textContent = "Copy the text";
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(`To: ${D.email}\nSubject: ${v.subject}\n\n${text}`); copy.textContent = "Copied"; }
      catch { copy.textContent = "Copy is blocked here"; }
    });
    row.append(open, copy); result.append(p, row);
  });

  /* ---- animation switch (also follows the system's reduced-motion setting) ---- */
  const motionBtn = $("#motion");
  const saved = () => { try { return localStorage.getItem("motion"); } catch { return null; } };
  function motion(on) {
    on ? Motion.start() : Motion.stop();
    motionBtn.textContent = Motion.on ? "Turn animation off" : "Turn animation on";
  }
  motionBtn.addEventListener("click", () => {
    const on = !Motion.on;
    try { localStorage.setItem("motion", on ? "on" : "off"); } catch {}
    motion(on);
  });
  if (!Motion.ready) motionBtn.hidden = true;
  $$("details").forEach((d) => d.addEventListener("toggle", () => Motion.refresh()));

  const wantsMotion = saved() ? saved() === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (Motion.ready) motion(wantsMotion);
  document.fonts.ready.then(() => { Motion.refresh(); if (location.hash) route(false); });
  mark();
})();
