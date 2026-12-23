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
  const flow = (p) => `<ol class="flow">${list(p.flow)}</ol>`;

  const LEVELS = {
    foundation: "I know the basics",
    practiced: "Used in smaller work",
    applied: "Applied in my own projects"
  };

  // Small drawings for the roadmap cards. "k" lines are dark, "o" shapes are orange.
  const art = {
    page: `<rect class="k" x="90" y="22" width="180" height="116" rx="8"/><path class="k" d="M90 46h180M108 102h60M108 118h44"/><rect class="o" x="108" y="62" width="76" height="26" rx="3"/><rect class="k" x="202" y="62" width="50" height="60" rx="3"/>`,
    bars: [34, 52, 46, 78, 66, 96, 110].map((h, i) => `<rect class="${i === 3 || i === 4 ? "o" : "d"}" x="${76 + i * 31}" y="${136 - h}" width="22" height="${h}" rx="2"/>`).join(""),
    grid: `<path class="k" d="M84 24h192v112H84zM84 52h192M84 80h192M84 108h192M132 24v112M180 24v112M228 24v112"/><rect class="o" x="135" y="55" width="42" height="50" rx="3"/><rect class="d" x="231" y="27" width="42" height="22" rx="3"/><rect class="d" x="87" y="111" width="42" height="22" rx="3"/>`,
    nodes: `<path class="k" d="M180 80L96 40M180 80L92 118M180 80L268 34M180 80L272 112M96 40L92 118M268 34L272 112"/><circle class="o" cx="180" cy="80" r="22"/><circle class="d" cx="96" cy="40" r="12"/><circle class="d" cx="92" cy="118" r="12"/><circle class="d" cx="268" cy="34" r="12"/><circle class="d" cx="272" cy="112" r="12"/>`,
    search: `<path class="k" d="M112 18h96l28 28v96H112zM208 18v28h28M130 62h70M130 112h88M130 126h52"/><rect class="o" x="126" y="76" width="96" height="22" rx="3"/><circle class="k f" cx="240" cy="104" r="22"/><path class="k" d="M256 120l22 20"/>`,
    chart: `<path class="k" d="M82 20v116h200"/><path class="k" d="M98 108l34-22 30 14 34-38"/><path class="o-line" d="M196 62l34 10 40-40"/><circle class="o" cx="270" cy="32" r="7"/>`
  };

  function renderHome() {
    if (D.hero.video) {
      $(".hero").classList.add("has-video");
      $(".dots").insertAdjacentHTML("afterend", `<video class="hero-video" src="${esc(D.hero.video)}" poster="${esc(D.hero.poster)}" width="720" height="960" muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1"></video>`);
      $(".hero-video").muted = true;
    }
    $(".say").innerHTML = D.about.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ");
    $(".strengths").innerHTML = D.strengths.map(([t, d]) => `<div><dt>${txt(t)}</dt><dd>${txt(d)}</dd></div>`).join("");
    $("#resp").innerHTML = list(D.responsibilities);
    $("#compare").innerHTML = D.compare.map(([a, b, c]) => `<tr><th scope="row">${txt(a)}</th><td>${txt(b)}</td><td>${txt(c)}</td></tr>`).join("");
    $("#refs").innerHTML = D.references.map((r) => ext(r)).join("; ") + ".";
    $("#learning").innerHTML = list(D.learning);
    $("#gaps").innerHTML = list(D.gaps);

    $(".skill-groups").innerHTML = D.skills.map((g) => `
      <section class="skill-group"><h3>${esc(g.group)}</h3><ul>${g.items.map(([name, level, proof]) => `
        <li class="skill"><strong>${esc(name)}</strong><span class="lvl">${LEVELS[level]}</span>
          ${proof.length ? `<span class="proof">${proof.map((id) => `<a href="#case-${id}">${esc(project(id).name)}</a>`).join("")}</span>` : ""}</li>`).join("")}</ul></section>`).join("");

    $(".bench").innerHTML = D.bench.map(([t, s, d]) => `<div><h3>${esc(t)}</h3><p><b>${esc(s)}.</b> ${txt(d)}</p></div>`).join("");

    $(".road").innerHTML = D.roadmap.map((r) => `
      <li class="stage"><svg class="art" viewBox="0 0 360 160" aria-hidden="true">${art[r.art] || ""}</svg>
        <div class="stage-in"><p class="when"><span>${esc(r.when)}</span><b>${esc(r.status)}</b></p>
        <h3>${esc(r.name)}</h3><p class="subject">${esc(r.subject)}</p>
        <p>${txt(r.goal)}</p>
        <dl><dt>Result</dt><dd>${txt(r.output)}</dd><dt>Finished when</dt><dd>${txt(r.done)}</dd><dt>Stage</dt><dd>${esc(r.stage)}</dd><dt>Learn from</dt><dd>${ext(r.learn)}</dd></dl></div></li>`).join("");

    const day = (d) => new Date(d + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    $(".entries").innerHTML = D.journal.map((j, i) => `
      <details class="entry"${i ? "" : " open"}><summary><span><time datetime="${j.date}">${day(j.date)}</time><br>${esc(j.topic)}</span><h3>${esc(j.title)}</h3>
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 3v18M3 12h18" stroke="currentColor" stroke-width="2.4"/></svg></summary>
      <dl><dt>What I learned</dt><dd>${txt(j.learned)}</dd><dt>The question</dt><dd>${txt(j.challenge)}</dd><dt>How I solved it</dt><dd>${txt(j.solved)}</dd><dt>Next time</dt><dd>${txt(j.improve)}</dd></dl></details>`).join("");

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
        <p>${txt(p.short)}</p><p class="tech">${p.tech.map(esc).join(", ")}</p>
        <div class="row"><a class="btn main" href="#case-${p.id}" aria-label="Read the case study: ${esc(p.name)}">Read the case study</a>${p.links[0] ? ext(p.links[0], "btn") : ""}</div>
      </div><div class="visual">${p.image ? `<img src="${p.image[0]}" alt="${esc(p.image[1])}" width="1400" height="748">` : flow(p)}</div></article>`).join("");
    $(".empty").hidden = shown.length > 0;
    return shown.length;
  }

  function renderCase(id) {
    const p = project(id);
    const box = $("#case");
    if (!p) {
      box.innerHTML = `<div class="wrap case-head"><h1>Not on the shelf</h1><p class="lead">There is no project with that address.</p><a class="btn main" href="#work">See all projects</a></div>`;
      return "Project not found";
    }
    const next = D.projects[(D.projects.indexOf(p) + 1) % D.projects.length];
    const body = (c) => Array.isArray(c) ? `<ul>${list(c)}</ul>` : `<p>${txt(c)}</p>`;
    const code = p.code ? `<div class="study"><h2>${esc(p.code.title)}</h2><div><pre tabindex="0"><code>${esc(p.code.text)}</code></pre><p class="meta">${esc(p.code.note)}</p></div></div>` : "";
    box.innerHTML = `<div class="wrap">
      <div class="case-head"><a class="back" href="#work">Back to all projects</a><h1>${esc(p.name)}</h1>
        <p class="lead">${txt(p.short)}</p><p class="meta"><b>${esc(p.status)}</b>, ${esc(p.period)}. ${p.tech.map(esc).join(", ")}.</p></div>
      ${p.image ? `<figure class="case-visual"><img src="${p.image[0]}" alt="${esc(p.image[1])}" width="1400" height="748"><figcaption>${esc(p.image[2])}</figcaption></figure>` : ""}
      <figure class="case-visual">${flow(p)}<figcaption>${esc(p.flowTitle)}</figcaption></figure>
      <div class="facts">${p.facts.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
      ${p.study.map(([t, c]) => `<section class="study"><h2>${esc(t)}</h2><div>${body(c)}</div></section>`).join("")}
      ${code}
      <section class="study"><h2>Source and evidence</h2><div>${p.links.length ? `<div class="row">${p.links.map((l) => ext(l, "btn")).join("")}</div>` : `<p>${txt(p.linksNote)}</p>`}</div></section>
      <p class="case-next row"><a class="btn main" href="#case-${next.id}">Next: ${esc(next.name)}</a><a class="btn" href="#work">All projects</a></p></div>`;
    return p.name;
  }

  renderHome(); // runs now, so the later scripts can find what it creates
  window.Render = { cards: renderCards, caseStudy: renderCase };
})();
