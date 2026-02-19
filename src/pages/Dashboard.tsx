import React, { useState, useMemo } from "react";
import { CourseClass, UserProfile, StatDetailType } from "../types";
import { ClassCard } from "../components/ClassCard";
import { BlobBackground } from "../components/BlobBackground";
import { getCompletedTasks, getOverdueTasks, getPendingTasks, estimateGPA, getStreakDays } from "../utils";

interface Props {
  classes: CourseClass[];
  user: UserProfile;
  onSelectClass: (c: CourseClass) => void;
  onOpenStat: (t: StatDetailType) => void;
  onLogout: () => void;
}
type Sort = "grade-desc" | "progress" | "name";

function gradeColor(g: number) {
  if (g <= 0)  return "var(--text3)";
  if (g >= 90) return "#4ade80";
  if (g >= 80) return "#7dd3fc";
  if (g >= 70) return "#fbbf24";
  return "#f87171";
}

export const Dashboard: React.FC<Props> = ({ classes, user, onSelectClass, onOpenStat, onLogout }) => {
  const [sort, setSort]     = useState<Sort>("grade-desc");
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<"all" | "utsa" | "uh" | "lonestar" | "demo">("all");

  const all          = useMemo(() => classes.flatMap(c => c.tasks), [classes]);
  const totalDone    = getCompletedTasks(all).length;
  const totalOverdue = getOverdueTasks(all).length;
  const totalPending = getPendingTasks(all).length;
  const validGrades  = classes.filter(c => c.grade > 0);
  const avg          = validGrades.length > 0 ? validGrades.reduce((s, c) => s + c.grade, 0) / validGrades.length : 0;
  const avgDisplay   = avg > 0 ? `${avg % 1 === 0 ? Math.round(avg) : avg.toFixed(1)}%` : "—";
  const gpa          = avg > 0 ? estimateGPA(avg) : "—";
  const streak       = getStreakDays(all);

  const now  = new Date();
  const in7  = new Date(now.getTime() + 7 * 86400000);
  const upcoming = all.filter(t => {
    if (t.status !== "pending" || !t.dueDateRaw) return false;
    const d = new Date(t.dueDateRaw);
    return d >= now && d <= in7;
  });

  const platforms = useMemo(() => Array.from(new Set(classes.map(c => c.platform || "demo"))), [classes]);
  const hasMixed  = platforms.length > 1;

  const sorted = useMemo(() => {
    return [...classes]
      .filter(c => {
        const q = search.toLowerCase();
        const matchSearch = c.name.toLowerCase().includes(q) || c.teacher.toLowerCase().includes(q) || (c.courseCode || "").toLowerCase().includes(q);
        const matchPlatform = platformFilter === "all" || c.platform === platformFilter;
        return matchSearch && matchPlatform;
      })
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "grade-desc") return b.grade - a.grade;
        const pa = getCompletedTasks(a.tasks).length / Math.max(a.tasks.length, 1);
        const pb = getCompletedTasks(b.tasks).length / Math.max(b.tasks.length, 1);
        return pb - pa;
      });
  }, [classes, search, platformFilter, sort]);

  // Best and struggling courses
  const bestCourse     = validGrades.length > 0 ? validGrades.reduce((a, b) => a.grade > b.grade ? a : b) : null;
  const strugglingCourse = validGrades.length > 0 ? validGrades.reduce((a, b) => a.grade < b.grade ? a : b) : null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div className="fixed top-0 left-0 right-0 h-8 z-50" style={{ WebkitAppRegion: "drag" } as any} />
      <BlobBackground />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto", padding: "32px 24px 72px" }}>

        {/* ─────────────────────────────────────────
            TOP BAR
        ───────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}
          className="notdrag" >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: "1.5rem", animation: "float 4s ease-in-out infinite", display: "inline-block" }}>🫧</span>
            <div>
              <div style={{ fontFamily: "Fredoka One", fontSize: "1.15rem", color: "var(--text)", letterSpacing: "0.01em", lineHeight: 1 }}>SchoolBubble</div>
              <div style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--text3)", marginTop: 1 }}>{user.year}</div>
            </div>
          </div>

          {/* Right side */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, WebkitAppRegion: "no-drag" } as any}>
            {/* Streak badge */}
            {streak > 2 && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 999,
                background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.22)" }}>
                <span style={{ fontSize: "0.9rem" }}>🔥</span>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#fbbf24" }}>{streak} day streak</span>
              </div>
            )}
            {/* Platform badges */}
            {hasMixed && platforms.map(p => (
              <span key={p} style={{ fontSize: "0.62rem", fontWeight: 800, padding: "3px 9px", borderRadius: 999,
                background: p === "utsa" ? "rgba(249,115,22,0.1)" : p === "uh" ? "rgba(220,38,38,0.1)" : p === "lonestar" ? "rgba(6,182,212,0.1)" : "rgba(139,92,246,0.1)",
                color: p === "utsa" ? "#fb923c" : p === "uh" ? "#f87171" : p === "lonestar" ? "#22d3ee" : "#a78bfa",
                border: `1px solid ${p === "utsa" ? "rgba(249,115,22,0.22)" : p === "uh" ? "rgba(220,38,38,0.22)" : p === "lonestar" ? "rgba(6,182,212,0.22)" : "rgba(139,92,246,0.22)"}`,
                textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>
                {p === "utsa" ? "UTSA" : p === "uh" ? "UH" : p === "lonestar" ? "Lone Star" : "Demo"}
              </span>
            ))}
            {/* Avatar */}
            <div className="card" style={{ borderRadius: "1rem", padding: "7px 13px", display: "flex", alignItems: "center", gap: 10 }}>
              {user.avatarUrl
                ? <img src={user.avatarUrl} style={{ width: 28, height: 28, borderRadius: "0.55rem", objectFit: "cover" }} alt="" />
                : <div style={{ width: 28, height: 28, borderRadius: "0.55rem", display: "flex", alignItems: "center", justifyContent: "center",
                    background: user.platform === "utsa" ? "linear-gradient(135deg,#f97316,#ea580c)" : user.platform === "uh" ? "linear-gradient(135deg,#dc2626,#b91c1c)" : user.platform === "lonestar" ? "linear-gradient(135deg,#06b6d4,#0284c7)" : "linear-gradient(135deg,#8b5cf6,#ec4899)",
                    fontWeight: 900, color: "#fff", fontSize: "0.68rem" }}>
                    {user.avatarInitials}
                  </div>
              }
              <div>
                <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--text)", lineHeight: 1 }}>{user.name.split(" ")[0]}</div>
                <div style={{ fontSize: "0.6rem", fontWeight: 700, color: "var(--text3)", marginTop: 2 }}>{user.school}</div>
              </div>
              <button onClick={onLogout} title="Sign out" style={{ color: "var(--text3)", fontSize: "0.85rem", marginLeft: 4, cursor: "pointer", background: "none", border: "none" }}>⏻</button>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────
            STAT CARDS (clickable)
        ───────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 14 }}>
          <StatCard emoji="📚" value={String(classes.length)} label="Courses" sub={`${hasMixed ? platforms.length + " schools" : "1 school"}`}
            accent="#7dd3fc" onClick={() => onOpenStat("courses")} delay={0} />
          <StatCard emoji="⭐" value={avgDisplay} label="Avg Grade" sub={`Est. GPA ${gpa}`}
            accent={gradeColor(avg)} onClick={() => onOpenStat("grade")} delay={0.05} />
          <StatCard emoji="✅" value={String(totalDone)} label="Completed" sub={`${all.length} total tasks`}
            accent="#4ade80" onClick={() => onOpenStat("completed")} delay={0.1} />
          <StatCard emoji={totalOverdue > 0 ? "⚠️" : "📅"} value={String(totalOverdue > 0 ? totalOverdue : totalPending)}
            label={totalOverdue > 0 ? "Overdue" : "Pending"}
            sub={totalOverdue > 0 ? "Needs attention!" : `${upcoming.length} due this week`}
            accent={totalOverdue > 0 ? "#f87171" : "#fbbf24"} pulse={totalOverdue > 0}
            onClick={() => onOpenStat(totalOverdue > 0 ? "missing" : "upcoming")} delay={0.15} />
        </div>

        {/* ─────────────────────────────────────────
            INSIGHT STRIP (best/struggling + upcoming)
        ───────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: upcoming.length > 0 ? "1fr 1fr" : "1fr 1fr", gap: 10, marginBottom: 18, animation: "popIn 0.5s cubic-bezier(0.22,1,0.36,1) 0.2s both" }}>
          {/* Upcoming strip */}
          {upcoming.length > 0 && (
            <button onClick={() => onOpenStat("upcoming")} style={{ textAlign: "left" }}>
              <div className="card" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10,
                borderColor: "rgba(251,191,36,0.2)", background: "rgba(251,191,36,0.05)",
                transition: "all 0.2s" }}
                onMouseEnter={e => { (e.currentTarget as any).style.background = "rgba(251,191,36,0.09)"; }}
                onMouseLeave={e => { (e.currentTarget as any).style.background = "rgba(251,191,36,0.05)"; }}>
                <span style={{ fontSize: "1.2rem" }}>⚡</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#fbbf24" }}>
                    {upcoming.length} due this week
                  </div>
                  <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)", marginTop: 1 }}>
                    Next: {upcoming[0]?.name?.slice(0, 35)}{upcoming[0]?.name?.length > 35 ? "…" : ""}
                  </div>
                </div>
                <span style={{ color: "var(--text3)", fontSize: "0.75rem", fontWeight: 700 }}>View →</span>
              </div>
            </button>
          )}
          {/* Missing work strip */}
          {totalOverdue > 0 && (
            <button onClick={() => onOpenStat("missing")} style={{ textAlign: "left" }}>
              <div className="card" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10,
                borderColor: "rgba(248,113,133,0.2)", background: "rgba(248,113,133,0.05)",
                transition: "all 0.2s" }}
                onMouseEnter={e => { (e.currentTarget as any).style.background = "rgba(248,113,133,0.09)"; }}
                onMouseLeave={e => { (e.currentTarget as any).style.background = "rgba(248,113,133,0.05)"; }}>
                <span style={{ fontSize: "1.2rem", animation: "pulse 2s infinite" }}>🚨</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#f87171" }}>
                    {totalOverdue} missing assignment{totalOverdue > 1 ? "s" : ""}
                  </div>
                  <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)", marginTop: 1 }}>
                    Tap to see what needs attention
                  </div>
                </div>
                <span style={{ color: "var(--text3)", fontSize: "0.75rem", fontWeight: 700 }}>View →</span>
              </div>
            </button>
          )}
          {/* Best course */}
          {bestCourse && (
            <button onClick={() => onSelectClass(bestCourse)} style={{ textAlign: "left" }}>
              <div className="card" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10,
                borderColor: "rgba(74,222,128,0.15)", background: "rgba(74,222,128,0.04)",
                transition: "all 0.2s" }}
                onMouseEnter={e => { (e.currentTarget as any).style.background = "rgba(74,222,128,0.08)"; }}
                onMouseLeave={e => { (e.currentTarget as any).style.background = "rgba(74,222,128,0.04)"; }}>
                <span style={{ fontSize: "1.2rem" }}>🏆</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#4ade80" }}>
                    Best: {bestCourse.name.split(" ").slice(0, 3).join(" ")}
                  </div>
                  <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)", marginTop: 1 }}>
                    {bestCourse.grade.toFixed(1)}% · {bestCourse.letterGrade}
                  </div>
                </div>
                <span style={{ color: "var(--text3)", fontSize: "0.75rem", fontWeight: 700 }}>Open →</span>
              </div>
            </button>
          )}
          {/* Needs work */}
          {strugglingCourse && strugglingCourse.grade < 80 && (
            <button onClick={() => onSelectClass(strugglingCourse)} style={{ textAlign: "left" }}>
              <div className="card" style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10,
                borderColor: "rgba(251,146,60,0.2)", background: "rgba(251,146,60,0.05)",
                transition: "all 0.2s" }}
                onMouseEnter={e => { (e.currentTarget as any).style.background = "rgba(251,146,60,0.09)"; }}
                onMouseLeave={e => { (e.currentTarget as any).style.background = "rgba(251,146,60,0.05)"; }}>
                <span style={{ fontSize: "1.2rem" }}>📈</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#fb923c" }}>
                    Focus: {strugglingCourse.name.split(" ").slice(0, 3).join(" ")}
                  </div>
                  <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)", marginTop: 1 }}>
                    {strugglingCourse.grade.toFixed(1)}% · needs work
                  </div>
                </div>
                <span style={{ color: "var(--text3)", fontSize: "0.75rem", fontWeight: 700 }}>Open →</span>
              </div>
            </button>
          )}
        </div>

        {/* ─────────────────────────────────────────
            TOOLBAR
        ───────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap", animation: "popIn 0.5s cubic-bezier(0.22,1,0.36,1) 0.28s both" }}>
          <div className="card" style={{ flex: 1, minWidth: 180, borderRadius: "0.9rem", padding: "0 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: "var(--text3)" }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses, teachers, codes…"
              style={{ flex: 1, padding: "10px 0", fontSize: "0.82rem", fontWeight: 700 }} />
            {search && <button onClick={() => setSearch("")} style={{ color: "var(--text3)", fontSize: "0.85rem", background: "none", border: "none", cursor: "pointer" }}>✕</button>}
          </div>

          {hasMixed && (
            <div className="card" style={{ borderRadius: "0.9rem", padding: "4px", display: "flex", gap: 2 }}>
              {(["all", "utsa", "uh", "lonestar"] as const).map(p => (
                <button key={p} onClick={() => setPlatformFilter(p)}
                  style={{ padding: "6px 11px", borderRadius: "0.65rem", fontSize: "0.72rem", fontWeight: 800, cursor: "pointer",
                    background: platformFilter === p ? "rgba(255,255,255,0.1)" : "transparent",
                    color: platformFilter === p ? "var(--text)" : "var(--text3)",
                    border: `1px solid ${platformFilter === p ? "var(--border)" : "transparent"}`,
                    transition: "all 0.18s" }}>
                  {p === "all" ? "All" : p === "utsa" ? "UTSA" : p === "uh" ? "UH" : "Lone Star"}
                </button>
              ))}
            </div>
          )}

          <div className="card" style={{ borderRadius: "0.9rem", padding: "4px", display: "flex", gap: 2 }}>
            {([["grade-desc", "Best Grade"], ["progress", "Progress"], ["name", "A–Z"]] as [Sort, string][]).map(([o, l]) => (
              <button key={o} onClick={() => setSort(o)}
                style={{ padding: "6px 11px", borderRadius: "0.65rem", fontSize: "0.72rem", fontWeight: 800, cursor: "pointer",
                  background: sort === o ? "rgba(125,211,252,0.12)" : "transparent",
                  color: sort === o ? "#7dd3fc" : "var(--text3)",
                  border: `1px solid ${sort === o ? "rgba(125,211,252,0.25)" : "transparent"}`,
                  transition: "all 0.18s" }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* ─────────────────────────────────────────
            SECTION LABEL + GRID
        ───────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <span style={{ fontFamily: "Fredoka One", fontSize: "1.1rem", color: "var(--text)", letterSpacing: "0.01em" }}>
            {platformFilter === "all" ? "My Courses" : platformFilter === "utsa" ? "UTSA Canvas" : platformFilter === "uh" ? "UH Canvas" : "Lone Star D2L"}
          </span>
          <span style={{ fontSize: "0.65rem", fontWeight: 800, padding: "2px 9px", borderRadius: 999,
            background: "rgba(125,211,252,0.08)", border: "1px solid rgba(125,211,252,0.18)", color: "#7dd3fc" }}>
            {sorted.length} active
          </span>
          <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(295px,1fr))", gap: 14 }}>
          {sorted.map((cls, i) => (
            <ClassCard key={cls.id} cls={cls} onClick={() => onSelectClass(cls)} delay={i * 0.045} />
          ))}
          {sorted.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "52px 0", color: "var(--text3)", fontSize: "0.88rem", fontWeight: 700 }}>
              No courses match &ldquo;{search}&rdquo; 🔍
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

/* ── Clickable stat card ───────────────────────────────────────────────────── */
const StatCard: React.FC<{
  emoji: string; value: string; label: string; sub: string; accent: string;
  onClick: () => void; delay: number; pulse?: boolean;
}> = ({ emoji, value, label, sub, accent, onClick, delay, pulse }) => {
  const [hov, setHov] = React.useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ textAlign: "left", width: "100%", cursor: "pointer", animation: `popIn 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`, background: "none", border: "none", padding: 0 }}>
      <div style={{ background: hov ? "rgba(255,255,255,0.06)" : "var(--card)",
        border: `1px solid ${hov ? accent + "35" : "var(--border)"}`,
        borderRadius: "1.25rem", padding: "18px 16px", position: "relative", overflow: "hidden",
        transition: "all 0.22s cubic-bezier(0.22,1,0.36,1)",
        transform: hov ? "translateY(-3px)" : "none",
        boxShadow: hov ? `0 14px 36px rgba(0,0,0,0.4), 0 0 0 1px ${accent}18` : "none" }}>

        {/* Glow */}
        <div style={{ position: "absolute", top: -20, right: -20, width: 72, height: 72, borderRadius: "50%",
          background: accent, opacity: hov ? 0.13 : 0.07, filter: "blur(18px)", transition: "opacity 0.3s", pointerEvents: "none" }} />
        {/* Bottom line */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg,transparent,${accent}65,transparent)`,
          opacity: hov ? 1 : 0.5, transition: "opacity 0.3s" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: "1.25rem", animation: pulse ? "pulse 2s infinite" : undefined }}>{emoji}</span>
          <span style={{ fontSize: "0.6rem", fontWeight: 800, color: hov ? accent : "var(--text3)",
            transition: "color 0.2s", textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>
            {hov ? "view →" : "click"}
          </span>
        </div>
        <div style={{ fontFamily: "Fredoka One", fontSize: "2rem", color: accent, lineHeight: 1, letterSpacing: "0.01em",
          textShadow: hov ? `0 0 20px ${accent}60` : "none", transition: "text-shadow 0.3s", marginBottom: 5 }}>
          {value}
        </div>
        <div style={{ fontSize: "0.68rem", fontWeight: 800, color: "var(--text)", letterSpacing: "0.06em",
          textTransform: "uppercase" as const, marginBottom: 3 }}>{label}</div>
        <div style={{ fontSize: "0.67rem", fontWeight: 700, color: "var(--text3)" }}>{sub}</div>
      </div>
    </button>
  );
};
