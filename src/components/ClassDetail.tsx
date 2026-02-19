import React, { useState } from "react";
import { CourseClass } from "../types";
import { BlobBackground } from "./BlobBackground";
import { getProgressPercent, getCompletedTasks, getPendingTasks, getOverdueTasks, groupTasksByWeek } from "../utils";

type View = "weeks" | "all"; type Filter = "all" | "completed" | "pending" | "overdue";

function gradeColor(g: number) {
  if (g <= 0) return "var(--text3)";
  if (g >= 90) return "#4ade80"; if (g >= 80) return "#7dd3fc"; if (g >= 70) return "#fbbf24"; return "#f87171";
}

const TYPE_ICON: Record<string, string> = { assignment:"📝", quiz:"✏️", project:"🎨", exam:"📋", reading:"📖", discussion:"💬", lab:"🔬" };

interface Props { cls: CourseClass; onBack: () => void; }

export const ClassDetail: React.FC<Props> = ({ cls, onBack }) => {
  const [view, setView]     = useState<View>("weeks");
  const [filter, setFilter] = useState<Filter>("all");
  const pct = getProgressPercent(cls.tasks);
  const gc  = gradeColor(cls.grade);
  const gd  = cls.grade > 0 ? (cls.grade % 1 === 0 ? `${cls.grade}` : cls.grade.toFixed(2)) : "—";

  const counts = {
    all: cls.tasks.length,
    completed: getCompletedTasks(cls.tasks).length,
    pending: getPendingTasks(cls.tasks).length,
    overdue: getOverdueTasks(cls.tasks).length,
  };
  const tabs: [Filter, string, string][] = [
    ["all",       `All (${counts.all})`,                 "var(--text2)"],
    ["completed", `✅ Done (${counts.completed})`,        "#4ade80"],
    ["pending",   `⏳ Pending (${counts.pending})`,       "#fbbf24"],
    ["overdue",   `⚠️ Overdue (${counts.overdue})`,       "#f87171"],
  ];

  const filtered = cls.tasks.filter(t => filter === "all" || t.status === filter);
  const weeks    = groupTasksByWeek(filtered);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div className="fixed top-0 left-0 right-0 h-8 z-50" style={{ WebkitAppRegion: "drag" } as any} />
      <BlobBackground />

      {/* ── Hero band ── */}
      <div style={{ position: "relative", paddingTop: 36, paddingBottom: 36, borderBottom: "1px solid var(--border)" }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 25% 0%,${cls.color}0d 0%,transparent 65%)` }} />
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "0 24px", position: "relative", zIndex: 1 }}>

          <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--text3)", fontSize: "0.78rem", fontWeight: 800, marginBottom: 20, WebkitAppRegion: "no-drag" } as any}>
            ← Dashboard
          </button>

          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <div style={{ width: 52, height: 52, borderRadius: "1.1rem", background: `${cls.color}14`, border: `1px solid ${cls.color}28`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", flexShrink: 0 }}>
              {cls.emoji}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ fontFamily: "Fredoka One", fontSize: "1.5rem", color: "var(--text)", margin: "0 0 4px", letterSpacing: "0.01em" }}>
                {cls.name}
              </h1>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text3)" }}>👤 {cls.teacher}</div>
              {cls.courseCode && <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text3)", marginTop: 2, opacity: 0.7 }}>{cls.courseCode} · {cls.term}</div>}
            </div>

            {/* Grade bubble */}
            <div style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${gc}20`, borderRadius: "1.1rem", padding: "12px 18px", textAlign: "center", flexShrink: 0 }}>
              <div style={{ fontFamily: "Fredoka One", fontSize: gd.length > 5 ? "1.5rem" : "1.8rem", color: gc, lineHeight: 1, textShadow: `0 0 16px ${gc}50` }}>
                {gd}{cls.grade > 0 && <span style={{ fontSize: "0.55em", opacity: 0.75 }}>%</span>}
              </div>
              <div style={{ fontSize: "0.72rem", fontWeight: 900, color: gc, marginTop: 4 }}>{cls.letterGrade}</div>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
              <span style={{ fontSize: "0.62rem", fontWeight: 800, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Assignment Progress
              </span>
              <span style={{ fontSize: "0.65rem", fontWeight: 800, color: "var(--text2)" }}>
                {counts.completed}/{cls.tasks.length} complete · {pct}%
              </span>
            </div>
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 999, height: 7, overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: 999, background: cls.color, width: `${pct}%`,
                transition: "width 1s cubic-bezier(0.22,1,0.36,1)", boxShadow: `0 0 10px ${cls.color}80` }} />
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
              {[["#4ade80", counts.completed, "done"], ["#fbbf24", counts.pending, "pending"], ["#f87171", counts.overdue, "overdue"]].map(([c, n, l]) =>
                n > 0 && (
                  <div key={l as string} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: c as string }} />
                    <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text3)" }}>{n} {l}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "22px 24px 64px" }}>

        {/* Announcements */}
        {cls.announcements && cls.announcements.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <SectionLabel icon="📢" label="Announcements" />
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {cls.announcements.slice(0, 2).map(a => (
                <div key={a.id} className="card-sm" style={{ padding: "12px 16px", borderLeft: `3px solid ${cls.color}` }}>
                  <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--text)", marginBottom: 3 }}>{a.title}</div>
                  {a.body && <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text3)", lineHeight: 1.5 }}>{a.body.slice(0, 180)}{a.body.length > 180 ? "…" : ""}</div>}
                  <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text3)", marginTop: 5, opacity: 0.7 }}>
                    {a.author} · {new Date(a.postedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
          {/* View toggle */}
          <div className="card-sm" style={{ padding: "3px", display: "flex", gap: 2, marginRight: 4 }}>
            {(["weeks", "all"] as View[]).map(v => (
              <button key={v} onClick={() => setView(v)}
                style={{ padding: "6px 13px", borderRadius: "0.6rem", fontSize: "0.72rem", fontWeight: 800, transition: "all 0.18s",
                  background: view === v ? `${cls.color}15` : "transparent",
                  color: view === v ? cls.color : "var(--text3)",
                  border: `1px solid ${view === v ? cls.color + "28" : "transparent"}` }}>
                {v === "weeks" ? "📅 By Week" : "📋 All"}
              </button>
            ))}
          </div>
          {/* Filter tabs */}
          {tabs.map(([id, label, color]) => (
            <button key={id} onClick={() => setFilter(id)}
              style={{ padding: "6px 12px", borderRadius: "0.7rem", fontSize: "0.72rem", fontWeight: 800, transition: "all 0.18s",
                background: filter === id ? `${color}12` : "var(--card)",
                color: filter === id ? color : "var(--text3)",
                border: `1px solid ${filter === id ? color + "28" : "var(--border)"}`,
                transform: filter === id ? "scale(1.04)" : "none" }}>
              {label}
            </button>
          ))}
        </div>

        {/* Tasks */}
        {view === "weeks" ? (
          weeks.length === 0 ? <EmptyState /> :
          weeks.map((group, gi) => (
            <div key={group.label} style={{ marginBottom: 22, animation: `popIn 0.4s cubic-bezier(0.22,1,0.36,1) ${gi * 0.06}s both` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 9 }}>
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: group.isPast ? "var(--text3)" : "var(--text2)", letterSpacing: "0.04em" }}>
                  {group.label}
                </span>
                <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
                <WeekPill tasks={group.tasks} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {group.tasks.map(t => <TaskRow key={t.id} task={t} color={cls.color} />)}
              </div>
            </div>
          ))
        ) : (
          filtered.length === 0 ? <EmptyState /> :
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {filtered.map(t => <TaskRow key={t.id} task={t} color={cls.color} />)}
          </div>
        )}
      </div>
    </div>
  );
};

const STATUS_CFG: Record<string, { c:string; bg:string; border:string; label:string; dim:boolean }> = {
  completed: { c: "#4ade80", bg: "rgba(74,222,128,0.06)",  border: "rgba(74,222,128,0.15)",  label: "Done",    dim: true  },
  pending:   { c: "#fbbf24", bg: "rgba(251,191,36,0.06)",  border: "rgba(251,191,36,0.15)",  label: "Due",     dim: false },
  overdue:   { c: "#f87171", bg: "rgba(248,113,133,0.07)", border: "rgba(248,113,133,0.2)",  label: "Overdue", dim: false },
};

const TaskRow: React.FC<{ task: any; color: string }> = ({ task, color }) => {
  const cfg = STATUS_CFG[task.status as string] ?? STATUS_CFG["pending"];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: "0.85rem",
      background: cfg.bg, border: `1px solid ${cfg.border}`, borderLeft: `3px solid ${color}` }}>
      <span style={{ fontSize: "0.9rem", flexShrink: 0 }}>{TYPE_ICON[task.type] || "📝"}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "0.82rem", fontWeight: 800, color: cfg.dim ? "var(--text3)" : "var(--text)",
          textDecoration: cfg.dim ? "line-through" : "none", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {task.name}
        </div>
        {task.category && <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text3)", marginTop: 1 }}>{task.category}</div>}
      </div>
      {task.points && (
        <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--text3)", flexShrink: 0 }}>
          {task.status === "completed" && task.pointsEarned != null ? `${task.pointsEarned}/${task.points}` : `${task.points}pts`}
        </span>
      )}
      <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)", flexShrink: 0 }}>{task.dueDate}</span>
      <span style={{ fontSize: "0.62rem", fontWeight: 800, padding: "2px 8px", borderRadius: 999,
        background: `${cfg.c}12`, border: `1px solid ${cfg.c}25`, color: cfg.c, flexShrink: 0 }}>
        {cfg.label}
      </span>
    </div>
  );
};

const WeekPill: React.FC<{ tasks: any[] }> = ({ tasks }) => {
  const done = tasks.filter(t => t.status === "completed").length;
  const ov   = tasks.filter(t => t.status === "overdue").length;
  const c    = done === tasks.length ? "#4ade80" : ov > 0 ? "#f87171" : "#fbbf24";
  return (
    <span style={{ fontSize: "0.62rem", fontWeight: 800, padding: "2px 9px", borderRadius: 999,
      background: `${c}10`, border: `1px solid ${c}20`, color: c }}>
      {done}/{tasks.length}{ov > 0 ? ` · ${ov} late` : ""}
    </span>
  );
};

const SectionLabel: React.FC<{ icon: string; label: string }> = ({ icon, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
    <span>{icon}</span>
    <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</span>
    <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
  </div>
);

const EmptyState = () => (
  <div style={{ textAlign: "center", padding: "48px 0" }}>
    <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>🎉</div>
    <p style={{ fontFamily: "Fredoka One", fontSize: "1.1rem", color: "var(--text3)" }}>Nothing here!</p>
  </div>
);
