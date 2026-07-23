import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ============== ENUMS ==============
export const roleEnum = pgEnum("role", ["teacher", "student"]);

export const levelEnum = pgEnum("level", ["3", "4", "5", "6"]);

export const exerciseTypeEnum = pgEnum("exercise_type", [
  "lecture",         // Lecture (prononciation, dictée)
  "comprehension",   // QCM, Vrai/Faux, texte à trous
  "conjugaison",     // Conjugaison
  "grammaire",       // Nature des mots
  "vocabulaire",     // Synonymes, antonymes
  "orthographe",     // Mots mélangés, texte à trous
  "morale",          // Questions sur la morale
  "chronologie",     // Ordre des événements
]);

export const badgeTypeEnum = pgEnum("badge_type", [
  "first_fable",
  "perfect_score",
  "streak_3",
  "streak_7",
  "streak_30",
  "speed_reader",
  "vocabulary_master",
  "grammar_expert",
  "level_up",
  "top_student",
  "weekly_goal",
  "completionist",
]);

// ============== USERS ==============
// teacher_id est obligatoire pour les students
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    fullName: varchar("full_name", { length: 200 }).notNull(),
    role: roleEnum("role").notNull().default("student"),
    avatar: varchar("avatar", { length: 50 }).default("fox"),
    level: levelEnum("level"),
    teacherId: varchar("teacher_id", { length: 36 }), // Enseignant de cet élève
    xp: integer("xp").notNull().default(0),
    totalPoints: integer("total_points").notNull().default(0),
    currentStreak: integer("current_streak").notNull().default(0),
    longestStreak: integer("longest_streak").notNull().default(0),
    fablesReadCount: integer("fables_read_count").notNull().default(0),
    exercisesCompletedCount: integer("exercises_completed_count").notNull().default(0),
    invitationCode: varchar("invitation_code", { length: 12 }), // Code unique pour les teachers
    lastActiveAt: timestamp("last_active_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: uniqueIndex("users_email_idx").on(table.email),
    roleIdx: index("users_role_idx").on(table.role),
    teacherIdx: index("users_teacher_idx").on(table.teacherId),
    invitationIdx: uniqueIndex("users_invitation_idx").on(table.invitationCode),
  })
);

// ============== FABLES ==============
// Chaque fable appartient à un enseignant
export const fables = pgTable(
  "fables",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    teacherId: varchar("teacher_id", { length: 36 }).notNull(), // Auteur = enseignant
    title: varchar("title", { length: 255 }).notNull(),
    author: varchar("author", { length: 150 }).default("Jean de La Fontaine"),
    content: text("content").notNull(),
    level: levelEnum("level").notNull(),
    morale: text("morale"),
    characters: jsonb("characters").$type<string[]>().default([]),
    places: jsonb("places").$type<string[]>().default([]),
    animals: jsonb("animals").$type<string[]>().default([]),
    verbs: jsonb("verbs").$type<string[]>().default([]),
    adjectives: jsonb("adjectives").$type<string[]>().default([]),
    nouns: jsonb("nouns").$type<string[]>().default([]),
    imageUrl: text("image_url"),
    published: boolean("published").notNull().default(true),
    difficulty: integer("difficulty").notNull().default(1),
    readCount: integer("read_count").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    teacherIdx: index("fables_teacher_idx").on(table.teacherId),
    levelIdx: index("fables_level_idx").on(table.level),
    publishedIdx: index("fables_published_idx").on(table.published),
  })
);

// ============== EXERCISES ==============
export const exercises = pgTable(
  "exercises",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    fableId: varchar("fable_id", { length: 36 }).notNull(),
    type: exerciseTypeEnum("type").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    instruction: text("instruction").notNull(),
    content: jsonb("content").notNull(),
    difficulty: integer("difficulty").notNull().default(1),
    xpReward: integer("xp_reward").notNull().default(10),
    orderIndex: integer("order_index").notNull().default(0), // Ordre d'affichage
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    fableIdx: index("exercises_fable_idx").on(table.fableId),
    typeIdx: index("exercises_type_idx").on(table.type),
    orderIdx: index("exercises_order_idx").on(table.fableId, table.orderIndex),
  })
);

// ============== ATTEMPTS ==============
export const attempts = pgTable(
  "attempts",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 }).notNull(),
    exerciseId: varchar("exercise_id", { length: 36 }).notNull(),
    fableId: varchar("fable_id", { length: 36 }).notNull(),
    answer: jsonb("answer").notNull(),
    correct: boolean("correct").notNull(),
    score: integer("score").notNull().default(0),
    xpEarned: integer("xp_earned").notNull().default(0),
    timeSpentMs: integer("time_spent_ms"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userIdx: index("attempts_user_idx").on(table.userId),
    exerciseIdx: index("attempts_exercise_idx").on(table.exerciseId),
    fableIdx: index("attempts_fable_idx").on(table.fableId),
    createdIdx: index("attempts_created_idx").on(table.createdAt),
  })
);

// ============== FABLE READINGS ==============
export const fableReadings = pgTable(
  "fable_readings",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 }).notNull(),
    fableId: varchar("fable_id", { length: 36 }).notNull(),
    completedAt: timestamp("completed_at").notNull().defaultNow(),
    pronunciationScore: integer("pronunciation_score"),
  },
  (table) => ({
    userFableIdx: uniqueIndex("fable_readings_user_fable_idx").on(
      table.userId,
      table.fableId
    ),
  })
);

// ============== BADGES ==============
export const badges = pgTable("badges", {
  id: varchar("id", { length: 36 }).primaryKey(),
  type: badgeTypeEnum("type").notNull(),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 50 }).notNull(),
  color: varchar("color", { length: 50 }).notNull().default("indigo"),
  requirement: jsonb("requirement").notNull(),
});

export const userBadges = pgTable("user_badges", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  badgeId: varchar("badge_id", { length: 36 }).notNull(),
  awardedAt: timestamp("awarded_at").notNull().defaultNow(),
});

// ============== BANNERS (bannières de statistiques) ==============
export const banners = pgTable("banners", {
  id: varchar("id", { length: 36 }).primaryKey(),
  type: varchar("type", { length: 50 }).notNull(), // first_fable, ten_fables, perfect_week, etc.
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 50 }).notNull(),
  gradient: varchar("gradient", { length: 200 }).notNull(),
  requirement: jsonb("requirement").notNull(),
});

export const userBanners = pgTable("user_banners", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  bannerId: varchar("banner_id", { length: 36 }).notNull(),
  awardedAt: timestamp("awarded_at").notNull().defaultNow(),
});

// ============== WEEKLY GOALS ==============
// Objectifs hebdomadaires auto-générés pour chaque élève
export const weeklyGoals = pgTable(
  "weekly_goals",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 }).notNull(),
    weekStart: timestamp("week_start").notNull(), // Lundi de la semaine
    type: varchar("type", { length: 50 }).notNull(), // read_fables, complete_exercises, earn_xp, perfect_scores
    title: varchar("title", { length: 200 }).notNull(),
    target: integer("target").notNull(),
    current: integer("current").notNull().default(0),
    completed: boolean("completed").notNull().default(false),
    xpReward: integer("xp_reward").notNull().default(50),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userWeekIdx: index("weekly_goals_user_week_idx").on(table.userId, table.weekStart),
  })
);

// ============== SKILLS TRACKING ==============
export const skillProgress = pgTable(
  "skill_progress",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 }).notNull(),
    skill: varchar("skill", { length: 100 }).notNull(),
    successCount: integer("success_count").notNull().default(0),
    totalCount: integer("total_count").notNull().default(0),
    mastery: integer("mastery").notNull().default(0), // 0-100
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    userSkillIdx: uniqueIndex("skill_progress_user_skill_idx").on(
      table.userId,
      table.skill
    ),
  })
);

// ============== UPLOAD TRACKING ==============
export const uploads = pgTable("uploads", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  entityType: varchar("entity_type", { length: 50 }).notNull(), // fable, exercise
  entityId: varchar("entity_id", { length: 36 }).notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  url: text("url").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
