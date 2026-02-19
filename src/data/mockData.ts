import { CourseClass, UserProfile } from "../types";

export const MOCK_USER: UserProfile = {
  name: "Alex Kim", email: "alex.kim@westview.edu",
  school: "Westview High School", grade: "11th Grade",
  avatarInitials: "AK", gpa: 3.72, year: "Spring 2026",
  platform: "demo",
};

// Helper to build ISO dates relative to now
function daysFromNow(n: number) {
  const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString();
}
function daysAgo(n: number) { return daysFromNow(-n); }
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const calcDates = [daysAgo(20), daysAgo(15), daysAgo(5), daysFromNow(4), daysFromNow(10)];
const engDates  = [daysAgo(18), daysAgo(12), daysAgo(3), daysFromNow(6), daysFromNow(14)];
const chemDates = [daysAgo(22), daysAgo(10), daysFromNow(2), daysFromNow(8), daysFromNow(16)];
const histDates = [daysAgo(25), daysAgo(8), daysAgo(1), daysFromNow(5), daysFromNow(12)];
const csDates   = [daysAgo(14), daysAgo(7), daysFromNow(1), daysFromNow(7), daysFromNow(18)];
const artDates  = [daysAgo(19), daysAgo(6), daysFromNow(3), daysFromNow(9), daysFromNow(20)];

export const MOCK_CLASSES: CourseClass[] = [
  {
    id: "calc", name: "AP Calculus BC", shortName: "AP Calc",
    teacher: "Mr. Henderson", room: "Room 214", period: "1st Period",
    emoji: "📐", color: "#8b5cf6", shadowColor: "rgba(139,92,246,0.35)", lightColor: "rgba(139,92,246,0.12)",
    grade: 91, letterGrade: "A-", credits: 4, schedule: "MWF · 8:00 AM",
    platform: "demo",
    announcements: [{ id:"a1", title:"Midterm next Friday!", body:"Review chapters 5-8 for the midterm. Office hours Tuesday 3-5pm.", postedAt: daysAgo(2), author:"Mr. Henderson" }],
    tasks: [
      { id:"c1", name:"Chapter 8 Problem Set",     type:"assignment", status:"completed", dueDate:fmtDate(calcDates[0]), dueDateRaw:calcDates[0], points:40, pointsEarned:38 },
      { id:"c2", name:"Derivatives Quiz",           type:"quiz",       status:"completed", dueDate:fmtDate(calcDates[1]), dueDateRaw:calcDates[1], points:25, pointsEarned:23 },
      { id:"c3", name:"Taylor Series Homework",     type:"assignment", status:"overdue",   dueDate:fmtDate(calcDates[2]), dueDateRaw:calcDates[2], points:30 },
      { id:"c4", name:"Integration Test",           type:"exam",       status:"pending",   dueDate:fmtDate(calcDates[3]), dueDateRaw:calcDates[3], points:100 },
      { id:"c5", name:"Series Convergence Project", type:"project",    status:"pending",   dueDate:fmtDate(calcDates[4]), dueDateRaw:calcDates[4], points:50 },
    ],
  },
  {
    id: "english", name: "English Literature", shortName: "English Lit",
    teacher: "Ms. Patel", room: "Room 108", period: "2nd Period",
    emoji: "✍️", color: "#ec4899", shadowColor: "rgba(236,72,153,0.35)", lightColor: "rgba(236,72,153,0.12)",
    grade: 88, letterGrade: "B+", credits: 3, schedule: "Daily · 9:15 AM",
    platform: "demo",
    announcements: [{ id:"a2", title:"Essay draft due Monday", body:"Bring your draft to class for peer review. MLA format required.", postedAt: daysAgo(1), author:"Ms. Patel" }],
    tasks: [
      { id:"e1", name:"The Great Gatsby Analysis",  type:"assignment", status:"completed", dueDate:fmtDate(engDates[0]), dueDateRaw:engDates[0], points:50, pointsEarned:44 },
      { id:"e2", name:"Poetry Explication",         type:"assignment", status:"completed", dueDate:fmtDate(engDates[1]), dueDateRaw:engDates[1], points:30, pointsEarned:28 },
      { id:"e3", name:"Hamlet Reading Response",    type:"reading",    status:"overdue",   dueDate:fmtDate(engDates[2]), dueDateRaw:engDates[2], points:20 },
      { id:"e4", name:"Persuasive Essay Draft",     type:"assignment", status:"pending",   dueDate:fmtDate(engDates[3]), dueDateRaw:engDates[3], points:60 },
      { id:"e5", name:"Literature Final Exam",      type:"exam",       status:"pending",   dueDate:fmtDate(engDates[4]), dueDateRaw:engDates[4], points:120 },
    ],
  },
  {
    id: "chem", name: "AP Chemistry", shortName: "AP Chem",
    teacher: "Dr. Nakamura", room: "Lab 302", period: "3rd Period",
    emoji: "⚗️", color: "#10b981", shadowColor: "rgba(16,185,129,0.35)", lightColor: "rgba(16,185,129,0.12)",
    grade: 79, letterGrade: "C+", credits: 4, schedule: "MWF · 10:30 AM",
    platform: "demo", announcements: [],
    tasks: [
      { id:"ch1", name:"Stoichiometry Lab Report",  type:"lab",        status:"completed", dueDate:fmtDate(chemDates[0]), dueDateRaw:chemDates[0], points:40, pointsEarned:35 },
      { id:"ch2", name:"Periodic Trends Quiz",      type:"quiz",       status:"completed", dueDate:fmtDate(chemDates[1]), dueDateRaw:chemDates[1], points:20, pointsEarned:16 },
      { id:"ch3", name:"Electrochemistry Problem Set",type:"assignment",status:"pending",  dueDate:fmtDate(chemDates[2]), dueDateRaw:chemDates[2], points:35 },
      { id:"ch4", name:"Equilibrium Lab",           type:"lab",        status:"pending",   dueDate:fmtDate(chemDates[3]), dueDateRaw:chemDates[3], points:50 },
      { id:"ch5", name:"Thermodynamics Exam",       type:"exam",       status:"pending",   dueDate:fmtDate(chemDates[4]), dueDateRaw:chemDates[4], points:100 },
    ],
  },
  {
    id: "hist", name: "US History AP", shortName: "AP History",
    teacher: "Mr. Davis", room: "Room 205", period: "4th Period",
    emoji: "🏛️", color: "#f59e0b", shadowColor: "rgba(245,158,11,0.35)", lightColor: "rgba(245,158,11,0.12)",
    grade: 93, letterGrade: "A", credits: 3, schedule: "Daily · 12:00 PM",
    platform: "demo", announcements: [],
    tasks: [
      { id:"h1", name:"Civil War DBQ Essay",        type:"assignment", status:"completed", dueDate:fmtDate(histDates[0]), dueDateRaw:histDates[0], points:60, pointsEarned:57 },
      { id:"h2", name:"Reconstruction Quiz",        type:"quiz",       status:"completed", dueDate:fmtDate(histDates[1]), dueDateRaw:histDates[1], points:25, pointsEarned:24 },
      { id:"h3", name:"Gilded Age Discussion Post", type:"discussion", status:"overdue",   dueDate:fmtDate(histDates[2]), dueDateRaw:histDates[2], points:15 },
      { id:"h4", name:"Progressive Era Essay",      type:"assignment", status:"pending",   dueDate:fmtDate(histDates[3]), dueDateRaw:histDates[3], points:50 },
      { id:"h5", name:"Unit 5 Exam",                type:"exam",       status:"pending",   dueDate:fmtDate(histDates[4]), dueDateRaw:histDates[4], points:100 },
    ],
  },
  {
    id: "cs", name: "Computer Science AP", shortName: "AP CS",
    teacher: "Ms. Chen", room: "Lab 110", period: "5th Period",
    emoji: "💻", color: "#06b6d4", shadowColor: "rgba(6,182,212,0.35)", lightColor: "rgba(6,182,212,0.12)",
    grade: 96, letterGrade: "A+", credits: 3, schedule: "MWF · 1:30 PM",
    platform: "demo", announcements: [{ id:"a3", title:"Code review session Wednesday", body:"Bring your project code for peer review. Attendance required.", postedAt: daysAgo(3), author:"Ms. Chen" }],
    tasks: [
      { id:"cs1", name:"Binary Search Implementation", type:"project",  status:"completed", dueDate:fmtDate(csDates[0]), dueDateRaw:csDates[0], points:30, pointsEarned:30 },
      { id:"cs2", name:"Recursion Problem Set",        type:"assignment",status:"completed", dueDate:fmtDate(csDates[1]), dueDateRaw:csDates[1], points:25, pointsEarned:24 },
      { id:"cs3", name:"Sorting Algorithms Lab",       type:"lab",       status:"pending",   dueDate:fmtDate(csDates[2]), dueDateRaw:csDates[2], points:40 },
      { id:"cs4", name:"OOP Final Project",            type:"project",   status:"pending",   dueDate:fmtDate(csDates[3]), dueDateRaw:csDates[3], points:80 },
      { id:"cs5", name:"AP CS Exam Prep",              type:"exam",      status:"pending",   dueDate:fmtDate(csDates[4]), dueDateRaw:csDates[4], points:100 },
    ],
  },
  {
    id: "art", name: "Studio Art", shortName: "Studio Art",
    teacher: "Ms. Okafor", room: "Art Wing", period: "6th Period",
    emoji: "🎨", color: "#f97316", shadowColor: "rgba(249,115,22,0.35)", lightColor: "rgba(249,115,22,0.12)",
    grade: 97, letterGrade: "A+", credits: 2, schedule: "TuTh · 2:45 PM",
    platform: "demo", announcements: [],
    tasks: [
      { id:"a1", name:"Charcoal Self-Portrait",     type:"project",    status:"completed", dueDate:fmtDate(artDates[0]), dueDateRaw:artDates[0], points:50, pointsEarned:49 },
      { id:"a2", name:"Color Theory Worksheet",     type:"assignment", status:"completed", dueDate:fmtDate(artDates[1]), dueDateRaw:artDates[1], points:20, pointsEarned:20 },
      { id:"a3", name:"Watercolor Landscape",       type:"project",    status:"pending",   dueDate:fmtDate(artDates[2]), dueDateRaw:artDates[2], points:60 },
      { id:"a4", name:"Portfolio Critique",         type:"project",    status:"pending",   dueDate:fmtDate(artDates[3]), dueDateRaw:artDates[3], points:40 },
      { id:"a5", name:"Final Exhibition Piece",     type:"project",    status:"pending",   dueDate:fmtDate(artDates[4]), dueDateRaw:artDates[4], points:100 },
    ],
  },
];
