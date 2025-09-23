import { type User, type InsertUser, type Team, type InsertTeam, type Player, type InsertPlayer, type Season, type InsertSeason, type Fixture, type InsertFixture, type LadderPosition, type InsertLadderPosition, type GameState, type InsertGameState, type TeamWithPlayers, type PlayerWithTeam, type FixtureWithTeams, type LadderTeam, users, teams, players, seasons, fixtures, ladderPositions, gameStates } from "@shared/schema";
import { MatchSimulator, type MatchResult } from "@shared/match-simulator";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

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

  // Match simulation
  simulateMatch(fixtureId: string): Promise<FixtureWithTeams>;
  getNextFixtures(seasonId: string, limit?: number): Promise<FixtureWithTeams[]>;
  
  // Captain management
  setCaptain(teamId: string, playerId: string): Promise<Player>;
  setViceCaptain(teamId: string, playerId: string): Promise<Player>;
  removeCaptain(teamId: string): Promise<void>;
  removeViceCaptain(teamId: string): Promise<void>;
  getTeamCaptains(teamId: string): Promise<{ captain?: Player; viceCaptain?: Player }>;
  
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

  // Match simulation methods
  async simulateMatch(fixtureId: string): Promise<FixtureWithTeams> {
    const fixture = await this.getFixtureWithTeams(fixtureId);
    if (!fixture) {
      throw new Error(`Fixture ${fixtureId} not found`);
    }

    if (fixture.isCompleted) {
      throw new Error(`Fixture ${fixtureId} has already been completed`);
    }

    // Get players for both teams
    const homePlayers = await this.getPlayersByTeamId(fixture.homeTeamId);
    const awayPlayers = await this.getPlayersByTeamId(fixture.awayTeamId);

    // Create and run match simulation
    const simulator = new MatchSimulator(
      fixture.homeTeam,
      fixture.awayTeam,
      homePlayers,
      awayPlayers,
      fixture.weather || 'Clear'
    );

    const result = simulator.simulate();

    // Update fixture with results
    const updatedFixture = await this.updateFixture(fixtureId, {
      homeScore: result.homeTeamStats.totalScore,
      awayScore: result.awayTeamStats.totalScore,
      isCompleted: true,
      completedAt: new Date(),
      matchData: result as any // Store the full match result as JSON
    });

    // Update ladder positions
    await this.updateLadderAfterMatch(fixture.seasonId, fixture.homeTeamId, fixture.awayTeamId, result);

    // Return the updated fixture with teams
    const completeFixture = await this.getFixtureWithTeams(fixtureId);
    if (!completeFixture) {
      throw new Error(`Failed to retrieve updated fixture ${fixtureId}`);
    }

    return completeFixture;
  }

  async getNextFixtures(seasonId: string, limit: number = 6): Promise<FixtureWithTeams[]> {
    // Get the current season to know which round we're on
    const season = await this.getSeason(seasonId);
    if (!season) {
      throw new Error(`Season ${seasonId} not found`);
    }

    const currentRound = season.currentRound || 1;

    // Get fixtures for the current round that haven't been completed
    const nextFixtures = await db.select()
      .from(fixtures)
      .where(
        and(
          eq(fixtures.seasonId, seasonId),
          eq(fixtures.round, currentRound),
          eq(fixtures.isCompleted, false)
        )
      )
      .limit(limit);

    // Convert to FixtureWithTeams
    const fixturesWithTeams: FixtureWithTeams[] = [];
    for (const fixture of nextFixtures) {
      const homeTeam = await this.getTeam(fixture.homeTeamId);
      const awayTeam = await this.getTeam(fixture.awayTeamId);
      
      if (homeTeam && awayTeam) {
        fixturesWithTeams.push({
          ...fixture,
          homeTeam,
          awayTeam
        });
      }
    }

    return fixturesWithTeams;
  }

  private async updateLadderAfterMatch(seasonId: string, homeTeamId: string, awayTeamId: string, result: MatchResult): Promise<void> {
    // Get current ladder positions
    const homePosition = await this.getLadderPosition(seasonId, homeTeamId);
    const awayPosition = await this.getLadderPosition(seasonId, awayTeamId);

    if (!homePosition || !awayPosition) {
      throw new Error('Ladder positions not found for teams');
    }

    // Calculate new statistics
    const homeStats = this.calculateNewLadderStats(homePosition, result.homeTeamStats.totalScore, result.awayTeamStats.totalScore, result.winner === 'home');
    const awayStats = this.calculateNewLadderStats(awayPosition, result.awayTeamStats.totalScore, result.homeTeamStats.totalScore, result.winner === 'away');

    // Update ladder positions
    await this.updateLadderPosition(seasonId, homeTeamId, homeStats);
    await this.updateLadderPosition(seasonId, awayTeamId, awayStats);

    // Recalculate and update ladder positions (ranking)
    await this.updateLadderRankings(seasonId);
  }

  private calculateNewLadderStats(currentPosition: LadderPosition, teamScore: number, oppositionScore: number, won: boolean): Partial<InsertLadderPosition> {
    const isDraw = teamScore === oppositionScore;
    
    return {
      played: (currentPosition.played || 0) + 1,
      wins: (currentPosition.wins || 0) + (won ? 1 : 0),
      losses: (currentPosition.losses || 0) + (!won && !isDraw ? 1 : 0),
      draws: (currentPosition.draws || 0) + (isDraw ? 1 : 0),
      pointsFor: (currentPosition.pointsFor || 0) + teamScore,
      pointsAgainst: (currentPosition.pointsAgainst || 0) + oppositionScore,
      percentage: (((currentPosition.pointsFor || 0) + teamScore) / Math.max(1, (currentPosition.pointsAgainst || 0) + oppositionScore)) * 100,
      points: (currentPosition.points || 0) + (won ? 4 : isDraw ? 2 : 0)
    };
  }

  private async updateLadderRankings(seasonId: string): Promise<void> {
    // Get all ladder positions for the season
    const positions = await db.select()
      .from(ladderPositions)
      .where(eq(ladderPositions.seasonId, seasonId));

    // Sort by AFL ladder rules: points, then percentage
    positions.sort((a, b) => {
      if ((b.points || 0) !== (a.points || 0)) return (b.points || 0) - (a.points || 0);
      return (b.percentage || 0) - (a.percentage || 0);
    });

    // Update positions
    for (let i = 0; i < positions.length; i++) {
      await this.updateLadderPosition(seasonId, positions[i].teamId, {
        position: i + 1
      });
    }
  }

  // Captain management methods
  async setCaptain(teamId: string, playerId: string): Promise<Player> {
    // First, remove any existing captain for this team
    await this.removeCaptain(teamId);
    
    // Set the new captain
    const [updatedPlayer] = await db.update(players)
      .set({ isCaptain: true })
      .where(and(eq(players.id, playerId), eq(players.teamId, teamId)))
      .returning();
    
    if (!updatedPlayer) {
      throw new Error(`Player ${playerId} not found in team ${teamId}`);
    }
    
    return updatedPlayer;
  }

  async setViceCaptain(teamId: string, playerId: string): Promise<Player> {
    // First, remove any existing vice-captain for this team
    await this.removeViceCaptain(teamId);
    
    // Set the new vice-captain
    const [updatedPlayer] = await db.update(players)
      .set({ isViceCaptain: true })
      .where(and(eq(players.id, playerId), eq(players.teamId, teamId)))
      .returning();
    
    if (!updatedPlayer) {
      throw new Error(`Player ${playerId} not found in team ${teamId}`);
    }
    
    return updatedPlayer;
  }

  async removeCaptain(teamId: string): Promise<void> {
    await db.update(players)
      .set({ isCaptain: false })
      .where(and(eq(players.teamId, teamId), eq(players.isCaptain, true)));
  }

  async removeViceCaptain(teamId: string): Promise<void> {
    await db.update(players)
      .set({ isViceCaptain: false })
      .where(and(eq(players.teamId, teamId), eq(players.isViceCaptain, true)));
  }

  async getTeamCaptains(teamId: string): Promise<{ captain?: Player; viceCaptain?: Player }> {
    const teamPlayers = await this.getPlayersByTeamId(teamId);
    
    const captain = teamPlayers.find(player => player.isCaptain);
    const viceCaptain = teamPlayers.find(player => player.isViceCaptain);
    
    return { captain, viceCaptain };
  }
}

export const storage = new DatabaseStorage();