export type NekoMood =
  | "idle"
  | "wave"
  | "happy"
  | "encourage"
  | "think"
  | "celebrate"
  | "streak";

export type LessonKind = "concept" | "practice";

export interface AcademyLesson {
  id: string;
  title: string;
  description: string;
  kind: LessonKind;
  xpReward: number;
  skill?: string;
  practiceMode?: "daily" | "endless" | "events";
}

export interface AcademyUnit {
  id: string;
  level: number;
  title: string;
  color: string;
  lessons: AcademyLesson[];
}
