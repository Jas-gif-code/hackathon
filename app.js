/* === 1. REST API CLIENT (Bun + SQLite Backend) === */
const AUTO_GREEN_REPLY =
  "Automated Care Reply: Thank you for checking in today. Your answers look reassuring right now. Even though no issues were detected, a nurse will still review your check-in to make sure you remain in proper care.";

const req = (url, method = "GET", body) =>
  fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  }).then((r) => r.json());

const api = {
  info: () => req("/api/info"),
  register: (email, password, language) => req("/api/patients", "POST", { email, password, language }),
  submitSurvey: (sub) => req("/api/submissions", "POST", sub),
  getQueue: () => req("/api/submissions"),
  setStatus: (id, status, archived) => req(`/api/submissions/${id}/status`, "PATCH", { status, archived }),
  removeForever: (id) => req(`/api/submissions/${id}`, "DELETE"),
  reply: (id, text, escalate = false) => req(`/api/submissions/${id}/reply`, "POST", { text, escalate }),
  book: (id, data) => req(`/api/submissions/${id}/book`, "POST", data),
  reset: () => req("/api/reset", "POST")
};

/* === 2. ADAPTIVE SURVEY QUESTIONS (Full 10-Item Unmodified EPDS, No GAD-7) === */
const opt = (labels, vals) => labels.map((l, i) => ({ label: l, value: vals[i] }));
const epdsQ = (n, text, labels, vals, extra = {}) => ({
  id: `epds_${n}`, section: `4. Emotional Check-In (EPDS ${n}/10)`, type: "choice", group: "epds",
  text, options: opt(labels, vals), ...extra
});

const QUESTIONS = [
  // Section 1: Birth Intake (Drives branching)
  { id: "delivery", section: "1. About Your Birth", type: "choice", key: "Birth Type",
    text: "How did you give birth?", helper: "Questions adapt based on your delivery type.",
    options: [{ label: "C-section", value: "csection" }, { label: "Vaginal (natural) birth", value: "vaginal" }] },
  { id: "feeding", section: "1. About Your Birth", type: "choice",
    text: "How are you currently feeding your baby?",
    options: [{ label: "Breastfeeding / Pumping", value: "breast" }, { label: "Formula", value: "formula" }, { label: "Combination", value: "combo" }] },
  { id: "stage", section: "1. About Your Birth", type: "choice",
    text: "How long ago did you give birth?",
    options: [{ label: "Under 2 weeks", value: "Under 2 weeks" }, { label: "2 to 6 weeks", value: "2 to 6 weeks" }, { label: "Over 6 weeks", value: "Over 6 weeks" }] },

  // Section 2: Physical Recovery & Safety Branching
  { id: "csection_wound", section: "2. C-Section Recovery", type: "yesno", key: "C-Section Branch",
    text: "Does your C-section incision show redness, heat, swelling, pus, or a bad smell?",
    amberOn: "yes", label: "Possible C-section incision infection", cond: (a) => a.delivery === "csection" },
  { id: "vaginal_stitches", section: "2. Vaginal Recovery", type: "yesno", key: "Vaginal Branch",
    text: "If you have vaginal stitches or tearing, are you noticing swelling, heat, pus, or a bad smell?",
    amberOn: "yes", label: "Possible vaginal stitch infection", cond: (a) => a.delivery === "vaginal" },
  { id: "wound_note", section: "2. Healing Follow-Up", type: "text",
    text: "Briefly describe what you notice about your incision or stitches:",
    cond: (a) => a.csection_wound === "yes" || a.vaginal_stitches === "yes" },
  { id: "bleeding", section: "2. Physical Safety", type: "yesno", key: "Bleeding Prompt",
    text: "Is your bleeding heavier than what you were told to expect?",
    redOn: "yes", alert: "physical", label: "Heavy postpartum bleeding" },
  { id: "fever", section: "2. Physical Safety", type: "yesno",
    text: "Do you have a fever (38°C / 100.4°F or higher), chills, or feel unusually unwell?",
    redOn: "yes", alert: "physical", label: "Fever >= 38°C / 100.4°F or chills" },
  { id: "neuro", section: "2. Physical Safety", type: "yesno",
    text: "Are you experiencing chest pain, trouble breathing, seizures, or a severe headache with vision changes?",
    redOn: "yes", alert: "physical", label: "Chest pain / breathing / seizure / severe headache" },
  { id: "breast", section: "2. Breast Health", type: "yesno",
    text: "Are you having severe breast pain, hard red lumps, or cracked/bleeding nipples?",
    amberOn: "yes", label: "Breast pain / possible mastitis", cond: (a) => a.feeding === "breast" || a.feeding === "combo" },
  { id: "mobility", section: "2. Daily Recovery", type: "yesno",
    text: "Are you able to move around, climb stairs, lift, and get enough rest?", amberOn: "no", label: "Mobility / rest difficulty" },
  { id: "eating", section: "2. Daily Recovery", type: "yesno",
    text: "Are you eating and drinking regularly?", amberOn: "no", label: "Not eating/drinking regularly" },
  { id: "followup", section: "2. Follow-Up Care", type: "yesno", key: "Follow-Up Check",
    text: "Do you have the follow-up appointments you need (such as your 6-week check)?", amberOn: "no", label: "Needs follow-up appointment" },
  { id: "followup_help", section: "2. Follow-Up Care", type: "yesno", key: "Reminder Prompt",
    text: "Would you like your nurse to help coordinate your follow-up appointment?",
    gentleOn: "no", cond: (a) => a.followup === "no" },

  // Section 3: 0-5 Comfort Scales
  { id: "pain", section: "3. Comfort Scale (0–5)", type: "scale", key: "0–5 Scale",
    text: "How is your body feeling? Any pain or discomfort today?", minL: "0 • No pain", maxL: "5 • Severe pain" },
  { id: "healing", section: "3. Comfort Scale (0–5)", type: "scale",
    text: "How is your overall healing going?", minL: "0 • Struggling", maxL: "5 • Healing well" },

  // Section 4: Full Unmodified 10-Item EPDS
  epdsQ(1, "In the past 7 days, I have been able to laugh and see the funny side of things:",
    ["As much as I always could", "Not quite so much now", "Definitely not so much now", "Not at all"], [0, 1, 2, 3]),
  epdsQ(2, "In the past 7 days, I have looked forward with enjoyment to things:",
    ["As much as I ever did", "Rather less than I used to", "Definitely less than I used to", "Hardly at all"], [0, 1, 2, 3]),
  epdsQ(3, "In the past 7 days, I have blamed myself unnecessarily when things went wrong:",
    ["Yes, most of the time", "Yes, some of the time", "Not very often", "No, never"], [3, 2, 1, 0]),
  epdsQ(4, "In the past 7 days, I have been anxious or worried for no good reason:",
    ["No, not at all", "Hardly ever", "Yes, sometimes", "Yes, very often"], [0, 1, 2, 3]),
  epdsQ(5, "In the past 7 days, I have felt scared or panicky for no very good reason:",
    ["Yes, quite a lot", "Yes, sometimes", "No, not much", "No, not at all"], [3, 2, 1, 0]),
  epdsQ(6, "In the past 7 days, things have been getting on top of me:",
    ["Yes, most of the time I haven't been able to cope at all", "Yes, sometimes I haven't been coping as well as usual", "No, most of the time I have coped quite well", "No, I have been coping as well as ever"], [3, 2, 1, 0]),
  epdsQ(7, "In the past 7 days, I have been so unhappy that I have had difficulty sleeping:",
    ["Yes, most of the time", "Yes, sometimes", "Not very often", "No, not at all"], [3, 2, 1, 0]),
  epdsQ(8, "In the past 7 days, I have felt sad or miserable:",
    ["Yes, most of the time", "Yes, quite often", "Not very often", "No, not at all"], [3, 2, 1, 0]),
  epdsQ(9, "In the past 7 days, I have been so unhappy that I have been crying:",
    ["Yes, most of the time", "Yes, quite often", "Only occasionally", "No, never"], [3, 2, 1, 0]),
  epdsQ(10, "In the past 7 days, the thought of harming myself has occurred to me:",
    ["Yes, quite often", "Sometimes", "Hardly ever", "Never"], [3, 2, 1, 0],
    { redMin: 1, alert: "mental", label: "Self-harm thoughts (EPDS #10)", key: "EPDS #10 Prompt" }),

  // Section 5: Written Reflections
  { id: "written_home", section: "5. In Your Own Words", type: "text", optional: true, key: "Written Note",
    text: "How have the first few days at home been for you? What has been the hardest part so far?" },
  { id: "written_hosp", section: "5. In Your Own Words", type: "text", optional: true,
    text: "Looking back at your time in hospital, is there anything you're still thinking about—good or bad?" }
];

/* === 3. STATE & HELPERS === */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const state = { email: "", idx: 0, answers: {}, shown: new Set(), tab: "active", filter: "all", openIds: new Set(), admin: false };

const activeQs = () => QUESTIONS.filter((q) => !q.cond || q.cond(state.answers));
const getLang = () => document.querySelector(".goog-te-combo")?.value || "en";
const showScreen = (id) => {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
};

function setAdminMode(on) {
  state.admin = on;
  $("admin-bar").hidden = !on;
  if ($("screen-survey").classList.contains("active")) renderQuestion();
}

function safeDefault(q) {
  if (q.id === "delivery") return "csection";
  if (q.id === "feeding") return "breast";
  if (q.id === "stage") return "Under 2 weeks";
  if (q.type === "yesno") return q.amberOn === "no" ? "yes" : "no";
  if (q.type === "scale") return q.id === "pain" ? 1 : 5;
  if (q.type === "choice") return q.options.find((o) => o.value === 0)?.value ?? q.options[0].value;
  return "";
}

/* === 4. BEGINNER WALKTHROUGH GUIDE (MANUAL CLICK-THROUGH) === */
const WALK_STEPS = [
  {
    title: "Pick Your Language",
    desc: "Tap the language box below. Every question will translate automatically so you can read comfortably.",
    html: `<div class="mock-pill">English / Français / ਪੰਜਾਬੀ</div><div class="mock-btn">Tap Continue</div>`
  },
  {
    title: "Enter Your Email",
    desc: "Type your email once so your nurse knows where to send your care notes. No phone calls or hold times.",
    html: `<div class="mock-pill">you@email.com</div><div class="mock-pill">••••••</div><div class="mock-btn">Continue</div>`
  },
  {
    title: "Tap Simple Answers",
    desc: "You only see one question at a time. Just tap big Yes, No, or 0–5 buttons at your own pace.",
    html: `<div>How are you feeling?</div><div class="mock-pill">Yes &nbsp;|&nbsp; No</div><div class="mock-btn">Next &rarr;</div>`
  },
  {
    title: "A Real Nurse Reviews It",
    desc: "Press Submit when done. You get instant reassurance and a postpartum nurse reviews your answers.",
    html: `<div class="mock-green">&#10003; Sent to Nurse</div><div class="mock-pill">Reply sent to email</div>`
  }
];
let walkIdx = 0;

function renderWalk(i) {
  walkIdx = i;
  const s = WALK_STEPS[i];
  $("walk-step-tag").textContent = `Step ${i + 1} of ${WALK_STEPS.length}`;
  $("walk-title").textContent = s.title;
  $("walk-desc").textContent = s.desc;
  const scr = $("walk-screen");
  scr.style.animation = "none";
  scr.offsetHeight;
  scr.style.animation = "";
  scr.innerHTML = s.html;

  $("btn-walk-prev").disabled = i === 0;
  $("btn-walk-next").textContent = i === WALK_STEPS.length - 1 ? "Back to Step 1" : "Next Step »";

  $("walk-dots").innerHTML = WALK_STEPS.map((_, idx) =>
    `<button type="button" class="walk-dot ${idx === i ? "active" : ""}" data-w="${idx}" aria-label="Step ${idx + 1}"></button>`
  ).join("");
  $("walk-dots").querySelectorAll("button").forEach((b) => (b.onclick = () => renderWalk(Number(b.dataset.w))));
}
renderWalk(0);
$("btn-walk-prev").onclick = () => { if (walkIdx > 0) renderWalk(walkIdx - 1); };
$("btn-walk-next").onclick = () => renderWalk((walkIdx + 1) % WALK_STEPS.length);

/* === 5. CONTEXT-AWARE SAFETY & GENTLE REMINDER MODALS === */
function triggerPrompt(q, val) {
  const key = `${q.id}:${val}`;
  if (state.shown.has(key)) return;
  let mode = null;
  if (q.gentleOn && val === q.gentleOn) mode = "gentle";
  else if ((q.redOn && val === q.redOn) || (typeof q.redMin === "number" && val >= q.redMin)) mode = q.alert || "physical";
  if (!mode) return;

  state.shown.add(key);
  const box = $("safety-helpline-box");
  box.className = mode === "gentle" ? "alert-green" : "alert-red";

  if (mode === "physical") {
    $("safety-modal-title").textContent = "Please Seek Prompt Medical Care";
    $("safety-modal-text").textContent = "Based on this physical symptom, it is safest to contact a doctor, midwife, or maternity triage right away.";
    box.innerHTML = "<strong>Emergency:</strong> Call 911 or visit the ER.<br><strong>Clinic / Nurse Line:</strong> Contact your maternity unit or call 811.";
  } else if (mode === "mental") {
    $("safety-modal-title").textContent = "You Are Not Alone — Support Is Available";
    $("safety-modal-text").textContent = "Thank you for sharing honestly. Please reach out to someone who can support you right now.";
    box.innerHTML = "<strong>24/7 Suicide Crisis Helpline:</strong> Call or text <strong>988</strong>.<br><strong>Immediate Danger:</strong> Call 911 or contact your clinician.";
  } else {
    $("safety-modal-title").textContent = "A Gentle Reminder";
    $("safety-modal-text").textContent = "No pressure at all right now. When you feel ready, keeping up with routine postpartum check-ins (like your 6-week visit) is a helpful way to make sure your body and mind are healing smoothly.";
    box.innerHTML = "Your care team is always happy to check in whenever the time feels right for you.";
  }
  $("safety-modal").hidden = false;
}

/* === 6. SURVEY RENDERING & ADMIN SKIP === */
function renderQuestion() {
  const list = activeQs();
  if (state.idx >= list.length) state.idx = list.length - 1;
  const q = list[state.idx], val = state.answers[q.id];

  $("section-badge").textContent = q.section;
  $("step-counter").textContent = `${state.idx + 1} / ${list.length}`;
  $("progress-fill").style.width = `${((state.idx + 1) / list.length) * 100}%`;
  $("question-text").textContent = q.text;
  $("question-helper").textContent = q.helper || "";
  $("survey-error").hidden = true;

  const area = $("question-input-area");
  area.innerHTML = "";

  if (q.type === "yesno") {
    const wrap = document.createElement("div");
    wrap.className = "choices-row";
    [["Yes", "yes"], ["No", "no"]].forEach(([lbl, v]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = `choice-btn ${val === v ? "selected" : ""}`; b.textContent = lbl;
      b.onclick = () => { state.answers[q.id] = v; triggerPrompt(q, v); renderQuestion(); };
      wrap.appendChild(b);
    });
    area.appendChild(wrap);
  } else if (q.type === "scale") {
    const grid = document.createElement("div");
    grid.className = "scale-grid";
    for (let i = 0; i <= 5; i++) {
      const b = document.createElement("button");
      b.type = "button"; b.className = `scale-btn notranslate ${val === i ? "selected" : ""}`; b.textContent = i;
      b.onclick = () => { state.answers[q.id] = i; renderQuestion(); };
      grid.appendChild(b);
    }
    area.appendChild(grid);
    area.insertAdjacentHTML("beforeend", `<div class="scale-labels"><span>${q.minL}</span><span>${q.maxL}</span></div>`);
  } else if (q.type === "choice") {
    const wrap = document.createElement("div");
    wrap.className = "choices";
    q.options.forEach((o) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = `choice-btn ${val === o.value ? "selected" : ""}`; b.textContent = o.label;
      b.onclick = () => { state.answers[q.id] = o.value; triggerPrompt(q, o.value); renderQuestion(); };
      wrap.appendChild(b);
    });
    area.appendChild(wrap);
  } else {
    const ta = document.createElement("textarea");
    ta.rows = 3; ta.placeholder = "Write here..."; ta.value = val || "";
    ta.oninput = (e) => { state.answers[q.id] = e.target.value; };
    area.appendChild(ta);
  }

  $("btn-prev-q").style.visibility = state.idx === 0 ? "hidden" : "visible";
  $("btn-next-q").textContent = state.idx === list.length - 1 ? "Submit Check-In" : "Next";

  const nextKey = list.findIndex((item, i) => i > state.idx && item.key);
  const skipBtn = $("btn-skip-milestone");
  if (state.admin && nextKey !== -1) {
    skipBtn.hidden = false;
    skipBtn.textContent = `Skip to ${list[nextKey].key} »`;
  } else {
    skipBtn.hidden = true;
  }
}

function skipToNextKey() {
  let list = activeQs(), cur = list[state.idx];
  if (!cur.optional && (state.answers[cur.id] === undefined || state.answers[cur.id] === "")) {
    state.answers[cur.id] = safeDefault(cur);
  }
  list = activeQs();
  let i = Math.max(0, list.findIndex((q) => q.id === cur.id)) + 1;
  while (i < list.length) {
    if (list[i].key) { state.idx = i; renderQuestion(); return; }
    if (!list[i].optional && (state.answers[list[i].id] === undefined || state.answers[list[i].id] === "")) {
      state.answers[list[i].id] = safeDefault(list[i]);
      list = activeQs();
    }
    i++;
  }
  state.idx = list.length - 1;
  renderQuestion();
}

/* === 7. EVALUATION & COMPLETION === */
async function finishSurvey() {
  const redFlags = [], amberFlags = [], flagged = [];
  let epds = 0, physRed = false, mentRed = false;

  for (const q of activeQs()) {
    const v = state.answers[q.id];
    if (v === undefined || v === "") continue;
    const ans = q.type === "yesno" ? (v === "yes" ? "Yes" : "No")
      : q.type === "choice" ? (q.options.find((o) => o.value === v)?.label || v) : String(v);

    if ((q.redOn && v === q.redOn) || (typeof q.redMin === "number" && v >= q.redMin)) {
      redFlags.push(q.label); flagged.push({ q: q.text, a: ans, s: "red" });
      if (q.alert === "mental") mentRed = true; else physRed = true;
    }
    if (q.amberOn && v === q.amberOn) { amberFlags.push(q.label); flagged.push({ q: q.text, a: ans, s: "amber" }); }
    if (q.group === "epds") { epds += Number(v); if (q.id !== "epds_10" && v >= 2) flagged.push({ q: q.text, a: `${ans} (${v}/3)`, s: "amber" }); }
  }

  const pain = Number(state.answers.pain ?? 0), healing = Number(state.answers.healing ?? 5);
  if (pain >= 4) { redFlags.push(`High pain (${pain}/5)`); flagged.push({ q: "Pain scale (0–5)", a: `${pain} / 5`, s: "red" }); physRed = true; }
  else if (pain === 3) { amberFlags.push(`Moderate pain (${pain}/5)`); flagged.push({ q: "Pain scale (0–5)", a: `${pain} / 5`, s: "amber" }); }
  if (healing <= 1) { redFlags.push(`Very low healing (${healing}/5)`); flagged.push({ q: "Healing scale (0–5)", a: `${healing} / 5`, s: "red" }); physRed = true; }
  else if (healing === 2) { amberFlags.push(`Low healing (${healing}/5)`); flagged.push({ q: "Healing scale (0–5)", a: `${healing} / 5`, s: "amber" }); }
  if (epds >= 13) { redFlags.push(`High EPDS (${epds}/30)`); mentRed = true; }
  else if (epds >= 10) amberFlags.push(`Elevated EPDS (${epds}/30)`);

  const priority = redFlags.length ? "red" : amberFlags.length ? "amber" : "green";
  const summary = [redFlags.length && `Urgent: ${redFlags.join(", ")}.`, amberFlags.length && `Follow-up: ${amberFlags.join(", ")}.`]
    .filter(Boolean).join(" ") || "No warning flags detected; routine recovery check-in.";

  const nowIso = new Date().toISOString();
  const notes = [state.answers.wound_note, state.answers.written_home, state.answers.written_hosp].filter(Boolean).join(" | ");
  const sub = {
    id: `sub_${Date.now()}`, email: state.email, language: getLang(), createdAt: nowIso,
    priority, status: "new", archived: false,
    intake: {
      delivery: state.answers.delivery === "csection" ? "C-section" : "Vaginal birth",
      feeding: state.answers.feeding === "breast" ? "Breastfeeding" : state.answers.feeding === "combo" ? "Combination" : "Formula",
      stage: state.answers.stage || "Under 2 weeks"
    },
    scores: { pain, healing, epds }, redFlags, amberFlags, flagged, notes, summary, appointment: null,
    replies: priority === "green" ? [{ text: AUTO_GREEN_REPLY, to: state.email, auto: true, sentAt: nowIso }] : []
  };

  await api.submitSurvey(sub);
  $("confirm-email").textContent = sub.email;
  $("complete-alert-box").hidden = priority !== "red";
  $("auto-reply-box").hidden = priority !== "green";

  if (priority === "red") {
    $("complete-title").textContent = "We Have Prioritized Your Check-In";
    $("complete-message").textContent = "Your nurse team has been alerted at top priority.";
    $("complete-alert-body").textContent = mentRed && !physRed
      ? "Please call or text 988 (Suicide Crisis Helpline) or reach out to your clinician right away."
      : physRed && !mentRed
      ? "Please contact your maternity clinic or call 911 for prompt physical evaluation."
      : "Please call 911 for urgent physical symptoms or call/text 988 for immediate emotional support.";
  } else if (priority === "amber") {
    $("complete-title").textContent = "Thank You — Your Nurse Will Follow Up";
    $("complete-message").textContent = "We flagged a few items for your nurse to review with you soon.";
  } else {
    $("complete-title").textContent = "You're Doing Great — We Hear You";
    $("complete-message").textContent = "No warning signs were detected in your check-in today.";
    $("auto-reply-text").textContent = AUTO_GREEN_REPLY;
  }
  showScreen("screen-complete");
}

/* === 8. NURSE DASHBOARD (ACTIVE QUEUE, HOSPITAL BOOKINGS & HISTORY) === */
const STATUS_LABELS = { new: ["New", "pill-gray"], in_review: ["In Review", "pill-blue"], completed: ["Completed", "pill-green"] };

function renderPatientCards(items, allQueue, isHistory) {
  const list = $("triage-list");
  if (!items.length) {
    list.innerHTML = `<div class="box muted">${isHistory ? "History backup is empty." : "No active patients in this filter."}</div>`;
    return;
  }

  list.innerHTML = items.map((x) => {
    const [stLbl, stCls] = STATUS_LABELS[x.status] || STATUS_LABELS.new;
    return `
    <details class="triage-item p-${x.priority}" data-id="${x.id}" ${state.openIds.has(x.id) ? "open" : ""}>
      <summary>
        <div>
          <strong class="notranslate">${esc(x.email)}</strong>
          <span class="muted" style="margin:0 6px;">${esc(x.intake.delivery)} • ${esc(x.intake.stage)} • ${x.language.toUpperCase()}</span>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="notranslate">Pain ${x.scores.pain}/5 | Heal ${x.scores.healing}/5 | EPDS ${x.scores.epds}/30</span>
          <span class="pill ${stCls}">${stLbl}</span>
          ${x.appointment ? `<span class="pill pill-blue notranslate">Booked ${esc(x.appointment.ref)}</span>` : ""}
          <span class="pill pill-${x.priority}">${x.priority}</span>
        </div>
      </summary>
      <div class="triage-body">
        <div class="status-bar">
          <strong>Review Status:</strong>
          <select data-status="${x.id}">
            <option value="new" ${x.status === "new" ? "selected" : ""}>New</option>
            <option value="in_review" ${x.status === "in_review" ? "selected" : ""}>In Review</option>
            <option value="completed" ${x.status === "completed" ? "selected" : ""}>Completed</option>
          </select>
          ${isHistory
            ? `<button class="btn btn-sm btn-primary" data-restore="${x.id}" type="button">Restore to Queue</button>
               <button class="btn btn-sm btn-danger" data-delete="${x.id}" type="button">Delete Permanently</button>`
            : `<button class="btn btn-sm" data-archive="${x.id}" type="button">Remove to History</button>`}
        </div>

        <p><strong>Summary:</strong> ${esc(x.summary)}</p>
        ${x.flagged.length ? `<ul class="qa-list">${x.flagged.map((f) => `<li class="sev-${f.s}"><em>${esc(f.q)}</em><br><strong>Answered: ${esc(f.a)}</strong></li>`).join("")}</ul>` : ""}
        ${x.notes ? `<p style="margin:8px 0;"><strong>Patient Notes:</strong> ${esc(x.notes)}</p>` : ""}
        ${x.appointment ? `<div class="alert-green"><strong>Hospital Booking (${esc(x.appointment.ref)}):</strong> ${esc(x.appointment.hospital)} — ${esc(x.appointment.slot)}</div>` : ""}

        ${!isHistory ? `
        <div class="actions" style="margin:10px 0;">
          ${x.priority !== "red" ? `<button class="btn btn-sm" data-escalate="${x.id}" type="button">Escalate to Red</button>` : "<span></span>"}
          <button class="btn btn-sm btn-danger" data-book="${x.id}" type="button">${x.appointment ? "Update Hospital Booking" : "Book Urgent Hospital Appointment"}</button>
        </div>
        <label for="rep-${x.id}">Reply to Patient Email (<span class="notranslate">${esc(x.email)}</span>)</label>
        <textarea id="rep-${x.id}" rows="2" placeholder="Write nurse follow-up report..."></textarea>
        <button class="btn btn-sm btn-primary" style="margin-top:6px;" data-reply="${x.id}" type="button">Send Report to Email</button>` : ""}

        ${x.replies.map((r) => `<div class="reply-item ${r.auto ? "auto" : ""}"><strong>${r.auto ? "Auto-Reply" : "Nurse"} &rarr; ${esc(r.to)}:</strong> ${esc(r.text)}</div>`).join("")}
      </div>
    </details>`;
  }).join("");

  list.querySelectorAll("details").forEach((d) => (d.ontoggle = () => (d.open ? state.openIds.add(d.dataset.id) : state.openIds.delete(d.dataset.id))));
  list.querySelectorAll("[data-status]").forEach((s) => (s.onchange = async () => {
    const target = allQueue.find((i) => i.id === s.dataset.status);
    await api.setStatus(s.dataset.status, s.value, target?.archived || false);
    renderNurse();
  }));
  list.querySelectorAll("[data-archive]").forEach((b) => (b.onclick = async () => {
    if (!confirm("Move this response off the active dashboard into the History backup tab?")) return;
    const target = allQueue.find((i) => i.id === b.dataset.archive);
    await api.setStatus(b.dataset.archive, target?.status === "new" ? "completed" : target.status, true);
    state.openIds.delete(b.dataset.archive);
    renderNurse();
  }));
  list.querySelectorAll("[data-restore]").forEach((b) => (b.onclick = async () => {
    const target = allQueue.find((i) => i.id === b.dataset.restore);
    await api.setStatus(b.dataset.restore, target?.status || "in_review", false);
    renderNurse();
  }));
  list.querySelectorAll("[data-delete]").forEach((b) => (b.onclick = async () => {
    if (!confirm("Permanently delete this backed-up record? This cannot be undone.")) return;
    await api.removeForever(b.dataset.delete);
    renderNurse();
  }));
  list.querySelectorAll("[data-escalate]").forEach((b) => (b.onclick = async () => { await api.reply(b.dataset.escalate, "", true); renderNurse(); }));
  list.querySelectorAll("[data-reply]").forEach((b) => (b.onclick = async () => {
    const txt = $(`rep-${b.dataset.reply}`).value.trim();
    if (!txt) return;
    await api.reply(b.dataset.reply, txt); renderNurse();
  }));
  list.querySelectorAll("[data-book]").forEach((b) => (b.onclick = () => {
    const x = allQueue.find((i) => i.id === b.dataset.book);
    if (!x) return;
    $("appt-id").value = x.id;
    $("appt-meta").textContent = `${x.email} • ${x.intake.delivery} (${x.intake.stage}) • Lang: ${x.language.toUpperCase()}`;
    $("appt-slot").value = x.priority === "red" ? "Today — Next Available Urgent OB Triage Slot" : "Tomorrow — Morning Postpartum Clinic";
    $("appt-summary").value = `Priority: ${x.priority.toUpperCase()}\nScores: Pain ${x.scores.pain}/5, Healing ${x.scores.healing}/5, EPDS ${x.scores.epds}/30\n${x.summary}${x.notes ? "\nNotes: " + x.notes : ""}`;
    $("appointment-modal").hidden = false;
  }));
}

function renderBookingsView(bookedItems) {
  const list = $("triage-list");
  if (!bookedItems.length) {
    list.innerHTML = `<div class="box muted">No hospital appointments have been booked yet. Open a patient in Active Queue to book one.</div>`;
    return;
  }
  list.innerHTML = `
    <div class="bookings-wrap">
      <table class="bookings-table">
        <thead>
          <tr><th>Ref ID</th><th>Patient</th><th>Hospital &amp; Priority</th><th>Requested Slot</th><th>Clinical Brief</th></tr>
        </thead>
        <tbody>
          ${bookedItems.map((x) => `
            <tr>
              <td><span class="pill pill-blue notranslate">${esc(x.appointment.ref)}</span><br><span class="pill pill-${x.priority}" style="margin-top:4px;display:inline-block;">${x.priority}</span></td>
              <td><strong class="notranslate">${esc(x.email)}</strong><br><span class="muted">${esc(x.intake.delivery)} • ${esc(x.intake.stage)}</span></td>
              <td><strong>${esc(x.appointment.hospital)}</strong><br><span class="muted">${esc(x.appointment.urgency)}</span></td>
              <td>${esc(x.appointment.slot)}</td>
              <td style="white-space:pre-line;">${esc(x.appointment.summary)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

async function renderNurse() {
  const all = await api.getQueue();
  const active = all.filter((x) => !x.archived);
  const history = all.filter((x) => x.archived);
  const booked = all.filter((x) => x.appointment);

  $("cnt-active").textContent = active.length;
  $("cnt-bookings").textContent = booked.length;
  $("cnt-history").textContent = history.length;

  const count = (p) => active.filter((x) => x.priority === p).length;
  $("kpi-strip").innerHTML = `
    <div class="kpi">Active Urgent<strong style="color:#b32d2e">${count("red")}</strong></div>
    <div class="kpi">Active Follow-Up<strong style="color:#8a6100">${count("amber")}</strong></div>
    <div class="kpi">Completed / History<strong style="color:#007017">${active.filter((x) => x.status === "completed").length + history.length}</strong></div>
    <div class="kpi">Hospital Bookings<strong style="color:#0073aa">${booked.length}</strong></div>`;

  $("priority-filter-bar").hidden = state.tab !== "active";

  if (state.tab === "bookings") renderBookingsView(booked);
  else if (state.tab === "history") renderPatientCards(history, all, true);
  else {
    const filtered = state.filter === "all" ? active : active.filter((x) => x.priority === state.filter);
    renderPatientCards(filtered, all, false);
  }
}

/* === 9. DEMO PATIENT EMAIL INBOX === */
async function renderEmails() {
  const all = await api.getQueue();
  const emails = all
    .flatMap((sub) =>
      (sub.replies || []).map((r) => ({
        to: r.to || sub.email,
        from: r.auto
          ? "CareVeyor Automated Care <no-reply@careveyor.local>"
          : "Postpartum Triage Nurse <triage@careveyor.local>",
        subject: r.auto
          ? "CareVeyor Check-In Received — Everything Looks Reassuring"
          : "Follow-Up Care Report from Your CareVeyor Nurse",
        body: r.text,
        auto: Boolean(r.auto),
        sentAt: r.sentAt || sub.createdAt
      }))
    )
    .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));

  const sel = $("email-filter");
  const prev = sel.value || "all";
  const recipients = [...new Set(emails.map((e) => e.to))];
  sel.innerHTML =
    `<option value="all">All Patients (${emails.length})</option>` +
    recipients.map((em) => `<option value="${esc(em)}">${esc(em)}</option>`).join("");
  sel.value = recipients.includes(prev) ? prev : "all";

  const visible = sel.value === "all" ? emails : emails.filter((e) => e.to === sel.value);
  const list = $("email-list");

  if (!visible.length) {
    list.innerHTML = `<div class="box muted">No emails have been sent yet. Send a nurse reply or submit a routine check-in to see it appear here.</div>`;
    return;
  }

  list.innerHTML = visible
    .map(
      (e) => `
      <article class="email-card ${e.auto ? "is-auto" : ""}">
        <div class="email-head">
          <div>
            <strong>${esc(e.subject)}</strong>
            <div class="email-meta">
              <div><strong>From:</strong> <span class="notranslate">${esc(e.from)}</span></div>
              <div><strong>To:</strong> <span class="notranslate">${esc(e.to)}</span></div>
            </div>
          </div>
          <div style="text-align:right;">
            <span class="pill ${e.auto ? "pill-green" : "pill-blue"}">${e.auto ? "Automated Reply" : "Nurse Report"}</span>
            <div class="email-meta" style="margin-top:4px;">${new Date(e.sentAt).toLocaleString()}</div>
          </div>
        </div>
        <div class="email-body">${esc(e.body)}</div>
      </article>`
    )
    .join("");
}

/* === 10. MOBILE QR CODE MODAL === */
function setQrUrl(url) {
  $("qr-url-input").value = url;
  $("qr-img").src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}`;
}

$("btn-qr-open").onclick = async () => {
  let url = window.location.origin;
  if (url.includes("localhost") || url.includes("127.0.0.1")) {
    try {
      const info = await api.info();
      if (info.lanUrl) url = info.lanUrl;
    } catch {}
  }
  setQrUrl(url);
  $("qr-modal").hidden = false;
};
$("btn-qr-update").onclick = () => { const u = $("qr-url-input").value.trim(); if (u) setQrUrl(u); };
$("btn-qr-close").onclick = () => { $("qr-modal").hidden = true; };

/* === 11. EVENTS & LIVE SYNC === */
function switchPortal(tab) {
  $("btn-patient-mode").classList.toggle("active", tab === "patient");
  $("btn-nurse-mode").classList.toggle("active", tab === "nurse");
  $("btn-email-mode").classList.toggle("active", tab === "email");
  $("patient-portal").hidden = tab !== "patient";
  $("nurse-portal").hidden = tab !== "nurse";
  $("email-portal").hidden = tab !== "email";
  if (tab === "nurse") renderNurse();
  if (tab === "email") renderEmails();
}

function startSurveyAs(email) {
  state.email = email; state.idx = 0; state.answers = {}; state.shown.clear();
  renderQuestion(); showScreen("screen-survey");
}

$("btn-patient-mode").onclick = () => switchPortal("patient");
$("btn-nurse-mode").onclick = () => switchPortal("nurse");
$("btn-email-mode").onclick = () => switchPortal("email");
$("email-filter").onchange = () => renderEmails();

$("btn-admin-toggle").onclick = () => setAdminMode(!state.admin);
$("btn-admin-exit").onclick = () => setAdminMode(false);
$("btn-admin-autologin").onclick = () => { switchPortal("patient"); startSurveyAs("claire.demo@example.com"); };

$("btn-lang-continue").onclick = () => showScreen("screen-account");
$("btn-back-lang").onclick = () => showScreen("screen-language");

$("account-form").onsubmit = async (e) => {
  e.preventDefault();
  const em = $("email").value.trim(), pw = $("password").value, cf = $("confirm-password").value, err = $("account-error");
  if (!em.includes("@")) { err.textContent = "Enter a valid email address."; err.hidden = false; return; }
  if (pw.length < 6) { err.textContent = "Password must be at least 6 characters."; err.hidden = false; return; }
  if (pw !== cf) { err.textContent = "Passwords do not match."; err.hidden = false; return; }
  err.hidden = true;
  await api.register(em, pw, getLang());
  startSurveyAs(em);
};

$("btn-prev-q").onclick = () => { if (state.idx > 0) { state.idx--; renderQuestion(); } };
$("btn-next-q").onclick = () => {
  const list = activeQs(), q = list[state.idx], v = state.answers[q.id];
  if (!q.optional && (v === undefined || v === "")) { $("survey-error").textContent = "Please answer before continuing."; $("survey-error").hidden = false; return; }
  if (state.idx < list.length - 1) { state.idx++; renderQuestion(); } else finishSurvey();
};
$("btn-skip-milestone").onclick = skipToNextKey;
$("btn-close-modal").onclick = () => { $("safety-modal").hidden = true; };
$("btn-start-over").onclick = () => { $("account-form").reset(); showScreen("screen-language"); };
$("btn-reset-demo").onclick = async () => { state.openIds.clear(); await api.reset(); renderNurse(); };
$("btn-cancel-appt").onclick = () => { $("appointment-modal").hidden = true; };

$("appointment-form").onsubmit = async (e) => {
  e.preventDefault();
  const id = $("appt-id").value;
  await api.book(id, { hospital: $("appt-hospital").value, urgency: $("appt-urgency").value, slot: $("appt-slot").value, summary: $("appt-summary").value });
  $("appointment-modal").hidden = true; state.openIds.add(id); renderNurse();
};

document.querySelectorAll(".subtab-btn").forEach((b) => (b.onclick = () => {
  document.querySelectorAll(".subtab-btn").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); state.tab = b.dataset.tab; renderNurse();
}));

document.querySelectorAll(".filter-btn").forEach((b) => (b.onclick = () => {
  document.querySelectorAll(".filter-btn").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); state.filter = b.dataset.filter; renderNurse();
}));

/* Live auto-sync for Nurse Dashboard & Demo Email Inbox */
let lastSig = "";
setInterval(async () => {
  const onNurse = !$("nurse-portal").hidden;
  const onEmail = !$("email-portal").hidden;
  if ((!onNurse && !onEmail) || !$("appointment-modal").hidden || !$("qr-modal").hidden) return;
  if (["TEXTAREA", "INPUT", "SELECT"].includes(document.activeElement?.tagName)) return;
  const q = await api.getQueue();
  const sig = JSON.stringify(q.map((x) => [x.id, x.priority, x.status, x.archived, x.replies.length, x.appointment?.ref]));
  if (sig !== lastSig) {
    lastSig = sig;
    if (onNurse) renderNurse();
    if (onEmail) renderEmails();
  }
}, 2500);