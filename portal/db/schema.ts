import { sqliteTable, text, integer, unique } from "drizzle-orm/sqlite-core";

export const assignments = sqliteTable("assignments", {
  id: text().primaryKey(),
  study: text().notNull(),
  participant: text().notNull(),
  code: text().notNull(),
  role: text().notNull(),
  terms: text().notNull(),
  task: text().notNull(),
  draft: text(),
  status: text().notNull(),
  version: integer().notNull(),
  updated: integer().notNull(),
}, t => [unique().on(t.study,t.participant), unique().on(t.study,t.code)]);

export const rounds = sqliteTable("rounds", {
  study: text().primaryKey(),
  revision: integer().notNull(),
  payload: text().notNull(),
  cohort: text()
});

export const cohorts = sqliteTable("cohorts", {
  id: text().primaryKey(),
  plan: text().notNull()
});
