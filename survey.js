const form = document.getElementById("form");
const errorBox = document.getElementById("error");
const submitBtn = document.getElementById("submit");

document.title = S.title;
document.getElementById("title").textContent = S.title;
document.getElementById("description").textContent = S.description;

if (!configured) {
  errorBox.textContent = "Supabase is not configured yet. Fill in config.js first.";
}

for (const q of S.questions) {
  const field = el("fieldset", {}, el("legend", { textContent: q.title + (q.required ? " *" : "") }));
  if (q.type === "text") {
    field.append(el("textarea", { name: q.id, rows: 3, required: !!q.required, maxLength: 1000 }));
  } else {
    const inputType = q.type === "single" ? "radio" : "checkbox";
    for (const opt of q.options) {
      const input = el("input", {
        type: inputType,
        name: q.id,
        value: opt,
        required: inputType === "radio" && !!q.required,
      });
      field.append(el("label", { className: "option" }, input, el("span", { textContent: opt })));
    }
  }
  form.insertBefore(field, errorBox);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.textContent = "";

  const data = new FormData(form);
  const answers = {};
  for (const q of S.questions) {
    if (q.type === "multiple") {
      answers[q.id] = data.getAll(q.id);
      if (q.required && answers[q.id].length === 0) {
        errorBox.textContent = `Please select at least one option: ${q.title}`;
        return;
      }
    } else {
      answers[q.id] = (data.get(q.id) || "").trim();
    }
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting…";
  try {
    await api("responses", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ survey_id: S.surveyId, answers }),
    });
    form.hidden = true;
    document.getElementById("thanks").hidden = false;
  } catch (err) {
    console.error(err);
    errorBox.textContent = "Submission failed. Please check your connection and try again.";
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
  }
});
