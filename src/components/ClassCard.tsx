import React from "react";
import { CourseClass } from "../types";
import { getProgressPercent, getCompletedTasks, getPendingTasks, getOverdueTasks } from "../utils";

function gradeColor(g: number) {
  if (g <= 0)  return "var(--text3)";
  if (g >= 90) return "#4ade80";
  if (g >= 80) return "#7dd3fc";
  if (g >= 70) return "#fbbf24";
  return "#f87171";
}

interface Props { cls: CourseClass; onClick: () => void; delay?: number; }

export const ClassCard: React.FC<Props> = ({ cls, onClick, delay = 0 }) => {
  const [hov, setHov] = React.useState(false);
  const pct     = getProgressPercent(cls.tasks);
  const done    = getCompletedTasks(cls.tasks).length;
  const pending = getPendingTasks(cls.tasks).length;
  const overdue = getOverdueTasks(cls.tasks).length;
  const gc      = gradeColor(cls.grade);
  const gd      = cls.grade > 0 ? (cls.grade % 1 === 0 ? `${cls.grade}` : cls.grade.toFixed(2)) : "—";

  // Platform badge
  const platformBadge =
    cls.platform === "utsa"     ? { label: "UTSA",      color: "#f97316" } :
    cls.platform === "uh"       ? { label: "UH",         color: "#ef4444" } :
    cls.platform === "lonestar" ? { label: "D2L",        color: "#06b6d4" } :
    null;

  return (
    <div onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: hov ? "rgba(255,255,255,0.058)" : "var(--card)",
        border: `1px solid ${hov ? cls.color + "30" : "var(--border)"}`,
        borderRadius: "1.4rem", padding: "20px", cursor: "pointer",
        position: "relative", overflow: "hidden",
        animation: `popIn 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
        transition: "all 0.25s cubic-bezier(0.22,1,0.36,1)",
        transform: hov ? "translateY(-4px)" : "none",
        boxShadow: hov ? `0 18px 40px rgba(0,0,0,0.45), 0 0 0 1px ${cls.color}18` : "none" }}>

      {/* Top accent */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, borderRadius: "1.4rem 1.4rem 0 0",
        background: `linear-gradient(90deg,transparent,${cls.color},transparent)` }} />
      {/* Corner glow */}
      <div style={{ position: "absolute", top: -24, right: -24, width: 80, height: 80, borderRadius: "50%",
        background: cls.color, opacity: hov ? 0.09 : 0.05, filter: "blur(20px)", pointerEvents: "none", transition: "opacity 0.3s" }} />

      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: "0.8rem", background: `${cls.color}14`,
            border: `1px solid ${cls.color}28`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem", flexShrink: 0 }}>
            {cls.emoji}
          </div>
          {platformBadge && (
            <span style={{ fontSize: "0.6rem", fontWeight: 800, padding: "2px 7px", borderRadius: 999,
              background: `${platformBadge.color}14`, border: `1px solid ${platformBadge.color}28`,
              color: platformBadge.color, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {platformBadge.label}
            </span>
          )}
        </div>
        {/* Grade */}
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "Fredoka One", fontSize: gd.length > 5 ? "1.3rem" : "1.6rem", color: gc,
            lineHeight: 1, letterSpacing: "0.01em", textShadow: hov ? `0 0 16px ${gc}50` : "none", transition: "text-shadow 0.3s" }}>
            {gd}{cls.grade > 0 && <span style={{ fontSize: "0.6em", opacity: 0.75 }}>%</span>}
          </div>
          <div style={{ fontSize: "0.7rem", fontWeight: 900, color: gc, marginTop: 2 }}>{cls.letterGrade}</div>
        </div>
      </div>

      {/* Course name & teacher */}
      <div style={{ marginBottom: 12 }}>
        <h3 style={{ fontFamily: "Fredoka One", fontSize: "1rem", color: "var(--text)", margin: "0 0 3px", letterSpacing: "0.01em", lineHeight: 1.3 }}>
          {cls.name}
        </h3>
        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text3)", marginBottom: 1 }}>
          👤 {cls.teacher}
        </div>
        {cls.courseCode && (
          <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text3)", opacity: 0.7 }}>{cls.courseCode}</div>
        )}
      </div>

      {/* Progress section */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: "0.62rem", fontWeight: 800, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.07em" }}>
            Progress
          </span>
          <span style={{ fontSize: "0.65rem", fontWeight: 800, color: "var(--text2)" }}>{done}/{cls.tasks.length} tasks · {pct}%</span>
        </div>
        <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 999, height: 5, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 999, background: cls.color, width: `${pct}%`,
            transition: "width 0.9s cubic-bezier(0.22,1,0.36,1)", boxShadow: `0 0 8px ${cls.color}70` }} />
        </div>
      </div>

      {/* Status chips */}
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
        {done > 0 && <Chip label={`✅ ${done} done`} color="#4ade80" />}
        {pending > 0 && <Chip label={`⏳ ${pending} pending`} color="#fbbf24" />}
        {overdue > 0 && <Chip label={`⚠️ ${overdue} overdue`} color="#f87171" pulse />}
      </div>

      {hov && (
        <div style={{ position: "absolute", bottom: 14, right: 16, fontSize: "0.7rem", fontWeight: 800, color: cls.color }}>
          View Details →
        </div>
      )}
    </div>
  );
};

const Chip: React.FC<{ label: string; color: string; pulse?: boolean }> = ({ label, color, pulse }) => (
  <span style={{ fontSize: "0.65rem", fontWeight: 800, padding: "3px 9px", borderRadius: 999,
    background: `${color}10`, border: `1px solid ${color}22`, color,
    animation: pulse ? "pulse 2s infinite" : undefined }}>
    {label}
  </span>
);
