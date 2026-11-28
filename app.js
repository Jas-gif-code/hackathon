/* ==========================================================================
   1. INLINE SVG ICON LIBRARY (Clean, consistent health-tech iconography)
   ========================================================================== */
const ICONS = {
  birth: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 0 5 0"/></svg>`,
  medical: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v12M6 12h12"/><rect x="3" y="3" width="18" height="18" rx="4"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.5-7.5-10A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 7.5 3.3c0 5.5-7.5 10-7.5 10Z"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  scale: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18h16M7 14v4M12 10v8M17 6v12"/></svg>`,
  mind: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a7 7 0 0 0-7 7c0 2.6 1.4 4.8 3.5 6v2.5A1.5 1.5 0 0 0 10 20h4a1.5 1.5 0 0 0 1.5-1.5V16c2.1-1.2 3.5-3.4 3.5-6a7 7 0 0 0-7-7Z"/></svg>`,
  pen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v5c0 5 3.5 8.5 8 9.5 4.5-1 8-4.5 8-9.5V7l-8-4Z"/><path d="M12 8v4M12 16h.01"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/></svg>`
};

/* ==========================================================================
   2. HARDCODED DEMO QUEUE + REST-READY API ADAPTER
   ========================================================================== */
const STORAGE_KEY = "postpartum_triage_submissions_v3";

const GREEN_AUTO_REPLY_TEXT =
  "Automated Care Reply: Thank you for checking in today. Everything in your responses looks reassuring right now, and you are doing a wonderful job. Even though no urgent issues were detected, a postpartum nurse will still review your check-in to make sure you remain well supported.";

function getSeedSubmissions() {
  const now = Date.now();
  return [
    {
      id: "demo_red_1",
      email: "amara.patel@example.com",
      language: "en",
      createdAt: new Date(now - 14 * 60 * 1000).toISOString(),
      priority: "red",
      intake: {
        deliveryType: "C-section",
        feedingMethod: "Breastfeeding / Pumping",
        weeksPostpartum: "Under 2 weeks"
      },
      redFlags: [
        "Heavy postpartum bleeding",
        "Fever ≥ 38°C / 100.4°F or chills",
        "High pain reported (4/5)"
      ],
      amberFlags: ["Possible C-section incision infection signs", "Elevated EPDS score (11/30)"],
      scores: { pain: 4, healing: 2, epds: 11, gad7: 6 },
      flaggedItems: [
        {
          question: "Is your bleeding heavier than what you were told to expect?",
          answer: "Yes",
          severity: "red"
        },
        {
          question: "Do you have a fever (38°C / 100.4°F or higher), chills, or feel unusually unwell?",
          answer: "Yes",
          severity: "red"
        },
        {
          question: "How is your body feeling? Any pain or discomfort today? (0–5)",
          answer: "4 / 5",
          severity: "red"
        },
        {
          question: "Does your C-section incision show redness, heat, swelling, pus, or a bad smell?",
          answer: "Yes",
          severity: "amber"
        },
        {
          question: "EPDS #7: In the past 7 days, I have been so unhappy that I have had difficulty sleeping",
          answer: "Yes, sometimes (2/3)",
          severity: "amber"
        }
      ],
      allAnswers: [
        { question: "Delivery type", answer: "C-section" },
        { question: "Feeding method", answer: "Breastfeeding / Pumping" },
        { question: "Time since birth", answer: "Under 2 weeks" },
        { question: "C-section incision signs", answer: "Yes" },
        { question: "Heavy bleeding", answer: "Yes" },
        { question: "Fever or chills", answer: "Yes" },
        { question: "Pain scale (0–5)", answer: "4 / 5" },
        { question: "Healing scale (0–5)", answer: "2 / 5" }
      ],
      writtenNotes: {
        woundDetails: "The left edge of my C-section scar feels warm and looks pink since last night.",
        homeDays: "Feeling very tired with chills even under blankets.",
        hospitalThoughts: ""
      },
      summary:
        "Urgent flags: Heavy postpartum bleeding, Fever ≥ 38°C / 100.4°F or chills, High pain reported (4/5). Follow-up items: Possible C-section incision infection signs, Elevated EPDS score (11/30).",
      appointment: null,
      nurseReplies: []
    },
    {
      id: "demo_amber_2",
      email: "sophie.tremblay@example.com",
      language: "fr",
      createdAt: new Date(now - 48 * 60 * 1000).toISOString(),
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
        "Elevated GAD-7 anxiety score (7)"
      ],
      scores: { pain: 3, healing: 2, epds: 8, gad7: 7 },
      flaggedItems: [
        { question: "Are you eating and drinking regularly?", answer: "No", severity: "amber" },
        {
          question: "Do you have the follow-up appointments you need (such as your 6-week check)?",
          answer: "No",
          severity: "amber"
        },
        { question: "How is your overall healing going? (0–5)", answer: "2 / 5", severity: "amber" },
        {
          question: "GAD-7: Over the last 2 weeks, how often have you not been able to stop or control worrying?",
          answer: "More than half the days (2/3)",
          severity: "amber"
        }
      ],
      allAnswers: [
        { question: "Delivery type", answer: "Vaginal (natural) birth" },
        { question: "Feeding method", answer: "Combination" },
        { question: "Time since birth", answer: "2 to 6 weeks" },
        { question: "Eating & drinking regularly", answer: "No" },
        { question: "Follow-up appointment booked", answer: "No" },
        { question: "Pain scale (0–5)", answer: "3 / 5" },
        { question: "Healing scale (0–5)", answer: "2 / 5" }
      ],
      writtenNotes: {
        woundDetails: "",
        homeDays: "Hard to find time to eat during cluster feeds, and I keep worrying if I am doing everything right.",
        hospitalThoughts: "Discharge felt rushed so I forgot to book my 6-week visit."
      },
      summary:
        "Follow-up items: Not eating or drinking regularly, Needs follow-up appointment booked, Low healing rating (2/5), Elevated GAD-7 anxiety score (7).",
      appointment: null,
      nurseReplies: []
    },
    {
      id: "demo_green_3",
      email: "maya.chen@example.com",
      language: "en",
      createdAt: new Date(now - 95 * 60 * 1000).toISOString(),
      priority: "green",
      intake: {
        deliveryType: "Vaginal (natural) birth",
        feedingMethod: "Formula",
        weeksPostpartum: "2 to 6 weeks"
      },
      redFlags: [],
      amberFlags: [],
      scores: { pain: 1, healing: 5, epds: 3, gad7: 1 },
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
        homeDays: "Sleeping in shifts with my partner has helped a lot. Feeling steadier each day.",
        hospitalThoughts: "The maternity nurses were so reassuring."
      },
      summary: "No physical or emotional warning flags detected; routine recovery check-in.",
      appointment: null,
      nurseReplies: [
        {
          text: GREEN_AUTO_REPLY_TEXT,
          sentTo: "maya.chen@example.com",
          sentAt: new Date(now - 95 * 60 * 1000).toISOString(),
          isAutomated: true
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
        sentAt: new Date().toISOString(),
        isAutomated: false
      });
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return { ok: true, submission: target };
  },

  async bookHospitalAppointment(submissionId, booking) {
    // Future: POST /api/submissions/:id/appointments
    const all = loadStore();
    const target = all.find((item) => item.id === submissionId);
    if (!target) return { ok: false };

    const refId = `HOSP-OB-${Math.floor(1000 + Math.random() * 9000)}`;
    target.appointment = {
      refId,
      ...booking,
      bookedAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return { ok: true, appointment: target.appointment };
  },

  async resetDemoData() {
    const seeds = getSeedSubmissions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
    return seeds;
  }
};

/* ==========================================================================
   3. ADAPTIVE SURVEY DEFINITION (Milestone-Tagged for Smart Skip)
   ========================================================================== */
const GAD7_OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 }
];

const SURVEY_QUESTIONS = [
  // --- SECTION 1: INTAKE (Drives adaptive branching) ---
  {
    id: "delivery_type",
    section: "Section 1 • Birth Profile",
    type: "choice",
    icon: "birth",
    milestone: true,
    milestoneName: "Birth Type",
    text: "How did you give birth?",
    helper: "Your choice tailors the physical recovery questions that follow.",
    options: [
      { label: "C-section", value: "csection" },
      { label: "Vaginal (natural) birth", value: "vaginal" }
    ]
  },
  {
    id: "feeding_method",
    section: "Section 1 • Birth Profile",
    type: "choice",
    icon: "birth",
    text: "How are you currently feeding your baby?",
    helper: "Helps us include breast-care questions only if they apply to you.",
    options: [
      { label: "Breastfeeding / Pumping", value: "breast" },
      { label: "Formula", value: "formula" },
      { label: "Combination of both", value: "combo" }
    ]
  },
  {
    id: "weeks_postpartum",
    section: "Section 1 • Birth Profile",
    type: "choice",
    icon: "calendar",
    text: "How long ago did you give birth?",
    helper: "",
    options: [
      { label: "Under 2 weeks", value: "Under 2 weeks" },
      { label: "2 to 6 weeks", value: "2 to 6 weeks" },
      { label: "Over 6 weeks", value: "Over 6 weeks" }
    ]
  },

  // --- SECTION 2: BRANCHING RECOVERY & SAFETY PROMPTS ---
  {
    // Branch Milestone A: Shown ONLY for C-section
    id: "csection_wound",
    section: "Section 2 • C-Section Recovery Branch",
    type: "yesno",
    icon: "medical",
    milestone: true,
    milestoneName: "C-Section Branch",
    text: "Does your C-section incision show redness, heat, swelling, pus, or a bad smell?",
    helper: "Tailored question shown because you selected C-section.",
    amberFlagOn: "yes",
    flagLabel: "Possible C-section incision infection signs",
    condition: (answers) => answers.delivery_type === "csection"
  },
  {
    // Branch Milestone B: Shown ONLY for Vaginal birth
    id: "vaginal_stitches",
    section: "Section 2 • Vaginal Recovery Branch",
    type: "yesno",
    icon: "medical",
    milestone: true,
    milestoneName: "Vaginal Recovery Branch",
    text: "If you have vaginal stitches or tearing, are you noticing swelling, heat, pus, or a bad smell?",
    helper: "Tailored question shown because you selected vaginal birth.",
    amberFlagOn: "yes",
    flagLabel: "Possible vaginal stitch/tear infection signs",
    condition: (answers) => answers.delivery_type === "vaginal"
  },
  {
    id: "wound_details",
    section: "Section 2 • Healing Follow-Up",
    type: "text",
    icon: "pen",
    text: "Tell us briefly what you notice about your incision or stitches.",
    helper: "Helps your nurse review your healing right away.",
    condition: (answers) =>
      answers.csection_wound === "yes" || answers.vaginal_stitches === "yes"
  },
  {
    id: "heavy_bleeding",
    section: "Section 2 • Physical Safety Check",
    type: "yesno",
    icon: "shield",
    milestone: true,
    milestoneName: "Bleeding Safety Prompt",
    text: "Is your bleeding heavier than what you were told to expect?",
    helper: "For example, soaking through a pad in an hour or passing large clots.",
    redFlagOn: "yes",
    alertType: "physical",
    flagLabel: "Heavy postpartum bleeding"
  },
  {
    id: "fever",
    section: "Section 2 • Physical Safety Check",
    type: "yesno",
    icon: "medical",
    text: "Do you have a fever (38°C / 100.4°F or higher), chills, or feel unusually unwell?",
    helper: "A fever of 38°C (100.4°F) or higher needs prompt medical review.",
    redFlagOn: "yes",
    alertType: "physical",
    flagLabel: "Fever ≥ 38°C / 100.4°F or chills"
  },
  {
    id: "urgent_neuro_cardio",
    section: "Section 2 • Physical Safety Check",
    type: "yesno",
    icon: "heart",
    text: "Are you experiencing chest pain, trouble breathing, seizures, or a severe headache with vision changes?",
    helper: "Select Yes if any of these apply right now.",
    redFlagOn: "yes",
    alertType: "physical",
    flagLabel: "Chest pain / breathing trouble / seizure / severe headache"
  },
  {
    id: "breast_health",
    section: "Section 2 • Feeding Branch",
    type: "yesno",
    icon: "heart",
    text: "Are you having severe breast pain, hard red lumps, or cracked/bleeding nipples?",
    helper: "Shown because you are breastfeeding or pumping.",
    amberFlagOn: "yes",
    flagLabel: "Breast pain / possible mastitis signs",
    condition: (answers) =>
      answers.feeding_method === "breast" || answers.feeding_method === "combo"
  },
  {
    id: "mobility_rest",
    section: "Section 2 • Daily Recovery",
    type: "yesno",
    icon: "medical",
    text: "Are you able to move around, climb stairs, lift, and get enough rest?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Difficulty with mobility or rest"
  },
  {
    id: "eating_drinking",
    section: "Section 2 • Daily Recovery",
    type: "yesno",
    icon: "medical",
    text: "Are you eating and drinking regularly?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Not eating or drinking regularly"
  },
  {
    id: "followup_booked",
    section: "Section 2 • Follow-Up Care",
    type: "yesno",
    icon: "calendar",
    milestone: true,
    milestoneName: "Follow-Up Check",
    text: "Do you have the follow-up appointments you need (such as your 6-week check or earlier)?",
    helper: "",
    amberFlagOn: "no",
    flagLabel: "Needs follow-up appointment booked"
  },
  {
    id: "followup_help",
    section: "Section 2 • Follow-Up Support",
    type: "yesno",
    icon: "calendar",
    milestone: true,
    milestoneName: "Gentle Reminder Prompt",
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
    icon: "scale",
    milestone: true,
    milestoneName: "0–5 Pain Scale",
    text: "How is your body feeling? Any pain or discomfort today?",
    helper: "0 means no pain at all, 5 means severe pain.",
    minLabel: "0 • No pain",
    maxLabel: "5 • Severe pain"
  },
  {
    id: "healing_scale",
    section: "Section 3 • Comfort Scale (0–5)",
    type: "scale",
    icon: "scale",
    text: "How is your overall healing going?",
    helper: "0 means struggling a lot, 5 means healing comfortably.",
    minLabel: "0 • Struggling",
    maxLabel: "5 • Healing well"
  },

  // --- SECTION 4: FULL UNMODIFIED 10-ITEM EPDS (Cox et al., 1987) ---
  {
    id: "epds_1",
    section: "Section 4 • Emotional Well-Being (EPDS 1/10)",
    type: "choice",
    scaleGroup: "epds",
    icon: "mind",
    text: "In the past 7 days, I have been able to laugh and see the funny side of things:",
    helper: "Choose the answer closest to how you have felt in the past 7 days.",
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
    icon: "mind",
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
    icon: "mind",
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
    icon: "mind",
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
    icon: "mind",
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
    icon: "mind",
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
    icon: "mind",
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
    icon: "mind",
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
    icon: "mind",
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
    icon: "heart",
    milestone: true,
    milestoneName: "EPDS #10 Safety Prompt",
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
    icon: "mind",
    text: "Over the last 2 weeks, how often have you felt nervous, anxious, or on edge?",
    helper: "",
    options: GAD7_OPTIONS
  },
  {
    id: "gad_2",
    section: "Section 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    icon: "mind",
    text: "Over the last 2 weeks, how often have you not been able to stop or control worrying?",
    helper: "",
    options: GAD7_OPTIONS
  },
  {
    id: "gad_3",
    section: "Section 5 • Anxiety Check-In (GAD-7)",
    type: "choice",
    scaleGroup: "gad7",
    icon: "mind",
    text: "Over the last 2 weeks, how often have you had trouble relaxing?",
    helper: "",
    options: GAD7_OPTIONS
  },

  // --- SECTION 6: WRITTEN REFLECTIONS ---
  {
    id: "written_home",
    section: "Final Step • In Your Own Words",
    type: "text",
    icon: "pen",
    milestone: true,
    milestoneName: "Written Reflection",
    text: "How have the first few days at home been for you? What has been the hardest part so far?",
    helper: "Write as much or as little as you feel comfortable sharing.",
    optional: true
  },
  {
    id: "written_hospital",
    section: "Final Step • In Your Own Words",
    type: "text",
    icon: "pen",
    text: "Looking back at your time in hospital, is there anything you're still thinking about—good or bad?",
    helper: "Anything else you want your nurse to know can go here too.",
    optional: true
  }
];

/* ==========================================================================
   4. STATE & HELPERS
   ========================================================================== */
const state = {
  language: "en",
  patientEmail: "",
  currentIndex: 0,
  answers: {},
  shownModalFor: new Set(),
  nurseFilter: "all",
  expandedIds: new Set()
};

const $ = (id) => document.getElementById(id);

function onClick(id, handler) {
  const el = $(id);
  if (!el) return;
  el.addEventListener("click", handler);
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
  const target = $(screenId);
  if (target) target.classList.add("active");
}

function switchPortal(mode) {
  const isPatient = mode === "patient";
  $("btn-patient-mode").classList.toggle("active", isPatient);
  $("btn-nurse-mode").classList.toggle("active", !isPatient);
  $("patient-portal").hidden = !isPatient;
  $("nurse-portal").hidden = isPatient;
  if (!isPatient) renderNurseDashboard();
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

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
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

function getSafeDefaultForQuestion(q) {
  if (q.id === "delivery_type") return "csection";
  if (q.id === "feeding_method") return "breast";
  if (q.id === "weeks_postpartum") return "Under 2 weeks";
  if (q.type === "yesno") return q.amberFlagOn === "no" ? "yes" : "no";
  if (q.type === "scale") return q.id === "pain_scale" ? 1 : 5;
  if (q.type === "choice") {
    const zeroOpt = q.options.find((o) => o.value === 0);
    return zeroOpt ? zeroOpt.value : q.options[0].value;
  }
  return "";
}

/* ==========================================================================
   5. CONTEXT-AWARE SAFETY & GENTLE REMINDER MODALS
   ========================================================================== */
function openContextModal(type) {
  const card = $("safety-modal-card");
  card.className = "modal-card";

  if (type === "physical") {
    $("safety-modal-icon").innerHTML = ICONS.shield;
    $("safety-modal-title").textContent = "Please Seek Prompt Medical Care";
    $("safety-modal-text").textContent =
      "Thank you for letting us know. Based on the physical symptom you reported, it is in your best safety to speak with a doctor, midwife, or maternity triage nurse right away.";
    $("safety-helpline-box").innerHTML = `
      <p><strong>Immediate Emergency:</strong> Call <strong>911</strong> or visit the nearest emergency department.</p>
      <p><strong>Maternity Unit / Nurse Line:</strong> Call your obstetric clinic or provincial health advice line (<strong>811</strong>).</p>
    `;
    $("btn-close-modal").textContent = "I Understand — Continue Check-In";
  } else if (type === "mental_health") {
    $("safety-modal-icon").innerHTML = ICONS.heart;
    $("safety-modal-title").textContent = "You Do Not Have to Carry This Alone";
    $("safety-modal-text").textContent =
      "Thank you for trusting us with how you are feeling. Your safety matters deeply—please reach out to compassionate support right now.";
    $("safety-helpline-box").innerHTML = `
      <p><strong>24/7 Suicide Crisis Helpline:</strong> Call or text <strong>988</strong> (free, confidential).</p>
      <p><strong>Immediate Danger:</strong> Call <strong>911</strong> or contact your clinician or a trusted person near you.</p>
    `;
    $("btn-close-modal").textContent = "I Understand — Continue Sharing With My Nurse";
  } else if (type === "gentle_reminder") {
    card.classList.add("tone-gentle");
    $("safety-modal-icon").innerHTML = ICONS.leaf;
    $("safety-modal-title").textContent = "A Gentle Reminder About Check-Ins";
    $("safety-modal-text").textContent =
      "That is completely okay—there is no pressure right now. Whenever you feel ready, routine postpartum check-ins (like your 6-week visit) are a gentle way to make sure your body and mind are healing smoothly, even when everything feels fine.";
    $("safety-helpline-box").innerHTML = `
      <p>Your care team is always here whenever you decide the time feels right.</p>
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
   6. SURVEY RENDERING & SMART SKIP-TO-KEY-STEP
   ========================================================================== */
function findNextMilestoneIndex(activeQuestions, fromIndex) {
  for (let i = fromIndex + 1; i < activeQuestions.length; i++) {
    if (activeQuestions[i].milestone) return i;
  }
  return -1;
}

function renderCurrentQuestion() {
  const active = getActiveQuestions();
  if (state.currentIndex >= active.length) {
    state.currentIndex = active.length - 1;
  }
  const q = active[state.currentIndex];

  $("section-badge").textContent = q.section;
  $("step-counter").textContent = `${state.currentIndex + 1} / ${active.length}`;
  $("progress-fill").style.width = `${((state.currentIndex + 1) / active.length) * 100}%`;

  $("question-icon-wrap").innerHTML = ICONS[q.icon] || ICONS.medical;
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
      { label: "Yes", value: "yes" },
      { label: "No", value: "no" }
    ].forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `choice-btn ${currentVal === opt.value ? "selected" : ""}`;
      btn.innerHTML = `<span>${opt.label}</span><span class="choice-radio" aria-hidden="true"></span>`;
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
      btn.innerHTML = `<span>${escapeHtml(opt.label)}</span><span class="choice-radio" aria-hidden="true"></span>`;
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

  // Update the compact "Skip to Key Step" button label based on the next active milestone
  const nextMilestoneIdx = findNextMilestoneIndex(active, state.currentIndex);
  const skipBtn = $("btn-skip-milestone");
  if (nextMilestoneIdx !== -1) {
    skipBtn.hidden = false;
    $("skip-milestone-label").textContent =
      `Skip to ${active[nextMilestoneIdx].milestoneName || "Key Step"}`;
  } else {
    skipBtn.hidden = true;
  }
}

function skipToNextMilestone() {
  let active = getActiveQuestions();
  const currentQ = active[state.currentIndex];

  // If current question isn't answered yet, assign a safe default so branching resolves cleanly
  if (!currentQ.optional && (state.answers[currentQ.id] === undefined || state.answers[currentQ.id] === "")) {
    state.answers[currentQ.id] = getSafeDefaultForQuestion(currentQ);
  }

  // Re-evaluate active questions because current answer may have unlocked a branch
  active = getActiveQuestions();
  let cursor = active.findIndex((q) => q.id === currentQ.id);
  if (cursor < 0) cursor = state.currentIndex;

  // Step forward filling safe defaults until we hit the next active milestone
  let i = cursor + 1;
  while (i < active.length) {
    const q = active[i];
    if (q.milestone) {
      state.currentIndex = i;
      renderCurrentQuestion();
      return;
    }
    if (!q.optional && (state.answers[q.id] === undefined || state.answers[q.id] === "")) {
      state.answers[q.id] = getSafeDefaultForQuestion(q);
      // Re-evaluate in case an intermediate default unlocked/hid a branch
      active = getActiveQuestions();
    }
    i++;
  }

  state.currentIndex = active.length - 1;
  renderCurrentQuestion();
}

/* ==========================================================================
   7. TRIAGE EVALUATION & AUTOMATED GREEN REPLY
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

  if (epdsScore >= 13) {
    redFlags.push(`High EPDS score (${epdsScore}/30)`);
    hasMentalRed = true;
  } else if (epdsScore >= 10) {
    amberFlags.push(`Elevated EPDS score (${epdsScore}/30)`);
  }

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

  const nowIso = new Date().toISOString();

  // Automated comforting reply for green (no-issue) submissions
  const initialReplies =
    priority === "green"
      ? [
          {
            text: GREEN_AUTO_REPLY_TEXT,
            sentTo: state.patientEmail,
            sentAt: nowIso,
            isAutomated: true
          }
        ]
      : [];

  return {
    id: `sub_${Date.now()}`,
    email: state.patientEmail,
    language: getSelectedLanguage(),
    createdAt: nowIso,
    priority,
    hasPhysicalRed,
    hasMentalRed,
    intake: {
      deliveryType: deliveryLabel,
      feedingMethod: feedingLabel,
      weeksPostpartum: state.answers.weeks_postpartum || "Under 2 weeks"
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
    appointment: null,
    nurseReplies: initialReplies
  };
}

async function finishSurvey() {
  const submission = evaluateSubmission();
  await api.submitSurvey(submission);

  // Auto-expand the newly submitted patient when jumping to Nurse Dashboard
  state.expandedIds.add(submission.id);

  $("confirm-email").textContent = submission.email;
  const badge = $("complete-badge");
  badge.className = "complete-status-pill";

  if (submission.priority === "red") {
    badge.classList.add("pill-urgent");
    badge.textContent = "Top Priority • Nurse Alerted";
    $("complete-title").textContent = "We have prioritized your check-in";
    $("complete-message").textContent =
      "Thank you for sharing honestly. Your nurse team has received your check-in at the top of the urgent queue.";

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
    $("auto-reply-card").hidden = true;
  } else if (submission.priority === "amber") {
    badge.classList.add("pill-amber");
    badge.textContent = "Follow-Up Queued";
    $("complete-title").textContent = "Thank you — your nurse will follow up";
    $("complete-message").textContent =
      "We heard you and highlighted a few items for your nurse to check in on with you soon.";
    $("complete-alert-box").hidden = true;
    $("auto-reply-card").hidden = true;
  } else {
    badge.textContent = "Routine Check-In • Auto-Reply Sent";
    $("complete-title").textContent = "You are doing great — we hear you";
    $("complete-message").textContent =
      "Your check-in shows no warning flags right now. We have sent an automated reassurance note to your email below.";
    $("complete-alert-box").hidden = true;
    $("auto-reply-text").textContent = GREEN_AUTO_REPLY_TEXT;
    $("auto-reply-card").hidden = false;
  }

  showScreen("screen-complete");
}

/* ==========================================================================
   8. COMPACT ACCORDION NURSE DASHBOARD & URGENT HOSPITAL BOOKING
   ========================================================================== */
function openAppointmentModal(item) {
  $("appt-submission-id").value = item.id;
  $("appt-patient-email").textContent = item.email;
  $("appt-patient-profile").textContent = item.intake
    ? `${item.intake.deliveryType} • ${item.intake.weeksPostpartum}`
    : "Postpartum patient";
  $("appt-patient-lang").textContent = item.language.toUpperCase();

  // Default smart urgency & slot
  const todayLabel = new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric"
  });
  $("appt-urgency").value =
    item.priority === "red"
      ? "Urgent — Same-Day (Within 2 Hours)"
      : "Priority — Within 24 Hours";
  $("appt-slot").value =
    item.priority === "red"
      ? `Today (${todayLabel}) — Next Available Urgent OB Triage Slot`
      : `Tomorrow — Morning Postpartum Clinic Slot`;

  const briefLines = [
    `Priority: ${item.priority.toUpperCase()}`,
    `Profile: ${item.intake?.deliveryType || "N/A"} | Feeding: ${item.intake?.feedingMethod || "N/A"} | Stage: ${item.intake?.weeksPostpartum || "N/A"}`,
    `Scores: Pain ${item.scores.pain}/5, Healing ${item.scores.healing}/5, EPDS ${item.scores.epds}/30, GAD-7 ${item.scores.gad7}`,
    `Summary: ${item.summary}`
  ];
  if (item.writtenNotes?.woundDetails) {
    briefLines.push(`Wound Note: ${item.writtenNotes.woundDetails}`);
  }
  if (item.writtenNotes?.homeDays) {
    briefLines.push(`Patient Note: ${item.writtenNotes.homeDays}`);
  }

  $("appt-clinical-summary").value = briefLines.join("\n");
  $("appointment-modal").hidden = false;
}

async function renderNurseDashboard() {
  const queue = await api.getTriageQueue();

  // Render KPI summary strip
  const redCount = queue.filter((i) => i.priority === "red").length;
  const amberCount = queue.filter((i) => i.priority === "amber").length;
  const greenCount = queue.filter((i) => i.priority === "green").length;
  const bookedCount = queue.filter((i) => Boolean(i.appointment)).length;

  $("kpi-strip").innerHTML = `
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Urgent / Red</div>
      <div class="kpi-value notranslate">${redCount}</div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Follow-Up</div>
      <div class="kpi-value notranslate">${amberCount}</div>
    </div>
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Routine</div>
      <div class="kpi-value notranslate">${greenCount}</div>
    </div>
    <div class="kpi-card kpi-blue">
      <div class="kpi-label">Hospital Bookings</div>
      <div class="kpi-value notranslate">${bookedCount}</div>
    </div>
  `;

  const list = $("triage-list");
  const filtered =
    state.nurseFilter === "all"
      ? queue
      : queue.filter((item) => item.priority === state.nurseFilter);

  if (filtered.length === 0) {
    list.innerHTML = `<div class="card"><p class="subtitle" style="margin-bottom:0">No patients match this priority filter.</p></div>`;
    return;
  }

  list.innerHTML = "";
  filtered.forEach((item) => {
    const isOpen = state.expandedIds.has(item.id);
    const card = document.createElement("article");
    card.className = `triage-accordion priority-${item.priority} ${isOpen ? "is-open" : ""}`;

    const pillLabel =
      item.priority === "red"
        ? "Urgent"
        : item.priority === "amber"
        ? "Follow-Up"
        : "Routine";

    const painChipClass = item.scores.pain >= 4 ? "chip-red" : item.scores.pain === 3 ? "chip-amber" : "";
    const healChipClass = item.scores.healing <= 1 ? "chip-red" : item.scores.healing === 2 ? "chip-amber" : "";
    const epdsChipClass = item.scores.epds >= 13 ? "chip-red" : item.scores.epds >= 10 ? "chip-amber" : "";

    const hasAutoReply = item.nurseReplies.some((r) => r.isAutomated);
    const hasManualReply = item.nurseReplies.some((r) => !r.isAutomated);

    const statusBadgesHtml = [
      item.appointment
        ? `<span class="status-badge badge-booked notranslate">Booked #${escapeHtml(item.appointment.refId)}</span>`
        : "",
      hasManualReply ? `<span class="status-badge badge-replied">Nurse Replied</span>` : "",
      !hasManualReply && hasAutoReply
        ? `<span class="status-badge badge-autoreply">Auto-Reply Sent</span>`
        : ""
    ].join("");

    const flaggedQaHtml =
      item.flaggedItems && item.flaggedItems.length > 0
        ? `
          <div class="panel-block">
            <div class="panel-label">Questions &amp; Answers Requiring Review (${item.flaggedItems.length})</div>
            <ul class="flagged-qa-list">
              ${item.flaggedItems
                .map(
                  (qa) => `
                <li class="flagged-qa-item sev-${qa.severity}">
                  <span class="flagged-q">${escapeHtml(qa.question)}</span>
                  <span class="flagged-a">Answered: ${escapeHtml(qa.answer)}</span>
                </li>`
                )
                .join("")}
            </ul>
          </div>`
        : `
          <div class="panel-block">
            <div class="panel-label">Clinical Flags</div>
            <p style="font-size:0.86rem; color:var(--muted);">No concerning flags or low-scoring answers detected.</p>
          </div>`;

    const notesParts = [
      item.writtenNotes?.woundDetails &&
        `<p><strong>Incision / stitches:</strong> ${escapeHtml(item.writtenNotes.woundDetails)}</p>`,
      item.writtenNotes?.homeDays &&
        `<p><strong>First days at home:</strong> ${escapeHtml(item.writtenNotes.homeDays)}</p>`,
      item.writtenNotes?.hospitalThoughts &&
        `<p><strong>Hospital reflections:</strong> ${escapeHtml(item.writtenNotes.hospitalThoughts)}</p>`
    ].filter(Boolean);

    const notesHtml = notesParts.length
      ? `<div class="panel-block"><div class="panel-label">Patient Written Notes</div><div style="font-size:0.86rem; display:grid; gap:6px;">${notesParts.join("")}</div></div>`
      : "";

    const allAnswersHtml =
      item.allAnswers && item.allAnswers.length > 0
        ? `
          <details class="all-answers-details">
            <summary>Inspect all submitted responses (${item.allAnswers.length})</summary>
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

    const bookedBannerHtml = item.appointment
      ? `
        <div class="booked-banner">
          <strong>Hospital Appointment Confirmed (<span class="notranslate">${escapeHtml(item.appointment.refId)}</span>)</strong>
          <div>${escapeHtml(item.appointment.hospital)} &bull; ${escapeHtml(item.appointment.urgency)}</div>
          <div>Slot: ${escapeHtml(item.appointment.slot)}</div>
        </div>`
      : "";

    const repliesHtml = item.nurseReplies
      .map(
        (r) => `
          <div class="sent-reply ${r.isAutomated ? "is-auto" : ""}">
            <span class="reply-tag">${r.isAutomated ? "Automated Reassurance" : "Nurse Care Report"}</span>
            <div><strong>To <span class="notranslate">${escapeHtml(r.sentTo)}</span>:</strong> ${escapeHtml(r.text)}</div>
          </div>`
      )
      .join("");

    card.innerHTML = `
      <button class="triage-summary-btn" type="button" aria-expanded="${isOpen}" data-toggle="${item.id}">
        <div class="summary-identity">
          <div class="summary-email-line">
            <span class="summary-email notranslate">${escapeHtml(item.email)}</span>
            <span class="mini-chip notranslate">${item.language.toUpperCase()}</span>
          </div>
          <div class="summary-meta">
            ${escapeHtml(item.intake?.deliveryType || "Postpartum")} &bull;
            ${escapeHtml(item.intake?.weeksPostpartum || "")} &bull;
            ${new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>

        <div class="summary-scores">
          <span class="mini-chip ${painChipClass} notranslate">Pain ${item.scores.pain}/5</span>
          <span class="mini-chip ${healChipClass} notranslate">Heal ${item.scores.healing}/5</span>
          <span class="mini-chip ${epdsChipClass} notranslate">EPDS ${item.scores.epds}/30</span>
          ${item.flaggedItems.length ? `<span class="mini-chip ${item.priority === "red" ? "chip-red" : "chip-amber"}">${item.flaggedItems.length} flags</span>` : ""}
        </div>

        <div class="summary-status-col">
          ${statusBadgesHtml}
          <span class="priority-pill pill-${item.priority}">${pillLabel}</span>
        </div>

        <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div class="triage-body">
        <div class="expanded-top-strip">
          <div class="intake-tags">
            <span class="intake-tag">${escapeHtml(item.intake?.deliveryType || "N/A")}</span>
            <span class="intake-tag">${escapeHtml(item.intake?.feedingMethod || "N/A")}</span>
            <span class="intake-tag">${escapeHtml(item.intake?.weeksPostpartum || "N/A")}</span>
          </div>

          <div class="quick-nurse-actions">
            ${
              item.priority !== "red"
                ? `<button class="btn btn-danger-outline" data-escalate="${item.id}" type="button">Escalate to Urgent</button>`
                : ""
            }
            <button class="btn btn-urgent-book" data-book="${item.id}" type="button">
              ${item.appointment ? "Update Hospital Booking" : "Book Urgent Hospital Appointment"}
            </button>
          </div>
        </div>

        <div class="expanded-grid">
          <div>
            <div class="panel-block">
              <div class="panel-label">Auto-Generated Clinical Summary</div>
              <p style="font-size:0.89rem;">${escapeHtml(item.summary)}</p>
              ${allAnswersHtml}
            </div>
            ${flaggedQaHtml}
            ${notesHtml}
          </div>

          <div>
            ${bookedBannerHtml}
            <div class="panel-block">
              <div class="panel-label">Send Care Report to Patient Email</div>
              <textarea id="reply-${item.id}" rows="3" placeholder="Write follow-up guidance to send to ${escapeHtml(item.email)}..."></textarea>
              <div class="btn-row" style="margin-top:10px;">
                <button class="btn btn-primary btn-small" data-reply="${item.id}" type="button">
                  Send Report to Patient Email
                </button>
              </div>
              ${repliesHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    list.appendChild(card);
  });

  // Wire Accordion Toggles
  list.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-toggle");
      if (state.expandedIds.has(id)) state.expandedIds.delete(id);
      else state.expandedIds.add(id);
      renderNurseDashboard();
    });
  });

  // Wire Urgent Hospital Booking Modal
  list.querySelectorAll("[data-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-book");
      const target = queue.find((item) => item.id === id);
      if (target) openAppointmentModal(target);
    });
  });

  // Wire Escalate
  list.querySelectorAll("[data-escalate]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-escalate");
      await api.sendNurseReply(id, "", true);
      showToast("Patient escalated to Urgent / Red priority.");
      renderNurseDashboard();
    });
  });

  // Wire Nurse Email Reply
  list.querySelectorAll("[data-reply]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-reply");
      const text = $(`reply-${id}`).value.trim();
      if (!text) return;
      await api.sendNurseReply(id, text, false);
      showToast("Care report emailed to patient.");
      renderNurseDashboard();
    });
  });
}

/* ==========================================================================
   9. EVENT LISTENERS
   ========================================================================== */
onClick("btn-patient-mode", () => switchPortal("patient"));
onClick("btn-nurse-mode", () => switchPortal("nurse"));

onClick("btn-lang-continue", () => {
  state.language = getSelectedLanguage();
  showScreen("screen-account");
});

onClick("btn-back-lang", () => showScreen("screen-language"));

// Quick Demo Login (One-click bypass for pitch demo)
onClick("btn-quick-login", async () => {
  const demoEmail = `claire.demo@example.com`;
  $("email").value = demoEmail;
  $("password").value = "demo1234";
  $("confirm-password").value = "demo1234";

  state.patientEmail = demoEmail;
  state.language = getSelectedLanguage();
  state.currentIndex = 0;
  state.answers = {};
  state.shownModalFor.clear();

  await api.registerPatient({ email: demoEmail, password: "demo1234", language: state.language });
  renderCurrentQuestion();
  showScreen("screen-survey");
  showToast("Signed in as claire.demo@example.com");
});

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
    state.language = getSelectedLanguage();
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

onClick("btn-skip-milestone", skipToNextMilestone);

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

onClick("btn-view-in-dashboard", () => switchPortal("nurse"));

onClick("btn-reset-demo", async () => {
  state.expandedIds.clear();
  await api.resetDemoData();
  renderNurseDashboard();
  showToast("Demo triage queue reset.");
});

// Appointment Booking Modal Controls
function closeAppointmentModal() {
  $("appointment-modal").hidden = true;
}

onClick("btn-cancel-appt", closeAppointmentModal);
onClick("btn-close-appt-x", closeAppointmentModal);

const apptForm = $("appointment-form");
if (apptForm) {
  apptForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submissionId = $("appt-submission-id").value;
    const payload = {
      hospital: $("appt-hospital").value,
      urgency: $("appt-urgency").value,
      slot: $("appt-slot").value.trim(),
      nurseName: $("appt-nurse").value.trim(),
      clinicalSummary: $("appt-clinical-summary").value.trim()
    };

    const res = await api.bookHospitalAppointment(submissionId, payload);
    closeAppointmentModal();
    if (res.ok) {
      state.expandedIds.add(submissionId);
      renderNurseDashboard();
      showToast(`Urgent appointment dispatched to hospital (${res.appointment.refId}).`);
    }
  });
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.nurseFilter = btn.getAttribute("data-filter");
    renderNurseDashboard();
  });
});