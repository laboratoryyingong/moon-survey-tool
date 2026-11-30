const $ = (id) => document.getElementById(id);
const TYPES = [
  ["single", "Single choice"],
  ["multiple", "Multiple choice"],
  ["text", "Open text"],
];

let passcode = "";
let currentId = null;
let questions = [];
let dirty = false;

function rpc(name, args) {
  return api(`rpc/${name}`, { method: "POST", body: JSON.stringify(args) });
}

function setMsg(text, ok = false) {
  $("msg").textContent = text;
  $("msg").className = ok ? "ok" : "error";
}

function markDirty() {
  dirty = true;
  setMsg("");
}

function renderQuestions() {
  const root = $("questions");
  root.replaceChildren();

  questions.forEach((q, i) => {
    const title = el("input", { type: "text", value: q.title, maxLength: 300 });
    title.oninput = () => { q.title = title.value; markDirty(); };

    const options = el("textarea", { rows: 4, value: (q.options || []).join("\n") });
    options.oninput = () => {
      q.options = [...new Set(options.value.split("\n").map((s) => s.trim()).filter(Boolean))];
      markDirty();
    };
    const optionsField = el("label", { hidden: q.type === "text" }, "Options (one per line)", options);

    const type = el("select", {}, ...TYPES.map(([value, textContent]) => el("option", { value, textContent })));
    type.value = q.type;
    type.onchange = () => {
      q.type = type.value;
      optionsField.hidden = q.type === "text";
      markDirty();
    };

    const required = el("input", { type: "checkbox", checked: !!q.required });
    required.onchange = () => { q.required = required.checked; markDirty(); };

    const button = (text, onclick, disabled = false) =>
      el("button", { type: "button", className: "small", textContent: text, onclick, disabled });
    const move = (step) => () => {
      [questions[i], questions[i + step]] = [questions[i + step], questions[i]];
      markDirty();
      renderQuestions();
    };
    const remove = () => {
      questions.splice(i, 1);
      markDirty();
      renderQuestions();
    };

    root.append(
      el(
        "section",
        { className: "card" },
        el(
          "div",
          { className: "q-head" },
          el("strong", { textContent: `Question ${i + 1}` }),
          button("↑", move(-1), i === 0),
          button("↓", move(1), i === questions.length - 1),
          button("Delete", remove)
        ),
        el("label", {}, "Question", title),
        el("label", {}, "Type", type),
        optionsField,
        el("label", { className: "check" }, required, "Required")
      )
    );
  });
}

async function openSession(id) {
  const session = await loadSession(id);
  currentId = id;
  questions = session.questions;
  dirty = false;
  $("session").value = id;
  $("s-title").value = session.title;
  $("s-desc").value = session.description;
  const s = encodeURIComponent(id);
  $("link-qr").href = `index.html?s=${s}`;
  $("link-survey").href = `survey.html?s=${s}`;
  $("link-results").href = `results.html?s=${s}`;
  setMsg("");
  renderQuestions();
}

function validate() {
  if (!$("s-title").value.trim()) return "The session needs a title.";
  for (const [i, q] of questions.entries()) {
    if (!q.title.trim()) return `Question ${i + 1} has no text.`;
    if (q.type !== "text" && (q.options || []).length < 2) return `Question ${i + 1} needs at least two options.`;
  }
  return "";
}

async function save() {
  const problem = validate();
  if (problem) return setMsg(problem);

  $("save").disabled = true;
  try {
    const title = $("s-title").value.trim();
    await rpc("save_session", {
      p_passcode: passcode,
      p_id: currentId,
      p_title: title,
      p_description: $("s-desc").value.trim(),
      p_questions: questions.map((q) => ({
        id: q.id,
        type: q.type,
        title: q.title.trim(),
        required: !!q.required,
        ...(q.type === "text" ? {} : { options: q.options }),
      })),
    });
    dirty = false;
    $("session").selectedOptions[0].textContent = title;
    setMsg("Saved ✓", true);
  } catch (err) {
    setMsg(`Could not save: ${err.message}`);
  }
  $("save").disabled = false;
}

async function clearResponses() {
  const name = $("session").selectedOptions[0].textContent;
  if (!confirm(`Delete ALL responses for "${name}"? This cannot be undone.`)) return;
  try {
    await rpc("clear_responses", { p_passcode: passcode, p_id: currentId });
    setMsg("Responses cleared ✓", true);
  } catch (err) {
    setMsg(`Could not clear: ${err.message}`);
  }
}

// PostgREST 一次最多返回 1000 行，所以分页取完
async function loadAllResponses() {
  const PAGE = 1000;
  const all = [];
  for (;;) {
    const page = await (
      await api(`responses?select=id,created_at,survey_id,answers&order=id.asc&limit=${PAGE}&offset=${all.length}`)
    ).json();
    all.push(...page);
    if (page.length < PAGE) return all;
  }
}

function csvCell(value) {
  let text = String(value ?? "");
  // 观众填的内容以 = + - @ 开头时，Excel 会当成公式执行，前面加个单引号挡掉
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}

// 每行 = 一份回答里的一道题（各 session 题目不同，所以用这种长表格式）
async function exportCsv() {
  $("export").disabled = true;
  try {
    const sessions = await (await api("sessions?select=*&order=id.asc")).json();
    const responses = await loadAllResponses();
    const lines = [["Session ID", "Session", "Response ID", "Submitted at (UTC)", "Question", "Type", "Answer"]];
    for (const s of sessions) {
      for (const r of responses.filter((r) => r.survey_id === s.id)) {
        for (const q of s.questions) {
          const answer = [].concat(r.answers[q.id] ?? "").join("; ");
          lines.push([s.id, s.title, r.id, r.created_at.slice(0, 19).replace("T", " "), q.title, q.type, answer]);
        }
      }
    }
    // 开头的 BOM 让 Excel 按 UTF-8 打开
    const csv = "\ufeff" + lines.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const link = el("a", {
      href: URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })),
      download: `survey-results-${new Date().toLocaleDateString("sv")}.csv`,
    });
    link.click();
    URL.revokeObjectURL(link.href);
    setMsg(`Exported ${lines.length - 1} rows ✓`, true);
  } catch (err) {
    setMsg(`Could not export: ${err.message}`);
  }
  $("export").disabled = false;
}

async function unlock(code) {
  const ok = await (await rpc("check_passcode", { p: code })).json();
  if (!ok) throw new Error("Wrong passcode.");
  passcode = code;
  localStorage.setItem("passcode", code);

  const sessions = await loadSessions();
  $("session").replaceChildren(...sessions.map((s) => el("option", { value: s.id, textContent: s.title })));
  await openSession(sessionId || sessions[0].id);
  $("login").hidden = true;
  $("editor").hidden = false;
}

$("login").addEventListener("submit", (e) => {
  e.preventDefault();
  $("login-msg").textContent = "";
  unlock($("passcode").value).catch((err) => ($("login-msg").textContent = err.message));
});

$("session").onchange = () => {
  if (dirty && !confirm("You have unsaved changes. Discard them?")) {
    $("session").value = currentId;
    return;
  }
  openSession($("session").value).catch((err) => setMsg(err.message));
};

$("s-title").oninput = markDirty;
$("s-desc").oninput = markDirty;
$("add").onclick = () => {
  const id = "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  questions.push({ id, type: "single", title: "", options: [], required: true });
  markDirty();
  renderQuestions();
};
$("save").onclick = save;
$("clear").onclick = clearResponses;
$("export").onclick = exportCsv;

window.addEventListener("beforeunload", (e) => {
  if (dirty) e.preventDefault();
});

// 记住上次的口令，免得每次都要输
const saved = localStorage.getItem("passcode");
if (saved) unlock(saved).catch(() => localStorage.removeItem("passcode"));
