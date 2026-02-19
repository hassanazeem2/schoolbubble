import React, { useMemo } from "react";
import { CourseClass, StatDetailType, StatDetailItem } from "../types";
import { BlobBackground } from "./BlobBackground";
import { getCompletedTasks, parseDueDate } from "../utils";

interface Props {
  type: StatDetailType;
  classes: CourseClass[];
  onBack: () => void;
  onGoToCourse: (cls: CourseClass) => void;
}

function gradeColor(g: number) {
  if (g <= 0) return "var(--text3)";
  if (g >= 90) return "#4ade80";
  if (g >= 80) return "#7dd3fc";
  if (g >= 70) return "#fbbf24";
  return "#f87171";
}

function gradeLabel(g: number) {
  if (g >= 90) return "Excellent";
  if (g >= 80) return "Good";
  if (g >= 70) return "Passing";
  if (g > 0)   return "Needs Work";
  return "No Grade";
}

export const StatDetail: React.FC<Props> = ({ type, classes, onBack, onGoToCourse }) => {

  const items: StatDetailItem[] = useMemo(() => {
    const all: StatDetailItem[] = classes.flatMap(cls =>
      cls.tasks.map(t => ({
        task: t,
        courseName: cls.name,
        courseColor: cls.color,
        courseEmoji: cls.emoji,
        courseId: cls.id,
      }))
    );

    const now = new Date();
    const in7 = new Date(now.getTime() + 7 * 86400000);

    switch (type) {
      case "missing":
        return all.filter(i => i.task.status === "overdue")
          .sort((a, b) => {
            const da = parseDueDate(a.task.dueDate);
            const db = parseDueDate(b.task.dueDate);
            if (!da || !db) return 0;
            return da.getTime() - db.getTime();
          });
      case "upcoming":
        return all.filter(i => {
          if (i.task.status !== "pending") return false;
          if (!i.task.dueDateRaw) return true;
          const d = new Date(i.task.dueDateRaw);
          return d >= now && d <= in7;
        }).sort((a, b) => {
          const da = a.task.dueDateRaw ? new Date(a.task.dueDateRaw).getTime() : 9999999999999;
          const db = b.task.dueDateRaw ? new Date(b.task.dueDateRaw).getTime() : 9999999999999;
          return da - db;
        });
      case "completed":
        return all.filter(i => i.task.status === "completed")
          .sort((a, b) => (b.task.pointsEarned || 0) - (a.task.pointsEarned || 0));
      default:
        return [];
    }
  }, [type, classes]);

  const config = {
    missing:   { title: "Missing & Overdue", emoji: "⚠️", accent: "#f87171", desc: "These need immediate attention" },
    upcoming:  { title: "Due This Week",     emoji: "📅", accent: "#fbbf24", desc: "Assignments due in the next 7 days" },
    completed: { title: "Completed Work",    emoji: "✅", accent: "#4ade80", desc: "Everything you've submitted" },
    courses:   { title: "All Courses",       emoji: "📚", accent: "#7dd3fc", desc: "" },
    grade:     { title: "Grade Overview",    emoji: "⭐", accent: "#fbbf24", desc: "" },
  }[type];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div className="fixed top-0 left-0 right-0 h-8 z-50" style={{ WebkitAppRegion: "drag" } as any} />
      <BlobBackground />
      <div style={{ position: "relative", zIndex: 1, maxWidth: 820, margin: "0 auto", padding: "36px 24px 64px" }}>

        {/* Back */}
        <button onClick={onBack}
          style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text3)", fontSize: "0.8rem", fontWeight: 800, marginBottom: 24, WebkitAppRegion: "no-drag" } as any}>
          ← Dashboard
        </button>

        {/* Header */}
        <div style={{ marginBottom: 28, animation: "popIn 0.4s cubic-bezier(0.22,1,0.36,1) both" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <span style={{ fontSize: "1.8rem" }}>{config.emoji}</span>
            <h1 style={{ fontFamily: "Fredoka One", fontSize: "1.8rem", color: "var(--text)", margin: 0, letterSpacing: "0.01em" }}>
              {config.title}
            </h1>
            <span style={{ fontSize: "0.7rem", fontWeight: 800, padding: "4px 12px", borderRadius: 999,
              background: `${config.accent}14`, border: `1px solid ${config.accent}28`, color: config.accent }}>
              {type === "courses" || type === "grade" ? `${classes.length} courses` : `${items.length} items`}
            </span>
          </div>
          {config.desc && <p style={{ color: "var(--text3)", fontSize: "0.82rem", fontWeight: 700, margin: 0 }}>{config.desc}</p>}
        </div>

        {/* ── COURSES view ── */}
        {type === "courses" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {classes.map((cls, i) => (
              <button key={cls.id} onClick={() => onGoToCourse(cls)}
                style={{ width: "100%", textAlign: "left", animation: `popIn 0.4s cubic-bezier(0.22,1,0.36,1) ${i * 0.04}s both` }}>
                <div className="card" style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 14,
                  borderLeft: `3px solid ${cls.color}`, transition: "all 0.2s" }}
                  onMouseEnter={e => { (e.currentTarget as any).style.background = "rgba(255,255,255,0.06)"; }}
                  onMouseLeave={e => { (e.currentTarget as any).style.background = "var(--card)"; }}>
                  <span style={{ fontSize: "1.4rem", flexShrink: 0 }}>{cls.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "var(--text)", marginBottom: 2 }}>{cls.name}</div>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text3)" }}>{cls.teacher} · {cls.courseCode}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "Fredoka One", fontSize: "1.2rem", color: gradeColor(cls.grade) }}>
                        {cls.grade > 0 ? `${cls.grade % 1 === 0 ? cls.grade : cls.grade.toFixed(1)}%` : "—"}
                      </div>
                      <div style={{ fontSize: "0.65rem", fontWeight: 800, color: gradeColor(cls.grade) }}>{cls.letterGrade}</div>
                    </div>
                    <div style={{ width: 1, height: 32, background: "var(--border)" }} />
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--text)" }}>
                        {getCompletedTasks(cls.tasks).length}/{cls.tasks.length}
                      </div>
                      <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text3)" }}>done</div>
                    </div>
                    <span style={{ color: "var(--text3)" }}>›</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ── GRADE view ── */}
        {type === "grade" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[...classes].sort((a, b) => b.grade - a.grade).map((cls, i) => {
              const gc = gradeColor(cls.grade);
              const pct = Math.min(cls.grade, 100);
              return (
                <button key={cls.id} onClick={() => onGoToCourse(cls)}
                  style={{ width: "100%", textAlign: "left", animation: `popIn 0.4s cubic-bezier(0.22,1,0.36,1) ${i * 0.04}s both` }}>
                  <div className="card" style={{ padding: "16px 18px", transition: "all 0.2s" }}
                    onMouseEnter={e => { (e.currentTarget as any).style.background = "rgba(255,255,255,0.06)"; }}
                    onMouseLeave={e => { (e.currentTarget as any).style.background = "var(--card)"; }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
                      <span style={{ fontSize: "1.3rem" }}>{cls.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--text)" }}>{cls.name}</div>
                        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text3)" }}>{cls.teacher}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontFamily: "Fredoka One", fontSize: "1.4rem", color: gc }}>
                          {cls.grade > 0 ? `${cls.grade % 1 === 0 ? cls.grade : cls.grade.toFixed(1)}%` : "—"}
                        </div>
                        <div style={{ fontSize: "0.65rem", fontWeight: 800, color: gc }}>
                          {cls.letterGrade} · {gradeLabel(cls.grade)}
                        </div>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 999, height: 5, overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 999, background: gc, width: `${pct}%`,
                        boxShadow: `0 0 8px ${gc}70`, transition: "width 0.8s cubic-bezier(0.22,1,0.36,1)" }} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* ── TASK LIST views (missing / upcoming / completed) ── */}
        {(type === "missing" || type === "upcoming" || type === "completed") && (
          <>
            {items.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: "3rem", marginBottom: 12 }}>
                  {type === "missing" ? "🎉" : type === "upcoming" ? "😌" : "🤔"}
                </div>
                <p style={{ fontFamily: "Fredoka One", fontSize: "1.2rem", color: "var(--text3)" }}>
                  {type === "missing" ? "Nothing overdue! Great work!" :
                   type === "upcoming" ? "Nothing due this week!" :
                   "No completed assignments yet"}
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {/* Group by course */}
                {groupByCourse(items).map(({ courseName, courseColor, courseEmoji, courseId, tasks: groupTasks }, gi) => (
                  <div key={courseId} style={{ animation: `popIn 0.4s cubic-bezier(0.22,1,0.36,1) ${gi * 0.05}s both` }}>
                    {/* Course header */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, marginTop: gi > 0 ? 14 : 0 }}>
                      <span style={{ fontSize: "1rem" }}>{courseEmoji}</span>
                      <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--text2)" }}>{courseName}</span>
                      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
                      <span style={{ fontSize: "0.65rem", fontWeight: 800, padding: "2px 8px", borderRadius: 999,
                        background: `${courseColor}12`, color: courseColor, border: `1px solid ${courseColor}25` }}>
                        {groupTasks.length}
                      </span>
                    </div>
                    {/* Task rows */}
                    {groupTasks.map(item => (
                      <TaskRow key={item.task.id} item={item} type={type} onCourseClick={() => {
                        const cls = classes.find(c => c.id === item.courseId);
                        if (cls) onGoToCourse(cls);
                      }} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ── Task row ──────────────────────────────────────────────────────────────────
const TaskRow: React.FC<{ item: StatDetailItem; type: StatDetailType; onCourseClick: () => void }> = ({ item, type }) => {
  const { task, courseColor } = item;
  const statusCfgMap: Record<string, {accent:string;bg:string;label:string}> = {
    completed: { accent: "#4ade80", bg: "rgba(74,222,128,0.06)", label: "Done" },
    pending:   { accent: "#fbbf24", bg: "rgba(251,191,36,0.06)", label: "Pending" },
    overdue:   { accent: "#f87171", bg: "rgba(248,113,133,0.07)", label: "Overdue" },
  };
  const statusCfg = statusCfgMap[task.status] ?? statusCfgMap["pending"];

  const typeIcon = { assignment: "📝", quiz: "✏️", project: "🎨", exam: "📋", reading: "📖", discussion: "💬", lab: "🔬" }[task.type] || "📝";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: "0.85rem",
      background: statusCfg.bg, border: `1px solid ${statusCfg.accent}1a`,
      borderLeft: `3px solid ${courseColor}`, marginBottom: 5 }}>
      <span style={{ fontSize: "0.9rem", flexShrink: 0 }}>{typeIcon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "0.83rem", fontWeight: 800, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {task.name}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
          <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)" }}>Due {task.dueDate}</span>
          {task.category && <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)" }}>· {task.category}</span>}
        </div>
      </div>
      {/* Score */}
      {task.status === "completed" && task.pointsEarned != null && task.points && (
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#4ade80" }}>
            {task.pointsEarned}/{task.points}
          </div>
          <div style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--text3)" }}>
            {Math.round((task.pointsEarned / task.points) * 100)}%
          </div>
        </div>
      )}
      {task.points && task.status !== "completed" && (
        <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--text3)", flexShrink: 0 }}>{task.points}pts</div>
      )}
      <span style={{ fontSize: "0.62rem", fontWeight: 800, padding: "2px 8px", borderRadius: 999,
        background: `${statusCfg.accent}12`, border: `1px solid ${statusCfg.accent}28`, color: statusCfg.accent, flexShrink: 0 }}>
        {statusCfg.label}
      </span>
    </div>
  );
};

// ── Group by course helper ────────────────────────────────────────────────────
function groupByCourse(items: StatDetailItem[]) {
  const map = new Map<string, { courseName: string; courseColor: string; courseEmoji: string; courseId: string; tasks: StatDetailItem[] }>();
  items.forEach(item => {
    const key = item.courseId;
    if (!map.has(key)) map.set(key, { courseName: item.courseName, courseColor: item.courseColor, courseEmoji: item.courseEmoji, courseId: item.courseId, tasks: [] });
    map.get(key)!.tasks.push(item);
  });
  return Array.from(map.values());
}
