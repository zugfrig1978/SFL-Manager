import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Shared salary cap constants
export const SALARY_CAP = 13000000; // $13 million per team

export const SALARY_BANDS = {
  rookie: { range: [50000, 100000] as const, years: [1, 2] as const, description: "First-year players, unproven" },
  developing: { range: [100000, 300000] as const, years: [2, 3] as const, description: "Showing potential, gaining experience" },
  established: { range: [300000, 600000] as const, years: [3, 4] as const, description: "Proven performers, regular best 22" },
  star: { range: [600000, 1000000] as const, years: [4, 5] as const, description: "Elite players, match winners" },
  superstar: { range: [1000000, 1500000] as const, years: [5, 6] as const, description: "League's best, franchise players" }
} as const;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: text("location").notNull(),
  nickname: text("nickname").notNull(),
  coach: text("coach").notNull(),
  ground: text("ground").notNull(),
  members: integer("members").notNull(),
  colors: text("colors").array().notNull(),
  logo: text("logo"),
  emoji: text("emoji"),
  isUserTeam: boolean("is_user_team").default(false),
  userId: varchar("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  position: text("position").notNull(),
  height: integer("height").notNull(), // in cm
  weight: integer("weight").notNull(), // in kg
  age: integer("age").notNull(),
  teamId: varchar("team_id").references(() => teams.id).notNull(),
  
  // Attributes (0-100 scale)
  pace: integer("pace").notNull(),
  defending: integer("defending").notNull(),
  marking: integer("marking").notNull(),
  kicking: integer("kicking").notNull(),
  agility: integer("agility").notNull(),
  strength: integer("strength").notNull(),
  endurance: integer("endurance").notNull(),
  vision: integer("vision").notNull(),
  leadership: integer("leadership").notNull(),
  contested: integer("contested").notNull(),
  pressure: integer("pressure").notNull(),
  goalAccuracy: integer("goal_accuracy").notNull(),
  versatility: integer("versatility").notNull(),
  
  // Contract details
  salary: integer("salary").notNull(),
  contractYears: integer("contract_years").notNull(),
  experience: integer("experience").default(0),
  
  // Portrait data
  portraitData: jsonb("portrait_data"),
  
  // Captain status
  isCaptain: boolean("is_captain").default(false),
  isViceCaptain: boolean("is_vice_captain").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const seasons = pgTable("seasons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  year: integer("year").notNull(),
  currentRound: integer("current_round").default(1),
  isActive: boolean("is_active").default(true),
  userId: varchar("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fixtures = pgTable("fixtures", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  round: integer("round").notNull(),
  homeTeamId: varchar("home_team_id").references(() => teams.id).notNull(),
  awayTeamId: varchar("away_team_id").references(() => teams.id).notNull(),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  isCompleted: boolean("is_completed").default(false),
  weather: text("weather"),
  matchData: jsonb("match_data"), // Commentary, events, statistics
  scheduledDate: timestamp("scheduled_date"),
  completedAt: timestamp("completed_at"),
});

export const ladderPositions = pgTable("ladder_positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  teamId: varchar("team_id").references(() => teams.id).notNull(),
  played: integer("played").default(0),
  wins: integer("wins").default(0),
  losses: integer("losses").default(0),
  draws: integer("draws").default(0),
  pointsFor: integer("points_for").default(0),
  pointsAgainst: integer("points_against").default(0),
  percentage: real("percentage").default(0),
  points: integer("points").default(0),
  position: integer("position").default(1),
});

export const gameStates = pgTable("game_states", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  saveName: text("save_name").notNull(),
  gameData: jsonb("game_data").notNull(),
  lastSaved: timestamp("last_saved").defaultNow(),
  isActive: boolean("is_active").default(true),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
});

export const insertPlayerSchema = createInsertSchema(players).omit({
  id: true,
  createdAt: true,
});

export const insertSeasonSchema = createInsertSchema(seasons).omit({
  id: true,
  createdAt: true,
});

export const insertFixtureSchema = createInsertSchema(fixtures).omit({
  id: true,
});

export const insertLadderPositionSchema = createInsertSchema(ladderPositions).omit({
  id: true,
});

export const insertGameStateSchema = createInsertSchema(gameStates).omit({
  id: true,
  lastSaved: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type InsertSeason = z.infer<typeof insertSeasonSchema>;
export type InsertFixture = z.infer<typeof insertFixtureSchema>;
export type InsertLadderPosition = z.infer<typeof insertLadderPositionSchema>;
export type InsertGameState = z.infer<typeof insertGameStateSchema>;

export type User = typeof users.$inferSelect;
export type Team = typeof teams.$inferSelect;
export type Player = typeof players.$inferSelect;
export type Season = typeof seasons.$inferSelect;
export type Fixture = typeof fixtures.$inferSelect;
export type LadderPosition = typeof ladderPositions.$inferSelect;
export type GameState = typeof gameStates.$inferSelect;

// Extended types for UI
export type TeamWithPlayers = Team & {
  players: Player[];
  ladderPosition?: LadderPosition;
};

export type PlayerWithTeam = Player & {
  team: Team;
};

export type FixtureWithTeams = Fixture & {
  homeTeam: Team;
  awayTeam: Team;
};

export type LadderTeam = Team & LadderPosition;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  teams: many(teams),
  seasons: many(seasons),
  gameStates: many(gameStates),
}));

export const teamsRelations = relations(teams, ({ one, many }) => ({
  user: one(users, { fields: [teams.userId], references: [users.id] }),
  players: many(players),
  homeFixtures: many(fixtures, { relationName: "homeTeam" }),
  awayFixtures: many(fixtures, { relationName: "awayTeam" }),
  ladderPositions: many(ladderPositions),
}));

export const playersRelations = relations(players, ({ one }) => ({
  team: one(teams, { fields: [players.teamId], references: [teams.id] }),
}));

export const seasonsRelations = relations(seasons, ({ one, many }) => ({
  user: one(users, { fields: [seasons.userId], references: [users.id] }),
  fixtures: many(fixtures),
  ladderPositions: many(ladderPositions),
}));

export const fixturesRelations = relations(fixtures, ({ one }) => ({
  season: one(seasons, { fields: [fixtures.seasonId], references: [seasons.id] }),
  homeTeam: one(teams, { fields: [fixtures.homeTeamId], references: [teams.id], relationName: "homeTeam" }),
  awayTeam: one(teams, { fields: [fixtures.awayTeamId], references: [teams.id], relationName: "awayTeam" }),
}));

export const ladderPositionsRelations = relations(ladderPositions, ({ one }) => ({
  season: one(seasons, { fields: [ladderPositions.seasonId], references: [seasons.id] }),
  team: one(teams, { fields: [ladderPositions.teamId], references: [teams.id] }),
}));

export const gameStatesRelations = relations(gameStates, ({ one }) => ({
  user: one(users, { fields: [gameStates.userId], references: [users.id] }),
}));
