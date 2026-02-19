import { Task } from "../types";

export function getCompletedTasks(tasks: Task[]): Task[] {
  return tasks.filter(t => t.status === "completed");
}
export function getPendingTasks(tasks: Task[]): Task[] {
  return tasks.filter(t => t.status === "pending");
}
export function getOverdueTasks(tasks: Task[]): Task[] {
  return tasks.filter(t => t.status === "overdue");
}
export function getProgressPercent(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  return Math.round((getCompletedTasks(tasks).length / tasks.length) * 100);
}

export function getGradeColor(grade: number): string {
  if (grade <= 0) return "#64748b";   // no grade yet — grey
  if (grade >= 90) return "#10b981";  // A → green
  if (grade >= 80) return "#f59e0b";  // B → amber
  if (grade >= 70) return "#f97316";  // C → orange
  return "#ef4444";                   // D/F → red
}

// Fixed — no duplicate conditions
export function scoreToLetter(score: number): string {
  if (!score || score <= 0) return "N/A";
  if (score >= 97) return "A+";
  if (score >= 93) return "A";
  if (score >= 90) return "A-";
  if (score >= 87) return "B+";
  if (score >= 83) return "B";
  if (score >= 80) return "B-";
  if (score >= 77) return "C+";
  if (score >= 73) return "C";
  if (score >= 70) return "C-";
  if (score >= 67) return "D+";
  if (score >= 63) return "D";
  if (score >= 60) return "D-";
  return "F";
}

export function getTaskTypeIcon(type: Task["type"]): string {
  const icons: Record<Task["type"], string> = {
    assignment: "📝",
    quiz: "✏️",
    project: "🎨",
    exam: "📋",
    reading: "📚",
    discussion: "💬",
    lab: "🔬",
  };
  return icons[type];
}

// ── Week grouping ─────────────────────────────────────────────────────────────
export interface WeekGroup {
  label: string;
  weekStart: Date;
  isPast: boolean;
  tasks: Task[];
}

export function groupTasksByWeek(tasks: Task[]): WeekGroup[] {
  const now = new Date();
  // Find Monday of current week
  const thisMonday = new Date(now);
  thisMonday.setHours(0, 0, 0, 0);
  thisMonday.setDate(thisMonday.getDate() - ((thisMonday.getDay() + 6) % 7));

  const buckets = new Map<string, WeekGroup>();
  const noDueTasks: Task[] = [];

  tasks.forEach(task => {
    if (!task.dueDate || task.dueDate === "No due date") {
      noDueTasks.push(task);
      return;
    }
    const parsed = parseDueDate(task.dueDate);
    if (!parsed) { noDueTasks.push(task); return; }

    // Find Monday of the task's week
    const taskMonday = new Date(parsed);
    taskMonday.setHours(0, 0, 0, 0);
    taskMonday.setDate(taskMonday.getDate() - ((taskMonday.getDay() + 6) % 7));

    const key = taskMonday.toISOString().slice(0, 10);
    if (!buckets.has(key)) {
      const diffDays = Math.round((taskMonday.getTime() - thisMonday.getTime()) / 86400000);
      const diffWeeks = Math.round(diffDays / 7);
      const taskSunday = new Date(taskMonday);
      taskSunday.setDate(taskSunday.getDate() + 6);
      const range = `${fmtDate(taskMonday)} – ${fmtDate(taskSunday)}`;
      let label: string;
      if (diffWeeks === -1) label = `⏮ Last Week  (${range})`;
      else if (diffWeeks === 0) label = `📅 This Week  (${range})`;
      else if (diffWeeks === 1) label = `📅 Next Week  (${range})`;
      else if (diffWeeks < -1) label = `⏮ ${range}`;
      else label = `📅 ${range}`;
      buckets.set(key, { label, weekStart: new Date(taskMonday), isPast: diffWeeks < 0, tasks: [] });
    }
    buckets.get(key)!.tasks.push(task);
  });

  const sorted = Array.from(buckets.values()).sort(
    (a, b) => a.weekStart.getTime() - b.weekStart.getTime()
  );

  // Sort tasks within each week by due date
  sorted.forEach(grp => {
    grp.tasks.sort((a, b) => {
      const da = parseDueDate(a.dueDate);
      const db = parseDueDate(b.dueDate);
      if (!da || !db) return 0;
      return da.getTime() - db.getTime();
    });
  });

  if (noDueTasks.length > 0) {
    sorted.push({ label: "📌 No Due Date", weekStart: new Date(9999, 0), isPast: false, tasks: noDueTasks });
  }
  return sorted;
}

export function parseDueDate(str: string): Date | null {
  if (!str || str === "No due date") return null;
  const months: Record<string, number> = {
    Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,
    Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11
  };
  const m = str.match(/([A-Za-z]{3})\s+(\d{1,2})/);
  if (!m) return null;
  const month = months[m[1]];
  if (month === undefined) return null;
  const day = parseInt(m[2]);
  const now = new Date();
  let year = now.getFullYear();
  // If the month is way behind us (>4 months), it's probably next year
  if (month < now.getMonth() - 4) year++;
  return new Date(year, month, day, 23, 59, 0);
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function simulateScrape(onProgress: (msg: string, pct: number) => void): Promise<void> {
  return new Promise(resolve => {
    const steps = [
      { msg: "Connecting to school portal...", pct: 10 },
      { msg: "Authenticating credentials...", pct: 25 },
      { msg: "Loading student dashboard...", pct: 40 },
      { msg: "Scraping enrolled classes...", pct: 55 },
      { msg: "Fetching grades & assignments...", pct: 72 },
      { msg: "Parsing task completion data...", pct: 85 },
      { msg: "Building your dashboard...", pct: 95 },
      { msg: "Done! Welcome back 🎉", pct: 100 },
    ];
    let i = 0;
    const run = () => {
      if (i >= steps.length) { setTimeout(resolve, 400); return; }
      onProgress(steps[i].msg, steps[i].pct);
      i++;
      setTimeout(run, 420 + Math.random() * 300);
    };
    run();
  });
}

export function estimateGPA(grade: number): string {
  if (grade >= 97) return "4.0";
  if (grade >= 93) return "4.0";
  if (grade >= 90) return "3.7";
  if (grade >= 87) return "3.3";
  if (grade >= 83) return "3.0";
  if (grade >= 80) return "2.7";
  if (grade >= 77) return "2.3";
  if (grade >= 73) return "2.0";
  if (grade >= 70) return "1.7";
  if (grade >= 67) return "1.3";
  if (grade >= 63) return "1.0";
  if (grade >= 60) return "0.7";
  return "0.0";
}

export function getStreakDays(tasks: Task[]): number {
  // Count consecutive days with completed tasks (simplified)
  const completed = tasks.filter(t => t.status === "completed" && t.dueDateRaw);
  return Math.min(completed.length, 14);
}
