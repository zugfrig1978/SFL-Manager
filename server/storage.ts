import { type User, type InsertUser, type Team, type InsertTeam, type Player, type InsertPlayer, type Season, type InsertSeason, type Fixture, type InsertFixture, type LadderPosition, type InsertLadderPosition, type GameState, type InsertGameState, type TeamWithPlayers, type PlayerWithTeam, type FixtureWithTeams, type LadderTeam, type PlayerSeasonStats, type InsertPlayerSeasonStats, type Award, type InsertAward, type AwardVote, type InsertAwardVote, type SeasonAward, type InsertSeasonAward, type PlayerWithStats, type SeasonAwardWithDetails, users, teams, players, seasons, fixtures, ladderPositions, gameStates, playerSeasonStats, awards, awardVotes, seasonAwards } from "@shared/schema";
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
  
  // Award management
  getAward(id: string): Promise<Award | undefined>;
  getActiveAwards(): Promise<Award[]>;
  createAward(award: InsertAward): Promise<Award>;
  updateAward(id: string, award: Partial<InsertAward>): Promise<Award>;
  
  // Player season stats
  getPlayerSeasonStats(playerId: string, seasonId: string): Promise<PlayerSeasonStats | undefined>;
  getPlayerSeasonStatsBySeasonId(seasonId: string): Promise<PlayerSeasonStats[]>;
  createPlayerSeasonStats(stats: InsertPlayerSeasonStats): Promise<PlayerSeasonStats>;
  updatePlayerSeasonStats(playerId: string, seasonId: string, stats: Partial<InsertPlayerSeasonStats>): Promise<PlayerSeasonStats>;
  
  // Award votes
  createAwardVote(vote: InsertAwardVote): Promise<AwardVote>;
  getAwardVotesByFixture(fixtureId: string): Promise<AwardVote[]>;
  getBrownlowVotesBySeasonAndPlayer(seasonId: string, playerId: string): Promise<number>;
  
  // Season awards
  getSeasonAward(seasonId: string, awardId: string): Promise<SeasonAward | undefined>;
  getSeasonAwardsBySeasonId(seasonId: string): Promise<SeasonAwardWithDetails[]>;
  createSeasonAward(award: InsertSeasonAward): Promise<SeasonAward>;
  updateSeasonAward(id: string, award: Partial<InsertSeasonAward>): Promise<SeasonAward>;
  
  // Award calculations
  calculateBrownlowWinner(seasonId: string): Promise<PlayerWithStats | null>;
  calculateColemanWinner(seasonId: string): Promise<PlayerWithStats | null>;
  calculateRisingStarCandidates(seasonId: string): Promise<PlayerWithStats[]>;
  calculateClubBestAndFairest(seasonId: string, teamId: string): Promise<PlayerWithStats | null>;
  calculateAllAustralianTeam(seasonId: string): Promise<Record<string, PlayerWithStats>>;
  
  // Award initialization
  initializeStandardAwards(): Promise<Award[]>;
  processMatchForAwards(fixtureId: string, matchResult: any): Promise<void>;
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

    // Process match for awards (Brownlow votes, player stats, etc.)
    await this.processMatchForAwards(fixtureId, result);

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

  // Award management methods
  async getAward(id: string): Promise<Award | undefined> {
    const [award] = await db.select().from(awards).where(eq(awards.id, id));
    return award || undefined;
  }

  async getActiveAwards(): Promise<Award[]> {
    return await db.select().from(awards).where(eq(awards.isActive, true));
  }

  async createAward(award: InsertAward): Promise<Award> {
    const [newAward] = await db.insert(awards).values(award).returning();
    return newAward;
  }

  async updateAward(id: string, award: Partial<InsertAward>): Promise<Award> {
    const [updatedAward] = await db.update(awards).set(award).where(eq(awards.id, id)).returning();
    return updatedAward;
  }

  // Player season stats methods
  async getPlayerSeasonStats(playerId: string, seasonId: string): Promise<PlayerSeasonStats | undefined> {
    const [stats] = await db.select().from(playerSeasonStats)
      .where(and(eq(playerSeasonStats.playerId, playerId), eq(playerSeasonStats.seasonId, seasonId)));
    return stats || undefined;
  }

  async getPlayerSeasonStatsBySeasonId(seasonId: string): Promise<PlayerSeasonStats[]> {
    return await db.select().from(playerSeasonStats).where(eq(playerSeasonStats.seasonId, seasonId));
  }

  async createPlayerSeasonStats(stats: InsertPlayerSeasonStats): Promise<PlayerSeasonStats> {
    const [newStats] = await db.insert(playerSeasonStats).values(stats).returning();
    return newStats;
  }

  async updatePlayerSeasonStats(playerId: string, seasonId: string, stats: Partial<InsertPlayerSeasonStats>): Promise<PlayerSeasonStats> {
    const [updatedStats] = await db.update(playerSeasonStats)
      .set(stats)
      .where(and(eq(playerSeasonStats.playerId, playerId), eq(playerSeasonStats.seasonId, seasonId)))
      .returning();
    return updatedStats;
  }

  // Award votes methods
  async createAwardVote(vote: InsertAwardVote): Promise<AwardVote> {
    const [newVote] = await db.insert(awardVotes).values(vote).returning();
    return newVote;
  }

  async getAwardVotesByFixture(fixtureId: string): Promise<AwardVote[]> {
    return await db.select().from(awardVotes).where(eq(awardVotes.fixtureId, fixtureId));
  }

  async getBrownlowVotesBySeasonAndPlayer(seasonId: string, playerId: string): Promise<number> {
    const result = await db.select({ totalVotes: sql<number>`SUM(${awardVotes.votes})` })
      .from(awardVotes)
      .innerJoin(fixtures, eq(awardVotes.fixtureId, fixtures.id))
      .where(and(
        eq(fixtures.seasonId, seasonId),
        eq(awardVotes.playerId, playerId),
        eq(awardVotes.awardType, 'brownlow')
      ));
    return result[0]?.totalVotes || 0;
  }

  // Season awards methods
  async getSeasonAward(seasonId: string, awardId: string): Promise<SeasonAward | undefined> {
    const [award] = await db.select().from(seasonAwards)
      .where(and(eq(seasonAwards.seasonId, seasonId), eq(seasonAwards.awardId, awardId)));
    return award || undefined;
  }

  async getSeasonAwardsBySeasonId(seasonId: string): Promise<SeasonAwardWithDetails[]> {
    const results = await db.select()
      .from(seasonAwards)
      .innerJoin(awards, eq(seasonAwards.awardId, awards.id))
      .leftJoin(players, eq(seasonAwards.winnerId, players.id))
      .leftJoin(teams, eq(seasonAwards.teamId, teams.id))
      .where(eq(seasonAwards.seasonId, seasonId));

    return results.map(result => ({
      ...result.season_awards,
      award: result.awards,
      winner: result.players || undefined,
      team: result.teams || undefined
    }));
  }

  async createSeasonAward(award: InsertSeasonAward): Promise<SeasonAward> {
    const [newAward] = await db.insert(seasonAwards).values(award).returning();
    return newAward;
  }

  async updateSeasonAward(id: string, award: Partial<InsertSeasonAward>): Promise<SeasonAward> {
    const [updatedAward] = await db.update(seasonAwards).set(award).where(eq(seasonAwards.id, id)).returning();
    return updatedAward;
  }

  // Award calculation methods
  async calculateBrownlowWinner(seasonId: string): Promise<PlayerWithStats | null> {
    const voteTotals = await db.select({
      playerId: awardVotes.playerId,
      totalVotes: sql<number>`SUM(${awardVotes.votes})`,
      playerFirstName: players.firstName,
      playerLastName: players.lastName
    })
    .from(awardVotes)
    .innerJoin(fixtures, eq(awardVotes.fixtureId, fixtures.id))
    .innerJoin(players, eq(awardVotes.playerId, players.id))
    .where(and(
      eq(fixtures.seasonId, seasonId),
      eq(awardVotes.awardType, 'brownlow')
    ))
    .groupBy(awardVotes.playerId, players.firstName, players.lastName)
    .orderBy(desc(sql<number>`SUM(${awardVotes.votes})`));

    if (voteTotals.length === 0) return null;

    const winner = voteTotals[0];
    const player = await this.getPlayer(winner.playerId);
    const stats = await this.getPlayerSeasonStats(winner.playerId, seasonId);
    
    if (!player) return null;

    return {
      ...player,
      seasonStats: stats,
      totalVotes: winner.totalVotes
    };
  }

  async calculateColemanWinner(seasonId: string): Promise<PlayerWithStats | null> {
    const goalStats = await db.select()
      .from(playerSeasonStats)
      .innerJoin(players, eq(playerSeasonStats.playerId, players.id))
      .where(eq(playerSeasonStats.seasonId, seasonId))
      .orderBy(desc(playerSeasonStats.goals));

    if (goalStats.length === 0) return null;

    const winner = goalStats[0];
    return {
      ...winner.players,
      seasonStats: winner.player_season_stats,
      totalVotes: undefined
    };
  }

  async calculateRisingStarCandidates(seasonId: string): Promise<PlayerWithStats[]> {
    const candidates = await db.select()
      .from(playerSeasonStats)
      .innerJoin(players, eq(playerSeasonStats.playerId, players.id))
      .where(and(
        eq(playerSeasonStats.seasonId, seasonId),
        sql`${players.age} <= 21`,
        sql`${players.experience} < 10`,
        sql`${playerSeasonStats.games} > 0`
      ))
      .orderBy(desc(playerSeasonStats.averageRating));

    return candidates.map(result => ({
      ...result.players,
      seasonStats: result.player_season_stats,
      totalVotes: undefined
    }));
  }

  async calculateClubBestAndFairest(seasonId: string, teamId: string): Promise<PlayerWithStats | null> {
    const clubStats = await db.select()
      .from(playerSeasonStats)
      .innerJoin(players, eq(playerSeasonStats.playerId, players.id))
      .where(and(
        eq(playerSeasonStats.seasonId, seasonId),
        eq(players.teamId, teamId)
      ))
      .orderBy(desc(playerSeasonStats.averageRating));

    if (clubStats.length === 0) return null;

    const winner = clubStats[0];
    return {
      ...winner.players,
      seasonStats: winner.player_season_stats,
      totalVotes: undefined
    };
  }

  async calculateAllAustralianTeam(seasonId: string): Promise<Record<string, PlayerWithStats>> {
    const positions = [
      'Full Back', 'Back Pocket', 'Half-Back',
      'Wing', 'Centre', 'Midfield',
      'Half-Forward', 'Centre Half-Forward', 'Forward Pocket', 'Full Forward',
      'Ruck', 'Rover', 'Ruck-Rover'
    ];

    const team: Record<string, PlayerWithStats> = {};

    for (const position of positions) {
      const positionStats = await db.select()
        .from(playerSeasonStats)
        .innerJoin(players, eq(playerSeasonStats.playerId, players.id))
        .where(and(
          eq(playerSeasonStats.seasonId, seasonId),
          eq(players.position, position)
        ))
        .orderBy(desc(playerSeasonStats.averageRating));

      if (positionStats.length > 0) {
        const winner = positionStats[0];
        team[position] = {
          ...winner.players,
          seasonStats: winner.player_season_stats,
          totalVotes: undefined
        };
      }
    }

    return team;
  }

  // Award initialization
  async initializeStandardAwards(): Promise<Award[]> {
    const standardAwards = [
      {
        name: 'Brownlow Medal',
        description: 'Best and fairest player as voted by umpires',
        category: 'individual'
      },
      {
        name: 'Coleman Medal',
        description: 'Leading goal scorer for the season',
        category: 'individual'
      },
      {
        name: 'Rising Star Award',
        description: 'Best young player under 21 with less than 10 games experience',
        category: 'individual'
      },
      {
        name: 'Club Best & Fairest',
        description: 'Best player for each individual club',
        category: 'club'
      },
      {
        name: 'Norm Smith Medal',
        description: 'Best player in the Grand Final',
        category: 'individual'
      },
      {
        name: 'All-Australian Team',
        description: 'Best players by position across the league',
        category: 'team'
      }
    ];

    const createdAwards = [];
    for (const awardData of standardAwards) {
      const award = await this.createAward(awardData);
      createdAwards.push(award);
    }

    return createdAwards;
  }

  // Process match results for awards
  async processMatchForAwards(fixtureId: string, matchResult: any): Promise<void> {
    const fixture = await this.getFixture(fixtureId);
    if (!fixture) throw new Error('Fixture not found');

    // Process Brownlow votes
    const { brownlowVotes } = matchResult;
    
    // Create Brownlow vote records
    await this.createAwardVote({
      fixtureId,
      playerId: brownlowVotes.threeVotes.playerId,
      votes: 3,
      awardType: 'brownlow'
    });
    
    await this.createAwardVote({
      fixtureId,
      playerId: brownlowVotes.twoVotes.playerId,
      votes: 2,
      awardType: 'brownlow'
    });
    
    await this.createAwardVote({
      fixtureId,
      playerId: brownlowVotes.oneVotes.playerId,
      votes: 1,
      awardType: 'brownlow'
    });

    // Update player season stats for all players in both teams
    for (const playerStats of [...matchResult.homeTeamStats.players, ...matchResult.awayTeamStats.players]) {
      let existingStats = await this.getPlayerSeasonStats(playerStats.playerId, fixture.seasonId);
      
      if (!existingStats) {
        // Create new stats record
        existingStats = await this.createPlayerSeasonStats({
          playerId: playerStats.playerId,
          seasonId: fixture.seasonId,
          games: 0,
          goals: 0,
          behinds: 0,
          disposals: 0,
          marks: 0,
          tackles: 0,
          brownlowVotes: 0,
          averageRating: 0,
          bestOnGrounds: 0
        });
      }

      // Update cumulative stats
      const updatedStats = {
        games: (existingStats.games || 0) + 1,
        goals: (existingStats.goals || 0) + playerStats.goals,
        behinds: (existingStats.behinds || 0) + playerStats.behinds,
        disposals: (existingStats.disposals || 0) + playerStats.disposals,
        marks: (existingStats.marks || 0) + playerStats.marks,
        tackles: (existingStats.tackles || 0) + playerStats.tackles,
        brownlowVotes: (existingStats.brownlowVotes || 0) + playerStats.brownlowVotes,
        bestOnGrounds: (existingStats.bestOnGrounds || 0) + (playerStats.bestOnGround ? 1 : 0),
        averageRating: this.calculateAverageRating(
          existingStats.averageRating || 0,
          existingStats.games || 0,
          playerStats.rating
        )
      };

      await this.updatePlayerSeasonStats(playerStats.playerId, fixture.seasonId, updatedStats);
    }

    // Handle Norm Smith Medal for Grand Final
    if (matchResult.isGrandFinal) {
      await this.createAwardVote({
        fixtureId,
        playerId: matchResult.bestOnGround.playerId,
        votes: 1,
        awardType: 'norm_smith'
      });
    }
  }

  private calculateAverageRating(currentAverage: number, currentGames: number, newRating: number): number {
    if (currentGames === 0) return newRating;
    return ((currentAverage * currentGames) + newRating) / (currentGames + 1);
  }
}

export const storage = new DatabaseStorage();