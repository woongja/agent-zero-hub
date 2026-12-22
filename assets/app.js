const ICONS = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  roblox: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M5.2 1 1 18.8 18.8 23 23 5.2ZM10.3 9.1l4.6 1.1-1.1 4.6-4.6-1.1Z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor"/><circle cx="3.5" cy="12" r="1" fill="currentColor"/><circle cx="3.5" cy="18" r="1" fill="currentColor"/></svg>',
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function loadData() {
  const res = await fetch("data/projects.json", { cache: "no-cache" });
  return res.json();
}

function tags(list) {
  return `<div class="tags">${(list || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>`;
}

function detailHref(p) {
  return p.href || `project.html?p=${encodeURIComponent(p.slug)}`;
}

/* ---------- home ---------- */
async function renderHome() {
  const { profile, projects, ebooks = [] } = await loadData();
  // 1분 AI 기초 progress comes from data/basics.json (tools/export_basics.py), so it never goes stale by hand
  const basics = await fetch("data/basics.json", { cache: "no-cache" }).then((r) => r.json()).catch(() => null);
  const lastEp = basics?.episodes?.[basics.episodes.length - 1];
  if (lastEp) profile.groups = (profile.groups || []).map((g) => g.id === "basics" ? { ...g, note: `1분 AI 기초 · EP.${lastEp.no} 진행 중` } : g);
  const root = document.getElementById("app");
  const featured = projects.find((p) => p.featured);
  // newest first: list order in projects.json; featured shown big, placeholders last
  const others = [...projects.filter((p) => !p.placeholder && !p.section && p !== featured), ...projects.filter((p) => p.placeholder)];
  const linkBtn = (l) => `<a href="${esc(l.url)}"${l.internal ? "" : ' target="_blank" rel="noopener"'}>${ICONS[l.icon] || ""}${esc(l.label)}</a>`;
  const projectCount = projects.filter((p) => !p.placeholder && !p.section).length;

  root.innerHTML = `
    <header class="hp">
      <img class="avatar" src="${esc(profile.avatar)}" alt="">
      <div class="hp-text">
        <div class="handle">${esc(profile.name)}</div>
        <p class="bio">${esc(profile.bio)}</p>
      </div>
      <div class="link-groups">
        ${(profile.groups || []).filter((g) => profile.links.some((l) => l.group === g.id)).map((g) => `
          <div class="lg">
            <div class="lg-head"><span class="lg-label">${esc(g.label)}</span>${g.note ? `<span class="lg-note">${esc(g.note)}</span>` : ""}</div>
            <nav class="quick">${profile.links.filter((l) => l.group === g.id).map(linkBtn).join("")}</nav>
          </div>`).join("")}
      </div>
    </header>

    <div class="seg" role="tablist" aria-label="홈 보기 선택">
      <button class="seg-btn" type="button" role="tab" id="tab-projects" aria-controls="panel-projects" aria-selected="true" data-tab="projects">
        <span>프로젝트</span><span class="seg-count" title="프로젝트 ${projectCount}개">${projectCount}</span>
      </button>
      <button class="seg-btn" type="button" role="tab" id="tab-ebooks" aria-controls="panel-ebooks" aria-selected="false" data-tab="ebooks"${ebooks.length ? "" : " hidden"}>
        <span>전자책</span><span class="seg-count" title="전자책 ${ebooks.length}권">${ebooks.length}</span>
      </button>
    </div>

    <div class="seg-panel" id="panel-projects" role="tabpanel" aria-labelledby="tab-projects" data-panel="projects">
      ${featured ? `
      <div class="section-label">대표 프로젝트</div>
      <a class="card featured wide" href="${detailHref(featured)}">
        <div class="thumb">
          <img src="${esc(featured.thumb || featured.cover)}" alt="${esc(featured.name)} 데모">
          <span class="badge">DEMO</span>
          <span class="play">${ICONS.play}</span>
        </div>
        <div class="body">
          <h2>${esc(featured.name)}</h2>
          <p class="tagline">${esc(featured.tagline)}</p>
          <p class="summary">${esc(featured.summary)}</p>
          ${tags(featured.tags)}
          <span class="step-cta">자세히 보기 →</span>
        </div>
      </a>` : ""}

      ${others.length ? `
      <div class="section-label">다른 프로젝트</div>
      <div class="squares">
        ${others.map((p) => p.placeholder ? `
          <div class="card sq placeholder" aria-hidden="true">
            <div class="icon"></div>
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.tagline || p.summary)}</p>
          </div>` : `
          <a class="card sq" href="${detailHref(p)}">
            <div class="icon">${p.icon ? `<img src="${esc(p.icon)}" alt="">` : ""}</div>
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.tagline)}</p>
          </a>`).join("")}
      </div>` : ""}
    </div>

    <div class="seg-panel" id="panel-ebooks" role="tabpanel" aria-labelledby="tab-ebooks" data-panel="ebooks" hidden>
      ${ebooks.length ? `
      <p class="tab-intro">Gumroad에서 바로 받아 보실 수 있는 영문 PDF 가이드예요.</p>
      <div class="ebooks">
        ${ebooks.map((b) => `
          <a class="card ebook" href="${esc(b.url)}" target="_blank" rel="noopener">
            <div class="ebook-cover">
              <img src="${esc(b.thumb)}" alt="${esc(b.title)} 표지" width="600" height="600" loading="lazy">
              ${b.badge ? `<span class="badge">${esc(b.badge)}</span>` : ""}
            </div>
            <div class="ebook-body">
              <h3 class="ebook-title">${esc(b.title)}</h3>
              <p class="ebook-desc">${esc(b.desc)}</p>
              <div class="ebook-foot">
                <span class="ebook-price">${esc(b.price)}</span>
                <span class="ebook-cta">Gumroad에서 보기 ↗</span>
              </div>
            </div>
          </a>`).join("")}
      </div>` : `<p class="tab-intro">아직 올라온 전자책이 없어요.</p>`}
    </div>

    <div class="foot">© ${new Date().getFullYear()} ${esc(profile.name)}</div>
  `;

  wireHomeTabs(root);

  // play the demo right here: clicking the thumbnail opens a video lightbox instead of the detail page
  const v = featured?.video;
  const thumb = root.querySelector(".featured .thumb");
  if (thumb && v?.type === "mp4" && v.src) {
    thumb.setAttribute("role", "button");
    thumb.setAttribute("aria-label", `${featured.name} 데모 영상 재생`);
    thumb.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openVideo(v.src, v.poster); });
  }
}

// Home segmented tabs: 프로젝트 (default) / 전자책. #ebooks opens the ebook tab directly; #projects or no hash opens projects.
function wireHomeTabs(root) {
  const bar = root.querySelector(".seg");
  const tabs = [...root.querySelectorAll(".seg-btn")];
  const panels = [...root.querySelectorAll(".seg-panel")];
  if (!bar || !tabs.length) return;
  const valid = new Set(tabs.map((t) => t.dataset.tab));
  const fromHash = () => {
    const h = decodeURIComponent(location.hash.replace(/^#/, "")).toLowerCase();
    return valid.has(h) ? h : "projects";
  };
  const activate = (name, updateHash = false) => {
    if (!valid.has(name)) name = "projects";
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
    if (updateHash) {
      const next = `#${name}`;
      if (location.hash !== next) history.replaceState(null, "", `${location.pathname}${location.search}${next}`);
    }
  };
  tabs.forEach((t) => t.addEventListener("click", () => activate(t.dataset.tab, true)));
  bar.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    let j = null;
    if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = tabs.length - 1;
    if (j == null) return;
    e.preventDefault();
    tabs[j].focus();
    activate(tabs[j].dataset.tab, true);
  });
  window.addEventListener("hashchange", () => activate(fromHash()));
  activate(fromHash());
}

function openVideo(src, poster) {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML = `
    <div class="lb-inner" role="dialog" aria-modal="true" aria-label="데모 영상">
      <button class="lb-close" aria-label="닫기">✕</button>
      <video src="${esc(src)}" ${poster ? `poster="${esc(poster)}"` : ""} controls autoplay playsinline></video>
    </div>`;
  const close = () => { box.querySelector("video").pause(); box.remove(); document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".lb-close")) close(); });
  document.addEventListener("keydown", onKey);
  document.body.style.overflow = "hidden";
  document.body.appendChild(box);
  box.querySelector(".lb-close").focus();
}

/* ---------- detail ---------- */
function videoBlock(p) {
  const v = p.video || {};
  let inner;
  if (v.type === "mp4" && v.src) {
    inner = `<video src="${esc(v.src)}" poster="${esc(v.poster || "")}" controls playsinline preload="metadata"></video>`;
  } else if (v.type === "youtube" && v.src) {
    inner = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(v.src)}" title="${esc(p.name)} 데모 영상" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  } else if (v.type === "link" && v.src) {
    inner = `<a href="${esc(v.src)}" target="_blank" rel="noopener"><img src="${esc(v.poster || p.cover)}" alt=""><span class="play">${ICONS.play}</span></a>`;
  } else {
    inner = v.poster
      ? `<img src="${esc(v.poster)}" alt=""><span class="badge">영상 준비 중</span>`
      : `<div class="empty"><span class="play">${ICONS.play}</span><span class="empty-label">영상 준비 중</span></div>`;
  }
  return `<div class="card video"><div class="frame">${inner}</div><div class="caption">실제 사용 영상</div></div>`;
}

function codeBlock(id, text) {
  return `<div class="code"><pre id="${id}">${esc(text)}</pre><button class="copy" data-target="${id}">복사</button></div>`;
}

function mediaItems(p) {
  const items = [{ kind: "video", label: "데모 영상" }];
  (p.gallery || []).forEach((g) => items.push({ kind: "image", src: g.src, label: g.alt }));
  return items;
}

function viewerBlock(p) {
  const items = mediaItems(p);
  const v = p.video || {};
  return `
    <div class="viewer">
      <div class="stage-wrap">
        <div class="stage card video" id="stage"></div>
        <div class="stage-cap" id="stage-cap"></div>
      </div>
      <div class="thumbs" role="tablist" aria-label="사용 화면 목록">
        ${items.map((it, i) => `
          <button class="thumb-btn" role="tab" data-i="${i}" aria-selected="${i === 0}">
            ${it.kind === "video"
              ? (v.poster ? `<img src="${esc(v.poster)}" alt="">` : `<span class="thumb-empty"></span>`) + `<span class="thumb-play">${ICONS.play}</span>`
              : `<img src="${esc(it.src)}" alt="" loading="lazy">`}
            <span class="thumb-label">${esc(it.label)}</span>
          </button>`).join("")}
      </div>
    </div>`;
}

function wireViewer(root, p) {
  const items = mediaItems(p);
  const stage = root.querySelector("#stage");
  const cap = root.querySelector("#stage-cap");
  if (!stage) return;
  const show = (i) => {
    const it = items[i];
    if (it.kind === "video") {
      const html = videoBlock(p);
      const tmp = document.createElement("div");
      tmp.innerHTML = html;
      stage.innerHTML = tmp.querySelector(".frame").outerHTML;
    } else {
      stage.innerHTML = `<div class="frame"><img src="${esc(it.src)}" alt="${esc(it.label)}"></div>`;
    }
    cap.textContent = it.label;
    root.querySelectorAll(".thumb-btn").forEach((b) => b.setAttribute("aria-selected", String(+b.dataset.i === i)));
  };
  root.querySelectorAll(".thumb-btn").forEach((b) => b.addEventListener("click", () => show(+b.dataset.i)));
  show(0);
}

async function renderDetail() {
  const { projects } = await loadData();
  const slug = new URLSearchParams(location.search).get("p");
  const p = projects.find((x) => x.slug === slug && !x.placeholder);
  const root = document.getElementById("app");
  if (!p) {
    root.innerHTML = `<a class="back" href="./">← 홈으로</a><p>프로젝트를 찾을 수 없어요.</p>`;
    return;
  }
  // projects with their own page (e.g. 1분 AI 기초 -> basics.html) have no detail page here
  if (p.href) { location.replace(p.href); return; }
  document.title = `${p.name} · Agent_zero`;

  const sec = (n, id, title, lead, body) => `
    <section class="dsec" id="${id}">
      <div class="dsec-head">
        <span class="num">${n}</span>
        <div><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}</div>
      </div>
      ${body}
    </section>`;
  let n = 0;
  const next = () => String(++n).padStart(2, "0");

  root.innerHTML = `
    ${p.cover ? `<div class="card banner top-banner"><img src="${esc(p.cover)}" alt="${esc(p.name)} 배너"></div>` : ""}
    <a class="back" href="${p.section ? `${esc(p.section)}.html` : "./"}">← ${p.section ? "목록으로" : "홈으로"}</a>

    <section class="dhero">
      <h1>${esc(p.name)}</h1>
      <p class="tagline">${esc(p.tagline)}</p>
      <p class="summary">${esc(p.summary)}</p>
      ${tags(p.tags)}
      <div class="actions">
        ${p.install || p.claudePrompt ? `<a class="btn primary" href="#install">설치하기</a>` : ""}
        ${p.github ? `<a class="btn" href="${esc(p.github)}" target="_blank" rel="noopener">${ICONS.github}GitHub</a>` : ""}
        ${(p.links || []).map((l, i) => `<a class="btn${!p.install && !p.claudePrompt && i === 0 ? " primary" : ""}" href="${esc(l.url)}" target="_blank" rel="noopener">${ICONS[l.icon] || ""}${esc(l.label)}</a>`).join("")}
      </div>
    </section>

    ${p.gallery?.length || p.video?.src ? sec(next(), "demo", "사용 화면", "목록에서 고르면 크게 볼 수 있어요.", viewerBlock(p)) : ""}

    ${p.features?.length ? sec(next(), "features", p.featuresTitle || "할 수 있는 것", p.featuresLead || "", `
      <div class="fgrid">${p.features.map((f) => `<div class="card fcard"><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></div>`).join("")}</div>
    `) : ""}

    ${p.safety?.length ? sec(next(), "safety", "보안 장치", "메일·웹·화면에서 읽은 내용에 휘둘리지 않게 막아 둬요.", `
      <div class="sgrid">${p.safety.map((s) => `<div class="card scard"><span class="dot">✓</span><div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></div></div>`).join("")}</div>
    `) : ""}

    ${p.install || p.claudePrompt ? sec(next(), "install", "설치하기", "Claude Code에 프롬프트를 붙여 넣으면 알아서 설치해요.", `
      ${p.requirements?.length ? `<div class="card reqcard"><div class="reqtitle">필요한 것</div><ul>${p.requirements.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
      <div class="tabs" role="tablist">
        ${p.claudePrompt ? `<button role="tab" aria-selected="true" data-tab="claude">클로드에게 맡기기</button>` : ""}
        ${p.install ? `<button role="tab" aria-selected="${p.claudePrompt ? "false" : "true"}" data-tab="manual">직접 설치</button>` : ""}
      </div>
      ${p.claudePrompt ? `<div data-panel="claude">${codeBlock("prompt", p.claudePrompt)}<p class="hint">Claude Code를 열고 위 문장을 그대로 붙여 넣으세요.</p></div>` : ""}
      ${p.install ? `<div data-panel="manual" ${p.claudePrompt ? "hidden" : ""}>${codeBlock("cmd", p.install)}<p class="hint">키(API 키, 전화번호)는 .env에만 넣습니다.</p></div>` : ""}
    `) : ""}

    ${p.github ? `<a class="cta" href="${esc(p.github)}" target="_blank" rel="noopener">${ICONS.github}GitHub에서 보기</a>`
      : p.links?.length ? `<a class="cta" href="${esc(p.links[0].url)}" target="_blank" rel="noopener">${ICONS[p.links[0].icon] || ""}${esc(p.links[0].label)}에서 보기</a>` : ""}
  `;

  wireViewer(root, p);
  root.querySelectorAll("[data-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      root.querySelectorAll("[data-panel]").forEach((pn) => (pn.hidden = pn.dataset.panel !== b.dataset.tab));
    })
  );
  root.querySelectorAll(".copy").forEach((b) =>
    b.addEventListener("click", async () => {
      const text = document.getElementById(b.dataset.target).textContent;
      try { await navigator.clipboard.writeText(text); b.textContent = "복사됨"; }
      catch { b.textContent = "실패"; }
      setTimeout(() => (b.textContent = "복사"), 1500);
    })
  );
}

/* ---------- section list (roblox.html): projects with section === page ---------- */
async function renderSection(section) {
  const data = await loadData();
  const page = data[`${section}Page`] || {};
  const items = data.projects.filter((p) => p.section === section && !p.placeholder);
  document.getElementById("app").innerHTML = `
    <a class="back" href="./">← 홈으로</a>
    <section class="dhero">
      <h1>${esc(page.title)}</h1>
      <p class="summary">${esc(page.desc)}</p>
    </section>
    <div class="section-label">만든 게임 ${items.length}개</div>
    <div class="squares">
      ${items.map((p) => `
        <a class="card sq" href="${detailHref(p)}">
          <div class="icon">${p.icon ? `<img src="${esc(p.icon)}" alt="">` : ""}</div>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.tagline)}</p>
        </a>`).join("")}
      ${page.next ? `
        <div class="card sq placeholder" aria-hidden="true">
          <div class="icon"></div>
          <h3>${esc(page.next.name)}</h3>
          <p>${esc(page.next.tagline)}</p>
        </div>` : ""}
    </div>
    <div class="foot">© ${new Date().getFullYear()} ${esc(data.profile.name)}</div>`;
}

const PAGE = document.body.dataset.page;
if (PAGE === "detail") renderDetail();
else if (PAGE === "roblox") renderSection("roblox");
else renderHome();
