import { type User, type InsertUser, type Team, type InsertTeam, type Player, type InsertPlayer, type Season, type InsertSeason, type Fixture, type InsertFixture, type LadderPosition, type InsertLadderPosition, type GameState, type InsertGameState, type TeamWithPlayers, type PlayerWithTeam, type FixtureWithTeams, type LadderTeam } from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private teams: Map<string, Team>;
  private players: Map<string, Player>;
  private seasons: Map<string, Season>;
  private fixtures: Map<string, Fixture>;
  private ladderPositions: Map<string, LadderPosition>;
  private gameStates: Map<string, GameState>;

  constructor() {
    this.users = new Map();
    this.teams = new Map();
    this.players = new Map();
    this.seasons = new Map();
    this.fixtures = new Map();
    this.ladderPositions = new Map();
    this.gameStates = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Team methods
  async getTeam(id: string): Promise<Team | undefined> {
    return this.teams.get(id);
  }

  async getTeamWithPlayers(id: string): Promise<TeamWithPlayers | undefined> {
    const team = this.teams.get(id);
    if (!team) return undefined;

    const players = Array.from(this.players.values()).filter(player => player.teamId === id);
    return { ...team, players };
  }

  async getTeamsByUserId(userId: string): Promise<Team[]> {
    return Array.from(this.teams.values()).filter(team => team.userId === userId);
  }

  async createTeam(insertTeam: InsertTeam): Promise<Team> {
    const id = randomUUID();
    const team: Team = { 
      ...insertTeam, 
      id, 
      createdAt: new Date(),
      userId: insertTeam.userId || null,
      logo: insertTeam.logo || null,
      emoji: insertTeam.emoji || null,
      isUserTeam: insertTeam.isUserTeam || false
    };
    this.teams.set(id, team);
    return team;
  }

  async updateTeam(id: string, teamUpdate: Partial<InsertTeam>): Promise<Team> {
    const team = this.teams.get(id);
    if (!team) throw new Error('Team not found');

    const updatedTeam = { ...team, ...teamUpdate };
    this.teams.set(id, updatedTeam);
    return updatedTeam;
  }

  async deleteTeam(id: string): Promise<void> {
    this.teams.delete(id);
    // Also delete all players in this team
    Array.from(this.players.values())
      .filter(player => player.teamId === id)
      .forEach(player => this.players.delete(player.id));
  }

  // Player methods
  async getPlayer(id: string): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async getPlayerWithTeam(id: string): Promise<PlayerWithTeam | undefined> {
    const player = this.players.get(id);
    if (!player) return undefined;

    const team = this.teams.get(player.teamId);
    if (!team) return undefined;

    return { ...player, team };
  }

  async getPlayersByTeamId(teamId: string): Promise<Player[]> {
    return Array.from(this.players.values()).filter(player => player.teamId === teamId);
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const id = randomUUID();
    const player: Player = { 
      ...insertPlayer, 
      id, 
      createdAt: new Date(),
      experience: insertPlayer.experience || 0,
      portraitData: insertPlayer.portraitData || null,
      isCaptain: insertPlayer.isCaptain || false,
      isViceCaptain: insertPlayer.isViceCaptain || false
    };
    this.players.set(id, player);
    return player;
  }

  async updatePlayer(id: string, playerUpdate: Partial<InsertPlayer>): Promise<Player> {
    const player = this.players.get(id);
    if (!player) throw new Error('Player not found');

    const updatedPlayer = { ...player, ...playerUpdate };
    this.players.set(id, updatedPlayer);
    return updatedPlayer;
  }

  async deletePlayer(id: string): Promise<void> {
    this.players.delete(id);
  }

  // Season methods
  async getSeason(id: string): Promise<Season | undefined> {
    return this.seasons.get(id);
  }

  async getActiveSeasonByUserId(userId: string): Promise<Season | undefined> {
    return Array.from(this.seasons.values())
      .find(season => season.userId === userId && season.isActive);
  }

  async createSeason(insertSeason: InsertSeason): Promise<Season> {
    const id = randomUUID();
    const season: Season = { 
      ...insertSeason, 
      id, 
      createdAt: new Date(),
      currentRound: insertSeason.currentRound || 1,
      isActive: insertSeason.isActive !== false
    };
    this.seasons.set(id, season);
    return season;
  }

  async updateSeason(id: string, seasonUpdate: Partial<InsertSeason>): Promise<Season> {
    const season = this.seasons.get(id);
    if (!season) throw new Error('Season not found');

    const updatedSeason = { ...season, ...seasonUpdate };
    this.seasons.set(id, updatedSeason);
    return updatedSeason;
  }

  // Fixture methods
  async getFixture(id: string): Promise<Fixture | undefined> {
    return this.fixtures.get(id);
  }

  async getFixtureWithTeams(id: string): Promise<FixtureWithTeams | undefined> {
    const fixture = this.fixtures.get(id);
    if (!fixture) return undefined;

    const homeTeam = this.teams.get(fixture.homeTeamId);
    const awayTeam = this.teams.get(fixture.awayTeamId);
    
    if (!homeTeam || !awayTeam) return undefined;

    return { ...fixture, homeTeam, awayTeam };
  }

  async getFixturesBySeasonId(seasonId: string): Promise<Fixture[]> {
    return Array.from(this.fixtures.values()).filter(fixture => fixture.seasonId === seasonId);
  }

  async getFixturesByRound(seasonId: string, round: number): Promise<FixtureWithTeams[]> {
    const fixtures = Array.from(this.fixtures.values())
      .filter(fixture => fixture.seasonId === seasonId && fixture.round === round);

    const fixturesWithTeams: FixtureWithTeams[] = [];
    for (const fixture of fixtures) {
      const homeTeam = this.teams.get(fixture.homeTeamId);
      const awayTeam = this.teams.get(fixture.awayTeamId);
      
      if (homeTeam && awayTeam) {
        fixturesWithTeams.push({ ...fixture, homeTeam, awayTeam });
      }
    }

    return fixturesWithTeams;
  }

  async createFixture(insertFixture: InsertFixture): Promise<Fixture> {
    const id = randomUUID();
    const fixture: Fixture = { 
      ...insertFixture, 
      id,
      homeScore: insertFixture.homeScore || null,
      awayScore: insertFixture.awayScore || null,
      isCompleted: insertFixture.isCompleted || false,
      weather: insertFixture.weather || null,
      matchData: insertFixture.matchData || null,
      scheduledDate: insertFixture.scheduledDate || null,
      completedAt: insertFixture.completedAt || null
    };
    this.fixtures.set(id, fixture);
    return fixture;
  }

  async updateFixture(id: string, fixtureUpdate: Partial<InsertFixture>): Promise<Fixture> {
    const fixture = this.fixtures.get(id);
    if (!fixture) throw new Error('Fixture not found');

    const updatedFixture = { ...fixture, ...fixtureUpdate };
    this.fixtures.set(id, updatedFixture);
    return updatedFixture;
  }

  // Ladder methods
  async getLadderPosition(seasonId: string, teamId: string): Promise<LadderPosition | undefined> {
    return Array.from(this.ladderPositions.values())
      .find(pos => pos.seasonId === seasonId && pos.teamId === teamId);
  }

  async getLadderBySeasonId(seasonId: string): Promise<LadderTeam[]> {
    const positions = Array.from(this.ladderPositions.values())
      .filter(pos => pos.seasonId === seasonId)
      .sort((a, b) => {
        // Sort by points descending, then by percentage descending
        if (a.points !== b.points) return b.points - a.points;
        return b.percentage - a.percentage;
      });

    const ladderTeams: LadderTeam[] = [];
    for (const position of positions) {
      const team = this.teams.get(position.teamId);
      if (team) {
        ladderTeams.push({ ...team, ...position });
      }
    }

    return ladderTeams;
  }

  async createLadderPosition(insertPosition: InsertLadderPosition): Promise<LadderPosition> {
    const id = randomUUID();
    const position: LadderPosition = { ...insertPosition, id };
    this.ladderPositions.set(id, position);
    return position;
  }

  async updateLadderPosition(seasonId: string, teamId: string, positionUpdate: Partial<InsertLadderPosition>): Promise<LadderPosition> {
    const position = Array.from(this.ladderPositions.values())
      .find(pos => pos.seasonId === seasonId && pos.teamId === teamId);
    
    if (!position) throw new Error('Ladder position not found');

    const updatedPosition = { ...position, ...positionUpdate };
    this.ladderPositions.set(position.id, updatedPosition);
    return updatedPosition;
  }

  // Game state methods
  async getGameState(id: string): Promise<GameState | undefined> {
    return this.gameStates.get(id);
  }

  async getGameStatesByUserId(userId: string): Promise<GameState[]> {
    return Array.from(this.gameStates.values()).filter(state => state.userId === userId);
  }

  async createGameState(insertGameState: InsertGameState): Promise<GameState> {
    const id = randomUUID();
    const gameState: GameState = { ...insertGameState, id, lastSaved: new Date() };
    this.gameStates.set(id, gameState);
    return gameState;
  }

  async updateGameState(id: string, gameStateUpdate: Partial<InsertGameState>): Promise<GameState> {
    const gameState = this.gameStates.get(id);
    if (!gameState) throw new Error('Game state not found');

    const updatedGameState = { ...gameState, ...gameStateUpdate, lastSaved: new Date() };
    this.gameStates.set(id, updatedGameState);
    return updatedGameState;
  }

  async deleteGameState(id: string): Promise<void> {
    this.gameStates.delete(id);
  }
}

export const storage = new MemStorage();
