import React, { useState, useMemo } from "react";
import {
  Search, Plus, ChevronLeft, ChevronRight, Check, Pencil,
  Trash2, X, ArrowLeft, Calendar, CheckCircle2, Building2
} from "lucide-react";

/* ============================================================
   Creative Rays — Departmental Checklist (Prototype)
   Weekly + Monthly views. In-browser only (no saving yet).
   Light purplish-white theme.
   ============================================================ */

const ACCENTS = ["#6D4AE0", "#8B5CF6", "#7C5CFF", "#9B6DFF", "#5B3FC4", "#A077F0"];

const SEED = [
  {
    id: "accounts", name: "Accounts", icon: "₹",
    weekly: [
      "Reconcile vendor payments for the week",
      "Process pending expense vouchers",
      "Update GST input/output sheet",
      "Follow up on client outstanding payments",
      "Share weekly cash-flow summary with Kunal",
      "File invoices & PO copies",
    ],
    monthly: [
      "Close monthly books & P&L statement",
      "File monthly GST returns (GSTR-1 / 3B)",
      "TDS deduction & payment reconciliation",
      "Process salary & payroll",
      "Budget vs actual review with Kunal",
      "Full vendor ledger reconciliation",
    ],
  },
  {
    id: "design", name: "Design", icon: "✦",
    weekly: [
      "Finalize stage & backdrop design drafts",
      "Share creative concepts for upcoming pitches",
      "Update branding collaterals (invites, standees, badges)",
      "Prepare LED content / motion graphics",
      "Get client approval on design decks",
      "Archive final design files",
    ],
    monthly: [
      "Refresh company portfolio & case studies",
      "Audit brand asset library & templates",
      "Plan creative direction for next month's events",
      "Review & update design doctrine / process",
      "Compile monthly showreel & social creatives",
      "Design trend & competitor research",
    ],
  },
  {
    id: "operations", name: "Operations", icon: "◈",
    weekly: [
      "Confirm venue bookings & permissions",
      "Update master event checklist",
      "Coordinate manpower deployment plan",
      "Site recce & floor plan finalization",
      "Safety & compliance check",
      "Post-event teardown coordination",
    ],
    monthly: [
      "Review & update SOPs and master checklists",
      "Vendor & venue performance review",
      "Plan next month's event calendar",
      "Manpower roster & training plan",
      "Health, safety & compliance audit",
      "Operations cost review per event",
    ],
  },
  {
    id: "production", name: "Production", icon: "▲",
    weekly: [
      "Vendor briefing for fabrication",
      "Track stage & set build progress",
      "AV / sound / lighting tech check",
      "Material dispatch schedule",
      "On-site setup quality check",
      "Inventory return & damage report",
    ],
    monthly: [
      "Full inventory stock-take",
      "Equipment servicing & maintenance schedule",
      "Fabrication vendor rate-card review",
      "Damage / loss report & write-off",
      "Production cost analysis across events",
      "Warehouse organization & cleanup",
    ],
  },
  {
    id: "client-servicing", name: "Client Servicing", icon: "❤",
    weekly: [
      "Daily client outreach & follow-ups",
      "Qualify & update new leads (FMS)",
      "Share event status reports with clients",
      "Collect feedback after recent events",
      "Prepare & send proposals",
      "Update CRM / client tracker",
    ],
    monthly: [
      "Monthly review meetings with key clients",
      "Pipeline & lead-conversion report",
      "Renewal & upsell push on existing accounts",
      "Client satisfaction (NPS) survey",
      "Update master CRM & contracts",
      "Set outreach targets for next month",
    ],
  },
  {
    id: "logistics", name: "Logistics & Vendor Mgmt", icon: "⬢",
    weekly: [
      "Confirm transport & freight bookings",
      "Vendor rate negotiation & PO issuance",
      "Track material movement to venue",
      "Manage equipment rentals",
      "Verify vendor invoices vs delivery",
      "Update vendor database",
    ],
    monthly: [
      "Empanel & onboard new vendors",
      "Renegotiate annual rate contracts",
      "Transport & freight cost analysis",
      "Vendor compliance & document renewal",
      "On-time delivery / logistics KPI review",
      "Refresh preferred vendor list",
    ],
  },
];

const SAMPLE_NEW_WEEKLY = [
  "Plan weekly priorities for the department",
  "Coordinate with other departments",
  "Update task tracker",
  "Submit weekly report to Kunal",
];
const SAMPLE_NEW_MONTHLY = [
  "Review last month's performance",
  "Set goals for the coming month",
  "Update monthly report",
  "Department budget review",
];

let _uid = 0;
const uid = () => `t${Date.now()}_${_uid++}`;
const mkTasks = (arr) => arr.map((t) => ({ id: uid(), text: t }));

function buildDepartments(seed) {
  return seed.map((d, i) => ({
    id: d.id,
    name: d.name,
    icon: d.icon,
    accent: ACCENTS[i % ACCENTS.length],
    weekly: mkTasks(d.weekly),
    monthly: mkTasks(d.monthly),
  }));
}

/* --- week helpers --- */
function startOfWeek(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
const isoDate = (d) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
};
const weekKey = (d) => isoDate(startOfWeek(d));
const fmtShort = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/* --- month helpers --- */
function addMonths(d, n) { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; }
const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const fmtMonth = (d) => d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export default function App() {
  const [departments, setDepartments] = useState(() => buildDepartments(SEED));
  const [completion, setCompletion] = useState({}); // { periodKey: { deptId: { taskId: true } } }
  const [mode, setMode] = useState("weekly"); // "weekly" | "monthly"
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [query, setQuery] = useState("");
  const [openDeptId, setOpenDeptId] = useState(null);

  const [showAddDept, setShowAddDept] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [newTaskText, setNewTaskText] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingText, setEditingText] = useState("");

  const isWeekly = mode === "weekly";
  const monday = startOfWeek(selectedDate);
  const sunday = addDays(monday, 6);
  const periodKey = isWeekly ? weekKey(selectedDate) : monthKey(selectedDate);
  const periodLabel = isWeekly
    ? `${fmtShort(monday)} – ${fmtShort(sunday)}`
    : fmtMonth(selectedDate);
  const periodWord = isWeekly ? "week" : "month";

  const tasksOf = (dept) => (isWeekly ? dept.weekly : dept.monthly);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((d) => d.name.toLowerCase().includes(q));
  }, [departments, query]);

  const isDone = (deptId, taskId) => !!completion?.[periodKey]?.[deptId]?.[taskId];

  const progress = (dept) => {
    const list = tasksOf(dept);
    const total = list.length;
    if (!total) return { done: 0, total: 0, pct: 0 };
    const done = list.filter((t) => isDone(dept.id, t.id)).length;
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  const toggleTask = (deptId, taskId) => {
    setCompletion((prev) => {
      const next = { ...prev };
      const period = { ...(next[periodKey] || {}) };
      const dept = { ...(period[deptId] || {}) };
      if (dept[taskId]) delete dept[taskId]; else dept[taskId] = true;
      period[deptId] = dept;
      next[periodKey] = period;
      return next;
    });
  };

  const openDept = departments.find((d) => d.id === openDeptId) || null;

  const addTask = (deptId) => {
    const text = newTaskText.trim();
    if (!text) return;
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === deptId ? { ...d, [mode]: [...d[mode], { id: uid(), text }] } : d
      )
    );
    setNewTaskText("");
  };

  const deleteTask = (deptId, taskId) => {
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === deptId ? { ...d, [mode]: d[mode].filter((t) => t.id !== taskId) } : d
      )
    );
  };

  const saveEdit = (deptId, taskId) => {
    const text = editingText.trim();
    if (!text) { setEditingTaskId(null); return; }
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === deptId
          ? { ...d, [mode]: d[mode].map((t) => (t.id === taskId ? { ...t, text } : t)) }
          : d
      )
    );
    setEditingTaskId(null);
    setEditingText("");
  };

  const addDepartment = () => {
    const name = newDeptName.trim();
    if (!name) return;
    const id = `dept_${uid()}`;
    setDepartments((prev) => [
      ...prev,
      {
        id, name, icon: "✚",
        accent: ACCENTS[prev.length % ACCENTS.length],
        weekly: mkTasks(SAMPLE_NEW_WEEKLY),
        monthly: mkTasks(SAMPLE_NEW_MONTHLY),
      },
    ]);
    setNewDeptName("");
    setShowAddDept(false);
    setOpenDeptId(id);
  };

  return (
    <div className="cr-root">
      <style>{CSS}</style>

      {/* ---------- Header ---------- */}
      <header className="cr-header">
        <div className="cr-header-inner">
          <div className="cr-brand">
            <img
              src="https://creativerays.in/images/logo1.jpg"
              alt="Creative Rays"
              className="cr-logo"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
            <div>
              <h1 className="cr-title">Checklist</h1>
              <p className="cr-sub">Creative Rays · Departmental Tracker</p>
            </div>
          </div>

          <div className="cr-header-right">
            {/* Weekly / Monthly toggle */}
            <div className="cr-mode">
              <button className={isWeekly ? "active" : ""} onClick={() => { setMode("weekly"); setEditingTaskId(null); }}>Weekly</button>
              <button className={!isWeekly ? "active" : ""} onClick={() => { setMode("monthly"); setEditingTaskId(null); }}>Monthly</button>
            </div>

            {/* Period navigator (adapts to mode) */}
            <div className="cr-period">
              <button className="cr-week-btn" onClick={() => setSelectedDate(isWeekly ? addDays(selectedDate, -7) : addMonths(selectedDate, -1))} aria-label="Previous">
                <ChevronLeft size={18} />
              </button>
              <label className="cr-week-label">
                <Calendar size={15} />
                <span>{periodLabel}</span>
                {isWeekly ? (
                  <input type="date" className="cr-date-input"
                    value={isoDate(selectedDate)}
                    onChange={(e) => e.target.value && setSelectedDate(new Date(e.target.value))} />
                ) : (
                  <input type="month" className="cr-date-input"
                    value={monthKey(selectedDate)}
                    onChange={(e) => e.target.value && setSelectedDate(new Date(`${e.target.value}-01`))} />
                )}
              </label>
              <button className="cr-week-btn" onClick={() => setSelectedDate(isWeekly ? addDays(selectedDate, 7) : addMonths(selectedDate, 1))} aria-label="Next">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="cr-main">
        {!openDept ? (
          <>
            <div className="cr-toolbar">
              <div className="cr-search">
                <Search size={18} className="cr-search-icon" />
                <input placeholder="Search department…" value={query} onChange={(e) => setQuery(e.target.value)} />
                {query && <button className="cr-clear" onClick={() => setQuery("")}><X size={15} /></button>}
              </div>
              <button className="cr-add-dept" onClick={() => setShowAddDept(true)}>
                <Plus size={18} /> Add Department
              </button>
            </div>

            <div className="cr-grid">
              {filtered.map((d, i) => {
                const p = progress(d);
                return (
                  <button key={d.id} className="cr-card"
                    style={{ "--accent": d.accent, animationDelay: `${i * 60}ms` }}
                    onClick={() => setOpenDeptId(d.id)}>
                    <div className="cr-card-top">
                      <span className="cr-card-icon">{d.icon}</span>
                      {p.pct === 100 && p.total > 0 && <CheckCircle2 size={20} className="cr-done-badge" />}
                    </div>
                    <h3 className="cr-card-name">{d.name}</h3>
                    <p className="cr-card-meta">{p.done} of {p.total} done this {periodWord}</p>
                    <div className="cr-bar"><div className="cr-bar-fill" style={{ width: `${p.pct}%` }} /></div>
                    <span className="cr-pct">{p.pct}%</span>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div className="cr-empty">
                  <Building2 size={32} />
                  <p>No department matches “{query}”.</p>
                  <button className="cr-add-dept ghost" onClick={() => { setNewDeptName(query); setShowAddDept(true); }}>
                    <Plus size={16} /> Add “{query}”
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <DeptDetail
            dept={openDept}
            tasks={tasksOf(openDept)}
            progress={progress(openDept)}
            periodLabel={periodLabel}
            periodWord={periodWord}
            isWeekly={isWeekly}
            isDone={isDone}
            onBack={() => { setOpenDeptId(null); setEditingTaskId(null); }}
            onToggle={toggleTask}
            newTaskText={newTaskText} setNewTaskText={setNewTaskText} onAddTask={addTask}
            onDeleteTask={deleteTask}
            editingTaskId={editingTaskId} setEditingTaskId={setEditingTaskId}
            editingText={editingText} setEditingText={setEditingText} onSaveEdit={saveEdit}
          />
        )}
      </main>

      {showAddDept && (
        <div className="cr-overlay" onClick={() => setShowAddDept(false)}>
          <div className="cr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cr-modal-head">
              <h3>Add Department</h3>
              <button onClick={() => setShowAddDept(false)}><X size={18} /></button>
            </div>
            <p className="cr-modal-note">It’ll start with sample weekly &amp; monthly tasks you can edit.</p>
            <input autoFocus className="cr-modal-input" placeholder="e.g. Marketing & Social Media"
              value={newDeptName} onChange={(e) => setNewDeptName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addDepartment()} />
            <div className="cr-modal-actions">
              <button className="cr-btn-ghost" onClick={() => setShowAddDept(false)}>Cancel</button>
              <button className="cr-btn-solid" onClick={addDepartment}>Create</button>
            </div>
          </div>
        </div>
      )}

      <footer className="cr-footer">
        Prototype · runs in your browser, nothing is saved yet · Creative Rays Entertainment Solutions
      </footer>
    </div>
  );
}

function DeptDetail(props) {
  const {
    dept, tasks, progress, periodLabel, periodWord, isWeekly, isDone, onBack, onToggle,
    newTaskText, setNewTaskText, onAddTask, onDeleteTask,
    editingTaskId, setEditingTaskId, editingText, setEditingText, onSaveEdit,
  } = props;

  return (
    <div className="cr-detail" style={{ "--accent": dept.accent }}>
      <button className="cr-back" onClick={onBack}><ArrowLeft size={16} /> All departments</button>

      <div className="cr-detail-head">
        <div className="cr-detail-title">
          <span className="cr-card-icon big">{dept.icon}</span>
          <div>
            <h2>{dept.name}</h2>
            <p className="cr-detail-week">
              <span className="cr-tag">{isWeekly ? "Weekly" : "Monthly"}</span>
              {isWeekly ? "Week of " : ""}{periodLabel}
            </p>
          </div>
        </div>
        <div className="cr-detail-prog">
          <span className="cr-detail-pct">{progress.pct}%</span>
          <span className="cr-detail-count">{progress.done}/{progress.total} done</span>
        </div>
      </div>

      <div className="cr-bar big"><div className="cr-bar-fill" style={{ width: `${progress.pct}%` }} /></div>

      <ul className="cr-tasks">
        {tasks.map((t) => {
          const done = isDone(dept.id, t.id);
          const editing = editingTaskId === t.id;
          return (
            <li key={t.id} className={`cr-task ${done ? "done" : ""}`}>
              <button className="cr-check" onClick={() => onToggle(dept.id, t.id)} aria-label="Toggle">
                {done && <Check size={14} strokeWidth={3} />}
              </button>
              {editing ? (
                <input autoFocus className="cr-task-edit" value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") onSaveEdit(dept.id, t.id); if (e.key === "Escape") setEditingTaskId(null); }}
                  onBlur={() => onSaveEdit(dept.id, t.id)} />
              ) : (
                <span className="cr-task-text" onClick={() => onToggle(dept.id, t.id)}>{t.text}</span>
              )}
              <div className="cr-task-actions">
                {!editing && (
                  <button onClick={() => { setEditingTaskId(t.id); setEditingText(t.text); }} aria-label="Edit"><Pencil size={15} /></button>
                )}
                <button onClick={() => onDeleteTask(dept.id, t.id)} aria-label="Delete"><Trash2 size={15} /></button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="cr-add-task">
        <Plus size={16} />
        <input placeholder={`Add a task to this ${periodWord}’s checklist…`}
          value={newTaskText} onChange={(e) => setNewTaskText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAddTask(dept.id)} />
        <button className="cr-btn-solid sm" onClick={() => onAddTask(dept.id)}>Add</button>
      </div>
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');

.cr-root{
  --bg:#F4F1FC; --surface:#FFFFFF; --ink:#241C3D; --muted:#7A7398;
  --line:#E9E3F7; --primary:#6D4AE0; --primary-d:#5836C7; --lilac:#EFE9FD;
  min-height:100vh; background:
    radial-gradient(1200px 480px at 78% -10%, #E8DEFD 0%, rgba(232,222,253,0) 60%),
    radial-gradient(900px 420px at 8% 4%, #F0E7FF 0%, rgba(240,231,255,0) 55%),
    var(--bg);
  color:var(--ink); font-family:'DM Sans',sans-serif; -webkit-font-smoothing:antialiased;
}
.cr-root *{box-sizing:border-box;}
.cr-root input{font-family:inherit;}

.cr-header{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.72);
  backdrop-filter:blur(14px);border-bottom:1px solid var(--line);}
.cr-header-inner{max-width:1080px;margin:0 auto;padding:14px 22px;display:flex;
  align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;}
.cr-brand{display:flex;align-items:center;gap:14px;}
.cr-logo{height:42px;width:auto;border-radius:8px;object-fit:contain;background:#fff;padding:3px;}
.cr-title{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:22px;
  letter-spacing:-.02em;margin:0;line-height:1;}
.cr-sub{margin:3px 0 0;font-size:12.5px;color:var(--muted);letter-spacing:.01em;}

.cr-header-right{display:flex;align-items:center;gap:12px;flex-wrap:wrap;}
.cr-mode{display:inline-flex;background:var(--lilac);border:1px solid var(--line);
  border-radius:11px;padding:3px;gap:2px;}
.cr-mode button{border:none;background:none;font-family:inherit;font-weight:600;font-size:13px;
  color:var(--muted);padding:7px 16px;border-radius:8px;cursor:pointer;transition:.16s;}
.cr-mode button.active{background:#fff;color:var(--primary);box-shadow:0 2px 6px -2px rgba(72,46,150,.3);}

.cr-period{display:flex;align-items:center;gap:8px;}
.cr-week-btn{width:34px;height:34px;border:1px solid var(--line);background:#fff;
  border-radius:10px;display:grid;place-items:center;color:var(--primary);cursor:pointer;transition:.18s;}
.cr-week-btn:hover{background:var(--lilac);border-color:#D9CEF6;}
.cr-week-label{position:relative;display:flex;align-items:center;gap:7px;background:#fff;
  border:1px solid var(--line);border-radius:11px;padding:8px 14px;font-weight:600;
  font-size:13.5px;color:var(--ink);cursor:pointer;white-space:nowrap;}
.cr-week-label svg{color:var(--primary);}
.cr-date-input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;}

.cr-main{max-width:1080px;margin:0 auto;padding:26px 22px 10px;}

.cr-toolbar{display:flex;gap:12px;margin-bottom:22px;flex-wrap:wrap;}
.cr-search{flex:1;min-width:230px;position:relative;display:flex;align-items:center;}
.cr-search-icon{position:absolute;left:14px;color:var(--muted);}
.cr-search input{width:100%;padding:13px 14px 13px 42px;border:1px solid var(--line);
  border-radius:13px;background:#fff;font-size:14.5px;color:var(--ink);outline:none;transition:.18s;}
.cr-search input:focus{border-color:var(--primary);box-shadow:0 0 0 4px rgba(109,74,224,.12);}
.cr-search input::placeholder{color:#A79FC2;}
.cr-clear{position:absolute;right:10px;border:none;background:none;color:var(--muted);cursor:pointer;
  display:grid;place-items:center;padding:4px;border-radius:6px;}
.cr-clear:hover{background:var(--lilac);}

.cr-add-dept{display:flex;align-items:center;gap:7px;border:none;cursor:pointer;
  background:linear-gradient(135deg,var(--primary),#8B5CF6);color:#fff;font-weight:600;
  font-size:14px;padding:0 18px;border-radius:13px;box-shadow:0 8px 20px -8px rgba(109,74,224,.7);transition:.18s;}
.cr-add-dept:hover{transform:translateY(-1px);box-shadow:0 12px 26px -8px rgba(109,74,224,.75);}
.cr-add-dept.ghost{background:#fff;color:var(--primary);border:1px solid var(--line);box-shadow:none;padding:10px 16px;}

.cr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:16px;}
.cr-card{text-align:left;border:1px solid var(--line);background:var(--surface);
  border-radius:18px;padding:20px;cursor:pointer;position:relative;overflow:hidden;
  transition:transform .2s,box-shadow .2s,border-color .2s;opacity:0;animation:rise .5s ease forwards;}
.cr-card::before{content:"";position:absolute;top:0;left:0;right:0;height:4px;background:var(--accent);opacity:.85;}
.cr-card:hover{transform:translateY(-4px);box-shadow:0 18px 36px -16px rgba(72,46,150,.4);border-color:#D9CEF6;}
.cr-card-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;}
.cr-card-icon{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;
  font-size:20px;color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,#fff);font-weight:600;}
.cr-card-icon.big{width:50px;height:50px;font-size:24px;}
.cr-done-badge{color:#22A06B;}
.cr-card-name{font-family:'Bricolage Grotesque',sans-serif;font-weight:600;font-size:17px;margin:0 0 4px;letter-spacing:-.01em;}
.cr-card-meta{margin:0 0 14px;font-size:12.5px;color:var(--muted);}
.cr-bar{height:8px;background:var(--lilac);border-radius:99px;overflow:hidden;}
.cr-bar.big{height:11px;margin-bottom:22px;}
.cr-bar-fill{height:100%;background:linear-gradient(90deg,var(--accent),#A077F0);border-radius:99px;transition:width .5s cubic-bezier(.4,0,.2,1);}
.cr-pct{position:absolute;bottom:18px;right:20px;font-size:12px;font-weight:600;color:var(--muted);}

.cr-empty{grid-column:1/-1;text-align:center;padding:48px 20px;color:var(--muted);
  display:flex;flex-direction:column;align-items:center;gap:12px;}

.cr-detail{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:26px 26px 24px;animation:rise .4s ease;}
.cr-back{display:inline-flex;align-items:center;gap:6px;border:none;background:none;
  color:var(--primary);font-weight:600;font-size:13.5px;cursor:pointer;padding:0;margin-bottom:18px;}
.cr-back:hover{text-decoration:underline;}
.cr-detail-head{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:18px;}
.cr-detail-title{display:flex;align-items:center;gap:14px;}
.cr-detail-title h2{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:24px;margin:0;letter-spacing:-.02em;}
.cr-detail-week{margin:3px 0 0;font-size:13px;color:var(--muted);display:flex;align-items:center;gap:8px;}
.cr-tag{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;
  color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,#fff);padding:3px 9px;border-radius:7px;}
.cr-detail-prog{text-align:right;}
.cr-detail-pct{display:block;font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:30px;color:var(--accent);line-height:1;}
.cr-detail-count{font-size:12.5px;color:var(--muted);}

.cr-tasks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;}
.cr-task{display:flex;align-items:center;gap:13px;padding:13px 14px;border:1px solid var(--line);border-radius:13px;background:#FCFBFF;transition:.16s;}
.cr-task:hover{border-color:#D9CEF6;background:#fff;}
.cr-task.done{background:var(--lilac);border-color:#E2D7F8;}
.cr-task.done .cr-task-text{color:var(--muted);text-decoration:line-through;}
.cr-check{flex:none;width:24px;height:24px;border-radius:7px;border:2px solid #CFC4EC;background:#fff;
  cursor:pointer;display:grid;place-items:center;color:#fff;transition:.16s;}
.cr-task.done .cr-check{background:var(--accent);border-color:var(--accent);}
.cr-task-text{flex:1;font-size:14.5px;cursor:pointer;}
.cr-task-edit{flex:1;font-size:14.5px;padding:6px 9px;border:1px solid var(--primary);border-radius:8px;outline:none;}
.cr-task-actions{display:flex;gap:4px;opacity:0;transition:.16s;}
.cr-task:hover .cr-task-actions{opacity:1;}
.cr-task-actions button{border:none;background:none;color:var(--muted);cursor:pointer;padding:6px;border-radius:7px;display:grid;place-items:center;}
.cr-task-actions button:hover{background:#fff;color:var(--primary);}

.cr-add-task{display:flex;align-items:center;gap:9px;margin-top:16px;padding:6px 8px 6px 14px;border:1px dashed #CFC4EC;border-radius:13px;color:var(--muted);}
.cr-add-task input{flex:1;border:none;background:none;outline:none;font-size:14px;padding:8px 0;color:var(--ink);}
.cr-add-task input::placeholder{color:#A79FC2;}

.cr-btn-solid{background:linear-gradient(135deg,var(--primary),#8B5CF6);color:#fff;border:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:11px;cursor:pointer;transition:.18s;}
.cr-btn-solid.sm{padding:9px 16px;font-size:13.5px;}
.cr-btn-solid:hover{transform:translateY(-1px);}
.cr-btn-ghost{background:#fff;color:var(--muted);border:1px solid var(--line);font-weight:600;font-size:14px;padding:11px 18px;border-radius:11px;cursor:pointer;}
.cr-btn-ghost:hover{background:var(--lilac);}

.cr-overlay{position:fixed;inset:0;background:rgba(40,28,80,.32);backdrop-filter:blur(4px);display:grid;place-items:center;z-index:60;padding:20px;animation:fade .2s ease;}
.cr-modal{width:100%;max-width:420px;background:#fff;border-radius:20px;padding:24px;box-shadow:0 30px 70px -20px rgba(40,28,80,.5);animation:rise .26s ease;}
.cr-modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;}
.cr-modal-head h3{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:19px;margin:0;}
.cr-modal-head button{border:none;background:none;color:var(--muted);cursor:pointer;padding:4px;}
.cr-modal-note{font-size:13px;color:var(--muted);margin:0 0 16px;}
.cr-modal-input{width:100%;padding:13px 14px;border:1px solid var(--line);border-radius:12px;font-size:15px;outline:none;margin-bottom:18px;}
.cr-modal-input:focus{border-color:var(--primary);box-shadow:0 0 0 4px rgba(109,74,224,.12);}
.cr-modal-actions{display:flex;justify-content:flex-end;gap:10px;}

.cr-footer{max-width:1080px;margin:0 auto;padding:26px 22px 34px;text-align:center;font-size:12px;color:#9990B8;}

@keyframes rise{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
@keyframes fade{from{opacity:0;}to{opacity:1;}}

@media(max-width:620px){
  .cr-header-inner{flex-direction:column;align-items:stretch;}
  .cr-header-right{justify-content:space-between;}
  .cr-detail-pct{font-size:26px;}
}
`;
