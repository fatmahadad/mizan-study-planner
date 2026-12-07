// Mizan: turns a list of exams into a day-by-day study plan.
const STORAGE_KEY = "mizan.exams.v1";

const els = {
  form: document.getElementById("exam-form"),
  subject: document.getElementById("subject"),
  date: document.getElementById("date"),
  topics: document.getElementById("topics"),
  formError: document.getElementById("form-error"),
  todaySection: document.getElementById("today"),
  todayDate: document.getElementById("today-date"),
  todayList: document.getElementById("today-list"),
  examsSection: document.getElementById("exams"),
  examList: document.getElementById("exam-list"),
  empty: document.getElementById("empty"),
  reset: document.getElementById("reset")
};

let exams = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
  } catch (error) {
    /* storage blocked: the plan still works for this visit */
  }
}

function today() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDate(value) {
  const parts = value.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function toInputValue(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function daysUntil(dateString) {
  return Math.round((parseDate(dateString) - today()) / 86400000);
}

function plan(exam) {
  const left = daysUntil(exam.date);
  const remaining = exam.topics.filter((topic) => !topic.done).length;
  const studyDays = Math.max(1, left + 1);
  return {
    left,
    remaining,
    perDay: Math.max(1, Math.ceil(remaining / studyDays)),
    done: exam.topics.length - remaining,
    total: exam.topics.length
  };
}

function renderToday() {
  const upcoming = exams
    .filter((exam) => daysUntil(exam.date) >= 0)
    .sort((a, b) => daysUntil(a.date) - daysUntil(b.date));

  const blocks = upcoming
    .map((exam) => ({ exam, topics: exam.topics.filter((topic) => !topic.done).slice(0, plan(exam).perDay) }))
    .filter((block) => block.topics.length);

  els.todayList.innerHTML = "";
  els.todayDate.textContent = today().toLocaleDateString(undefined, {
    weekday: "long", day: "numeric", month: "long"
  });

  if (!blocks.length) {
    els.todaySection.hidden = true;
    return;
  }

  blocks.forEach(({ exam, topics }) => {
    const row = document.createElement("div");
    row.className = "today-item";
    const label = document.createElement("span");
    label.textContent = `${exam.subject}: ${topics.map((topic) => topic.name).join(", ")}`;
    const count = document.createElement("span");
    count.className = "count";
    count.textContent = `${topics.length} topic${topics.length > 1 ? "s" : ""}`;
    row.append(label, count);
    els.todayList.appendChild(row);
  });

  els.todaySection.hidden = false;
}

function renderExams() {
  const sorted = [...exams].sort((a, b) => parseDate(a.date) - parseDate(b.date));
  els.examList.innerHTML = "";

  if (!sorted.length) {
    els.examsSection.hidden = true;
    els.empty.hidden = false;
    return;
  }

  els.empty.hidden = true;
  els.examsSection.hidden = false;

  sorted.forEach((exam) => {
    const stats = plan(exam);
    const card = document.createElement("article");
    card.className = "exam";

    const head = document.createElement("div");
    head.className = "exam-head";

    const title = document.createElement("h3");
    title.textContent = exam.subject;

    const meta = document.createElement("span");
    meta.className = "meta";
    const dateText = parseDate(exam.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    meta.textContent = `${dateText} · ${stats.done}/${stats.total} topics done`;

    const pill = document.createElement("span");
    if (stats.left < 0) {
      pill.className = "pill past";
      pill.textContent = "exam passed";
    } else if (stats.left <= 7) {
      pill.className = "pill soon";
      pill.textContent = stats.left === 0 ? "exam today" : `${stats.left} day${stats.left > 1 ? "s" : ""} left`;
    } else {
      pill.className = "pill calm";
      pill.textContent = `${stats.left} days left`;
    }

    head.append(title, meta, pill);

    const bar = document.createElement("div");
    bar.className = "bar";
    const fill = document.createElement("span");
    fill.style.width = `${stats.total ? (stats.done / stats.total) * 100 : 0}%`;
    bar.appendChild(fill);

    const topics = document.createElement("div");
    topics.className = "topics";
    exam.topics.forEach((topic, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = topic.done ? "topic done" : "topic";
      button.textContent = topic.name;
      button.setAttribute("aria-pressed", String(topic.done));
      button.addEventListener("click", () => {
        exam.topics[index].done = !exam.topics[index].done;
        save();
        render();
      });
      topics.appendChild(button);
    });

    card.append(head, bar, topics);
    els.examList.appendChild(card);
  });
}

function render() {
  renderToday();
  renderExams();
}

function showError(message) {
  els.formError.textContent = message;
  els.formError.hidden = false;
}

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const subject = els.subject.value.trim();
  const date = els.date.value;
  const topics = els.topics.value
    .split(",")
    .map((topic) => topic.trim())
    .filter(Boolean);

  if (!subject || !date || !topics.length) {
    showError("Fill in the subject, the date and at least one topic.");
    return;
  }
  if (daysUntil(date) < 0) {
    showError("That date is in the past. Pick the exam day or a later one.");
    return;
  }

  exams.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
    subject,
    date,
    topics: topics.map((name) => ({ name, done: false }))
  });
  save();
  els.formError.hidden = true;
  els.form.reset();
  render();
});

els.reset.addEventListener("click", () => {
  if (!exams.length) return;
  exams = [];
  save();
  els.formError.hidden = true;
  render();
});

els.date.min = toInputValue(today());
render();
