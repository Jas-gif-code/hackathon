/* ==========================================================================
   1. REST-READY API ADAPTER (Uses localStorage now; swap for fetch() next)
   ========================================================================== */
const STORAGE_KEY = "postpartum_triage_submissions_v1";

const api = {
  async registerPatient(account) {
    // Future: POST /api/patients
    return { ok: true, patient: { email: account.email, language: account.language } };
  },

  async submitSurvey(submission) {
    // Future: POST /api/submissions
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    all.push(submission);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return { ok: true, submission };
  },

  async getTriageQueue() {
    // Future: GET /api/submissions?sort=priority_desc
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const weight = { red: 3, amber: 2, green: 1 };
    return all.sort((a, b) => {
      if (weight[b.priority] !== weight[a.priority]) {
        return weight[b.priority] - weight[a.priority];
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  },

  async sendNurseReply(submissionId, replyText, escalateToRed = false) {
    // Future: POST /api/submissions/:id/reply
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const target = all.find((item) => item.id === submissionId);
    if (!target) return { ok: false };

    if (escalateToRed) {
      target.priority = "red";
      if (!target.redFlags.includes("Nurse escalated written response")) {
        target.redFlags.push("Nurse escalated written response");
      }
    }

    if (replyText) {
      target.nurseReplies.push({
        text: replyText,
        sentTo: target.email,
        sentAt: new Date().toISOString()
      });
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return { ok: true, submission: target };
  }
};

/* ==========================================================================
   2. FIVE-SECTION ADAPTIVE SURVEY DEFINITION
   ========================================================================== */
const EPDS_OPTIONS = [
  { label: "Not at all / As much as I always could", value: 0 },
  { label: "Not quite so much / Sometimes", value: 1 },
  { label: "Quite a lot / Often", value: 2 },
  { label: "Yes, most of the time", value: 3 }
];

const GAD7_OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 }
];

const SURVEY_QUESTIONS = [
  // --- SECTION 1: YES / NO (Physical Recovery & Red Flags with Branching) ---
  {
    id: "fever",
    section: "Section 1 of 5 • Physical Check-In",
    type: "yesno",
    symbol: "🌡️",
    text: "Do you have a fever (38°C / 100.4°F or higher), chills, or feel unusually unwell?",
    helper: "A fever of 38°C (100.4°F) or higher needs prompt medical attention.",
    redFlagOn: "yes",
    flagLabel: "Fever ≥ 38°C / 100.4°F or chills"
  },
  {
    id: "heavy_bleeding",
    section: "Section 1 of 5 • Physical Check-In",
    type: "yesno",
    symbol: "🩸",
    text: "Is your bleeding heavier than what you were told to expect?",
    helper: "For example, soaking through a pad in an hour or passing large clots.",
    redFlagOn: "yes",
    flagLabel: "Heavy postpartum bleeding"
  },
  {
    id: "urgent_neuro_cardio",
    section: "Section 1 of 5 • Physical Check-In",
    type: "yesno",
    symbol: "🫀",
    text: "Are you experiencing chest pain, trouble breathing, seizures, or a severe headache with vision changes?",
    helper: "Take your time—answer Yes if any of these apply right now.",
    redFlagOn: "yes",
    flagLabel: "Chest pain / breathing trouble / seizure / severe headache"
  },
  {
    id: "wound_signs",
    section: "Section 1 of 5 • Physical Check-In",
    type: "yesno",
    symbol: "🩹",
    text: "Does your C-section cut or stitches show redness, heat, swelling, pus, or a bad smell?",
    helper: "Select No if you do not have a wound or it looks normal.",
    amberFlagOn: "yes",
    flagLabel: "Possible wound infection signs"
  },
  {
    id: "wound_details",
    section: "Section 1 of 5 • Wound Follow-Up",
    type: "text",
    symbol: "📝",
    text: "Tell us briefly what you notice about your wound or stitches.",
    helper: "This helps your nurse prepare the right guidance for you.",
    condition: (answers) => answers.wound_signs === "yes"
  },
  {
    id: "mobility_rest",
    section: "Section 1 of 5 • Physical Check-In",
    type: "yesno",
    symbol: "🚶‍♀️",
    text: "Are you able to move around, climb stairs, lift, and get enough rest?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Difficulty with mobility or rest"
  },
  {
    id: "eating_drinking",
    section: "Section 1 of 5 • Physical Check-In",
    type: "yesno",
    symbol: "🥗",
    text: "Are you eating and drinking regularly?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Not eating or drinking regularly"
  },
  {
    id: "followup_booked",
    section: "Section 1 of 5 • Physical Check-In",
    type: "yesno",
    symbol: "📅",
    text: "Do you have the follow-up appointments you need (such as your 6-week check or earlier)?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Needs follow-up appointment booked"
  },
  {
    id: "followup_help",
    section: "Section 1 of 5 • Follow-Up Support",
    type: "yesno",
    symbol: "🤝",
    text: "Would you like your nurse to help coordinate your follow-up appointment?",
    helper: "",
    condition: (answers) => answers.followup_booked === "no"
  },

  // --- SECTION 2: 1 TO 10 SCALE ---
  {
    id: "pain_scale",
    section: "Section 2 of 5 • Comfort Scale (1–10)",
    type: "scale",
    symbol: "💛",
    text: "How much physical pain or discomfort are you feeling today?",
    helper: "1 means no pain at all, 10 means severe pain.",
    minLabel: "1 • No pain",
    maxLabel: "10 • Severe pain"
  },
  {
    id: "healing_scale",
    section: "Section 2 of 5 • Comfort Scale (1–10)",
    type: "scale",
    symbol: "🌱",
    text: "How is your overall healing going (stitches, C-section wound, breasts)?",
    helper: "1 means struggling a lot, 10 means healing comfortably.",
    minLabel: "1 • Struggling",
    maxLabel: "10 • Healing well"
  },

  // --- SECTION 3: EPDS SCREENING ---
  {
    id: "epds_1",
    section: "Section 3 of 5 • Emotional Check-In (EPDS)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🌤️",
    text: "In the past 7 days, have you felt sad, miserable, or overwhelmed?",
    helper: "Choose the answer closest to how you have felt over the past week.",
    options: EPDS_OPTIONS
  },
  {
    id: "epds_2",
    section: "Section 3 of 5 • Emotional Check-In (EPDS)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "💭",
    text: "In the past 7 days, have you been anxious or worried for no good reason?",
    helper: "",
    options: EPDS_OPTIONS
  },
  {
    id: "epds_self_harm",
    section: "Section 3 of 5 • Emotional Check-In (EPDS)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🫂",
    text: "In the past 7 days, has the thought of harming yourself occurred to you?",
    helper: "Please answer honestly—there is zero judgment, only support.",
    options: [
      { label: "Never", value: 0 },
      { label: "Hardly ever", value: 1 },
      { label: "Sometimes", value: 2 },
      { label: "Yes, quite often", value: 3 }
    ],
    redFlagMinValue: 1,
    flagLabel: "Thoughts of self-harm reported (EPDS)"
  },

  // --- SECTION 4: GAD-7 SCREENING ---
  {
    id: "gad_1",
    section: "Section 4 of 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    symbol: "🌊",
    text: "Over the last 2 weeks, how often have you felt nervous, anxious, or on edge?",
    helper: "",
    options: GAD7_OPTIONS
  },
  {
    id: "gad_2",
    section: "Section 4 of 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    symbol: "🌀",
    text: "Over the last 2 weeks, how often have you been unable to stop or control worrying?",
    helper: "",
    options: GAD7_OPTIONS
  },
  {
    id: "gad_3",
    section: "Section 4 of 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    symbol: "😮‍💨",
    text: "Over the last 2 weeks, how often have you had trouble relaxing?",
    helper: "",
    options: GAD7_OPTIONS
  },

  // --- SECTION 5: WRITTEN REFLECTIONS ---
  {
    id: "written_home",
    section: "Section 5 of 5 • In Your Own Words",
    type: "text",
    symbol: "✍️",
    text: "How have the first few days at home been for you? What has been the hardest part so far?",
    helper: "Write as much or as little as you feel comfortable sharing.",
    optional: true
  },
  {
    id: "written_hospital",
    section: "Section 5 of 5 • In Your Own Words",
    type: "text",
    symbol: "💬",
    text: "Looking back at your time in hospital, is there anything you're still thinking about—good or bad?",
    helper: "Anything else you want your nurse to know can go here too.",
    optional: true
  }
];

/* ==========================================================================
   3. APPLICATION STATE & HELPERS
   ========================================================================== */
const state = {
  language: "en",
  patientEmail: "",
  currentIndex: 0,
  answers: {},
  shownSafetyFor: new Set(),
  nurseFilter: "all"
};

const $ = (id) => document.getElementById(id);

function onClick(id, handler) {
  const el = $(id);
  if (!el) {
    console.warn(`Missing element #${id} in index.html`);
    return;
  }
  el.addEventListener("click", handler);
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
  const target = $(screenId);
  if (target) target.classList.add("active");
}

function getActiveQuestions() {
  return SURVEY_QUESTIONS.filter((q) => !q.condition || q.condition(state.answers));
}

function getSelectedLanguage() {
  const combo = document.querySelector(".goog-te-combo");
  return combo && combo.value ? combo.value : "en";
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/* ==========================================================================
   4. SURVEY RENDERING & SAFETY CHECKS
   ========================================================================== */
function renderCurrentQuestion() {
  const active = getActiveQuestions();
  const q = active[state.currentIndex];

  $("section-badge").textContent = q.section;
  $("step-counter").textContent = `${state.currentIndex + 1} / ${active.length}`;
  $("progress-fill").style.width = `${((state.currentIndex + 1) / active.length) * 100}%`;

  $("question-symbol").textContent = q.symbol;
  $("question-text").textContent = q.text;
  $("question-helper").textContent = q.helper || "";
  $("survey-error").hidden = true;

  const container = $("question-input-area");
  container.innerHTML = "";

  const currentVal = state.answers[q.id];

  if (q.type === "yesno") {
    const row = document.createElement("div");
    row.className = "choice-row";

    [
      { label: "Yes", value: "yes", icon: "✅" },
      { label: "No", value: "no", icon: "➖" }
    ].forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `choice-btn ${currentVal === opt.value ? "selected" : ""}`;
      btn.innerHTML = `<span>${opt.icon}</span><span>${opt.label}</span>`;
      btn.addEventListener("click", () => {
        state.answers[q.id] = opt.value;
        checkImmediateRedFlag(q, opt.value);
        renderCurrentQuestion();
      });
      row.appendChild(btn);
    });
    container.appendChild(row);
  } else if (q.type === "scale") {
    const grid = document.createElement("div");
    grid.className = "scale-grid";
    for (let i = 1; i <= 10; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `scale-btn notranslate ${currentVal === i ? "selected" : ""}`;
      btn.textContent = String(i);
      btn.addEventListener("click", () => {
        state.answers[q.id] = i;
        renderCurrentQuestion();
      });
      grid.appendChild(btn);
    }
    const labels = document.createElement("div");
    labels.className = "scale-labels";
    labels.innerHTML = `<span>${q.minLabel}</span><span>${q.maxLabel}</span>`;
    container.appendChild(grid);
    container.appendChild(labels);
  } else if (q.type === "choice") {
    const stack = document.createElement("div");
    stack.className = "choice-stack";
    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `choice-btn ${currentVal === opt.value ? "selected" : ""}`;
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        state.answers[q.id] = opt.value;
        checkImmediateRedFlag(q, opt.value);
        renderCurrentQuestion();
      });
      stack.appendChild(btn);
    });
    container.appendChild(stack);
  } else if (q.type === "text") {
    const textarea = document.createElement("textarea");
    textarea.placeholder = "Share your thoughts here...";
    textarea.value = currentVal || "";
    textarea.addEventListener("input", (e) => {
      state.answers[q.id] = e.target.value;
    });
    container.appendChild(textarea);
  }

  $("btn-prev-q").style.visibility = state.currentIndex === 0 ? "hidden" : "visible";
  $("btn-next-q").textContent =
    state.currentIndex === active.length - 1 ? "Submit Check-In" : "Next";
}

function checkImmediateRedFlag(question, value) {
  const isRedYesNo = question.redFlagOn && value === question.redFlagOn;
  const isRedScore =
    typeof question.redFlagMinValue === "number" && value >= question.redFlagMinValue;

  if ((isRedYesNo || isRedScore) && !state.shownSafetyFor.has(question.id)) {
    state.shownSafetyFor.add(question.id);
    $("safety-modal").hidden = false;
  }
}

/* ==========================================================================
   5. TRIAGE SCORING & SUMMARY BUILDER
   ========================================================================== */
function evaluateSubmission() {
  const redFlags = [];
  const amberFlags = [];
  let epdsScore = 0;
  let gad7Score = 0;

  for (const q of SURVEY_QUESTIONS) {
    const val = state.answers[q.id];
    if (val === undefined || val === "") continue;

    if (q.redFlagOn && val === q.redFlagOn) redFlags.push(q.flagLabel);
    if (typeof q.redFlagMinValue === "number" && val >= q.redFlagMinValue) {
      redFlags.push(q.flagLabel);
    }
    if (q.amberFlagOn && val === q.amberFlagOn) amberFlags.push(q.flagLabel);

    if (q.scaleGroup === "epds") epdsScore += Number(val);
    if (q.scaleGroup === "gad7") gad7Score += Number(val);
  }

  const pain = Number(state.answers.pain_scale || 0);
  const healing = Number(state.answers.healing_scale || 10);

  if (pain >= 8) redFlags.push(`High pain reported (${pain}/10)`);
  else if (pain >= 5) amberFlags.push(`Moderate pain reported (${pain}/10)`);

  if (healing <= 3) amberFlags.push(`Low healing rating (${healing}/10)`);
  if (epdsScore >= 6) amberFlags.push(`Elevated EPDS score (${epdsScore})`);
  if (gad7Score >= 5) amberFlags.push(`Elevated GAD-7 score (${gad7Score})`);

  let priority = "green";
  if (redFlags.length > 0) priority = "red";
  else if (amberFlags.length > 0) priority = "amber";

  const summaryParts = [];
  if (redFlags.length) summaryParts.push(`Urgent flags: ${redFlags.join(", ")}.`);
  if (amberFlags.length) summaryParts.push(`Follow-up items: ${amberFlags.join(", ")}.`);
  if (!summaryParts.length) {
    summaryParts.push("No physical or emotional warning flags detected; routine recovery check-in.");
  }

  return {
    id: `sub_${Date.now()}`,
    email: state.patientEmail,
    language: getSelectedLanguage(),
    createdAt: new Date().toISOString(),
    priority,
    redFlags,
    amberFlags,
    scores: { pain, healing, epds: epdsScore, gad7: gad7Score },
    writtenNotes: {
      woundDetails: state.answers.wound_details || "",
      homeDays: state.answers.written_home || "",
      hospitalThoughts: state.answers.written_hospital || ""
    },
    summary: summaryParts.join(" "),
    nurseReplies: []
  };
}

async function finishSurvey() {
  const submission = evaluateSubmission();
  await api.submitSurvey(submission);

  $("confirm-email").textContent = submission.email;

  if (submission.priority === "red") {
    $("complete-icon").textContent = "🤝";
    $("complete-title").textContent = "We Have Prioritized Your Check-In";
    $("complete-message").textContent =
      "You did the right thing by sharing how you feel. Your nurse has been alerted at top priority.";
    $("complete-alert-box").hidden = false;
  } else if (submission.priority === "amber") {
    $("complete-icon").textContent = "💛";
    $("complete-title").textContent = "Thank You — Your Nurse Will Follow Up";
    $("complete-message").textContent =
      "We heard you and flagged a few items for your nurse to check in on with you soon.";
    $("complete-alert-box").hidden = true;
  } else {
    $("complete-icon").textContent = "💚";
    $("complete-title").textContent = "You're Doing Great — We Hear You";
    $("complete-message").textContent =
      "Everything in your check-in looks reassuring right now. Even so, a medical practitioner will still review your answers to make sure you are in proper care.";
    $("complete-alert-box").hidden = true;
  }

  showScreen("screen-complete");
}

/* ==========================================================================
   6. NURSE DASHBOARD RENDERING
   ========================================================================== */
async function renderNurseDashboard() {
  const list = $("triage-list");
  const queue = await api.getTriageQueue();
  const filtered =
    state.nurseFilter === "all"
      ? queue
      : queue.filter((item) => item.priority === state.nurseFilter);

  if (filtered.length === 0) {
    list.innerHTML = `<div class="card"><p class="subtitle">No patient submissions in this queue yet. Complete a patient check-in to see it appear here.</p></div>`;
    return;
  }

  list.innerHTML = "";
  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = `triage-card priority-${item.priority}`;

    const pillLabel =
      item.priority === "red"
        ? "Red • Urgent"
        : item.priority === "amber"
        ? "Amber • Follow-Up"
        : "Green • Routine";

    const notesHtml = [
      item.writtenNotes.woundDetails &&
        `<p><strong>Wound note:</strong> ${escapeHtml(item.writtenNotes.woundDetails)}</p>`,
      item.writtenNotes.homeDays &&
        `<p><strong>First days at home:</strong> ${escapeHtml(item.writtenNotes.homeDays)}</p>`,
      item.writtenNotes.hospitalThoughts &&
        `<p><strong>Hospital reflections:</strong> ${escapeHtml(item.writtenNotes.hospitalThoughts)}</p>`
    ]
      .filter(Boolean)
      .join("");

    const repliesHtml = item.nurseReplies
      .map(
        (r) =>
          `<div class="sent-reply"><strong>Sent to <span class="notranslate">${escapeHtml(r.sentTo)}</span>:</strong> ${escapeHtml(r.text)}</div>`
      )
      .join("");

    card.innerHTML = `
      <div class="triage-top">
        <div>
          <strong class="notranslate">${escapeHtml(item.email)}</strong>
          <div class="step-text">${new Date(item.createdAt).toLocaleString()} • Lang: ${item.language.toUpperCase()}</div>
        </div>
        <span class="priority-pill pill-${item.priority}">${pillLabel}</span>
      </div>

      <p><strong>Auto-Summary:</strong> ${escapeHtml(item.summary)}</p>

      <div class="metrics-row">
        <span class="metric-chip">Pain: ${item.scores.pain}/10</span>
        <span class="metric-chip">Healing: ${item.scores.healing}/10</span>
        <span class="metric-chip">EPDS: ${item.scores.epds}</span>
        <span class="metric-chip">GAD-7: ${item.scores.gad7}</span>
      </div>

      ${notesHtml ? `<div class="notes-box">${notesHtml}</div>` : ""}

      <div class="nurse-reply-area">
        <label for="reply-${item.id}">Reply / Care Report (emailed to patient)</label>
        <textarea id="reply-${item.id}" rows="2" placeholder="Write follow-up guidance for ${escapeHtml(item.email)}..."></textarea>
        <div class="btn-row" style="margin-top: 10px;">
          ${
            item.priority !== "red"
              ? `<button class="btn btn-danger-outline" data-escalate="${item.id}" type="button">Escalate to Red</button>`
              : "<span></span>"
          }
          <button class="btn btn-primary" data-reply="${item.id}" type="button" style="flex: 0 1 auto;">Send Report to Patient Email</button>
        </div>
        ${repliesHtml}
      </div>
    `;

    list.appendChild(card);
  });

  list.querySelectorAll("[data-reply]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-reply");
      const text = $(`reply-${id}`).value.trim();
      if (!text) return;
      await api.sendNurseReply(id, text, false);
      renderNurseDashboard();
    });
  });

  list.querySelectorAll("[data-escalate]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-escalate");
      await api.sendNurseReply(id, "", true);
      renderNurseDashboard();
    });
  });
}

/* ==========================================================================
   7. EVENT LISTENERS
   ========================================================================== */
onClick("btn-patient-mode", () => {
  $("btn-patient-mode").classList.add("active");
  $("btn-nurse-mode").classList.remove("active");
  $("patient-portal").hidden = false;
  $("nurse-portal").hidden = true;
});

onClick("btn-nurse-mode", () => {
  $("btn-nurse-mode").classList.add("active");
  $("btn-patient-mode").classList.remove("active");
  $("patient-portal").hidden = true;
  $("nurse-portal").hidden = false;
  renderNurseDashboard();
});

onClick("btn-lang-continue", () => {
  state.language = getSelectedLanguage();
  showScreen("screen-account");
});

onClick("btn-back-lang", () => showScreen("screen-language"));

const accountForm = $("account-form");
if (accountForm) {
  accountForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("email").value.trim();
    const password = $("password").value;
    const confirm = $("confirm-password").value;
    const errorEl = $("account-error");

    if (!email || !email.includes("@")) {
      errorEl.textContent = "Please enter a valid email address.";
      errorEl.hidden = false;
      return;
    }
    if (password.length < 6) {
      errorEl.textContent = "Password must be at least 6 characters.";
      errorEl.hidden = false;
      return;
    }
    if (password !== confirm) {
      errorEl.textContent = "Passwords do not match. Please retype to confirm.";
      errorEl.hidden = false;
      return;
    }

    errorEl.hidden = true;
    state.patientEmail = email;
    state.currentIndex = 0;
    state.answers = {};
    state.shownSafetyFor.clear();

    await api.registerPatient({ email, password, language: state.language });
    renderCurrentQuestion();
    showScreen("screen-survey");
  });
}

onClick("btn-prev-q", () => {
  if (state.currentIndex > 0) {
    state.currentIndex--;
    renderCurrentQuestion();
  }
});

onClick("btn-next-q", () => {
  const active = getActiveQuestions();
  const q = active[state.currentIndex];
  const val = state.answers[q.id];

  if (!q.optional && (val === undefined || val === "")) {
    $("survey-error").textContent = "Please select or enter an answer before continuing.";
    $("survey-error").hidden = false;
    return;
  }

  if (state.currentIndex < active.length - 1) {
    state.currentIndex++;
    renderCurrentQuestion();
  } else {
    finishSurvey();
  }
});

onClick("btn-close-modal", () => {
  $("safety-modal").hidden = true;
});

onClick("btn-start-over", () => {
  if ($("account-form")) $("account-form").reset();
  state.answers = {};
  state.currentIndex = 0;
  showScreen("screen-language");
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.nurseFilter = btn.getAttribute("data-filter");
    renderNurseDashboard();
  });
});