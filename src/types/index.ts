export type TaskStatus = "completed" | "pending" | "overdue";
export type SchoolPlatform = "utsa" | "uh" | "lonestar" | "demo";
export type AppScreen = "login" | "loading" | "dashboard" | "classDetail" | "statDetail";
export type StatDetailType = "missing" | "upcoming" | "completed" | "courses" | "grade";

export interface Task {
  id: string;
  name: string;
  type: "assignment" | "quiz" | "project" | "exam" | "reading" | "discussion" | "lab";
  status: TaskStatus;
  dueDate: string;
  dueDateRaw?: string;
  points?: number;
  pointsEarned?: number;
  htmlUrl?: string;
  category?: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  postedAt: string;
  author: string;
}

export interface CourseClass {
  id: string;
  name: string;
  shortName: string;
  teacher: string;
  room: string;
  period: string;
  emoji: string;
  color: string;
  shadowColor: string;
  lightColor: string;
  grade: number;
  letterGrade: string;
  tasks: Task[];
  credits: number;
  schedule: string;
  canvasId?: number;
  courseCode?: string;
  term?: string;
  platform?: SchoolPlatform;
  announcements?: Announcement[];
}

export interface UserProfile {
  name: string;
  email: string;
  school: string;
  grade: string;
  avatarInitials: string;
  gpa: number;
  year: string;
  avatarUrl?: string;
  platform?: SchoolPlatform;
}

export interface StatDetailItem {
  task: Task;
  courseName: string;
  courseColor: string;
  courseEmoji: string;
  courseId: string;
}
