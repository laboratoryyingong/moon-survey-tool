const titleEl = document.getElementById("title");

async function init() {
  if (!configured) throw new Error("Supabase is not configured yet. Fill in config.js first.");

  // 没带 ?s= 时显示 session 列表，带了就显示该 session 的二维码
  if (!sessionId) {
    titleEl.textContent = "Workshop Sessions";
    const list = document.getElementById("session-list");
    for (const s of await loadSessions()) {
      const id = encodeURIComponent(s.id);
      list.append(
        el(
          "li",
          { className: "card" },
          el("strong", { textContent: s.title }),
          el("span", {}, el("a", { href: `index.html?s=${id}`, textContent: "QR code" }), " · ", el("a", { href: `results.html?s=${id}`, textContent: "Results" }))
        )
      );
    }
    document.getElementById("list-view").hidden = false;
    return;
  }

  const session = await loadSession(sessionId);
  if (!session) throw new Error("Session not found.");

  const id = encodeURIComponent(sessionId);
  const surveyUrl = new URL(`survey.html?s=${id}`, location.href).href;
  document.title = session.title;
  titleEl.textContent = session.title;
  document.getElementById("url").textContent = surveyUrl;
  document.getElementById("results-link").href = `results.html?s=${id}`;
  new QRCode(document.getElementById("qr"), { text: surveyUrl, width: 440, height: 440 });
  document.getElementById("qr-view").hidden = false;
}

init().catch((err) => {
  console.error(err);
  document.getElementById("status").textContent = err.message;
});
