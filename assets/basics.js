/* 1분 AI 기초 page: data/basics.json is written by tools/export_basics.py (published episodes only). */
const B_ICONS = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>',
};
const INSTAGRAM = "https://www.instagram.com/x_agent_zero/";
const YT_CHANNEL = "https://www.youtube.com/@x_agent_zero/shorts";

const besc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const dateKo = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${m}월 ${d}일`; };

function mapBlock(data, done) {
  const next = data.next?.no;
  return `
    <div class="bmap card" role="list" aria-label="전체 ${data.total}편 지도">
      ${data.parts.map((p) => `
        <div class="bmap-row${range(p.first, p.last).some((n) => done.has(n)) ? " on" : ""}" role="listitem">
          <span class="bmap-label"><b>${p.no}부</b> ${besc(p.short)}</span>
          <span class="bmap-cells">
            ${range(p.first, p.last).map((n) => done.has(n)
              ? `<a class="cell done" href="#ep-${n}" title="EP.${n} ${besc(done.get(n).title)}" aria-label="EP.${n} ${besc(done.get(n).title)}"></a>`
              : `<span class="cell${n === next ? " next" : ""}" title="EP.${n}${n === next ? " 다음 편" : ""}"></span>`).join("")}
          </span>
        </div>`).join("")}
      <div class="bmap-legend" aria-hidden="true">
        <span><i class="cell done"></i>올라온 편</span><span><i class="cell next"></i>다음 편</span><span><i class="cell"></i>준비 중</span>
      </div>
    </div>`;
}

function epRow(e) {
  return `
    <article class="ep card" id="ep-${e.no}">
      <div class="ep-head">
        <span class="ep-no">EP.${String(e.no).padStart(2, "0")}</span>
        <span class="ep-date">${dateKo(e.date)}</span>
      </div>
      <h3>${besc(e.title)}</h3>
      ${e.concept ? `<p>${besc(e.concept)}</p>` : ""}
      <div class="ep-links">
        <a href="${besc(e.instagram)}" target="_blank" rel="noopener">${B_ICONS.instagram}릴스</a>
        <a href="https://www.youtube.com/shorts/${encodeURIComponent(e.youtube)}" target="_blank" rel="noopener">${B_ICONS.youtube}쇼츠</a>
      </div>
    </article>`;
}

async function renderBasics() {
  const root = document.getElementById("app");
  let data;
  try {
    data = await (await fetch("data/basics.json", { cache: "no-cache" })).json();
  } catch {
    root.innerHTML = `<a class="back" href="./">← 홈으로</a><p>편 목록을 불러오지 못했어요. 새로 고침해 주세요.</p>`;
    return;
  }
  const done = new Map(data.episodes.map((e) => [e.no, e]));
  const latest = data.episodes[data.episodes.length - 1];
  const nowPart = data.parts.find((p) => p.no === latest.part);
  // newest part first, newest episode first inside it
  const parts = data.parts.filter((p) => data.episodes.some((e) => e.part === p.no)).reverse();

  root.innerHTML = `
    <a class="back" href="./">← 홈으로</a>
    <section class="bhero">
      <h1>1분 AI 기초</h1>
      <p class="bhero-lead">AI 개념 하나를 1분 쇼츠 하나로. 퍼셉트론부터 AI 에이전트 운영까지 ${data.total}편을 차례대로 올려요.</p>
      <p class="bhero-now">지금 ${data.episodes.length}편까지 올라왔어요.${nowPart ? ` <span class="nb">${nowPart.no}부 ${besc(nowPart.short)}</span> 편을 올리고 있어요.` : ""}</p>
      ${mapBlock(data, done)}
    </section>

    ${data.next ? `
    <section class="bnext card">
      <div>
        <span class="bnext-no">다음 편 EP.${String(data.next.no).padStart(2, "0")}</span>
        <h2>${besc(data.next.title)}</h2>
        <p>올라오면 바로 볼 수 있게 팔로우해 두세요.</p>
      </div>
      <div class="bnext-actions">
        <a class="btn primary" href="${INSTAGRAM}" target="_blank" rel="noopener">${B_ICONS.instagram}인스타 팔로우</a>
        <a class="btn" href="${YT_CHANNEL}" target="_blank" rel="noopener">${B_ICONS.youtube}유튜브 구독</a>
      </div>
    </section>` : ""}

    ${parts.map((p, i) => {
      const eps = data.episodes.filter((e) => e.part === p.no).reverse();
      return `
      <details class="bpart"${i === 0 ? " open" : ""}>
        <summary class="bpart-title"><span>${p.no}부</span>${besc(p.name)}<em>${eps.length}편</em></summary>
        <div class="eps">${eps.map(epRow).join("")}</div>
      </details>`;
    }).join("")}

    <div class="foot">${besc(dateKo(data.updated))} 기준</div>
  `;
}

// a map cell or a shared #ep-N link opens the folded part that holds the episode
function openTarget() {
  const el = location.hash && document.getElementById(location.hash.slice(1));
  if (!el) return;
  const fold = el.closest("details");
  if (fold && !fold.open) fold.open = true;
  el.scrollIntoView({ block: "start" });
}
window.addEventListener("hashchange", openTarget);
renderBasics().then(openTarget);
