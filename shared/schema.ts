import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Shared salary cap constants
export const SALARY_CAP = 13000000; // $13 million per team

export const SALARY_BANDS = {
  rookie: { range: [125000, 200000] as const, years: [1, 2] as const, description: "First-year players, unproven (min $125k wage)" },
  developing: { range: [200000, 300000] as const, years: [2, 3] as const, description: "Showing potential, gaining experience" },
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
  currentDate: timestamp("current_date").default(sql`'2026-03-15'::timestamp`),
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

// Player statistics for award calculations
export const playerSeasonStats = pgTable("player_season_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  games: integer("games").default(0),
  goals: integer("goals").default(0),
  behinds: integer("behinds").default(0),
  disposals: integer("disposals").default(0),
  marks: integer("marks").default(0),
  tackles: integer("tackles").default(0),
  brownlowVotes: integer("brownlow_votes").default(0),
  averageRating: real("average_rating").default(0),
  bestOnGrounds: integer("best_on_grounds").default(0),
});

// Injuries system
export const injuries = pgTable("injuries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  injuryType: text("injury_type").notNull(), // Hamstring, ACL, Concussion, etc.
  bodyPart: text("body_part").notNull(), // Knee, Shoulder, Head, etc.
  severity: text("severity").notNull(), // Minor, Moderate, Major
  estimatedWeeks: integer("estimated_weeks").notNull(), // Recovery time in weeks
  remainingWeeks: integer("remaining_weeks").notNull(), // Weeks left to recover
  sustainedInRound: integer("sustained_in_round").notNull(),
  sustainedDate: timestamp("sustained_date").defaultNow(),
  expectedReturn: timestamp("expected_return"),
  actualReturn: timestamp("actual_return"),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Suspensions system  
export const suspensions = pgTable("suspensions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  reason: text("reason").notNull(), // Striking, Rough Conduct, Misconduct, etc.
  tribunalGrade: text("tribunal_grade").notNull(), // Careless/Intentional, Low/Medium/High Impact
  weeks: integer("weeks").notNull(), // Suspension length in weeks
  remainingWeeks: integer("remaining_weeks").notNull(), // Weeks left to serve
  sustainedInRound: integer("sustained_in_round").notNull(),
  suspensionDate: timestamp("suspension_date").defaultNow(),
  expectedReturn: timestamp("expected_return"),
  actualReturn: timestamp("actual_return"),
  isActive: boolean("is_active").default(true),
  fineAmount: integer("fine_amount").default(0), // Additional financial penalty
  tribunalNotes: text("tribunal_notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Awards and voting system
export const awards = pgTable("awards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // Brownlow Medal, Coleman Medal, etc.
  description: text("description").notNull(),
  category: text("category").notNull(), // individual, team, club
  isActive: boolean("is_active").default(true),
});

export const awardVotes = pgTable("award_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fixtureId: varchar("fixture_id").references(() => fixtures.id).notNull(),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  votes: integer("votes").notNull(), // 3, 2, 1 for Brownlow
  awardType: text("award_type").notNull(), // brownlow, club_best_fairest
});

export const seasonAwards = pgTable("season_awards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  awardId: varchar("award_id").references(() => awards.id).notNull(),
  winnerId: varchar("winner_id").references(() => players.id),
  teamId: varchar("team_id").references(() => teams.id), // For team awards
  votes: integer("votes"), // Total votes received
  value: text("value"), // Goals for Coleman, etc.
  isFinalized: boolean("is_finalized").default(false),
  awardedAt: timestamp("awarded_at"),
});

// Draft system
export const draftProspects = pgTable("draft_prospects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  position: text("position").notNull(),
  height: integer("height").notNull(),
  weight: integer("weight").notNull(),
  age: integer("age").notNull(),
  state: text("state").notNull(), // VIC, NSW, etc.
  club: text("club").notNull(), // Junior club
  
  // Prospect ratings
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
  
  // Draft data
  overallRating: integer("overall_rating").notNull(),
  draftRank: integer("draft_rank"), // Expected draft position
  isDrafted: boolean("is_drafted").default(false),
  draftedBy: varchar("drafted_by").references(() => teams.id),
  draftRound: integer("draft_round"),
  draftPick: integer("draft_pick"),
});

export const draftPicks = pgTable("draft_picks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  round: integer("round").notNull(),
  pickNumber: integer("pick_number").notNull(), // Overall pick number
  originalTeamId: varchar("original_team_id").references(() => teams.id).notNull(),
  currentOwner: varchar("current_owner").references(() => teams.id).notNull(),
  isUsed: boolean("is_used").default(false),
  selectedProspectId: varchar("selected_prospect_id").references(() => draftProspects.id),
  tradedFor: text("traded_for"), // Description of what this pick was traded for
});

// Trading system
export const trades = pgTable("trades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seasonId: varchar("season_id").references(() => seasons.id).notNull(),
  proposingTeamId: varchar("proposing_team_id").references(() => teams.id).notNull(),
  receivingTeamId: varchar("receiving_team_id").references(() => teams.id).notNull(),
  status: text("status").notNull(), // proposed, accepted, rejected, completed
  proposedAt: timestamp("proposed_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
  completedAt: timestamp("completed_at"),
  tradeDeadline: timestamp("trade_deadline"),
  notes: text("notes"),
});

export const tradeItems = pgTable("trade_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tradeId: varchar("trade_id").references(() => trades.id).notNull(),
  itemType: text("item_type").notNull(), // player, draft_pick, cash
  playerId: varchar("player_id").references(() => players.id),
  draftPickId: varchar("draft_pick_id").references(() => draftPicks.id),
  cashAmount: integer("cash_amount"),
  fromTeamId: varchar("from_team_id").references(() => teams.id).notNull(),
  toTeamId: varchar("to_team_id").references(() => teams.id).notNull(),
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

export const insertPlayerSeasonStatsSchema = createInsertSchema(playerSeasonStats).omit({
  id: true,
});

export const insertAwardSchema = createInsertSchema(awards).omit({
  id: true,
});

export const insertAwardVoteSchema = createInsertSchema(awardVotes).omit({
  id: true,
});

export const insertSeasonAwardSchema = createInsertSchema(seasonAwards).omit({
  id: true,
  awardedAt: true,
});

export const insertDraftProspectSchema = createInsertSchema(draftProspects).omit({
  id: true,
});

export const insertDraftPickSchema = createInsertSchema(draftPicks).omit({
  id: true,
});

export const insertTradeSchema = createInsertSchema(trades).omit({
  id: true,
  proposedAt: true,
  respondedAt: true,
  completedAt: true,
});

export const insertTradeItemSchema = createInsertSchema(tradeItems).omit({
  id: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type InsertSeason = z.infer<typeof insertSeasonSchema>;
export type InsertFixture = z.infer<typeof insertFixtureSchema>;
export type InsertLadderPosition = z.infer<typeof insertLadderPositionSchema>;
export type InsertGameState = z.infer<typeof insertGameStateSchema>;
export type InsertPlayerSeasonStats = z.infer<typeof insertPlayerSeasonStatsSchema>;
export type InsertAward = z.infer<typeof insertAwardSchema>;
export type InsertAwardVote = z.infer<typeof insertAwardVoteSchema>;
export type InsertSeasonAward = z.infer<typeof insertSeasonAwardSchema>;
export type InsertDraftProspect = z.infer<typeof insertDraftProspectSchema>;
export type InsertDraftPick = z.infer<typeof insertDraftPickSchema>;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type InsertTradeItem = z.infer<typeof insertTradeItemSchema>;

export type User = typeof users.$inferSelect;
export type Team = typeof teams.$inferSelect;
export type Player = typeof players.$inferSelect;
export type Season = typeof seasons.$inferSelect;
export type Fixture = typeof fixtures.$inferSelect;
export type LadderPosition = typeof ladderPositions.$inferSelect;
export type GameState = typeof gameStates.$inferSelect;
export type PlayerSeasonStats = typeof playerSeasonStats.$inferSelect;
export type Award = typeof awards.$inferSelect;
export type AwardVote = typeof awardVotes.$inferSelect;
export type SeasonAward = typeof seasonAwards.$inferSelect;
export type DraftProspect = typeof draftProspects.$inferSelect;
export type DraftPick = typeof draftPicks.$inferSelect;
export type Trade = typeof trades.$inferSelect;
export type TradeItem = typeof tradeItems.$inferSelect;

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

// Extended types for new features
export type PlayerWithStats = Player & {
  seasonStats?: PlayerSeasonStats;
  totalVotes?: number;
};

export type TradeWithItems = Trade & {
  proposingTeam: Team;
  receivingTeam: Team;
  items: (TradeItem & {
    player?: Player;
    draftPick?: DraftPick;
  })[];
};

export type DraftProspectWithDetails = DraftProspect & {
  expectedPick?: number;
  draftedByTeam?: Team;
};

export type SeasonAwardWithDetails = SeasonAward & {
  award: Award;
  winner?: Player;
  team?: Team;
};

// Injury and Suspension types
export const insertInjurySchema = createInsertSchema(injuries).omit({ id: true, createdAt: true });
export const updateInjurySchema = insertInjurySchema.partial();
export type InsertInjury = z.infer<typeof insertInjurySchema>;
export type UpdateInjury = z.infer<typeof updateInjurySchema>;
export type Injury = typeof injuries.$inferSelect;

export const insertSuspensionSchema = createInsertSchema(suspensions).omit({ id: true, createdAt: true });
export const updateSuspensionSchema = insertSuspensionSchema.partial();
export type InsertSuspension = z.infer<typeof insertSuspensionSchema>;
export type UpdateSuspension = z.infer<typeof updateSuspensionSchema>;
export type Suspension = typeof suspensions.$inferSelect;

export type InjuryWithPlayer = Injury & {
  player: Player;
};

export type SuspensionWithPlayer = Suspension & {
  player: Player;
};

// Relations
export const playerSeasonStatsRelations = relations(playerSeasonStats, ({ one }) => ({
  player: one(players, { fields: [playerSeasonStats.playerId], references: [players.id] }),
  season: one(seasons, { fields: [playerSeasonStats.seasonId], references: [seasons.id] }),
}));

export const awardVotesRelations = relations(awardVotes, ({ one }) => ({
  fixture: one(fixtures, { fields: [awardVotes.fixtureId], references: [fixtures.id] }),
  player: one(players, { fields: [awardVotes.playerId], references: [players.id] }),
}));

export const seasonAwardsRelations = relations(seasonAwards, ({ one }) => ({
  season: one(seasons, { fields: [seasonAwards.seasonId], references: [seasons.id] }),
  award: one(awards, { fields: [seasonAwards.awardId], references: [awards.id] }),
  winner: one(players, { fields: [seasonAwards.winnerId], references: [players.id] }),
  team: one(teams, { fields: [seasonAwards.teamId], references: [teams.id] }),
}));

export const draftProspectsRelations = relations(draftProspects, ({ one }) => ({
  season: one(seasons, { fields: [draftProspects.seasonId], references: [seasons.id] }),
  draftedByTeam: one(teams, { fields: [draftProspects.draftedBy], references: [teams.id] }),
}));

export const draftPicksRelations = relations(draftPicks, ({ one }) => ({
  season: one(seasons, { fields: [draftPicks.seasonId], references: [seasons.id] }),
  originalTeam: one(teams, { fields: [draftPicks.originalTeamId], references: [teams.id] }),
  currentOwnerTeam: one(teams, { fields: [draftPicks.currentOwner], references: [teams.id] }),
  selectedProspect: one(draftProspects, { fields: [draftPicks.selectedProspectId], references: [draftProspects.id] }),
}));

export const tradesRelations = relations(trades, ({ one, many }) => ({
  season: one(seasons, { fields: [trades.seasonId], references: [seasons.id] }),
  proposingTeam: one(teams, { fields: [trades.proposingTeamId], references: [teams.id] }),
  receivingTeam: one(teams, { fields: [trades.receivingTeamId], references: [teams.id] }),
  items: many(tradeItems),
}));

export const tradeItemsRelations = relations(tradeItems, ({ one }) => ({
  trade: one(trades, { fields: [tradeItems.tradeId], references: [trades.id] }),
  player: one(players, { fields: [tradeItems.playerId], references: [players.id] }),
  draftPick: one(draftPicks, { fields: [tradeItems.draftPickId], references: [draftPicks.id] }),
  fromTeam: one(teams, { fields: [tradeItems.fromTeamId], references: [teams.id] }),
  toTeam: one(teams, { fields: [tradeItems.toTeamId], references: [teams.id] }),
}));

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

export const playersRelations = relations(players, ({ one, many }) => ({
  team: one(teams, { fields: [players.teamId], references: [teams.id] }),
  injuries: many(injuries),
  suspensions: many(suspensions),
}));

export const injuriesRelations = relations(injuries, ({ one }) => ({
  player: one(players, { fields: [injuries.playerId], references: [players.id] }),
  season: one(seasons, { fields: [injuries.seasonId], references: [seasons.id] }),
}));

export const suspensionsRelations = relations(suspensions, ({ one }) => ({
  player: one(players, { fields: [suspensions.playerId], references: [players.id] }),
  season: one(seasons, { fields: [suspensions.seasonId], references: [seasons.id] }),
}));

export const seasonsRelations = relations(seasons, ({ one, many }) => ({
  user: one(users, { fields: [seasons.userId], references: [users.id] }),
  fixtures: many(fixtures),
  ladderPositions: many(ladderPositions),
  injuries: many(injuries),
  suspensions: many(suspensions),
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
