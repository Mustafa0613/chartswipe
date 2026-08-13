/**
 * MarketMind — PostgreSQL schema (Prisma)
 * Run when connecting a real backend:
 *   npx prisma init
 *   set DATABASE_URL to Postgres 17
 *   npx prisma migrate dev
 */

// This file documents the intended data model for scaling beyond localStorage.

export const MARKETMIND_SCHEMA = `
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String?
  image         String?
  createdAt     DateTime @default(now())
  profile       Profile?
  predictions   Prediction[]
}

model Profile {
  id                 String   @id @default(cuid())
  userId             String   @unique
  user               User     @relation(fields: [userId], references: [id])
  dailyMinutes       Int      @default(5)
  experience         String
  goals              String[]
  xp                 Int      @default(0)
  level              Int      @default(1)
  coins              Int      @default(50)
  streak             Int      @default(0)
  longestStreak      Int      @default(0)
  lastPlayDate       DateTime?
  rank               String   @default("Beginner Investor")
  dailyCompletedDate DateTime?
}

model Scenario {
  id                String   @id
  company           String
  ticker            String
  industry          String
  historicalDate    DateTime
  priceAtMoment     Float
  marketCap         String
  actualMovePercent Float
  correctDirection  String
  payload           Json     // chart, financials, news, explanations
  eventTag          String?
  difficulty        Int
  predictions       Prediction[]
}

model Prediction {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  scenarioId    String
  scenario      Scenario @relation(fields: [scenarioId], references: [id])
  direction     String
  confidence    String
  correct       Boolean
  xpEarned      Int
  researchUsed  String[]
  coachMessage  String
  createdAt     DateTime @default(now())
}

model SkillProgress {
  id     String @id @default(cuid())
  userId String
  skill  String
  xp     Int    @default(0)
  level  Int    @default(1)

  @@unique([userId, skill])
}
`;
