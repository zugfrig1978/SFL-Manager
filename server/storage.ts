import { type User, type InsertUser, type Team, type InsertTeam, type Player, type InsertPlayer, type Season, type InsertSeason, type Fixture, type InsertFixture, type LadderPosition, type InsertLadderPosition, type GameState, type InsertGameState, type TeamWithPlayers, type PlayerWithTeam, type FixtureWithTeams, type LadderTeam, type PlayerSeasonStats, type InsertPlayerSeasonStats, type Award, type InsertAward, type AwardVote, type InsertAwardVote, type SeasonAward, type InsertSeasonAward, type PlayerWithStats, type SeasonAwardWithDetails, type DraftProspect, type InsertDraftProspect, type DraftPick, type InsertDraftPick, type Trade, type InsertTrade, type TradeItem, type InsertTradeItem, type DraftProspectWithDetails, type TradeWithItems, type Injury, type InsertInjury, type Suspension, type InsertSuspension, type InjuryWithPlayer, type SuspensionWithPlayer, users, teams, players, seasons, fixtures, ladderPositions, gameStates, playerSeasonStats, awards, awardVotes, seasonAwards, draftProspects, draftPicks, trades, tradeItems, injuries, suspensions } from "@shared/schema";
import { MatchSimulator, type MatchResult } from "@shared/match-simulator";
import { db } from "./db";
import { eq, and, or, desc, sql } from "drizzle-orm";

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
  deleteFixture(id: string): Promise<void>;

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
  
  // Draft prospect management
  getDraftProspect(id: string): Promise<DraftProspect | undefined>;
  getDraftProspectsBySeasonId(seasonId: string): Promise<DraftProspectWithDetails[]>;
  createDraftProspect(prospect: InsertDraftProspect): Promise<DraftProspect>;
  updateDraftProspect(id: string, prospect: Partial<InsertDraftProspect>): Promise<DraftProspect>;
  deleteDraftProspect(id: string): Promise<void>;
  generateDraftProspects(seasonId: string, count?: number): Promise<DraftProspect[]>;
  
  // Draft pick management
  getDraftPick(id: string): Promise<DraftPick | undefined>;
  getDraftPicksBySeasonId(seasonId: string): Promise<DraftPick[]>;
  getDraftPicksByTeamId(seasonId: string, teamId: string): Promise<DraftPick[]>;
  createDraftPick(pick: InsertDraftPick): Promise<DraftPick>;
  updateDraftPick(id: string, pick: Partial<InsertDraftPick>): Promise<DraftPick>;
  generateDraftOrder(seasonId: string, rounds?: number): Promise<DraftPick[]>;
  
  // Draft selection
  makeDraftSelection(pickId: string, prospectId: string): Promise<{ pick: DraftPick; prospect: DraftProspect; player: Player }>;
  
  // Trade management
  getTrade(id: string): Promise<Trade | undefined>;
  getTradesBySeasonId(seasonId: string): Promise<TradeWithItems[]>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, trade: Partial<InsertTrade>): Promise<Trade>;
  createTradeItem(item: InsertTradeItem): Promise<TradeItem>;
  processTrade(tradeId: string): Promise<Trade>;
  deleteTrade(id: string): Promise<void>;
  
  // Trade validation and utilities
  validateTrade(tradeId: string): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
    salaryCapImpact: {
      proposingTeam: { before: number; after: number; available: number };
      receivingTeam: { before: number; after: number; available: number };
    };
  }>;
  getTeamTradeableAssets(teamId: string, seasonId: string): Promise<{
    players: Player[];
    draftPicks: DraftPick[];
    salaryCap: { used: number; available: number; total: number };
    rosterCount: number;
  }>;
  calculatePickValue(pick: DraftPick): Promise<number>;
  isWithinTradeDeadline(seasonId: string): Promise<boolean>;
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

  async deleteFixture(id: string): Promise<void> {
    await db.delete(fixtures).where(eq(fixtures.id, id));
  }

  async deleteFixturesByTeamId(teamId: string): Promise<void> {
    await db.delete(fixtures).where(
      or(
        eq(fixtures.homeTeamId, teamId),
        eq(fixtures.awayTeamId, teamId)
      )
    );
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
        ladderTeams.push({ 
          ...team, 
          ...position,
          // Preserve the original team ID for draft purposes
          teamId: team.id
        });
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

  async deleteLadderPosition(id: string): Promise<void> {
    await db.delete(ladderPositions).where(eq(ladderPositions.id, id));
  }

  async deleteLadderPositionsByTeamId(teamId: string): Promise<void> {
    await db.delete(ladderPositions).where(eq(ladderPositions.teamId, teamId));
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
        name: 'Sherrin Medal',
        description: 'Best and fairest player in the league - 3-2-1 voting system',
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
        name: 'Club Champion Awards',
        description: 'Best player for each individual club',
        category: 'club'
      },
      {
        name: 'Ross Faulker Medal',
        description: 'Best player in the Grand Final',
        category: 'individual'
      },
      {
        name: 'All-SFL Team',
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

  // Draft prospect methods
  async getDraftProspect(id: string): Promise<DraftProspect | undefined> {
    const [prospect] = await db.select().from(draftProspects).where(eq(draftProspects.id, id));
    return prospect || undefined;
  }

  async getDraftProspectsBySeasonId(seasonId: string): Promise<DraftProspectWithDetails[]> {
    const prospects = await db.select().from(draftProspects)
      .where(eq(draftProspects.seasonId, seasonId))
      .orderBy(desc(draftProspects.overallRating));
    
    const prospectsWithDetails: DraftProspectWithDetails[] = [];
    for (const prospect of prospects) {
      let draftedByTeam;
      if (prospect.draftedBy) {
        draftedByTeam = await this.getTeam(prospect.draftedBy);
      }
      
      prospectsWithDetails.push({
        ...prospect,
        draftedByTeam
      });
    }
    
    return prospectsWithDetails;
  }

  async createDraftProspect(prospect: InsertDraftProspect): Promise<DraftProspect> {
    const [newProspect] = await db.insert(draftProspects).values(prospect).returning();
    return newProspect;
  }

  async updateDraftProspect(id: string, prospect: Partial<InsertDraftProspect>): Promise<DraftProspect> {
    const [updatedProspect] = await db.update(draftProspects).set(prospect).where(eq(draftProspects.id, id)).returning();
    return updatedProspect;
  }

  async deleteDraftProspect(id: string): Promise<void> {
    await db.delete(draftProspects).where(eq(draftProspects.id, id));
  }

  async generateDraftProspects(seasonId: string, count: number = 250): Promise<DraftProspect[]> {
    const prospects: InsertDraftProspect[] = [];
    
    // AFL prospect data
    const FIRST_NAMES = [
      'Jackson', 'Noah', 'Liam', 'Oliver', 'William', 'Henry', 'Lucas', 'Mason', 'Ethan', 'Leo',
      'Jack', 'Charlie', 'Hudson', 'Hunter', 'Finn', 'Max', 'Isaiah', 'Archer', 'Xavier', 'Felix',
      'Harrison', 'Cooper', 'Jasper', 'Ryan', 'Thomas', 'James', 'Samuel', 'Benjamin', 'Alexander', 'Daniel',
      'Matthew', 'Nathan', 'Cameron', 'Lachlan', 'Connor', 'Blake', 'Tyler', 'Jake', 'Mitchell', 'Bailey'
    ];
    
    const LAST_NAMES = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
      'Anderson', 'Taylor', 'Thomas', 'Hernandez', 'Moore', 'Martin', 'Jackson', 'Thompson', 'White', 'Lopez',
      'Lee', 'Gonzalez', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker', 'Perez', 'Hall', 'Young',
      'Allen', 'Sanchez', 'Wright', 'King', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill'
    ];

    const POSITIONS = [
      'Back Pocket', 'Full Back', 'Half-Back', 'Wing', 'Centre', 'Midfield', 
      'Ruck', 'Rover', 'Ruck-Rover', 'Half-Forward', 'Centre Half-Forward', 
      'Forward Pocket', 'Full Forward'
    ];

    const STATES = ['VIC', 'NSW', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
    
    const CLUBS = [
      'Northern Knights', 'Eastern Ranges', 'Dandenong Stingrays', 'Gippsland Power', 'Geelong Falcons',
      'Western Jets', 'Bendigo Pioneers', 'Murray Bushrangers', 'Sandringham Dragons', 'Calder Cannons',
      'Oakleigh Chargers', 'Sydney Swans Academy', 'GWS Giants Academy', 'Brisbane Lions Academy',
      'Gold Coast Suns Academy', 'Perth Football Club', 'East Perth', 'Swan Districts', 'Subiaco',
      'West Perth', 'East Fremantle', 'South Fremantle', 'Claremont', 'Peel Thunder',
      'Central District', 'Port Adelaide Magpies', 'Norwood', 'South Adelaide', 'West Adelaide',
      'Woodville-West Torrens', 'Sturt', 'North Adelaide', 'Glenelg', 'Clarence', 'Lauderdale',
      'North Hobart', 'South Launceston', 'Devonport', 'North Launceston'
    ];

    for (let i = 0; i < count; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const position = POSITIONS[Math.floor(Math.random() * POSITIONS.length)];
      const state = STATES[Math.floor(Math.random() * STATES.length)];
      const club = CLUBS[Math.floor(Math.random() * CLUBS.length)];
      
      // Age between 17-19 (typical draft age)
      const age = Math.floor(Math.random() * 3) + 17;
      
      // Height based on position (cm)
      let heightRange;
      if (['Ruck', 'Full Back', 'Centre Half-Forward', 'Full Forward'].includes(position)) {
        heightRange = [190, 210]; // Taller positions
      } else if (['Back Pocket', 'Forward Pocket', 'Rover'].includes(position)) {
        heightRange = [170, 185]; // Shorter positions
      } else {
        heightRange = [175, 195]; // Medium positions
      }
      
      const height = Math.floor(Math.random() * (heightRange[1] - heightRange[0] + 1)) + heightRange[0];
      const weight = Math.floor(70 + ((height - 170) * 0.6) + (Math.random() - 0.5) * 15);
      
      // Generate attributes (30-85 range for prospects, with some variation)
      const baseRating = 45 + Math.random() * 25; // 45-70 base
      const generateAttribute = () => Math.floor(Math.max(30, Math.min(85, baseRating + (Math.random() - 0.5) * 30)));
      
      const pace = generateAttribute();
      const defending = generateAttribute();
      const marking = generateAttribute();
      const kicking = generateAttribute();
      const agility = generateAttribute();
      const strength = generateAttribute();
      const endurance = generateAttribute();
      const vision = generateAttribute();
      const leadership = generateAttribute();
      const contested = generateAttribute();
      const pressure = generateAttribute();
      const goalAccuracy = generateAttribute();
      const versatility = generateAttribute();
      
      // Calculate overall rating (weighted average)
      const overallRating = Math.floor(
        (pace * 0.12 + defending * 0.08 + marking * 0.12 + kicking * 0.15 + 
         agility * 0.08 + strength * 0.08 + endurance * 0.08 + vision * 0.10 + 
         leadership * 0.05 + contested * 0.08 + pressure * 0.08 + goalAccuracy * 0.08 + 
         versatility * 0.05) * 1.2 // Scale up for prospects
      );
      
      prospects.push({
        seasonId,
        firstName,
        lastName,
        position,
        height,
        weight,
        age,
        state,
        club,
        pace,
        defending,
        marking,
        kicking,
        agility,
        strength,
        endurance,
        vision,
        leadership,
        contested,
        pressure,
        goalAccuracy,
        versatility,
        overallRating
      });
    }
    
    // Sort by overall rating and assign draft ranks
    prospects.sort((a, b) => b.overallRating - a.overallRating);
    prospects.forEach((prospect, index) => {
      prospect.draftRank = index + 1;
    });
    
    // Insert all prospects
    const insertedProspects = await db.insert(draftProspects).values(prospects).returning();
    return insertedProspects;
  }

  // Draft pick methods
  async getDraftPick(id: string): Promise<DraftPick | undefined> {
    const [pick] = await db.select().from(draftPicks).where(eq(draftPicks.id, id));
    return pick || undefined;
  }

  async getDraftPicksBySeasonId(seasonId: string): Promise<DraftPick[]> {
    return await db.select().from(draftPicks)
      .where(eq(draftPicks.seasonId, seasonId))
      .orderBy(draftPicks.pickNumber);
  }

  async getDraftPicksByTeamId(seasonId: string, teamId: string): Promise<DraftPick[]> {
    return await db.select().from(draftPicks)
      .where(and(eq(draftPicks.seasonId, seasonId), eq(draftPicks.currentOwner, teamId)))
      .orderBy(draftPicks.pickNumber);
  }

  async createDraftPick(pick: InsertDraftPick): Promise<DraftPick> {
    const [newPick] = await db.insert(draftPicks).values(pick).returning();
    return newPick;
  }

  async updateDraftPick(id: string, pick: Partial<InsertDraftPick>): Promise<DraftPick> {
    const [updatedPick] = await db.update(draftPicks).set(pick).where(eq(draftPicks.id, id)).returning();
    return updatedPick;
  }

  async deleteDraftPick(id: string): Promise<void> {
    await db.delete(draftPicks).where(eq(draftPicks.id, id));
  }

  async deleteDraftPicksByTeamId(teamId: string): Promise<void> {
    await db.delete(draftPicks).where(or(
      eq(draftPicks.originalTeamId, teamId),
      eq(draftPicks.currentOwner, teamId)
    ));
  }

  async generateDraftOrder(seasonId: string, rounds: number = 6): Promise<DraftPick[]> {
    // Get ladder positions for the season to determine draft order
    const ladder = await this.getLadderBySeasonId(seasonId);
    
    if (ladder.length === 0) {
      throw new Error('No teams found for season - cannot generate draft order');
    }
    
    // Reverse order for draft (worst team picks first)
    const draftOrder = [...ladder].reverse();
    
    const picks: InsertDraftPick[] = [];
    let pickNumber = 1;
    
    for (let round = 1; round <= rounds; round++) {
      for (const team of draftOrder) {
        picks.push({
          seasonId,
          round,
          pickNumber,
          originalTeamId: team.teamId,
          currentOwner: team.teamId
        });
        pickNumber++;
      }
    }
    
    // Insert all picks
    const insertedPicks = await db.insert(draftPicks).values(picks).returning();
    return insertedPicks;
  }

  // Draft selection
  async makeDraftSelection(pickId: string, prospectId: string): Promise<{ pick: DraftPick; prospect: DraftProspect; player: Player }> {
    const pick = await this.getDraftPick(pickId);
    const prospect = await this.getDraftProspect(prospectId);
    
    if (!pick) throw new Error('Draft pick not found');
    if (!prospect) throw new Error('Draft prospect not found');
    if (pick.isUsed) throw new Error('Draft pick already used');
    if (prospect.isDrafted) throw new Error('Prospect already drafted');
    
    // Create player from prospect with appropriate salary based on draft position
    let rookieSalary: number;
    if (pick.round === 1) {
      // First round picks get $150k (AFL requirement)
      rookieSalary = 150000;
    } else {
      // Other rounds get minimum wage $125k with small variance
      rookieSalary = 125000 + Math.floor(Math.random() * 25000); // $125k-$150k for later rounds
    }
    
    const player = await this.createPlayer({
      firstName: prospect.firstName,
      lastName: prospect.lastName,
      position: prospect.position,
      height: prospect.height,
      weight: prospect.weight,
      age: prospect.age,
      teamId: pick.currentOwner,
      pace: prospect.pace,
      defending: prospect.defending,
      marking: prospect.marking,
      kicking: prospect.kicking,
      agility: prospect.agility,
      strength: prospect.strength,
      endurance: prospect.endurance,
      vision: prospect.vision,
      leadership: prospect.leadership,
      contested: prospect.contested,
      pressure: prospect.pressure,
      goalAccuracy: prospect.goalAccuracy,
      versatility: prospect.versatility,
      salary: rookieSalary,
      contractYears: 2, // 2-year rookie contract
      experience: 0
    });
    
    // Update pick as used
    const updatedPick = await this.updateDraftPick(pickId, {
      isUsed: true,
      selectedProspectId: prospectId
    });
    
    // Update prospect as drafted
    const updatedProspect = await this.updateDraftProspect(prospectId, {
      isDrafted: true,
      draftedBy: pick.currentOwner,
      draftRound: pick.round,
      draftPick: pick.pickNumber
    });
    
    return {
      pick: updatedPick,
      prospect: updatedProspect,
      player
    };
  }

  // Trade methods
  async getTrade(id: string): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade || undefined;
  }

  async getTradesBySeasonId(seasonId: string): Promise<TradeWithItems[]> {
    const seasonTrades = await db.select().from(trades)
      .where(eq(trades.seasonId, seasonId))
      .orderBy(desc(trades.proposedAt));
    
    const tradesWithItems: TradeWithItems[] = [];
    for (const trade of seasonTrades) {
      const proposingTeam = await this.getTeam(trade.proposingTeamId);
      const receivingTeam = await this.getTeam(trade.receivingTeamId);
      
      if (!proposingTeam || !receivingTeam) continue;
      
      const items = await db.select().from(tradeItems)
        .where(eq(tradeItems.tradeId, trade.id));
      
      const itemsWithDetails = [];
      for (const item of items) {
        const itemWithDetails: any = { ...item };
        
        if (item.playerId) {
          itemWithDetails.player = await this.getPlayer(item.playerId);
        }
        if (item.draftPickId) {
          itemWithDetails.draftPick = await this.getDraftPick(item.draftPickId);
        }
        
        itemsWithDetails.push(itemWithDetails);
      }
      
      tradesWithItems.push({
        ...trade,
        proposingTeam,
        receivingTeam,
        items: itemsWithDetails
      });
    }
    
    return tradesWithItems;
  }

  async getTradesByTeamId(teamId: string): Promise<Trade[]> {
    return await db.select().from(trades)
      .where(or(
        eq(trades.proposingTeamId, teamId),
        eq(trades.receivingTeamId, teamId)
      ))
      .orderBy(desc(trades.proposedAt));
  }

  async createTrade(trade: InsertTrade): Promise<Trade> {
    const [newTrade] = await db.insert(trades).values(trade).returning();
    return newTrade;
  }

  async updateTrade(id: string, trade: Partial<InsertTrade>): Promise<Trade> {
    const [updatedTrade] = await db.update(trades).set(trade).where(eq(trades.id, id)).returning();
    return updatedTrade;
  }

  async createTradeItem(item: InsertTradeItem): Promise<TradeItem> {
    const [newItem] = await db.insert(tradeItems).values(item).returning();
    return newItem;
  }

  async processTrade(tradeId: string): Promise<Trade> {
    const trade = await this.getTrade(tradeId);
    if (!trade) throw new Error('Trade not found');
    if (trade.status !== 'accepted') throw new Error('Trade not accepted');
    
    const items = await db.select().from(tradeItems)
      .where(eq(tradeItems.tradeId, tradeId));
    
    // Process each trade item
    for (const item of items) {
      if (item.itemType === 'player' && item.playerId) {
        // Transfer player to new team
        await this.updatePlayer(item.playerId, {
          teamId: item.toTeamId
        });
      } else if (item.itemType === 'draft_pick' && item.draftPickId) {
        // Transfer draft pick ownership
        await this.updateDraftPick(item.draftPickId, {
          currentOwner: item.toTeamId,
          tradedFor: `Trade with ${trade.proposingTeamId}`
        });
      }
    }
    
    // Mark trade as completed
    const updatedTrade = await this.updateTrade(tradeId, {
      status: 'completed'
    });
    
    return updatedTrade;
  }

  async deleteTrade(id: string): Promise<void> {
    // First delete all associated trade items
    await db.delete(tradeItems).where(eq(tradeItems.tradeId, id));
    // Then delete the trade itself
    await db.delete(trades).where(eq(trades.id, id));
  }

  async validateTrade(tradeId: string): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
    salaryCapImpact: {
      proposingTeam: { before: number; after: number; available: number };
      receivingTeam: { before: number; after: number; available: number };
    };
  }> {
    const trade = await this.getTrade(tradeId);
    if (!trade) throw new Error('Trade not found');

    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Get trade items
    const items = await db.select().from(tradeItems)
      .where(eq(tradeItems.tradeId, tradeId));

    // Check if trade is within deadline
    const withinDeadline = await this.isWithinTradeDeadline(trade.seasonId);
    if (!withinDeadline) {
      errors.push('Trade deadline has passed for this season');
    }

    // Calculate salary cap impact for both teams
    const proposingTeamPlayers = await this.getPlayersByTeamId(trade.proposingTeamId);
    const receivingTeamPlayers = await this.getPlayersByTeamId(trade.receivingTeamId);
    
    const proposingTeamBeforeSalary = proposingTeamPlayers.reduce((sum, p) => sum + p.salary, 0);
    const receivingTeamBeforeSalary = receivingTeamPlayers.reduce((sum, p) => sum + p.salary, 0);
    
    // Calculate salary changes from trade
    let proposingTeamSalaryChange = 0;
    let receivingTeamSalaryChange = 0;
    let proposingTeamRosterChange = 0;
    let receivingTeamRosterChange = 0;
    
    for (const item of items) {
      if (item.itemType === 'player' && item.playerId) {
        const player = await this.getPlayer(item.playerId);
        if (player) {
          if (item.fromTeamId === trade.proposingTeamId) {
            // Proposing team loses player
            proposingTeamSalaryChange -= player.salary;
            proposingTeamRosterChange -= 1;
            // Receiving team gains player
            receivingTeamSalaryChange += player.salary;
            receivingTeamRosterChange += 1;
          } else if (item.fromTeamId === trade.receivingTeamId) {
            // Receiving team loses player
            receivingTeamSalaryChange -= player.salary;
            receivingTeamRosterChange -= 1;
            // Proposing team gains player
            proposingTeamSalaryChange += player.salary;
            proposingTeamRosterChange += 1;
          }
        }
      }
    }

    const proposingTeamAfterSalary = proposingTeamBeforeSalary + proposingTeamSalaryChange;
    const receivingTeamAfterSalary = receivingTeamBeforeSalary + receivingTeamSalaryChange;
    
    // Check salary cap violations
    const SALARY_CAP = 13000000; // $13 million
    if (proposingTeamAfterSalary > SALARY_CAP) {
      errors.push(`Proposing team would exceed salary cap by $${(proposingTeamAfterSalary - SALARY_CAP).toLocaleString()}`);
    }
    if (receivingTeamAfterSalary > SALARY_CAP) {
      errors.push(`Receiving team would exceed salary cap by $${(receivingTeamAfterSalary - SALARY_CAP).toLocaleString()}`);
    }

    // Check roster limits (44 players max)
    const proposingTeamAfterRoster = proposingTeamPlayers.length + proposingTeamRosterChange;
    const receivingTeamAfterRoster = receivingTeamPlayers.length + receivingTeamRosterChange;
    
    if (proposingTeamAfterRoster > 44) {
      errors.push(`Proposing team would exceed roster limit (${proposingTeamAfterRoster}/44 players)`);
    }
    if (receivingTeamAfterRoster > 44) {
      errors.push(`Receiving team would exceed roster limit (${receivingTeamAfterRoster}/44 players)`);
    }
    
    if (proposingTeamAfterRoster < 35) {
      warnings.push(`Proposing team would have fewer than minimum players (${proposingTeamAfterRoster}/35)`);
    }
    if (receivingTeamAfterRoster < 35) {
      warnings.push(`Receiving team would have fewer than minimum players (${receivingTeamAfterRoster}/35)`);
    }

    // Validate pick ownership
    for (const item of items) {
      if (item.itemType === 'draft_pick' && item.draftPickId) {
        const pick = await this.getDraftPick(item.draftPickId);
        if (!pick) {
          errors.push('Draft pick not found');
        } else if (pick.currentOwner !== item.fromTeamId) {
          errors.push('Team does not own this draft pick');
        } else if (pick.isUsed) {
          errors.push('Draft pick has already been used');
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      salaryCapImpact: {
        proposingTeam: {
          before: proposingTeamBeforeSalary,
          after: proposingTeamAfterSalary,
          available: SALARY_CAP - proposingTeamAfterSalary
        },
        receivingTeam: {
          before: receivingTeamBeforeSalary,
          after: receivingTeamAfterSalary,
          available: SALARY_CAP - receivingTeamAfterSalary
        }
      }
    };
  }

  async getTeamTradeableAssets(teamId: string, seasonId: string): Promise<{
    players: Player[];
    draftPicks: DraftPick[];
    salaryCap: { used: number; available: number; total: number };
    rosterCount: number;
  }> {
    // Get all players for the team
    const teamPlayers = await this.getPlayersByTeamId(teamId);
    
    // Get all draft picks owned by the team for current and future seasons
    const teamPicks = await db.select().from(draftPicks)
      .where(and(
        eq(draftPicks.currentOwner, teamId),
        eq(draftPicks.isUsed, false)
      ))
      .orderBy(draftPicks.pickNumber);
    
    // Calculate salary cap usage
    const totalSalary = teamPlayers.reduce((sum, player) => sum + player.salary, 0);
    const SALARY_CAP = 13000000;
    
    return {
      players: teamPlayers,
      draftPicks: teamPicks,
      salaryCap: {
        used: totalSalary,
        available: SALARY_CAP - totalSalary,
        total: SALARY_CAP
      },
      rosterCount: teamPlayers.length
    };
  }

  async calculatePickValue(pick: DraftPick): Promise<number> {
    // AFL pick value calculation based on pick number and round
    // First round picks are significantly more valuable
    const baseValue = Math.max(1000 - (pick.pickNumber * 10), 100);
    
    // Round multipliers (first round is most valuable)
    const roundMultipliers = [2.0, 1.5, 1.2, 1.0, 0.8, 0.6];
    const multiplier = roundMultipliers[pick.round - 1] || 0.5;
    
    return Math.round(baseValue * multiplier);
  }

  async isWithinTradeDeadline(seasonId: string): Promise<boolean> {
    const season = await this.getSeason(seasonId);
    if (!season || season.currentRound === null) return false;
    
    // AFL trade deadline is typically after Round 13 during the season
    // During off-season, trading is generally open
    if (season.currentRound <= 13) {
      return true; // Within season trading period
    }
    
    // Check if it's off-season (could implement more complex logic here)
    return season.currentRound >= 23; // After finals, off-season trading
  }

  // GAME CALENDAR METHODS

  async advanceGameDay(userId: string): Promise<{
    currentDate: Date;
    currentRound: number;
    seasonPhase: string;
    weather: any;
  }> {
    // Get active season for user
    const activeSeason = await db.select().from(seasons)
      .where(and(eq(seasons.userId, userId), eq(seasons.isActive, true)))
      .limit(1);
    
    if (!activeSeason.length) {
      throw new Error('No active season found for user');
    }

    const season = activeSeason[0];
    const currentDate = new Date(season.currentDate || '2026-03-15');
    
    // Advance by one day
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    
    // Calculate if we need to advance round (matches are typically weekly)
    const daysSinceSeasonStart = Math.floor((newDate.getTime() - new Date('2026-03-15').getTime()) / (1000 * 60 * 60 * 24));
    const newRound = Math.min(Math.floor(daysSinceSeasonStart / 7) + 1, 25); // Max 25 rounds including finals
    
    // Generate random weather
    const weatherConditions = ['Sunny', 'Partly Cloudy', 'Overcast', 'Light Rain', 'Heavy Rain', 'Windy'];
    const weather = {
      condition: weatherConditions[Math.floor(Math.random() * weatherConditions.length)],
      temperature: Math.floor(Math.random() * 20) + 10, // 10-30°C
      wind: ['Light', 'Moderate', 'Strong'][Math.floor(Math.random() * 3)]
    };
    
    // Update season with new date and round
    await db.update(seasons)
      .set({ 
        currentDate: newDate,
        currentRound: newRound
      })
      .where(eq(seasons.id, season.id));
    
    const seasonPhase = this.getSeasonPhase(newRound);
    
    return {
      currentDate: newDate,
      currentRound: newRound,
      seasonPhase,
      weather
    };
  }

  async getGameCalendar(userId: string): Promise<{
    currentDate: Date;
    currentRound: number;
    seasonPhase: string;
    tradeStatus: any;
    weather: any;
  }> {
    // Get active season
    const activeSeason = await db.select().from(seasons)
      .where(and(eq(seasons.userId, userId), eq(seasons.isActive, true)))
      .limit(1);
    
    if (!activeSeason.length) {
      throw new Error('No active season found for user');
    }

    const season = activeSeason[0];
    const currentDate = new Date(season.currentDate || '2026-03-15');
    const currentRound = season.currentRound || 1;
    
    const seasonPhase = this.getSeasonPhase(currentRound);
    const tradeStatus = this.getTradeStatus(currentRound);
    
    // Generate consistent weather based on date
    const weather = {
      condition: 'Partly Cloudy',
      temperature: 18,
      wind: 'Light'
    };
    
    return {
      currentDate,
      currentRound,
      seasonPhase,
      tradeStatus,
      weather
    };
  }

  private getSeasonPhase(round: number): string {
    if (round <= 0) return 'Pre-Season';
    if (round <= 22) return 'Home & Away Season';
    if (round <= 25) return 'Finals Series';
    return 'Off-Season';
  }

  private getTradeStatus(round: number): { status: string; color: string; deadline: string } {
    if (round <= 13) return { 
      status: 'Open', 
      color: 'text-green-600', 
      deadline: `${13 - round} rounds remaining` 
    };
    if (round <= 22) return { 
      status: 'Closed', 
      color: 'text-red-600', 
      deadline: 'Trade period ended' 
    };
    return { 
      status: 'Open', 
      color: 'text-green-600', 
      deadline: 'Off-season trading' 
    };
  }

  async getAllTeams(): Promise<Team[]> {
    const allTeams = await db.select().from(teams);
    return allTeams;
  }

  // Enhanced timing enforcement
  async validateTradeAccess(seasonId?: string): Promise<{ allowed: boolean; reason?: string }> {
    if (!seasonId) {
      return { allowed: false, reason: 'No active season' };
    }
    
    const isWithinDeadline = await this.isWithinTradeDeadline(seasonId);
    if (!isWithinDeadline) {
      return { 
        allowed: false, 
        reason: 'Trade deadline has passed. Trading resumes in off-season.' 
      };
    }
    
    return { allowed: true };
  }

  async validateDraftAccess(seasonId?: string): Promise<{ allowed: boolean; reason?: string }> {
    if (!seasonId) {
      return { allowed: false, reason: 'No active season' };
    }
    
    const season = await this.getSeason(seasonId);
    if (!season) {
      return { allowed: false, reason: 'Season not found' };
    }
    
    // Draft typically happens in off-season (after round 25)
    if ((season.currentRound || 1) < 23) {
      return { 
        allowed: false, 
        reason: 'Draft occurs during off-season after finals series.' 
      };
    }
    
    return { allowed: true };
  }

  // Injury methods
  async getInjury(id: string): Promise<Injury | undefined> {
    const [injury] = await db.select().from(injuries).where(eq(injuries.id, id));
    return injury || undefined;
  }

  async getInjuriesBySeasonId(seasonId: string): Promise<InjuryWithPlayer[]> {
    const seasonInjuries = await db.select().from(injuries)
      .where(eq(injuries.seasonId, seasonId))
      .orderBy(desc(injuries.sustainedDate));
    
    const injuriesWithPlayers: InjuryWithPlayer[] = [];
    for (const injury of seasonInjuries) {
      const player = await this.getPlayer(injury.playerId);
      if (player) {
        injuriesWithPlayers.push({ ...injury, player });
      }
    }
    
    return injuriesWithPlayers;
  }

  async getInjuriesByPlayerId(playerId: string): Promise<Injury[]> {
    return await db.select().from(injuries)
      .where(eq(injuries.playerId, playerId))
      .orderBy(desc(injuries.sustainedDate));
  }

  async createInjury(injury: InsertInjury): Promise<Injury> {
    const [newInjury] = await db.insert(injuries).values(injury).returning();
    return newInjury;
  }

  async updateInjury(id: string, injury: Partial<InsertInjury>): Promise<Injury> {
    const [updatedInjury] = await db.update(injuries).set(injury).where(eq(injuries.id, id)).returning();
    return updatedInjury;
  }

  async deleteInjury(id: string): Promise<void> {
    await db.delete(injuries).where(eq(injuries.id, id));
  }

  // Suspension methods
  async getSuspension(id: string): Promise<Suspension | undefined> {
    const [suspension] = await db.select().from(suspensions).where(eq(suspensions.id, id));
    return suspension || undefined;
  }

  async getSuspensionsBySeasonId(seasonId: string): Promise<SuspensionWithPlayer[]> {
    const seasonSuspensions = await db.select().from(suspensions)
      .where(eq(suspensions.seasonId, seasonId))
      .orderBy(desc(suspensions.suspensionDate));
    
    const suspensionsWithPlayers: SuspensionWithPlayer[] = [];
    for (const suspension of seasonSuspensions) {
      const player = await this.getPlayer(suspension.playerId);
      if (player) {
        suspensionsWithPlayers.push({ ...suspension, player });
      }
    }
    
    return suspensionsWithPlayers;
  }

  async getSuspensionsByPlayerId(playerId: string): Promise<Suspension[]> {
    return await db.select().from(suspensions)
      .where(eq(suspensions.playerId, playerId))
      .orderBy(desc(suspensions.suspensionDate));
  }

  async createSuspension(suspension: InsertSuspension): Promise<Suspension> {
    const [newSuspension] = await db.insert(suspensions).values(suspension).returning();
    return newSuspension;
  }

  async updateSuspension(id: string, suspension: Partial<InsertSuspension>): Promise<Suspension> {
    const [updatedSuspension] = await db.update(suspensions).set(suspension).where(eq(suspensions.id, id)).returning();
    return updatedSuspension;
  }

  async deleteSuspension(id: string): Promise<void> {
    await db.delete(suspensions).where(eq(suspensions.id, id));
  }
}

export const storage = new DatabaseStorage();