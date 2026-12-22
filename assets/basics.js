/* 1분 AI 기초 page: data/basics.json is written by tools/export_basics.py (published episodes only).
   Views (hash): "" = the part boxes, "#part-N" = one part's episodes, "#ep-N" = that episode inside its part. */
const B_ICONS = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>',
};
const INSTAGRAM = "https://www.instagram.com/x_agent_zero/";
const YT_CHANNEL = "https://www.youtube.com/@x_agent_zero/shorts";

const besc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dateKo = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${m}월 ${d}일`; };
const pad = (n) => String(n).padStart(2, "0");

let DATA;

function partStats(p) {
  const eps = DATA.episodes.filter((e) => e.part === p.no);
  const size = p.last - p.first + 1;
  const state = eps.length === 0 ? "wait" : eps.length >= size ? "done" : "now";
  return { eps, size, state };
}

const STATE_LABEL = { done: "다 올라왔어요", now: "올리는 중", wait: "준비 중" };

function partBox(p) {
  const { eps, size, state } = partStats(p);
  const inner = `
    <span class="pbox-no">${p.no}부</span>
    <strong class="pbox-name">${besc(p.short)}</strong>
    <span class="pbox-full">${besc(p.name)}</span>
    <span class="pbox-bar"><i style="width:${(eps.length / size) * 100}%"></i></span>
    <span class="pbox-foot"><span>${eps.length} / ${size}편</span><em>${STATE_LABEL[state]}</em></span>`;
  return state === "wait"
    ? `<div class="pbox card wait" aria-label="${p.no}부 ${besc(p.short)}, 준비 중">${inner}</div>`
    : `<a class="pbox card ${state}" href="#part-${p.no}">${inner}</a>`;
}

function nextCard() {
  if (!DATA.next) return "";
  return `
    <section class="bnext card">
      <div>
        <span class="bnext-no">다음 편 EP.${pad(DATA.next.no)}</span>
        <h2>${besc(DATA.next.title)}</h2>
        <p>올라오면 바로 볼 수 있게 팔로우해 두세요.</p>
      </div>
      <div class="bnext-actions">
        <a class="btn primary" href="${INSTAGRAM}" target="_blank" rel="noopener">${B_ICONS.instagram}인스타 팔로우</a>
        <a class="btn" href="${YT_CHANNEL}" target="_blank" rel="noopener">${B_ICONS.youtube}유튜브 구독</a>
      </div>
    </section>`;
}

function epLinks(e) {
  return `
      <div class="ep-links">
        <a href="${besc(e.instagram)}" target="_blank" rel="noopener">${B_ICONS.instagram}릴스</a>
        <a href="https://www.youtube.com/shorts/${encodeURIComponent(e.youtube)}" target="_blank" rel="noopener">${B_ICONS.youtube}쇼츠</a>
      </div>`;
}

function latestCard(e) {
  return `
    <section class="blatest card">
      <div class="ep-head">
        <span class="blatest-no">최근 편 EP.${pad(e.no)}</span>
        <span class="ep-date">${dateKo(e.date)}</span>
      </div>
      <h2>${besc(e.title)}</h2>
      ${e.concept ? `<p>${besc(e.concept)}</p>` : ""}
      ${epLinks(e)}
    </section>`;
}

function overview() {
  const latest = DATA.episodes[DATA.episodes.length - 1];
  const nowPart = DATA.parts.find((p) => p.no === latest.part);
  return `
    <a class="back" href="./">← 홈으로</a>
    <section class="bhero">
      <h1>1분 AI 기초</h1>
      <p class="bhero-lead">AI 개념 하나를 1분 쇼츠 하나로. 퍼셉트론부터 AI 에이전트 운영까지 ${DATA.total}편을 차례대로 올려요.</p>
      <p class="bhero-now">지금 ${DATA.episodes.length}편까지 올라왔어요.${nowPart ? ` <span class="nb">${nowPart.no}부 ${besc(nowPart.short)}</span> 편을 올리고 있어요.` : ""}</p>
    </section>
    <div class="bpair">${latestCard(latest)}${nextCard()}</div>
    <section class="pgrid" aria-label="1부부터 ${DATA.parts.length}부까지">${DATA.parts.map(partBox).join("")}</section>
    <div class="foot">${besc(dateKo(DATA.updated))} 기준</div>`;
}

function epRow(e) {
  return `
    <article class="ep card" id="ep-${e.no}">
      <div class="ep-head">
        <span class="ep-no">EP.${pad(e.no)}</span>
        <span class="ep-date">${dateKo(e.date)}</span>
      </div>
      <h3>${besc(e.title)}</h3>
      ${e.concept ? `<p>${besc(e.concept)}</p>` : ""}
      ${epLinks(e)}
    </article>`;
}

function partView(p) {
  const { eps, size } = partStats(p);
  const left = size - eps.length;
  const nextHere = DATA.next && DATA.next.no >= p.first && DATA.next.no <= p.last;
  return `
    <a class="back" href="#">← 1분 AI 기초</a>
    <section class="bhero">
      <span class="pview-no">${p.no}부</span>
      <h1>${besc(p.short)}</h1>
      <p class="bhero-lead">${besc(p.name)}</p>
      <p class="bhero-now">${eps.length} / ${size}편 올라왔어요.${left ? ` ${left}편 남았어요.` : ""}</p>
    </section>
    ${nextHere ? nextCard() : ""}
    <div class="eps">${eps.map(epRow).join("")}</div>
    <div class="foot">${besc(dateKo(DATA.updated))} 기준</div>`;
}

function route() {
  const root = document.getElementById("app");
  const m = location.hash.match(/^#(part|ep)-(\d+)$/);
  let part = null;
  if (m && m[1] === "part") part = DATA.parts.find((p) => p.no === Number(m[2]));
  if (m && m[1] === "ep") part = DATA.parts.find((p) => p.first <= Number(m[2]) && Number(m[2]) <= p.last);
  if (part && partStats(part).state === "wait") part = null;
  root.innerHTML = part ? partView(part) : overview();
  document.title = part ? `${part.no}부 ${part.short} · 1분 AI 기초` : "1분 AI 기초 · Agent_zero";
  const target = m && m[1] === "ep" && document.getElementById(`ep-${m[2]}`);
  if (target) target.scrollIntoView({ block: "start" });
  else window.scrollTo(0, 0);
}

async function start() {
  try {
    DATA = await (await fetch("data/basics.json", { cache: "no-cache" })).json();
  } catch {
    document.getElementById("app").innerHTML = `<a class="back" href="./">← 홈으로</a><p>편 목록을 불러오지 못했어요. 새로 고침해 주세요.</p>`;
    return;
  }
  window.addEventListener("hashchange", route);
  route();
}
start();
