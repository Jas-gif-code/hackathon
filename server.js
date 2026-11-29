import { Database } from "bun:sqlite";
import os from "os";

const db = new Database("careveyor.db", { create: true });
const PORT = 3000;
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
    status TEXT DEFAULT 'new',
    archived INTEGER DEFAULT 0,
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

// Safe migrations if careveyor.db already exists from earlier runs
try { db.exec("ALTER TABLE submissions ADD COLUMN status TEXT DEFAULT 'new'"); } catch {}
try { db.exec("ALTER TABLE submissions ADD COLUMN archived INTEGER DEFAULT 0"); } catch {}

function getLanIp() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if (net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return "localhost";
}

const insertSub = db.query(`
  INSERT OR REPLACE INTO submissions (
    id, email, language, created_at, priority, priority_rank, status, archived,
    intake_json, scores_json, red_flags_json, amber_flags_json,
    flagged_json, notes, summary, appointment_json, replies_json
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

function saveSubmission(s) {
  insertSub.run(
    s.id, s.email, s.language || "en", s.createdAt, s.priority, RANK[s.priority] || 1,
    s.status || "new", s.archived ? 1 : 0,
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
      createdAt: new Date(t - 15 * 60000).toISOString(), priority: "red", status: "new", archived: 0,
      intake: { delivery: "C-section", feeding: "Breastfeeding / Pumping", stage: "Under 2 weeks" },
      scores: { pain: 4, healing: 2, epds: 11 },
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
      appointment: {
        ref: "HOSP-4821",
        hospital: "Regional Maternity & Postpartum Triage Unit",
        urgency: "Urgent — Same-Day (Within 2 Hours)",
        slot: "Today — Next Available Urgent OB Triage Slot",
        bookedAt: new Date(t - 8 * 60000).toISOString(),
        summary: "Urgent C-section bleeding & fever evaluation."
      },
      replies: []
    },
    {
      id: "demo_amber", email: "sophie.tremblay@example.com", language: "fr",
      createdAt: new Date(t - 50 * 60000).toISOString(), priority: "amber", status: "in_review", archived: 0,
      intake: { delivery: "Vaginal birth", feeding: "Combination", stage: "2 to 6 weeks" },
      scores: { pain: 3, healing: 2, epds: 10 },
      redFlags: [], amberFlags: ["Not eating/drinking regularly", "Needs follow-up visit", "Elevated EPDS (10/30)"],
      flagged: [
        { q: "Are you eating and drinking regularly?", a: "No", s: "amber" },
        { q: "Do you have the follow-up appointments you need?", a: "No", s: "amber" },
        { q: "Healing scale (0-5)", a: "2 / 5", s: "amber" }
      ],
      notes: "Hard to find time to eat during cluster feeds and forgot to book my 6-week visit.",
      summary: "Follow-up: Not eating/drinking regularly, Needs follow-up visit, Elevated EPDS (10/30).",
      appointment: null, replies: []
    },
    {
      id: "demo_green", email: "maya.chen@example.com", language: "en",
      createdAt: new Date(t - 95 * 60000).toISOString(), priority: "green", status: "completed", archived: 0,
      intake: { delivery: "Vaginal birth", feeding: "Formula", stage: "2 to 6 weeks" },
      scores: { pain: 1, healing: 5, epds: 3 },
      redFlags: [], amberFlags: [], flagged: [],
      notes: "Sleeping in shifts with my partner has helped a lot.",
      summary: "No warning flags detected; routine recovery check-in.",
      appointment: null,
      replies: [
        {
          text: AUTO_GREEN_REPLY,
          to: "maya.chen@example.com",
          auto: true,
          sentAt: new Date(t - 95 * 60000).toISOString()
        }
      ]
    }
  ];
  seeds.forEach(saveSubmission);
}

if (db.query("SELECT COUNT(*) AS count FROM submissions").get().count === 0) seedDemoData();

const toSubmission = (r) => ({
  id: r.id, email: r.email, language: r.language, createdAt: r.created_at,
  priority: r.priority, status: r.status || "new", archived: Boolean(r.archived),
  intake: JSON.parse(r.intake_json), scores: JSON.parse(r.scores_json),
  redFlags: JSON.parse(r.red_flags_json), amberFlags: JSON.parse(r.amber_flags_json),
  flagged: JSON.parse(r.flagged_json), notes: r.notes, summary: r.summary,
  appointment: r.appointment_json ? JSON.parse(r.appointment_json) : null,
  replies: JSON.parse(r.replies_json)
});

const STATIC = { "/": "index.html", "/index.html": "index.html", "/style.css": "style.css", "/app.js": "app.js" };
const LAN_IP = getLanIp();

Bun.serve({
  hostname: "0.0.0.0",
  port: PORT,
  async fetch(req) {
    const { pathname } = new URL(req.url);

    if (req.method === "GET" && STATIC[pathname]) return new Response(Bun.file(STATIC[pathname]));

    // Network info for Mobile QR Code
    if (pathname === "/api/info" && req.method === "GET") {
      return Response.json({ lanUrl: `http://${LAN_IP}:${PORT}` });
    }

    // Register Patient
    if (pathname === "/api/patients" && req.method === "POST") {
      const { email = "", password = "", language = "en" } = await req.json();
      const clean = email.trim().toLowerCase();
      if (!clean.includes("@") || password.length < 6) {
        return Response.json({ error: "Valid email and 6+ char password required" }, { status: 400 });
      }
      const hash = await Bun.password.hash(password);
      db.query(`
        INSERT INTO patients (email, password_hash, language, created_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, language = excluded.language
      `).run(clean, hash, language, new Date().toISOString());
      return Response.json({ ok: true, email: clean }, { status: 201 });
    }

    // List / Create Submissions
    if (pathname === "/api/submissions" && req.method === "GET") {
      const rows = db.query("SELECT * FROM submissions ORDER BY priority_rank DESC, created_at DESC").all();
      return Response.json(rows.map(toSubmission));
    }
    if (pathname === "/api/submissions" && req.method === "POST") {
      const sub = await req.json();
      saveSubmission(sub);
      if (sub.priority === "green") console.log(`[AUTO-EMAIL -> ${sub.email}] ${AUTO_GREEN_REPLY}`);
      return Response.json({ ok: true, id: sub.id }, { status: 201 });
    }

    // Update Nurse Status (new / in_review / completed) or Archive (History backup)
    const statusMatch = pathname.match(/^\/api\/submissions\/([^/]+)\/status$/);
    if (statusMatch && req.method === "PATCH") {
      const id = decodeURIComponent(statusMatch[1]);
      const row = db.query("SELECT status, archived FROM submissions WHERE id = ?").get(id);
      if (!row) return Response.json({ error: "Not found" }, { status: 404 });
      const { status = row.status, archived = Boolean(row.archived) } = await req.json();
      db.query("UPDATE submissions SET status = ?, archived = ? WHERE id = ?").run(status, archived ? 1 : 0, id);
      return Response.json({ ok: true });
    }

    // Permanent Delete (only available from History backup tab)
    const delMatch = pathname.match(/^\/api\/submissions\/([^/]+)$/);
    if (delMatch && req.method === "DELETE") {
      db.query("DELETE FROM submissions WHERE id = ?").run(decodeURIComponent(delMatch[1]));
      return Response.json({ ok: true });
    }

    // Nurse Reply / Escalate to Red
    const replyMatch = pathname.match(/^\/api\/submissions\/([^/]+)\/reply$/);
    if (replyMatch && req.method === "POST") {
      const id = decodeURIComponent(replyMatch[1]);
      const row = db.query("SELECT * FROM submissions WHERE id = ?").get(id);
      if (!row) return Response.json({ error: "Not found" }, { status: 404 });
      const { text = "", escalate = false } = await req.json();
      let priority = row.priority, status = row.status || "new";
      const flagged = JSON.parse(row.flagged_json), replies = JSON.parse(row.replies_json);

      if (escalate) {
        priority = "red";
        flagged.unshift({ q: "Nurse Clinical Review", a: "Manually escalated to Urgent", s: "red" });
      }
      if (text.trim()) {
        replies.push({ text: text.trim(), to: row.email, auto: false, sentAt: new Date().toISOString() });
        if (status === "new") status = "in_review";
        console.log(`[NURSE EMAIL -> ${row.email}] ${text.trim()}`);
      }
      db.query("UPDATE submissions SET priority = ?, priority_rank = ?, status = ?, flagged_json = ?, replies_json = ? WHERE id = ?")
        .run(priority, RANK[priority], status, JSON.stringify(flagged), JSON.stringify(replies), id);
      return Response.json({ ok: true });
    }

    // Book Urgent Hospital Appointment
    const bookMatch = pathname.match(/^\/api\/submissions\/([^/]+)\/book$/);
    if (bookMatch && req.method === "POST") {
      const id = decodeURIComponent(bookMatch[1]);
      const data = await req.json();
      const booking = { ref: `HOSP-${Math.floor(1000 + Math.random() * 9000)}`, bookedAt: new Date().toISOString(), ...data };
      const res = db.query("UPDATE submissions SET appointment_json = ?, status = 'in_review' WHERE id = ?")
        .run(JSON.stringify(booking), id);
      if (res.changes === 0) return Response.json({ error: "Not found" }, { status: 404 });
      console.log(`[HOSPITAL DISPATCH ${booking.ref}] ${booking.hospital} | ${booking.slot}`);
      return Response.json({ ok: true, appointment: booking }, { status: 201 });
    }

    // Reset Demo Queue
    if (pathname === "/api/reset" && req.method === "POST") {
      db.run("DELETE FROM submissions");
      seedDemoData();
      return Response.json({ ok: true });
    }

    return new Response("Not Found", { status: 404 });
  }
});

console.log(`CareVeyor (Laptop): http://localhost:${PORT}`);
console.log(`CareVeyor (Phone on same Wi-Fi/Hotspot): http://${LAN_IP}:${PORT}`);