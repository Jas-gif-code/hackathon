import { Database } from "bun:sqlite";

const db = new Database("careveyor.db", { create: true });
const RANK = { red: 3, amber: 2, green: 1 };
const AUTO_GREEN_REPLY =
  "Automated Care Reply: Thank you for checking in today. Your answers look reassuring right now. Even though no issues were detected, a nurse will still review your check-in to make sure you remain in proper care.";

db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    language TEXT DEFAULT 'en',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    language TEXT DEFAULT 'en',
    created_at TEXT NOT NULL,
    priority TEXT NOT NULL,
    priority_rank INTEGER NOT NULL,
    intake_json TEXT NOT NULL,
    scores_json TEXT NOT NULL,
    red_flags_json TEXT NOT NULL,
    amber_flags_json TEXT NOT NULL,
    flagged_json TEXT NOT NULL,
    notes TEXT DEFAULT '',
    summary TEXT NOT NULL,
    appointment_json TEXT,
    replies_json TEXT NOT NULL
  );
`);

const insertSub = db.query(`
  INSERT OR REPLACE INTO submissions (
    id, email, language, created_at, priority, priority_rank,
    intake_json, scores_json, red_flags_json, amber_flags_json,
    flagged_json, notes, summary, appointment_json, replies_json
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

function saveSubmission(s) {
  insertSub.run(
    s.id, s.email, s.language || "en", s.createdAt, s.priority, RANK[s.priority] || 1,
    JSON.stringify(s.intake), JSON.stringify(s.scores),
    JSON.stringify(s.redFlags || []), JSON.stringify(s.amberFlags || []),
    JSON.stringify(s.flagged || []), s.notes || "", s.summary,
    s.appointment ? JSON.stringify(s.appointment) : null,
    JSON.stringify(s.replies || [])
  );
}

function seedDemoData() {
  const t = Date.now();
  const seeds = [
    {
      id: "demo_red", email: "amara.patel@example.com", language: "en",
      createdAt: new Date(t - 15 * 60000).toISOString(), priority: "red",
      intake: { delivery: "C-section", feeding: "Breastfeeding / Pumping", stage: "Under 2 weeks" },
      scores: { pain: 4, healing: 2, epds: 11, gad7: 6 },
      redFlags: ["Heavy postpartum bleeding", "Fever >= 38C / 100.4F", "High pain (4/5)"],
      amberFlags: ["Possible C-section incision signs", "Elevated EPDS (11/30)"],
      flagged: [
        { q: "Is your bleeding heavier than what you were told to expect?", a: "Yes", s: "red" },
        { q: "Do you have a fever (38C / 100.4F or higher) or chills?", a: "Yes", s: "red" },
        { q: "Pain scale (0-5)", a: "4 / 5", s: "red" },
        { q: "C-section incision redness/heat/swelling?", a: "Yes", s: "amber" }
      ],
      notes: "Left side of C-section scar feels warm and pink since last night.",
      summary: "Urgent: Heavy postpartum bleeding, Fever >= 38C, High pain (4/5). Follow-up: Possible C-section incision signs, Elevated EPDS (11/30).",
      appointment: null, replies: []
    },
    {
      id: "demo_amber", email: "sophie.tremblay@example.com", language: "fr",
      createdAt: new Date(t - 50 * 60000).toISOString(), priority: "amber",
      intake: { delivery: "Vaginal birth", feeding: "Combination", stage: "2 to 6 weeks" },
      scores: { pain: 3, healing: 2, epds: 8, gad7: 7 },
      redFlags: [], amberFlags: ["Not eating/drinking regularly", "Needs follow-up visit", "Elevated GAD-7 (7)"],
      flagged: [
        { q: "Are you eating and drinking regularly?", a: "No", s: "amber" },
        { q: "Do you have the follow-up appointments you need?", a: "No", s: "amber" },
        { q: "Healing scale (0-5)", a: "2 / 5", s: "amber" }
      ],
      notes: "Hard to find time to eat during cluster feeds and forgot to book my 6-week visit.",
      summary: "Follow-up: Not eating/drinking regularly, Needs follow-up visit, Elevated GAD-7 (7).",
      appointment: null, replies: []
    },
    {
      id: "demo_green", email: "maya.chen@example.com", language: "en",
      createdAt: new Date(t - 95 * 60000).toISOString(), priority: "green",
      intake: { delivery: "Vaginal birth", feeding: "Formula", stage: "2 to 6 weeks" },
      scores: { pain: 1, healing: 5, epds: 3, gad7: 1 },
      redFlags: [], amberFlags: [], flagged: [],
      notes: "Sleeping in shifts with my partner has helped a lot.",
      summary: "No warning flags detected; routine recovery check-in.",
      appointment: null,
      replies: [{ text: AUTO_GREEN_REPLY, to: "maya.chen@example.com", auto: true }]
    }
  ];
  seeds.forEach(saveSubmission);
}

if (db.query("SELECT COUNT(*) AS count FROM submissions").get().count === 0) {
  seedDemoData();
}

const toSubmission = (r) => ({
  id: r.id, email: r.email, language: r.language, createdAt: r.created_at, priority: r.priority,
  intake: JSON.parse(r.intake_json), scores: JSON.parse(r.scores_json),
  redFlags: JSON.parse(r.red_flags_json), amberFlags: JSON.parse(r.amber_flags_json),
  flagged: JSON.parse(r.flagged_json), notes: r.notes, summary: r.summary,
  appointment: r.appointment_json ? JSON.parse(r.appointment_json) : null,
  replies: JSON.parse(r.replies_json)
});

const STATIC_FILES = { "/": "index.html", "/index.html": "index.html", "/style.css": "style.css", "/app.js": "app.js" };

Bun.serve({
  port: 3000,
  async fetch(req) {
    const { pathname } = new URL(req.url);

    // Serve static frontend files
    if (req.method === "GET" && STATIC_FILES[pathname]) {
      return new Response(Bun.file(STATIC_FILES[pathname]));
    }

    // POST /api/patients — Register account
    if (pathname === "/api/patients" && req.method === "POST") {
      const { email = "", password = "", language = "en" } = await req.json();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail.includes("@") || password.length < 6) {
        return Response.json({ error: "Valid email and 6+ char password required" }, { status: 400 });
      }
      const hash = await Bun.password.hash(password);
      db.query(`
        INSERT INTO patients (email, password_hash, language, created_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, language = excluded.language
      `).run(cleanEmail, hash, language, new Date().toISOString());
      return Response.json({ ok: true, email: cleanEmail }, { status: 201 });
    }

    // GET /api/submissions — Priority-sorted triage queue (Red -> Amber -> Green)
    if (pathname === "/api/submissions" && req.method === "GET") {
      const rows = db.query("SELECT * FROM submissions ORDER BY priority_rank DESC, created_at DESC").all();
      return Response.json(rows.map(toSubmission));
    }

    // POST /api/submissions — Save survey check-in
    if (pathname === "/api/submissions" && req.method === "POST") {
      const sub = await req.json();
      saveSubmission(sub);
      if (sub.priority === "green") console.log(`[AUTO-EMAIL -> ${sub.email}] ${AUTO_GREEN_REPLY}`);
      return Response.json({ ok: true, id: sub.id }, { status: 201 });
    }

    // POST /api/submissions/:id/reply — Nurse reply or manual escalation to Red
    const replyMatch = pathname.match(/^\/api\/submissions\/([^/]+)\/reply$/);
    if (replyMatch && req.method === "POST") {
      const id = decodeURIComponent(replyMatch[1]);
      const row = db.query("SELECT * FROM submissions WHERE id = ?").get(id);
      if (!row) return Response.json({ error: "Not found" }, { status: 404 });

      const { text = "", escalate = false } = await req.json();
      let priority = row.priority;
      const flagged = JSON.parse(row.flagged_json);
      const replies = JSON.parse(row.replies_json);

      if (escalate) {
        priority = "red";
        flagged.unshift({ q: "Nurse Clinical Review", a: "Manually escalated to Urgent", s: "red" });
      }
      if (text.trim()) {
        replies.push({ text: text.trim(), to: row.email, auto: false });
        console.log(`[NURSE EMAIL -> ${row.email}] ${text.trim()}`);
      }

      db.query(
        "UPDATE submissions SET priority = ?, priority_rank = ?, flagged_json = ?, replies_json = ? WHERE id = ?"
      ).run(priority, RANK[priority], JSON.stringify(flagged), JSON.stringify(replies), id);
      return Response.json({ ok: true });
    }

    // POST /api/submissions/:id/book — Urgent hospital appointment dispatch
    const bookMatch = pathname.match(/^\/api\/submissions\/([^/]+)\/book$/);
    if (bookMatch && req.method === "POST") {
      const id = decodeURIComponent(bookMatch[1]);
      const data = await req.json();
      const booking = { ref: `HOSP-${Math.floor(1000 + Math.random() * 9000)}`, ...data };
      const res = db.query("UPDATE submissions SET appointment_json = ? WHERE id = ?").run(JSON.stringify(booking), id);
      if (res.changes === 0) return Response.json({ error: "Not found" }, { status: 404 });

      console.log(`[HOSPITAL DISPATCH ${booking.ref}] ${booking.hospital} | ${booking.slot}`);
      return Response.json({ ok: true, appointment: booking }, { status: 201 });
    }

    // POST /api/reset — Reset demo triage queue
    if (pathname === "/api/reset" && req.method === "POST") {
      db.run("DELETE FROM submissions");
      seedDemoData();
      return Response.json({ ok: true });
    }

    return new Response("Not Found", { status: 404 });
  }
});

console.log("CareVeyor running at http://localhost:3000");