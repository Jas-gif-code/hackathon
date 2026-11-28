/* ==========================================================================
   1. HARDCODED DEMO QUEUE + REST-READY API ADAPTER
   ========================================================================== */
const STORAGE_KEY = "postpartum_triage_submissions_v2";

function getSeedSubmissions() {
  const now = Date.now();
  return [
    {
      id: "demo_red_1",
      email: "amara.patel@example.com",
      language: "en",
      createdAt: new Date(now - 18 * 60 * 1000).toISOString(),
      priority: "red",
      intake: {
        deliveryType: "C-section",
        feedingMethod: "Breastfeeding / Pumping",
        weeksPostpartum: "Under 2 weeks"
      },
      redFlags: ["Fever ≥ 38°C / 100.4°F or chills", "Heavy postpartum bleeding", "High pain reported (4/5)"],
      amberFlags: ["Possible C-section wound infection signs", "Elevated EPDS score (11/30)"],
      scores: { pain: 4, healing: 2, epds: 11, gad7: 6 },
      flaggedItems: [
        {
          question: "Do you have a fever (38°C / 100.4°F or higher), chills, or feel unusually unwell?",
          answer: "Yes",
          severity: "red"
        },
        {
          question: "Is your bleeding heavier than what you were told to expect?",
          answer: "Yes",
          severity: "red"
        },
        {
          question: "How much physical pain or discomfort are you feeling today? (0–5)",
          answer: "4 / 5",
          severity: "red"
        },
        {
          question: "Does your C-section incision show redness, heat, swelling, pus, or a bad smell?",
          answer: "Yes",
          severity: "amber"
        },
        {
          question: "EPDS #7: I have been so unhappy that I have had difficulty sleeping",
          answer: "Yes, sometimes (2/3)",
          severity: "amber"
        }
      ],
      allAnswers: [
        { question: "Delivery type", answer: "C-section" },
        { question: "Feeding method", answer: "Breastfeeding / Pumping" },
        { question: "Time since birth", answer: "Under 2 weeks" },
        { question: "Fever or chills", answer: "Yes" },
        { question: "Heavy bleeding", answer: "Yes" },
        { question: "Pain scale (0–5)", answer: "4 / 5" },
        { question: "Healing scale (0–5)", answer: "2 / 5" }
      ],
      writtenNotes: {
        woundDetails: "The left side of my C-section scar feels warm and looks pink since last night.",
        homeDays: "Feeling exhausted and having chills even under two blankets.",
        hospitalThoughts: ""
      },
      summary:
        "Urgent flags: Fever ≥ 38°C / 100.4°F or chills, Heavy postpartum bleeding, High pain reported (4/5). Follow-up items: Possible C-section wound infection signs, Elevated EPDS score (11/30).",
      nurseReplies: []
    },
    {
      id: "demo_amber_2",
      email: "sophie.tremblay@example.com",
      language: "fr",
      createdAt: new Date(now - 52 * 60 * 1000).toISOString(),
      priority: "amber",
      intake: {
        deliveryType: "Vaginal (natural) birth",
        feedingMethod: "Combination",
        weeksPostpartum: "2 to 6 weeks"
      },
      redFlags: [],
      amberFlags: [
        "Not eating or drinking regularly",
        "Needs follow-up appointment booked",
        "Low healing rating (2/5)",
        "Elevated GAD-7 anxiety score (11/21)"
      ],
      scores: { pain: 3, healing: 2, epds: 8, gad7: 11 },
      flaggedItems: [
        {
          question: "Are you eating and drinking regularly?",
          answer: "No",
          severity: "amber"
        },
        {
          question: "Do you have the follow-up appointments you need (such as your 6-week check)?",
          answer: "No",
          severity: "amber"
        },
        {
          question: "How is your overall healing going? (0–5)",
          answer: "2 / 5",
          severity: "amber"
        },
        {
          question: "GAD-7: Not being able to stop or control worrying",
          answer: "More than half the days (2/3)",
          severity: "amber"
        }
      ],
      allAnswers: [
        { question: "Delivery type", answer: "Vaginal (natural) birth" },
        { question: "Feeding method", answer: "Combination" },
        { question: "Time since birth", answer: "2 to 6 weeks" },
        { question: "Eating & drinking regularly", answer: "No" },
        { question: "Pain scale (0–5)", answer: "3 / 5" },
        { question: "Healing scale (0–5)", answer: "2 / 5" }
      ],
      writtenNotes: {
        woundDetails: "",
        homeDays: "Hard to find time to eat while baby cluster feeds, and I keep worrying if I am doing everything right.",
        hospitalThoughts: "Discharge felt a little rushed so I forgot to book my 6-week visit."
      },
      summary:
        "Follow-up items: Not eating or drinking regularly, Needs follow-up appointment booked, Low healing rating (2/5), Elevated GAD-7 anxiety score (11/21).",
      nurseReplies: []
    },
    {
      id: "demo_green_3",
      email: "maya.chen@example.com",
      language: "en",
      createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      priority: "green",
      intake: {
        deliveryType: "Vaginal (natural) birth",
        feedingMethod: "Formula",
        weeksPostpartum: "2 to 6 weeks"
      },
      redFlags: [],
      amberFlags: [],
      scores: { pain: 1, healing: 5, epds: 3, gad7: 2 },
      flaggedItems: [],
      allAnswers: [
        { question: "Delivery type", answer: "Vaginal (natural) birth" },
        { question: "Feeding method", answer: "Formula" },
        { question: "Time since birth", answer: "2 to 6 weeks" },
        { question: "Pain scale (0–5)", answer: "1 / 5" },
        { question: "Healing scale (0–5)", answer: "5 / 5" }
      ],
      writtenNotes: {
        woundDetails: "",
        homeDays: "Sleeping in shifts with my partner has helped a lot. Feeling much stronger this week.",
        hospitalThoughts: "The nurses were very kind and supportive."
      },
      summary: "No physical or emotional warning flags detected; routine recovery check-in.",
      nurseReplies: [
        {
          text: "So glad to hear you are resting well and healing smoothly! Keep up the great work and we will see you at your 6-week check-in.",
          sentTo: "maya.chen@example.com",
          sentAt: new Date(now - 45 * 60 * 1000).toISOString()
        }
      ]
    }
  ];
}

function loadStore() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeds = getSeedSubmissions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
    return seeds;
  }
  return JSON.parse(raw);
}

const api = {
  async registerPatient(account) {
    // Future: POST /api/patients
    return { ok: true, patient: { email: account.email, language: account.language } };
  },

  async submitSurvey(submission) {
    // Future: POST /api/submissions
    const all = loadStore();
    all.push(submission);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return { ok: true, submission };
  },

  async getTriageQueue() {
    // Future: GET /api/submissions?sort=priority_desc
    const all = loadStore();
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
    const all = loadStore();
    const target = all.find((item) => item.id === submissionId);
    if (!target) return { ok: false };

    if (escalateToRed) {
      target.priority = "red";
      if (!target.redFlags.includes("Nurse escalated written response")) {
        target.redFlags.push("Nurse escalated written response");
        target.flaggedItems.unshift({
          question: "Nurse Clinical Review",
          answer: "Manually escalated to Urgent / Red",
          severity: "red"
        });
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
  },

  async resetDemoData() {
    const seeds = getSeedSubmissions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
    return seeds;
  }
};

/* ==========================================================================
   2. ADAPTIVE SURVEY DEFINITION (Intake + Branching + 0-5 + Full 10-Item EPDS)
   ========================================================================== */
const GAD7_OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 }
];

const SURVEY_QUESTIONS = [
  // --- SECTION 1: PATIENT INTAKE (Drives adaptive branching) ---
  {
    id: "delivery_type",
    section: "Section 1 • About Your Birth",
    type: "choice",
    symbol: "👶",
    text: "How did you give birth?",
    helper: "We tailor your recovery questions based on your birth experience.",
    options: [
      { label: "C-section", value: "csection" },
      { label: "Vaginal (natural) birth", value: "vaginal" }
    ]
  },
  {
    id: "feeding_method",
    section: "Section 1 • About Your Birth",
    type: "choice",
    symbol: "🍼",
    text: "How are you currently feeding your baby?",
    helper: "This helps us only ask feeding and breast-care questions that apply to you.",
    options: [
      { label: "Breastfeeding / Pumping", value: "breast" },
      { label: "Formula", value: "formula" },
      { label: "Combination of both", value: "combo" }
    ]
  },
  {
    id: "weeks_postpartum",
    section: "Section 1 • About Your Birth",
    type: "choice",
    symbol: "🗓️",
    text: "How long ago did you give birth?",
    helper: "",
    options: [
      { label: "Under 2 weeks", value: "Under 2 weeks" },
      { label: "2 to 6 weeks", value: "2 to 6 weeks" },
      { label: "Over 6 weeks", value: "Over 6 weeks" }
    ]
  },

  // --- SECTION 2: YES / NO PHYSICAL RECOVERY & SAFETY BRANCHING ---
  {
    id: "fever",
    section: "Section 2 • Physical Recovery",
    type: "yesno",
    symbol: "🌡️",
    text: "Do you have a fever (38°C / 100.4°F or higher), chills, or feel unusually unwell?",
    helper: "A fever of 38°C (100.4°F) or higher needs prompt medical attention.",
    redFlagOn: "yes",
    alertType: "physical",
    flagLabel: "Fever ≥ 38°C / 100.4°F or chills"
  },
  {
    id: "heavy_bleeding",
    section: "Section 2 • Physical Recovery",
    type: "yesno",
    symbol: "🩸",
    text: "Is your bleeding heavier than what you were told to expect?",
    helper: "For example, soaking through a pad in an hour or passing large clots.",
    redFlagOn: "yes",
    alertType: "physical",
    flagLabel: "Heavy postpartum bleeding"
  },
  {
    id: "urgent_neuro_cardio",
    section: "Section 2 • Physical Recovery",
    type: "yesno",
    symbol: "🫀",
    text: "Are you experiencing chest pain, trouble breathing, seizures, or a severe headache with vision changes?",
    helper: "Answer Yes if any of these apply right now.",
    redFlagOn: "yes",
    alertType: "physical",
    flagLabel: "Chest pain / breathing trouble / seizure / severe headache"
  },
  {
    // Branch: Only shown for C-section patients
    id: "csection_wound",
    section: "Section 2 • C-Section Recovery",
    type: "yesno",
    symbol: "🩹",
    text: "Does your C-section incision show redness, heat, swelling, pus, or a bad smell?",
    helper: "This question is shown because you had a C-section.",
    amberFlagOn: "yes",
    flagLabel: "Possible C-section incision infection signs",
    condition: (answers) => answers.delivery_type === "csection"
  },
  {
    // Branch: Only shown for Vaginal birth patients
    id: "vaginal_stitches",
    section: "Section 2 • Physical Recovery",
    type: "yesno",
    symbol: "🩹",
    text: "If you have vaginal stitches or tearing, are you noticing increased swelling, heat, pus, or a bad smell?",
    helper: "Select No if you had no stitches or everything feels normal.",
    amberFlagOn: "yes",
    flagLabel: "Possible vaginal stitch/tear infection signs",
    condition: (answers) => answers.delivery_type === "vaginal"
  },
  {
    // Branch: Only shown if either wound/stitch check is Yes
    id: "wound_details",
    section: "Section 2 • Healing Follow-Up",
    type: "text",
    symbol: "📝",
    text: "Tell us briefly what you notice about your incision or stitches.",
    helper: "This helps your nurse prepare the right guidance for you.",
    condition: (answers) =>
      answers.csection_wound === "yes" || answers.vaginal_stitches === "yes"
  },
  {
    // Branch: Only shown if Breastfeeding or Combination feeding
    id: "breast_health",
    section: "Section 2 • Breast & Feeding Check",
    type: "yesno",
    symbol: "🤱",
    text: "Are you having severe breast pain, hard red wedges/lumps, or cracked/bleeding nipples?",
    helper: "Shown because you are breastfeeding or pumping.",
    amberFlagOn: "yes",
    flagLabel: "Breast pain / possible mastitis signs",
    condition: (answers) =>
      answers.feeding_method === "breast" || answers.feeding_method === "combo"
  },
  {
    id: "mobility_rest",
    section: "Section 2 • Physical Recovery",
    type: "yesno",
    symbol: "🚶‍♀️",
    text: "Are you able to move around, climb stairs, lift, and get enough rest?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Difficulty with mobility or rest"
  },
  {
    id: "eating_drinking",
    section: "Section 2 • Physical Recovery",
    type: "yesno",
    symbol: "🥗",
    text: "Are you eating and drinking regularly?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Not eating or drinking regularly"
  },
  {
    id: "followup_booked",
    section: "Section 2 • Physical Recovery",
    type: "yesno",
    symbol: "📅",
    text: "Do you have the follow-up appointments you need (such as your 6-week check or earlier)?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Needs follow-up appointment booked"
  },
  {
    id: "followup_help",
    section: "Section 2 • Follow-Up Support",
    type: "yesno",
    symbol: "🤝",
    text: "Would you like your nurse to help coordinate your follow-up appointment?",
    helper: "",
    gentleReminderOn: "no",
    condition: (answers) => answers.followup_booked === "no"
  },

  // --- SECTION 3: 0 TO 5 COMFORT SCALES ---
  {
    id: "pain_scale",
    section: "Section 3 • Comfort Scale (0–5)",
    type: "scale",
    symbol: "💛",
    text: "How is your body feeling? Any pain or discomfort today?",
    helper: "0 means no pain at all, 5 means severe pain.",
    minLabel: "0 • No pain",
    maxLabel: "5 • Severe pain"
  },
  {
    id: "healing_scale",
    section: "Section 3 • Comfort Scale (0–5)",
    type: "scale",
    symbol: "🌱",
    text: "How is your overall healing going?",
    helper: "0 means struggling a lot, 5 means healing very comfortably.",
    minLabel: "0 • Struggling",
    maxLabel: "5 • Healing well"
  },

  // --- SECTION 4: FULL UNMODIFIED 10-ITEM EPDS (Cox et al., 1987) ---
  {
    id: "epds_1",
    section: "Section 4 • Emotional Well-Being (EPDS 1/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🌤️",
    text: "In the past 7 days, I have been able to laugh and see the funny side of things:",
    helper: "Choose the answer that comes closest to how you have felt in the past 7 days.",
    options: [
      { label: "As much as I always could", value: 0 },
      { label: "Not quite so much now", value: 1 },
      { label: "Definitely not so much now", value: 2 },
      { label: "Not at all", value: 3 }
    ]
  },
  {
    id: "epds_2",
    section: "Section 4 • Emotional Well-Being (EPDS 2/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🌤️",
    text: "In the past 7 days, I have looked forward with enjoyment to things:",
    helper: "",
    options: [
      { label: "As much as I ever did", value: 0 },
      { label: "Rather less than I used to", value: 1 },
      { label: "Definitely less than I used to", value: 2 },
      { label: "Hardly at all", value: 3 }
    ]
  },
  {
    id: "epds_3",
    section: "Section 4 • Emotional Well-Being (EPDS 3/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "💭",
    text: "In the past 7 days, I have blamed myself unnecessarily when things went wrong:",
    helper: "",
    options: [
      { label: "Yes, most of the time", value: 3 },
      { label: "Yes, some of the time", value: 2 },
      { label: "Not very often", value: 1 },
      { label: "No, never", value: 0 }
    ]
  },
  {
    id: "epds_4",
    section: "Section 4 • Emotional Well-Being (EPDS 4/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "💭",
    text: "In the past 7 days, I have been anxious or worried for no good reason:",
    helper: "",
    options: [
      { label: "No, not at all", value: 0 },
      { label: "Hardly ever", value: 1 },
      { label: "Yes, sometimes", value: 2 },
      { label: "Yes, very often", value: 3 }
    ]
  },
  {
    id: "epds_5",
    section: "Section 4 • Emotional Well-Being (EPDS 5/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "💭",
    text: "In the past 7 days, I have felt scared or panicky for no very good reason:",
    helper: "",
    options: [
      { label: "Yes, quite a lot", value: 3 },
      { label: "Yes, sometimes", value: 2 },
      { label: "No, not much", value: 1 },
      { label: "No, not at all", value: 0 }
    ]
  },
  {
    id: "epds_6",
    section: "Section 4 • Emotional Well-Being (EPDS 6/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🌊",
    text: "In the past 7 days, things have been getting on top of me:",
    helper: "",
    options: [
      { label: "Yes, most of the time I haven't been able to cope at all", value: 3 },
      { label: "Yes, sometimes I haven't been coping as well as usual", value: 2 },
      { label: "No, most of the time I have coped quite well", value: 1 },
      { label: "No, I have been coping as well as ever", value: 0 }
    ]
  },
  {
    id: "epds_7",
    section: "Section 4 • Emotional Well-Being (EPDS 7/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🌙",
    text: "In the past 7 days, I have been so unhappy that I have had difficulty sleeping:",
    helper: "",
    options: [
      { label: "Yes, most of the time", value: 3 },
      { label: "Yes, sometimes", value: 2 },
      { label: "Not very often", value: 1 },
      { label: "No, not at all", value: 0 }
    ]
  },
  {
    id: "epds_8",
    section: "Section 4 • Emotional Well-Being (EPDS 8/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🌧️",
    text: "In the past 7 days, I have felt sad or miserable:",
    helper: "",
    options: [
      { label: "Yes, most of the time", value: 3 },
      { label: "Yes, quite often", value: 2 },
      { label: "Not very often", value: 1 },
      { label: "No, not at all", value: 0 }
    ]
  },
  {
    id: "epds_9",
    section: "Section 4 • Emotional Well-Being (EPDS 9/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🌧️",
    text: "In the past 7 days, I have been so unhappy that I have been crying:",
    helper: "",
    options: [
      { label: "Yes, most of the time", value: 3 },
      { label: "Yes, quite often", value: 2 },
      { label: "Only occasionally", value: 1 },
      { label: "No, never", value: 0 }
    ]
  },
  {
    id: "epds_10",
    section: "Section 4 • Emotional Well-Being (EPDS 10/10)",
    type: "choice",
    scaleGroup: "epds",
    symbol: "🫂",
    text: "In the past 7 days, the thought of harming myself has occurred to me:",
    helper: "Please answer honestly—there is zero judgment, only compassionate support.",
    options: [
      { label: "Yes, quite often", value: 3 },
      { label: "Sometimes", value: 2 },
      { label: "Hardly ever", value: 1 },
      { label: "Never", value: 0 }
    ],
    redFlagMinValue: 1,
    alertType: "mental_health",
    flagLabel: "Thoughts of self-harm reported (EPDS Item 10)"
  },

  // --- SECTION 5: GAD-7 SCREENING ---
  {
    id: "gad_1",
    section: "Section 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    symbol: "🌊",
    text: "Over the last 2 weeks, how often have you felt nervous, anxious, or on edge?",
    helper: "",
    options: GAD7_OPTIONS
  },
  {
    id: "gad_2",
    section: "Section 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    symbol: "🌀",
    text: "Over the last 2 weeks, how often have you not been able to stop or control worrying?",
    helper: "",
    options: GAD7_OPTIONS
  },
  {
    id: "gad_3",
    section: "Section 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    symbol: "😮‍💨",
    text: "Over the last 2 weeks, how often have you had trouble relaxing?",
    helper: "",
    options: GAD7_OPTIONS
  },

  // --- SECTION 6: WRITTEN REFLECTIONS ---
  {
    id: "written_home",
    section: "Final Step • In Your Own Words",
    type: "text",
    symbol: "✍️",
    text: "How have the first few days at home been for you? What has been the hardest part so far?",
    helper: "Write as much or as little as you feel comfortable sharing.",
    optional: true
  },
  {
    id: "written_hospital",
    section: "Final Step • In Your Own Words",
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
  shownModalFor: new Set(),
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

function formatAnswerLabel(question, rawValue) {
  if (rawValue === undefined || rawValue === "") return "";
  if (question.type === "yesno") return rawValue === "yes" ? "Yes" : "No";
  if (question.type === "scale") return `${rawValue} / 5`;
  if (question.type === "choice") {
    const match = question.options.find((o) => o.value === rawValue);
    if (match) {
      return question.scaleGroup ? `${match.label} (${rawValue}/3)` : match.label;
    }
  }
  return String(rawValue);
}

/* ==========================================================================
   4. CONTEXT-AWARE MODALS (Physical vs. Mental Health vs. Gentle Reminder)
   ========================================================================== */
function openContextModal(type) {
  const card = $("safety-modal-card");
  card.className = "modal-card";

  if (type === "physical") {
    $("safety-modal-icon").textContent = "🩺";
    $("safety-modal-title").textContent = "Please Seek Prompt Medical Care";
    $("safety-modal-text").textContent =
      "Thank you for letting us know. Based on the physical symptom you reported, it is in your best safety to speak with a doctor, midwife, or maternity triage nurse right away.";
    $("safety-helpline-box").innerHTML = `
      <p><strong>Immediate Emergency:</strong> Call <strong>911</strong> or go to the nearest emergency room</p>
      <p><strong>Maternity Unit / Nurse Line:</strong> Contact your obstetric clinic or provincial health advice line (e.g., <strong>811</strong>)</p>
    `;
    $("btn-close-modal").textContent = "I Understand — Continue Check-In";
  } else if (type === "mental_health") {
    $("safety-modal-icon").textContent = "🫂";
    $("safety-modal-title").textContent = "You Don't Have to Carry This Alone";
    $("safety-modal-text").textContent =
      "Thank you for trusting us with how you are feeling. Your safety matters deeply—please reach out to someone who can support you right now.";
    $("safety-helpline-box").innerHTML = `
      <p><strong>24/7 Suicide Crisis Helpline:</strong> Call or text <strong>988</strong> (free, confidential)</p>
      <p><strong>Immediate Danger:</strong> Call <strong>911</strong> or reach out to your clinician or a trusted loved one</p>
    `;
    $("btn-close-modal").textContent = "I Understand — Continue Sharing With My Nurse";
  } else if (type === "gentle_reminder") {
    card.classList.add("tone-gentle");
    $("safety-modal-icon").textContent = "🌿";
    $("safety-modal-title").textContent = "A Gentle Reminder for Your Care";
    $("safety-modal-text").textContent =
      "That is completely okay—there is no pressure right now. Whenever you feel ready, keeping up with regular postpartum check-ins (like your 6-week visit) is a helpful way to make sure your body and mind are recovering smoothly, even when things feel fine.";
    $("safety-helpline-box").innerHTML = `
      <p>Your care team is always happy to check in at your own pace whenever you decide the time feels right.</p>
    `;
    $("btn-close-modal").textContent = "Got It — Continue";
  }

  $("safety-modal").hidden = false;
}

function checkImmediatePrompt(question, value) {
  const modalKey = `${question.id}:${value}`;
  if (state.shownModalFor.has(modalKey)) return;

  if (question.gentleReminderOn && value === question.gentleReminderOn) {
    state.shownModalFor.add(modalKey);
    openContextModal("gentle_reminder");
    return;
  }

  const isRedYesNo = question.redFlagOn && value === question.redFlagOn;
  const isRedScore =
    typeof question.redFlagMinValue === "number" && value >= question.redFlagMinValue;

  if (isRedYesNo || isRedScore) {
    state.shownModalFor.add(modalKey);
    openContextModal(question.alertType || "physical");
  }
}

/* ==========================================================================
   5. SURVEY RENDERING & DEMO FAST-FORWARD
   ========================================================================== */
function renderCurrentQuestion() {
  const active = getActiveQuestions();
  if (state.currentIndex >= active.length) {
    state.currentIndex = active.length - 1;
  }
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
        checkImmediatePrompt(q, opt.value);
        renderCurrentQuestion();
      });
      row.appendChild(btn);
    });
    container.appendChild(row);
  } else if (q.type === "scale") {
    const grid = document.createElement("div");
    grid.className = "scale-grid";
    for (let i = 0; i <= 5; i++) {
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
        checkImmediatePrompt(q, opt.value);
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

  // Hide Demo Fast-Forward once we reach the final written reflection step
  $("btn-demo-fill").hidden = q.id === "written_home" || q.id === "written_hospital";
}

function demoFastForward() {
  // Preserve every answer clicked live; fill only remaining unanswered items
  if (!state.answers.delivery_type) state.answers.delivery_type = "csection";
  if (!state.answers.feeding_method) state.answers.feeding_method = "breast";
  if (!state.answers.weeks_postpartum) state.answers.weeks_postpartum = "Under 2 weeks";

  const active = getActiveQuestions();
  active.forEach((q) => {
    if (state.answers[q.id] !== undefined && state.answers[q.id] !== "") return;
    if (q.id === "written_home" || q.id === "written_hospital") return;

    if (q.type === "yesno") {
      // Safe defaults for unanswered yes/no checks
      if (q.amberFlagOn === "no") state.answers[q.id] = "yes";
      else state.answers[q.id] = "no";
    } else if (q.type === "scale") {
      state.answers[q.id] = q.id === "pain_scale" ? 2 : 4;
    } else if (q.type === "choice") {
      // Safe low-score default (0) for EPDS/GAD-7 items not clicked during demo
      const zeroOpt = q.options.find((o) => o.value === 0);
      state.answers[q.id] = zeroOpt ? zeroOpt.value : q.options[0].value;
    }
  });

  const updatedActive = getActiveQuestions();
  const writtenIdx = updatedActive.findIndex((q) => q.id === "written_home");
  state.currentIndex = writtenIdx >= 0 ? writtenIdx : updatedActive.length - 1;
  renderCurrentQuestion();
}

/* ==========================================================================
   6. TRIAGE SCORING, FLAGGED Q&A EXTRACTION & SUMMARY BUILDER
   ========================================================================== */
function evaluateSubmission() {
  const redFlags = [];
  const amberFlags = [];
  const flaggedItems = [];
  const allAnswers = [];
  let hasPhysicalRed = false;
  let hasMentalRed = false;
  let epdsScore = 0;
  let gad7Score = 0;

  const activeQuestions = getActiveQuestions();

  for (const q of activeQuestions) {
    const val = state.answers[q.id];
    if (val === undefined || val === "") continue;

    const readableAnswer = formatAnswerLabel(q, val);
    allAnswers.push({ question: q.text, answer: readableAnswer });

    if (q.redFlagOn && val === q.redFlagOn) {
      redFlags.push(q.flagLabel);
      flaggedItems.push({ question: q.text, answer: readableAnswer, severity: "red" });
      if (q.alertType === "mental_health") hasMentalRed = true;
      else hasPhysicalRed = true;
    }

    if (typeof q.redFlagMinValue === "number" && val >= q.redFlagMinValue) {
      redFlags.push(q.flagLabel);
      flaggedItems.push({ question: q.text, answer: readableAnswer, severity: "red" });
      if (q.alertType === "mental_health") hasMentalRed = true;
      else hasPhysicalRed = true;
    }

    if (q.amberFlagOn && val === q.amberFlagOn) {
      amberFlags.push(q.flagLabel);
      flaggedItems.push({ question: q.text, answer: readableAnswer, severity: "amber" });
    }

    if (q.scaleGroup === "epds") {
      const num = Number(val);
      epdsScore += num;
      if (q.id !== "epds_10" && num >= 2) {
        flaggedItems.push({ question: q.text, answer: readableAnswer, severity: "amber" });
      }
    }

    if (q.scaleGroup === "gad7") {
      const num = Number(val);
      gad7Score += num;
      if (num >= 2) {
        flaggedItems.push({ question: q.text, answer: readableAnswer, severity: "amber" });
      }
    }
  }

  // 0-5 Scale Scoring
  const pain = Number(state.answers.pain_scale ?? 0);
  const healing = Number(state.answers.healing_scale ?? 5);

  if (pain >= 4) {
    redFlags.push(`High pain reported (${pain}/5)`);
    flaggedItems.push({
      question: "How is your body feeling? Any pain or discomfort today? (0–5)",
      answer: `${pain} / 5`,
      severity: "red"
    });
    hasPhysicalRed = true;
  } else if (pain === 3) {
    amberFlags.push(`Moderate pain reported (${pain}/5)`);
    flaggedItems.push({
      question: "How is your body feeling? Any pain or discomfort today? (0–5)",
      answer: `${pain} / 5`,
      severity: "amber"
    });
  }

  if (healing <= 1) {
    redFlags.push(`Very low healing rating (${healing}/5)`);
    flaggedItems.push({
      question: "How is your overall healing going? (0–5)",
      answer: `${healing} / 5`,
      severity: "red"
    });
    hasPhysicalRed = true;
  } else if (healing === 2) {
    amberFlags.push(`Low healing rating (${healing}/5)`);
    flaggedItems.push({
      question: "How is your overall healing going? (0–5)",
      answer: `${healing} / 5`,
      severity: "amber"
    });
  }

  // Full 10-item EPDS Thresholds (max 30)
  if (epdsScore >= 13) {
    redFlags.push(`High EPDS score (${epdsScore}/30)`);
    hasMentalRed = true;
  } else if (epdsScore >= 10) {
    amberFlags.push(`Elevated EPDS score (${epdsScore}/30)`);
  }

  // GAD-7 Thresholds
  if (gad7Score >= 5) {
    amberFlags.push(`Elevated GAD-7 score (${gad7Score})`);
  }

  let priority = "green";
  if (redFlags.length > 0) priority = "red";
  else if (amberFlags.length > 0) priority = "amber";

  const summaryParts = [];
  if (redFlags.length) summaryParts.push(`Urgent flags: ${redFlags.join(", ")}.`);
  if (amberFlags.length) summaryParts.push(`Follow-up items: ${amberFlags.join(", ")}.`);
  if (!summaryParts.length) {
    summaryParts.push("No physical or emotional warning flags detected; routine recovery check-in.");
  }

  const deliveryLabel =
    state.answers.delivery_type === "csection" ? "C-section" : "Vaginal (natural) birth";
  const feedingLabel =
    state.answers.feeding_method === "breast"
      ? "Breastfeeding / Pumping"
      : state.answers.feeding_method === "combo"
      ? "Combination"
      : "Formula";

  return {
    id: `sub_${Date.now()}`,
    email: state.patientEmail,
    language: getSelectedLanguage(),
    createdAt: new Date().toISOString(),
    priority,
    hasPhysicalRed,
    hasMentalRed,
    intake: {
      deliveryType: deliveryLabel,
      feedingMethod: feedingLabel,
      weeksPostpartum: state.answers.weeks_postpartum || "Not specified"
    },
    redFlags,
    amberFlags,
    scores: { pain, healing, epds: epdsScore, gad7: gad7Score },
    flaggedItems,
    allAnswers,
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

    if (submission.hasMentalRed && !submission.hasPhysicalRed) {
      $("complete-alert-body").textContent =
        "Please reach out to your clinician or call/text 988 (Suicide Crisis Helpline) right away for free, confidential 24/7 support.";
    } else if (submission.hasPhysicalRed && !submission.hasMentalRed) {
      $("complete-alert-body").textContent =
        "Based on your physical symptoms, please contact your obstetric clinic, local maternity unit, or call 911 right away.";
    } else {
      $("complete-alert-body").textContent =
        "Please contact your clinician, call 911 for urgent physical symptoms, or call/text 988 for immediate emotional support.";
    }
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
   7. NURSE DASHBOARD RENDERING (With Flagged Q&A Drilldown)
   ========================================================================== */
async function renderNurseDashboard() {
  const list = $("triage-list");
  const queue = await api.getTriageQueue();
  const filtered =
    state.nurseFilter === "all"
      ? queue
      : queue.filter((item) => item.priority === state.nurseFilter);

  if (filtered.length === 0) {
    list.innerHTML = `<div class="card"><p class="subtitle">No patient submissions match this priority filter.</p></div>`;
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

    const painChipClass = item.scores.pain >= 4 ? "chip-red" : item.scores.pain === 3 ? "chip-amber" : "";
    const healChipClass = item.scores.healing <= 1 ? "chip-red" : item.scores.healing === 2 ? "chip-amber" : "";
    const epdsChipClass = item.scores.epds >= 13 ? "chip-red" : item.scores.epds >= 10 ? "chip-amber" : "";
    const gadChipClass = item.scores.gad7 >= 5 ? "chip-amber" : "";

    const intakeHtml = item.intake
      ? `
        <div class="intake-tags">
          <span class="intake-tag">${escapeHtml(item.intake.deliveryType)}</span>
          <span class="intake-tag">${escapeHtml(item.intake.feedingMethod)}</span>
          <span class="intake-tag">${escapeHtml(item.intake.weeksPostpartum)}</span>
        </div>`
      : "";

    const flaggedQaHtml =
      item.flaggedItems && item.flaggedItems.length > 0
        ? `
          <div class="flagged-qa-box">
            <div class="flagged-qa-title">Questions & Answers Requiring Nurse Review (${item.flaggedItems.length})</div>
            <ul class="flagged-qa-list">
              ${item.flaggedItems
                .map(
                  (qa) => `
                <li class="flagged-qa-item sev-${qa.severity}">
                  <span class="flagged-q">${escapeHtml(qa.question)}</span>
                  <span class="flagged-a">Patient answered: ${escapeHtml(qa.answer)}</span>
                </li>`
                )
                .join("")}
            </ul>
          </div>`
        : "";

    const notesHtml = [
      item.writtenNotes.woundDetails &&
        `<p><strong>Wound / stitches note:</strong> ${escapeHtml(item.writtenNotes.woundDetails)}</p>`,
      item.writtenNotes.homeDays &&
        `<p><strong>First days at home:</strong> ${escapeHtml(item.writtenNotes.homeDays)}</p>`,
      item.writtenNotes.hospitalThoughts &&
        `<p><strong>Hospital reflections:</strong> ${escapeHtml(item.writtenNotes.hospitalThoughts)}</p>`
    ]
      .filter(Boolean)
      .join("");

    const allAnswersHtml =
      item.allAnswers && item.allAnswers.length > 0
        ? `
          <details class="all-answers-details">
            <summary>View full submitted responses (${item.allAnswers.length})</summary>
            <div class="all-answers-grid">
              ${item.allAnswers
                .map(
                  (row) =>
                    `<div><strong>${escapeHtml(row.question)}:</strong> ${escapeHtml(row.answer)}</div>`
                )
                .join("")}
            </div>
          </details>`
        : "";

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
          ${intakeHtml}
        </div>
        <span class="priority-pill pill-${item.priority}">${pillLabel}</span>
      </div>

      <p><strong>Auto-Summary:</strong> ${escapeHtml(item.summary)}</p>

      <div class="metrics-row">
        <span class="metric-chip ${painChipClass}">Pain: ${item.scores.pain}/5</span>
        <span class="metric-chip ${healChipClass}">Healing: ${item.scores.healing}/5</span>
        <span class="metric-chip ${epdsChipClass}">EPDS: ${item.scores.epds}/30</span>
        <span class="metric-chip ${gadChipClass}">GAD-7: ${item.scores.gad7}</span>
      </div>

      ${flaggedQaHtml}
      ${notesHtml ? `<div class="notes-box">${notesHtml}</div>` : ""}
      ${allAnswersHtml}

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
   8. EVENT LISTENERS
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
    state.shownModalFor.clear();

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

onClick("btn-demo-fill", demoFastForward);

onClick("btn-close-modal", () => {
  $("safety-modal").hidden = true;
});

onClick("btn-start-over", () => {
  if ($("account-form")) $("account-form").reset();
  state.answers = {};
  state.currentIndex = 0;
  state.shownModalFor.clear();
  showScreen("screen-language");
});

onClick("btn-reset-demo", async () => {
  await api.resetDemoData();
  renderNurseDashboard();
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.nurseFilter = btn.getAttribute("data-filter");
    renderNurseDashboard();
  });
});