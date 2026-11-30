const POLL_MS = 3000;
const root = document.getElementById("results");
const countEl = document.getElementById("count");
const statusEl = document.getElementById("status");
const titleEl = document.getElementById("title");

let questions = [];
let lastCount = -1;

function render(rows) {
  countEl.textContent = rows.length;
  root.replaceChildren();

  for (const q of questions) {
    const card = el("section", { className: "card" }, el("h2", { textContent: q.title }));

    if (q.type === "text") {
      const texts = rows.map((r) => r.answers[q.id]).filter(Boolean).reverse();
      const list = el("ul", { className: "answers" });
      for (const t of texts) list.append(el("li", { textContent: t }));
      card.append(texts.length ? list : el("p", { className: "muted", textContent: "No answers yet" }));
    } else {
      // 多选题的百分比 = 选了该项的人数 / 回答了这道题的人数
      const answered = rows.filter((r) => [].concat(r.answers[q.id] || []).length > 0);
      for (const opt of q.options) {
        const n = answered.filter((r) => [].concat(r.answers[q.id]).includes(opt)).length;
        const pct = answered.length ? Math.round((n / answered.length) * 100) : 0;
        const fill = el("div", { className: "bar-fill" });
        fill.style.width = pct + "%";
        card.append(
          el(
            "div",
            { className: "bar-row" },
            el("div", { className: "bar-label" }, el("span", { textContent: opt }), el("span", { textContent: `${n} · ${pct}%` })),
            el("div", { className: "bar" }, fill)
          )
        );
      }
    }
    root.append(card);
  }
}

async function refresh() {
  try {
    const res = await api(
      `responses?survey_id=eq.${encodeURIComponent(sessionId)}&select=answers&order=created_at.asc`
    );
    const rows = await res.json();
    statusEl.textContent = "";
    if (rows.length !== lastCount) {
      lastCount = rows.length;
      render(rows);
    }
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Failed to load, retrying…";
  }
}

async function init() {
  if (!configured) throw new Error("Supabase is not configured yet. Fill in config.js first.");
  const session = sessionId && (await loadSession(sessionId));
  if (!session) throw new Error("Session not found. Open this page from the session list.");

  questions = session.questions;
  document.title = `Results · ${session.title}`;
  titleEl.textContent = session.title;
  document.getElementById("back").href = `index.html?s=${encodeURIComponent(sessionId)}`;

  refresh();
  setInterval(refresh, POLL_MS);
}

init().catch((err) => {
  console.error(err);
  statusEl.textContent = err.message;
});
