import { type User, type InsertUser, type Team, type InsertTeam, type Player, type InsertPlayer, type Season, type InsertSeason, type Fixture, type InsertFixture, type LadderPosition, type InsertLadderPosition, type GameState, type InsertGameState, type TeamWithPlayers, type PlayerWithTeam, type FixtureWithTeams, type LadderTeam, users, teams, players, seasons, fixtures, ladderPositions, gameStates } from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Team management
  getTeam(id: string): Promise<Team | undefined>;
  getTeamWithPlayers(id: string): Promise<TeamWithPlayers | undefined>;
  getTeamsByUserId(userId: string): Promise<Team[]>;
  createTeam(team: InsertTeam): Promise<Team>;
  updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team>;
  deleteTeam(id: string): Promise<void>;

  // Player management
  getPlayer(id: string): Promise<Player | undefined>;
  getPlayerWithTeam(id: string): Promise<PlayerWithTeam | undefined>;
  getPlayersByTeamId(teamId: string): Promise<Player[]>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player>;
  deletePlayer(id: string): Promise<void>;

  // Season management
  getSeason(id: string): Promise<Season | undefined>;
  getActiveSeasonByUserId(userId: string): Promise<Season | undefined>;
  createSeason(season: InsertSeason): Promise<Season>;
  updateSeason(id: string, season: Partial<InsertSeason>): Promise<Season>;

  // Fixture management
  getFixture(id: string): Promise<Fixture | undefined>;
  getFixtureWithTeams(id: string): Promise<FixtureWithTeams | undefined>;
  getFixturesBySeasonId(seasonId: string): Promise<Fixture[]>;
  getFixturesByRound(seasonId: string, round: number): Promise<FixtureWithTeams[]>;
  createFixture(fixture: InsertFixture): Promise<Fixture>;
  updateFixture(id: string, fixture: Partial<InsertFixture>): Promise<Fixture>;

  // Ladder management
  getLadderPosition(seasonId: string, teamId: string): Promise<LadderPosition | undefined>;
  getLadderBySeasonId(seasonId: string): Promise<LadderTeam[]>;
  createLadderPosition(position: InsertLadderPosition): Promise<LadderPosition>;
  updateLadderPosition(seasonId: string, teamId: string, position: Partial<InsertLadderPosition>): Promise<LadderPosition>;

  // Game state management
  getGameState(id: string): Promise<GameState | undefined>;
  getGameStatesByUserId(userId: string): Promise<GameState[]>;
  createGameState(gameState: InsertGameState): Promise<GameState>;
  updateGameState(id: string, gameState: Partial<InsertGameState>): Promise<GameState>;
  deleteGameState(id: string): Promise<void>;
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  // Team methods
  async getTeam(id: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team || undefined;
  }

  async getTeamWithPlayers(id: string): Promise<TeamWithPlayers | undefined> {
    const team = await this.getTeam(id);
    if (!team) return undefined;
    
    const teamPlayers = await this.getPlayersByTeamId(id);
    return { ...team, players: teamPlayers };
  }

  async getTeamsByUserId(userId: string): Promise<Team[]> {
    return await db.select().from(teams).where(eq(teams.userId, userId));
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [newTeam] = await db.insert(teams).values(team).returning();
    return newTeam;
  }

  async updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team> {
    const [updatedTeam] = await db.update(teams).set(team).where(eq(teams.id, id)).returning();
    return updatedTeam;
  }

  async deleteTeam(id: string): Promise<void> {
    await db.delete(teams).where(eq(teams.id, id));
  }

  // Player methods
  async getPlayer(id: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player || undefined;
  }

  async getPlayerWithTeam(id: string): Promise<PlayerWithTeam | undefined> {
    const player = await this.getPlayer(id);
    if (!player) return undefined;
    
    const team = await this.getTeam(player.teamId);
    if (!team) return undefined;
    
    return { ...player, team };
  }

  async getPlayersByTeamId(teamId: string): Promise<Player[]> {
    return await db.select().from(players).where(eq(players.teamId, teamId));
  }

  async createPlayer(player: InsertPlayer): Promise<Player> {
    const [newPlayer] = await db.insert(players).values(player).returning();
    return newPlayer;
  }

  async updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player> {
    const [updatedPlayer] = await db.update(players).set(player).where(eq(players.id, id)).returning();
    return updatedPlayer;
  }

  async deletePlayer(id: string): Promise<void> {
    await db.delete(players).where(eq(players.id, id));
  }

  // Season methods
  async getSeason(id: string): Promise<Season | undefined> {
    const [season] = await db.select().from(seasons).where(eq(seasons.id, id));
    return season || undefined;
  }

  async getActiveSeasonByUserId(userId: string): Promise<Season | undefined> {
    const [season] = await db.select().from(seasons)
      .where(and(eq(seasons.userId, userId), eq(seasons.isActive, true)));
    return season || undefined;
  }

  async createSeason(season: InsertSeason): Promise<Season> {
    const [newSeason] = await db.insert(seasons).values(season).returning();
    return newSeason;
  }

  async updateSeason(id: string, season: Partial<InsertSeason>): Promise<Season> {
    const [updatedSeason] = await db.update(seasons).set(season).where(eq(seasons.id, id)).returning();
    return updatedSeason;
  }

  // Fixture methods
  async getFixture(id: string): Promise<Fixture | undefined> {
    const [fixture] = await db.select().from(fixtures).where(eq(fixtures.id, id));
    return fixture || undefined;
  }

  async getFixtureWithTeams(id: string): Promise<FixtureWithTeams | undefined> {
    const fixture = await this.getFixture(id);
    if (!fixture) return undefined;
    
    const homeTeam = await this.getTeam(fixture.homeTeamId);
    const awayTeam = await this.getTeam(fixture.awayTeamId);
    
    if (!homeTeam || !awayTeam) return undefined;
    
    return { ...fixture, homeTeam, awayTeam };
  }

  async getFixturesBySeasonId(seasonId: string): Promise<Fixture[]> {
    return await db.select().from(fixtures).where(eq(fixtures.seasonId, seasonId));
  }

  async getFixturesByRound(seasonId: string, round: number): Promise<FixtureWithTeams[]> {
    const roundFixtures = await db.select().from(fixtures)
      .where(and(eq(fixtures.seasonId, seasonId), eq(fixtures.round, round)));
    
    const fixturesWithTeams: FixtureWithTeams[] = [];
    for (const fixture of roundFixtures) {
      const homeTeam = await this.getTeam(fixture.homeTeamId);
      const awayTeam = await this.getTeam(fixture.awayTeamId);
      
      if (homeTeam && awayTeam) {
        fixturesWithTeams.push({ ...fixture, homeTeam, awayTeam });
      }
    }
    
    return fixturesWithTeams;
  }

  async createFixture(fixture: InsertFixture): Promise<Fixture> {
    const [newFixture] = await db.insert(fixtures).values(fixture).returning();
    return newFixture;
  }

  async updateFixture(id: string, fixture: Partial<InsertFixture>): Promise<Fixture> {
    const [updatedFixture] = await db.update(fixtures).set(fixture).where(eq(fixtures.id, id)).returning();
    return updatedFixture;
  }

  // Ladder methods
  async getLadderPosition(seasonId: string, teamId: string): Promise<LadderPosition | undefined> {
    const [position] = await db.select().from(ladderPositions)
      .where(and(eq(ladderPositions.seasonId, seasonId), eq(ladderPositions.teamId, teamId)));
    return position || undefined;
  }

  async getLadderBySeasonId(seasonId: string): Promise<LadderTeam[]> {
    const positions = await db.select().from(ladderPositions)
      .where(eq(ladderPositions.seasonId, seasonId))
      .orderBy(desc(ladderPositions.points), desc(ladderPositions.percentage));
    
    const ladderTeams: LadderTeam[] = [];
    for (const position of positions) {
      const team = await this.getTeam(position.teamId);
      if (team) {
        ladderTeams.push({ ...team, ...position });
      }
    }
    
    return ladderTeams;
  }

  async createLadderPosition(position: InsertLadderPosition): Promise<LadderPosition> {
    const [newPosition] = await db.insert(ladderPositions).values(position).returning();
    return newPosition;
  }

  async updateLadderPosition(seasonId: string, teamId: string, position: Partial<InsertLadderPosition>): Promise<LadderPosition> {
    const [updatedPosition] = await db.update(ladderPositions).set(position)
      .where(and(eq(ladderPositions.seasonId, seasonId), eq(ladderPositions.teamId, teamId)))
      .returning();
    return updatedPosition;
  }

  // Game state methods
  async getGameState(id: string): Promise<GameState | undefined> {
    const [gameState] = await db.select().from(gameStates).where(eq(gameStates.id, id));
    return gameState || undefined;
  }

  async getGameStatesByUserId(userId: string): Promise<GameState[]> {
    return await db.select().from(gameStates).where(eq(gameStates.userId, userId));
  }

  async createGameState(gameState: InsertGameState): Promise<GameState> {
    const [newGameState] = await db.insert(gameStates).values(gameState).returning();
    return newGameState;
  }

  async updateGameState(id: string, gameState: Partial<InsertGameState>): Promise<GameState> {
    const [updatedGameState] = await db.update(gameStates).set(gameState).where(eq(gameStates.id, id)).returning();
    return updatedGameState;
  }

  async deleteGameState(id: string): Promise<void> {
    await db.delete(gameStates).where(eq(gameStates.id, id));
  }
}

export const storage = new DatabaseStorage();