/* Builds the page from data.js. */
(() => {
  const D = window.PORTFOLIO;
  const $ = (s) => document.querySelector(s);

  // Make text safe to place inside HTML.
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Same, and highlight [[details still to fill in]].
  const txt = (s) => esc(s).replace(/\[\[(.+?)\]\]/g, "<mark>[$1]</mark>");
  const list = (items) => items.map((i) => `<li>${txt(i)}</li>`).join("");
  const ext = ([label, url], cls = "") => `<a ${cls ? `class="${cls}" ` : ""}href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const project = (id) => D.projects.find((p) => p.id === id);
  // A project picture inside a small browser frame, the same for every project.
  const picture = (p) => `<div class="frame"><img src="${p.image[0]}" alt="${esc(p.image[1])}" width="1400" height="748"></div>`;
  const flow = (p) => `<ol class="flow">${list(p.flow)}</ol>`;

  const LEVELS = {
    foundation: "I know the basics",
    practiced: "Used in smaller work",
    applied: "Used in my projects"
  };

  function renderHome() {
    $(".say").innerHTML = D.about.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ");
    $(".strengths").innerHTML = D.strengths.map(([t, d]) => `<div><dt>${txt(t)}</dt><dd>${txt(d)}</dd></div>`).join("");
    $("#resp").innerHTML = list(D.responsibilities);
    $("#compare").innerHTML = D.compare.map(([a, b, c]) => `<tr><th scope="row">${txt(a)}</th><td>${txt(b)}</td><td>${txt(c)}</td></tr>`).join("");
    $("#refs").innerHTML = D.references.map((r) => ext(r)).join("; ") + ".";
    $("#learning").textContent = D.learning.join(", ") + ".";
    $("#gaps").textContent = D.gaps.join(", ") + ".";

    // Each skill: its name, how well I know it, and one project that proves it.
    $(".skill-groups").innerHTML = D.skills.map((g) => `
      <h3>${esc(g.group)}</h3><ul>${g.items.map(([name, level, proof]) => `
        <li class="skill"><b>${esc(name)}</b><span>${LEVELS[level]}</span><a href="#case-${proof[0]}">${esc(project(proof[0]).name)}</a></li>`).join("")}</ul>`).join("");

    $(".road").innerHTML = D.roadmap.map((r) => `
      <li class="stage"><img class="art" src="${r.picture[0]}" alt="${esc(r.picture[1])}" width="800" height="800" loading="lazy">
        <div class="stage-in"><p class="when"><span>${esc(r.when)}</span><b>${esc(r.status)}</b></p>
        <h3>${esc(r.name)}</h3><p class="subject">${esc(r.stage)}: ${esc(r.subject)}</p>
        <p>${txt(r.goal)}</p>
        <dl><dt>Result</dt><dd>${txt(r.output)}</dd><dt>Finished when</dt><dd>${txt(r.done)}</dd><dt>Learn from</dt><dd>${ext(r.learn)}</dd></dl></div></li>`).join("");

    const day = (d) => new Date(d + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    $(".entries").innerHTML = D.journal.map((j) => `
      <details class="more"><summary>${esc(j.title)}</summary>
      <p class="meta"><time datetime="${j.date}">${day(j.date)}</time>, ${esc(j.topic)}</p>
      <dl><dt>The question</dt><dd>${txt(j.challenge)}</dd><dt>How I solved it</dt><dd>${txt(j.solved)}</dd><dt>What I learned</dt><dd>${txt(j.learned)}</dd><dt>Next time</dt><dd>${txt(j.improve)}</dd></dl></details>`).join("");

    const profiles = [["GitHub profile", D.github]];
    if (D.linkedin) profiles.push(["LinkedIn profile", D.linkedin]);
    $("#profiles").insertAdjacentHTML("beforeend", profiles.map((p) => ext(p, "btn")).join(""));
    if (D.linkedin) $(".foot-links").insertAdjacentHTML("afterbegin", ext(["LinkedIn", D.linkedin]));
  }

  function renderCards(filter) {
    const shown = D.projects.filter((p) => filter === "All" || p.tags.includes(filter));
    $(".cards").innerHTML = shown.map((p) => `
      <article class="card"><div class="card-text">
        <p class="meta"><b>${esc(p.status)}</b>, ${esc(p.period)}</p>
        <h3><a href="#case-${p.id}">${esc(p.name)}</a></h3>
        <p>${txt(p.short)}</p>
        <ul class="tags" aria-label="Main tools">${list(p.tech.slice(0, 4))}</ul>
        <div class="row"><a class="btn main" href="#case-${p.id}" aria-label="Read the case study: ${esc(p.name)}">Read the case study</a>${p.links[0] ? ext(p.links[0], "btn") : ""}</div>
      </div><div class="visual">${p.image ? picture(p) : flow(p)}</div></article>`).join("");
    $(".empty").hidden = shown.length > 0;
    return shown.length;
  }

  function renderCase(id) {
    const p = project(id);
    const box = $("#case");
    if (!p) {
      box.innerHTML = `<div class="wrap case-head"><h1>Project not found</h1><p class="lead">There is no project with that address.</p><a class="btn main" href="#work">See all projects</a></div>`;
      return "Project not found";
    }
    const next = D.projects[(D.projects.indexOf(p) + 1) % D.projects.length];
    // The main parts are open. The rest sits behind one "full details" button.
    const MAIN = ["Problem", "Main features", "Challenge and solution", "Results and limits"];
    const part = ([t, c]) => `<section class="study"><h2>${esc(t)}</h2><div>${body(c)}</div></section>`;
    const body = (c) => Array.isArray(c) ? `<ul>${list(c)}</ul>` : `<p>${txt(c)}</p>`;
    const code = p.code ? `<div class="study"><h2>${esc(p.code.title)}</h2><div><pre tabindex="0"><code>${esc(p.code.text)}</code></pre><p class="meta">${esc(p.code.note)}</p></div></div>` : "";
    box.innerHTML = `<div class="wrap">
      <div class="case-head"><a class="back" href="#work">Back to all projects</a><h1>${esc(p.name)}</h1>
        <p class="lead">${txt(p.short)}</p><p class="meta"><b>${esc(p.status)}</b>, ${esc(p.period)}. ${p.tech.map(esc).join(", ")}.</p></div>
      ${p.image ? `<figure class="case-visual">${picture(p)}<figcaption>${esc(p.image[2])}</figcaption></figure>` : ""}
      <figure class="case-visual">${flow(p)}<figcaption>${esc(p.flowTitle)}</figcaption></figure>
      <div class="facts">${p.facts.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
      ${p.study.filter(([t]) => MAIN.includes(t)).map(part).join("")}
      <details class="more"><summary>Full details</summary>
        ${p.study.filter(([t]) => !MAIN.includes(t)).map(part).join("")}${code}</details>
      <section class="study"><h2>Source and evidence</h2><div>${p.links.length ? `<div class="row">${p.links.map((l) => ext(l, "btn")).join("")}</div>` : `<p>${txt(p.linksNote)}</p>`}</div></section>
      <p class="case-next row"><a class="btn main" href="#case-${next.id}">Next: ${esc(next.name)}</a><a class="btn" href="#work">All projects</a></p></div>`;
    return p.name;
  }

  renderHome(); // runs now, so the later scripts can find what it creates
  window.Render = { cards: renderCards, caseStudy: renderCase };
})();
