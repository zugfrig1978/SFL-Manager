import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTeamSchema, insertPlayerSchema, insertSeasonSchema, insertFixtureSchema, insertGameStateSchema, insertAwardSchema, insertAwardVoteSchema, insertSeasonAwardSchema, insertDraftProspectSchema, insertDraftPickSchema, insertTradeSchema, insertTradeItemSchema, insertInjurySchema, updateInjurySchema, insertSuspensionSchema, updateSuspensionSchema } from "@shared/schema";
import { z } from "zod";
import { fixtureGenerator } from "../client/src/lib/fixture-generator";
// Removed unused import
// Server-side player generation (simplified version)
const AFL_POSITIONS = {
  'Back Pocket': { count: 4, heightRange: [175, 190] },
  'Full Back': { count: 3, heightRange: [188, 200] },
  'Half-Back': { count: 8, heightRange: [180, 195] },
  'Wing': { count: 4, heightRange: [175, 190] },
  'Centre': { count: 3, heightRange: [178, 192] },
  'Midfield': { count: 4, heightRange: [175, 190] },
  'Ruck': { count: 2, heightRange: [195, 210] },
  'Rover': { count: 1, heightRange: [170, 185] },
  'Ruck-Rover': { count: 1, heightRange: [175, 195] },
  'Half-Forward': { count: 6, heightRange: [180, 195] },
  'Centre Half-Forward': { count: 2, heightRange: [185, 205] },
  'Forward Pocket': { count: 4, heightRange: [170, 185] },
  'Full Forward': { count: 2, heightRange: [185, 205] }
} as const;

const FIRST_NAMES = ['James', 'Robert', 'John', 'Michael', 'David', 'William', 'Richard', 'Joseph', 'Thomas', 'Christopher', 'Charles', 'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Paul', 'Andrew', 'Kenneth', 'Brad', 'Jake', 'Nick', 'Alex', 'Ryan', 'Tyler', 'Connor', 'Luke', 'Shane', 'Blake'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker', 'Hall', 'Young'];

// Salary cap-aware player generation
import { SALARY_CAP, SALARY_BANDS } from '@shared/schema';

// Helper to get simple salary range for generation
const SALARY_RANGES = {
  rookie: SALARY_BANDS.rookie.range,
  developing: SALARY_BANDS.developing.range,
  established: SALARY_BANDS.established.range,
  star: SALARY_BANDS.star.range,
  superstar: SALARY_BANDS.superstar.range
} as const;

function assignSalaryBand(index: number, totalPlayers: number): keyof typeof SALARY_BANDS {
  if (index < 15) return 'rookie';           // First 15 players
  if (index < 28) return 'developing';       // Next 13 players  
  if (index < 37) return 'established';      // Next 9 players
  if (index < 41) return 'star';             // Next 4 players
  return 'superstar';                        // Last 3 players
}

function generateSalaryCapCompliantSalary(playerIndex: number, totalPlayers: number): number {
  const band = assignSalaryBand(playerIndex, totalPlayers);
  const [min, max] = SALARY_RANGES[band];
  
  // Add some variance but clamp to band bounds
  const variance = 0.8 + (Math.random() * 0.4); // 0.8 to 1.2 multiplier
  const baseSalary = min + (Math.random() * (max - min));
  const variedSalary = baseSalary * variance;
  
  // Clamp salary to band bounds after variance
  const clampedSalary = Math.min(max, Math.max(min, variedSalary));
  
  return Math.round(clampedSalary);
}

function generatePlayer(teamId: string, position: keyof typeof AFL_POSITIONS, playerIndex: number = 0): any {
  const positionData = AFL_POSITIONS[position];
  const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  const age = Math.floor(Math.random() * 17) + 18; // 18-35
  const [minHeight, maxHeight] = positionData.heightRange;
  const height = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
  const weight = 70 + ((height - 170) * 0.6) + (Math.random() - 0.5) * 10; // Realistic weight
  const baseStat = 60 + Math.random() * 30; // 60-90 base stats
  const salary = generateSalaryCapCompliantSalary(playerIndex, 44);
  
  return {
    firstName,
    lastName,
    position,
    height: Math.round(height),
    weight: Math.max(65, Math.min(120, Math.round(weight))),
    age,
    teamId,
    salary: Math.round(salary),
    contractYears: Math.floor(Math.random() * 4) + 1, // 1-4 years
    experience: Math.max(0, age - 18 + Math.floor(Math.random() * 3) - 1),
    pace: Math.round(baseStat + (Math.random() - 0.5) * 20),
    defending: Math.round(baseStat + (Math.random() - 0.5) * 20),
    marking: Math.round(baseStat + (Math.random() - 0.5) * 20),
    kicking: Math.round(baseStat + (Math.random() - 0.5) * 20),
    agility: Math.round(baseStat + (Math.random() - 0.5) * 20),
    strength: Math.round(baseStat + (Math.random() - 0.5) * 20),
    endurance: Math.round(baseStat + (Math.random() - 0.5) * 20),
    vision: Math.round(baseStat + (Math.random() - 0.5) * 20),
    leadership: Math.round(baseStat + (Math.random() - 0.5) * 20),
    contested: Math.round(baseStat + (Math.random() - 0.5) * 20),
    pressure: Math.round(baseStat + (Math.random() - 0.5) * 20),
    goalAccuracy: Math.round(baseStat + (Math.random() - 0.5) * 20),
    versatility: Math.round(baseStat + (Math.random() - 0.5) * 20),
    portraitData: null,
    isCaptain: false,
    isViceCaptain: false
  };
}

function generateSquad(teamId: string): any[] {
  const players = [];
  let playerIndex = 0;
  
  // Generate players with salary cap awareness
  for (const [position, data] of Object.entries(AFL_POSITIONS)) {
    for (let i = 0; i < data.count; i++) {
      players.push(generatePlayer(teamId, position as keyof typeof AFL_POSITIONS, playerIndex));
      playerIndex++;
    }
  }
  
  // Ensure total salary is under cap
  const totalSalary = players.reduce((sum, p) => sum + p.salary, 0);
  if (totalSalary > SALARY_CAP) {
    // Scale down salaries proportionally to fit under cap
    const scaleFactor = (SALARY_CAP * 0.95) / totalSalary; // 95% of cap for safety
    players.forEach(player => {
      player.salary = Math.round(player.salary * scaleFactor);
    });
  }
  
  return players;
}

const DEFAULT_USER_ID = 'demo-user-123';

// Helper to get userId with fallback for testing
async function getUserId(req: any): Promise<string | null> {
  // Force demo user for testing to prevent user ID mismatches
  if (process.env.NODE_ENV !== 'production') {
    return DEFAULT_USER_ID;
  }
  
  const userId = req.query?.userId || req.headers?.['x-user-id'] || req.cookies?.userId;
  if (userId) return userId as string;
  
  return null;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Team routes
  app.get("/api/teams", async (req, res) => {
    try {
      const userId = await getUserId(req);
      console.log("GET /api/teams - userId resolved to:", userId);
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }
      
      const teams = await storage.getTeamsByUserId(userId);
      console.log(`GET /api/teams - found ${teams.length} teams for userId ${userId}`);
      
      // Include squad size for each team to eliminate hooks in loops
      const teamsWithSquadSize = await Promise.all(
        teams.map(async (team) => {
          const players = await storage.getPlayersByTeamId(team.id);
          return { ...team, squadSize: players.length };
        })
      );
      
      res.json(teamsWithSquadSize);
    } catch (error) {
      console.error("Error fetching teams:", error);
      res.status(500).json({ message: "Failed to fetch teams" });
    }
  });

  app.get("/api/teams/:id", async (req, res) => {
    try {
      const team = await storage.getTeamWithPlayers(req.params.id);
      if (!team) {
        return res.status(404).json({ message: "Team not found" });
      }
      res.json(team);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch team" });
    }
  });

  app.post("/api/teams", async (req, res) => {
    try {
      const validatedData = insertTeamSchema.parse(req.body);
      
      // Ensure user exists for development - create default user if needed
      let user = await storage.getUserByUsername('demo-user');
      if (!user) {
        user = await storage.createUser({
          username: 'demo-user',
          password: 'password123'
        });
      }
      
      // Override userId with the ensured user ID
      const teamData = { ...validatedData, userId: user.id };
      const team = await storage.createTeam(teamData);
      
      // Check if user already has an active season, if not create one
      const existingSeason = await storage.getActiveSeasonByUserId(user.id);
      if (!existingSeason) {
        console.log('Creating new season for user after team creation');
        const newSeason = await storage.createSeason({
          year: 2026,
          currentRound: 1,
          currentDate: new Date('2026-03-15'),
          isActive: true,
          userId: user.id
        });
        console.log('Season created:', newSeason.id);
      }
      
      // Generate a full 44-player squad for the team
      const squadData = generateSquad(team.id);
      
      // Create all players in the database
      for (const playerData of squadData) {
        const validatedPlayerData = insertPlayerSchema.parse(playerData);
        await storage.createPlayer(validatedPlayerData);
      }
      
      // Return the team with the generated players
      const teamWithPlayers = await storage.getTeamWithPlayers(team.id);
      res.status(201).json(teamWithPlayers);
    } catch (error) {
      console.error("Error creating team:", error);
      if (error instanceof Error) {
        res.status(400).json({ message: "Invalid team data", details: error.message });
      } else {
        res.status(400).json({ message: "Invalid team data" });
      }
    }
  });

  app.patch("/api/teams/:id", async (req, res) => {
    try {
      const team = await storage.updateTeam(req.params.id, req.body);
      res.json(team);
    } catch (error) {
      res.status(400).json({ message: "Failed to update team" });
    }
  });

  // Player routes
  app.get("/api/players", async (req, res) => {
    try {
      const teamId = req.query.teamId as string;
      if (!teamId) {
        return res.status(400).json({ message: "Team ID required" });
      }
      
      const players = await storage.getPlayersByTeamId(teamId);
      res.json(players);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch players" });
    }
  });

  // Team-specific players route (avoids conflict with individual player lookup)
  app.get("/api/teams/:teamId/players", async (req, res) => {
    try {
      const teamId = req.params.teamId;
      if (!teamId) {
        return res.status(400).json({ message: "Team ID required" });
      }
      
      const players = await storage.getPlayersByTeamId(teamId);
      res.json(players);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch players" });
    }
  });

  app.get("/api/players/:id", async (req, res) => {
    try {
      const player = await storage.getPlayerWithTeam(req.params.id);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      res.json(player);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch player" });
    }
  });

  app.post("/api/players", async (req, res) => {
    try {
      const validatedData = insertPlayerSchema.parse(req.body);
      const player = await storage.createPlayer(validatedData);
      res.status(201).json(player);
    } catch (error) {
      res.status(400).json({ message: "Invalid player data" });
    }
  });

  app.patch("/api/players/:id", async (req, res) => {
    try {
      const player = await storage.updatePlayer(req.params.id, req.body);
      res.json(player);
    } catch (error) {
      res.status(400).json({ message: "Failed to update player" });
    }
  });

  // Season routes
  app.get("/api/seasons/active", async (req, res) => {
    try {
      const userId = await getUserId(req);
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }
      
      const season = await storage.getActiveSeasonByUserId(userId);
      res.json(season || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch active season" });
    }
  });

  app.post("/api/seasons", async (req, res) => {
    try {
      console.log("Season creation request body:", req.body);
      
      // Ensure user exists for development - create default user if needed
      let user = await storage.getUserByUsername('demo-user');
      if (!user) {
        user = await storage.createUser({
          username: 'demo-user',
          password: 'password123'
        });
        console.log("Created demo user:", user.id);
      }
      
      // Use the actual user ID from database instead of frontend-provided one
      const validatedData = insertSeasonSchema.parse({
        ...req.body,
        userId: user.id
      });
      console.log("Season validation successful:", validatedData);
      const season = await storage.createSeason(validatedData);
      res.status(201).json(season);
    } catch (error) {
      console.error("Season validation error:", error);
      if (error instanceof Error) {
        res.status(400).json({ message: "Invalid season data", error: error.message });
      } else {
        res.status(400).json({ message: "Invalid season data" });
      }
    }
  });

  app.patch("/api/seasons/:id", async (req, res) => {
    try {
      const season = await storage.updateSeason(req.params.id, req.body);
      res.json(season);
    } catch (error) {
      res.status(400).json({ message: "Failed to update season" });
    }
  });

  // Fixture routes
  app.get("/api/fixtures", async (req, res) => {
    try {
      const seasonId = req.query.seasonId as string;
      const round = req.query.round ? parseInt(req.query.round as string) : undefined;
      
      if (!seasonId) {
        return res.status(400).json({ message: "Season ID required" });
      }

      if (round) {
        const fixtures = await storage.getFixturesByRound(seasonId, round);
        res.json(fixtures);
      } else {
        // Get all fixtures with team data for list view
        const allFixtures = [];
        for (let r = 1; r <= 22; r++) {
          const roundFixtures = await storage.getFixturesByRound(seasonId, r);
          allFixtures.push(...roundFixtures);
        }
        res.json(allFixtures);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fixtures" });
    }
  });

  app.post("/api/fixtures", async (req, res) => {
    try {
      const validatedData = insertFixtureSchema.parse(req.body);
      const fixture = await storage.createFixture(validatedData);
      res.status(201).json(fixture);
    } catch (error) {
      res.status(400).json({ message: "Invalid fixture data" });
    }
  });

  app.patch("/api/fixtures/:id", async (req, res) => {
    try {
      const fixture = await storage.updateFixture(req.params.id, req.body);
      res.json(fixture);
    } catch (error) {
      res.status(400).json({ message: "Failed to update fixture" });
    }
  });

  // Ladder routes
  app.get("/api/ladder/:seasonId", async (req, res) => {
    try {
      const ladder = await storage.getLadderBySeasonId(req.params.seasonId);
      res.json(ladder);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ladder" });
    }
  });

  // Game state routes
  app.get("/api/game-states", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }
      
      const gameStates = await storage.getGameStatesByUserId(userId);
      res.json(gameStates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch game states" });
    }
  });

  app.post("/api/game-states", async (req, res) => {
    try {
      const validatedData = insertGameStateSchema.parse(req.body);
      const gameState = await storage.createGameState(validatedData);
      res.status(201).json(gameState);
    } catch (error) {
      res.status(400).json({ message: "Invalid game state data" });
    }
  });

  app.patch("/api/game-states/:id", async (req, res) => {
    try {
      const gameState = await storage.updateGameState(req.params.id, req.body);
      res.json(gameState);
    } catch (error) {
      res.status(400).json({ message: "Failed to update game state" });
    }
  });

  // Team generation endpoint for creating AI teams and user team with full squad
  app.post("/api/generate-teams", async (req, res) => {
    try {
      const { userTeam, userId } = req.body;
      console.log('POST /api/generate-teams - received userId:', userId);
      console.log('POST /api/generate-teams - received userTeam:', userTeam);
      
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }
      
      // Use the provided userId directly instead of creating a different demo user
      let user = await storage.getUser(userId);
      if (!user) {
        // If user doesn't exist, create with a unique username based on userId
        user = await storage.createUser({
          username: `demo-user-${userId.slice(-8)}`, // Use last 8 chars of userId for uniqueness
          password: 'password123'
        });
        console.log('Created new user:', user.id, 'with username:', user.username);
      } else {
        console.log('Using existing user:', user.id, 'with username:', user.username);
      }
      
      // CRITICAL FIX: Clear existing teams first to prevent duplication
      const existingTeams = await storage.getTeamsByUserId(user.id);
      if (existingTeams.length > 0) {
        console.log(`Clearing ${existingTeams.length} existing teams for user ${user.id}`);
        
        // Get active season
        const activeSeasons = await storage.getActiveSeasonByUserId(user.id);
        
        // 1. Delete trades first (and their associated trade items)
        for (const team of existingTeams) {
          const trades = await storage.getTradesByTeamId(team.id);
          console.log(`Deleting ${trades.length} trades for team ${team.id}`);
          for (const trade of trades) {
            await storage.deleteTrade(trade.id); // This also deletes associated trade items
          }
        }
        
        // 2. Delete draft picks that reference these teams
        for (const team of existingTeams) {
          console.log(`Deleting draft picks for team ${team.id}`);
          await storage.deleteDraftPicksByTeamId(team.id);
        }
        
        // 3. Delete ladder positions that reference these teams
        for (const team of existingTeams) {
          console.log(`Deleting ladder positions for team ${team.id}`);
          await storage.deleteLadderPositionsByTeamId(team.id);
        }
        
        // 4. Delete fixtures that reference these teams
        if (activeSeasons) {
          const fixtures = await storage.getFixturesBySeasonId(activeSeasons.id);
          console.log(`Deleting ${fixtures.length} fixtures for season ${activeSeasons.id}`);
          for (const fixture of fixtures) {
            await storage.deleteFixture(fixture.id);
          }
        }
        
        // 5. Delete players (foreign key constraint)
        for (const team of existingTeams) {
          const players = await storage.getPlayersByTeamId(team.id);
          console.log(`Deleting ${players.length} players for team ${team.id}`);
          for (const player of players) {
            await storage.deletePlayer(player.id);
          }
        }
        
        // 6. Finally delete teams
        for (const team of existingTeams) {
          await storage.deleteTeam(team.id);
        }
        
        console.log(`Successfully cleared all existing data for user ${user.id}`);
      }
      
      // Create AI teams (predefined teams from spec)
      const aiTeams = [
        { location: 'Amity Island', nickname: 'Sharks', coach: 'Chief Brody', ground: 'Amity Beach', members: 65432, colors: ['#0066cc', '#ffffff'], logo: 'sharks.png', emoji: '🦈' },
        { location: 'Castle Rock', nickname: 'Inmates', coach: 'Andy Dufresne', ground: 'Shawshank Field', members: 45123, colors: ['#666666', '#ffffff'], logo: 'inmates.png', emoji: '⛓️' },
        { location: 'Derry', nickname: 'Clowns', coach: 'Georgie Denbrough', ground: 'Float Field', members: 40534, colors: ['#ff0000', '#ffffff'], logo: 'clowns.png', emoji: '🤡' },
        { location: 'Hill Valley', nickname: 'Scientists', coach: 'Doc Brown', ground: 'Clock Tower Ground', members: 88234, colors: ['#00ff00', '#000000'], logo: 'scientists.png', emoji: '🔬' },
        { location: 'Hope', nickname: 'Veterans', coach: 'John Rambo', ground: 'First Blood Stadium', members: 67891, colors: ['#008000', '#000000'], logo: 'veterans.png', emoji: '🎖️' },
        { location: 'Philadelphia', nickname: 'Southpaws', coach: 'Rocky Balboa', ground: 'Steps Stadium', members: 123456, colors: ['#ff6600', '#000000'], logo: 'southpaws.png', emoji: '🥊' },
        { location: 'Reseda', nickname: 'Senseis', coach: 'Mr. Miyagi', ground: 'Cobra Kai Dojo', members: 84721, colors: ['#ffff00', '#000000'], logo: 'senseis.png', emoji: '🥋' },
        { location: 'Springwood', nickname: 'Slashers', coach: 'Fred Kreuger', ground: 'Elm St', members: 76439, colors: ['#8b0000', '#000000'], logo: 'slashers.png', emoji: '🔪' },
        { location: 'Stratton', nickname: 'Brokers', coach: 'Jordan Belfort', ground: 'Wall Street Arena', members: 234567, colors: ['#ffd700', '#000000'], logo: 'brokers.png', emoji: '💰' },
        { location: 'Tatooine', nickname: 'Lords', coach: 'Obi-Wan Kenobi', ground: 'Twin Suns Stadium', members: 77777, colors: ['#add8e6', '#000000'], logo: 'lords.png', emoji: '⚔️' },
        { location: 'Winter River', nickname: 'Ghosts', coach: 'Beetlejuice', ground: 'Handbook for the Recently Deceased Field', members: 66666, colors: ['#800080', '#ffffff'], logo: 'ghosts.png', emoji: '👻' }
      ];

      const createdTeams = [];

      // Create user team - ensure colors array is properly set
      const processedUserTeam = {
        ...userTeam,
        coach: 'You', // User is the coach of their team
        members: 50000, // Default member count for user team
        colors: userTeam.colors || [], // Keep colors as array for database
        isUserTeam: true,
        userId: user.id
      };
      
      console.log('Creating user team with processed data:', processedUserTeam);
      const userTeamData = await storage.createTeam(processedUserTeam);
      createdTeams.push(userTeamData);

      // Create AI teams
      for (const aiTeam of aiTeams) {
        const team = await storage.createTeam({
          ...aiTeam,
          isUserTeam: false,
          userId: user.id
        });
        createdTeams.push(team);
      }

      // Generate players for all teams
      for (const team of createdTeams) {
        const players = generateSquad(team.id);
        for (const player of players) {
          await storage.createPlayer(player);
        }
      }

      res.status(201).json(createdTeams);
    } catch (error) {
      console.error("Team generation error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to generate teams", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to generate teams" });
      }
    }
  });

  // Season with fixture generation endpoint
  app.post("/api/generate-season", async (req, res) => {
    try {
      const userId = await getUserId(req);
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      // Ensure user exists for development - create default user if needed
      let user = await storage.getUserByUsername('demo-user');
      if (!user) {
        user = await storage.createUser({
          username: 'demo-user',
          password: 'password123'
        });
      }

      // Check if teams exist (need exactly 12 teams for SFL season)
      console.log("POST /api/generate-season - querying teams for userId:", userId);
      const teams = await storage.getTeamsByUserId(userId);
      console.log("POST /api/generate-season - found teams:", teams.length);
      if (teams.length !== 12) {
        return res.status(400).json({ 
          message: `Need exactly 12 teams for season generation, found ${teams.length}. Generate teams first.` 
        });
      }

      // Create new season
      const season = await storage.createSeason({
        year: 2026,
        currentRound: 1,
        isActive: true,
        userId: userId
      });

      // Generate fixtures using circle method
      const teamIds = teams.map(team => team.id);
      const seasonFixtures = fixtureGenerator.generateSeasonFixtures(season.id, teamIds);
      
      // Apply weather conditions
      const fixturesWithWeather = fixtureGenerator.applyWeatherConditions(seasonFixtures);

      // Create all fixtures in database
      const createdFixtures = [];
      for (const fixture of fixturesWithWeather) {
        const createdFixture = await storage.createFixture(fixture);
        createdFixtures.push(createdFixture);
      }

      // Initialize ladder positions for all teams
      const ladderPositions = [];
      for (const team of teams) {
        const position = await storage.createLadderPosition({
          seasonId: season.id,
          teamId: team.id,
          position: 1,
          played: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          pointsFor: 0,
          pointsAgainst: 0,
          percentage: 100.0,
          points: 0
        });
        ladderPositions.push(position);
      }

      res.status(201).json({
        season,
        fixturesCreated: createdFixtures.length,
        ladderPositionsCreated: ladderPositions.length,
        message: `Season ${season.year} created with ${createdFixtures.length} fixtures across 22 rounds`
      });

    } catch (error) {
      console.error("Season generation error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to generate season", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to generate season" });
      }
    }
  });

  // Match simulation endpoints
  app.post('/api/simulate-match/:fixtureId', async (req, res) => {
    try {
      const { fixtureId } = req.params;
      
      const result = await storage.simulateMatch(fixtureId);
      
      res.status(200).json({
        message: "Match simulated successfully",
        fixture: result,
        homeScore: result.homeScore || 0,
        awayScore: result.awayScore || 0,
        winner: (result.homeScore || 0) > (result.awayScore || 0) ? result.homeTeam.nickname : 
                (result.awayScore || 0) > (result.homeScore || 0) ? result.awayTeam.nickname : 'Draw'
      });
    } catch (error) {
      console.error("Match simulation error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to simulate match", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to simulate match" });
      }
    }
  });

  app.get('/api/next-fixtures/:seasonId', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const limit = parseInt(req.query.limit as string) || 6;
      
      const fixtures = await storage.getNextFixtures(seasonId, limit);
      
      res.status(200).json({
        fixtures,
        count: fixtures.length
      });
    } catch (error) {
      console.error("Next fixtures error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to get next fixtures", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to get next fixtures" });
      }
    }
  });

  // Duplicate ladder endpoint removed - using the first one at line 410

  // Captain management endpoints
  app.get('/api/teams/:teamId/captains', async (req, res) => {
    try {
      const { teamId } = req.params;
      
      const captains = await storage.getTeamCaptains(teamId);
      
      res.status(200).json({
        captain: captains.captain || null,
        viceCaptain: captains.viceCaptain || null
      });
    } catch (error) {
      console.error("Get captains error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to get team captains", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to get team captains" });
      }
    }
  });

  app.get('/api/teams/:teamId/players/leadership', async (req, res) => {
    try {
      const { teamId } = req.params;
      
      const players = await storage.getPlayersByTeamId(teamId);
      
      // Sort by leadership attribute for captain selection
      const leadershipRanked = players.sort((a, b) => b.leadership - a.leadership);
      
      res.status(200).json({
        players: leadershipRanked,
        count: leadershipRanked.length
      });
    } catch (error) {
      console.error("Get leadership players error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to get players for leadership", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to get players for leadership" });
      }
    }
  });

  app.post('/api/teams/:teamId/captain', async (req, res) => {
    try {
      const { teamId } = req.params;
      const { playerId } = req.body;
      
      if (!playerId) {
        return res.status(400).json({ message: "Player ID is required" });
      }
      
      const captain = await storage.setCaptain(teamId, playerId);
      
      res.status(200).json({
        message: "Captain appointed successfully",
        captain
      });
    } catch (error) {
      console.error("Set captain error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to set captain", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to set captain" });
      }
    }
  });

  app.post('/api/teams/:teamId/vice-captain', async (req, res) => {
    try {
      const { teamId } = req.params;
      const { playerId } = req.body;
      
      if (!playerId) {
        return res.status(400).json({ message: "Player ID is required" });
      }
      
      const viceCaptain = await storage.setViceCaptain(teamId, playerId);
      
      res.status(200).json({
        message: "Vice-captain appointed successfully",
        viceCaptain
      });
    } catch (error) {
      console.error("Set vice-captain error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to set vice-captain", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to set vice-captain" });
      }
    }
  });

  app.delete('/api/teams/:teamId/captain', async (req, res) => {
    try {
      const { teamId } = req.params;
      
      await storage.removeCaptain(teamId);
      
      res.status(200).json({
        message: "Captain removed successfully"
      });
    } catch (error) {
      console.error("Remove captain error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to remove captain", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to remove captain" });
      }
    }
  });

  app.delete('/api/teams/:teamId/vice-captain', async (req, res) => {
    try {
      const { teamId } = req.params;
      
      await storage.removeViceCaptain(teamId);
      
      res.status(200).json({
        message: "Vice-captain removed successfully"
      });
    } catch (error) {
      console.error("Remove vice-captain error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: "Failed to remove vice-captain", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to remove vice-captain" });
      }
    }
  });

  // Salary Cap Management
  app.get('/api/teams/:teamId/salary-cap', async (req, res) => {
    try {
      const { teamId } = req.params;
      const players = await storage.getPlayersByTeamId(teamId);
      
      const totalSalary = players.reduce((sum, player) => sum + player.salary, 0);
      const capUsed = (totalSalary / SALARY_CAP) * 100;
      const remainingCap = SALARY_CAP - totalSalary;
      const isCompliant = totalSalary <= SALARY_CAP;
      
      // Group players by salary bands
      const salaryBands = {
        superstar: players.filter(p => p.salary >= 1000000),
        star: players.filter(p => p.salary >= 600000 && p.salary < 1000000),
        established: players.filter(p => p.salary >= 300000 && p.salary < 600000),
        developing: players.filter(p => p.salary >= 100000 && p.salary < 300000),
        rookie: players.filter(p => p.salary < 100000)
      };

      res.json({
        totalSalary,
        salaryCap: SALARY_CAP,
        capUsed,
        remainingCap,
        isCompliant,
        playerCount: players.length,
        salaryBands: {
          superstar: { count: salaryBands.superstar.length, totalSalary: salaryBands.superstar.reduce((sum, p) => sum + p.salary, 0) },
          star: { count: salaryBands.star.length, totalSalary: salaryBands.star.reduce((sum, p) => sum + p.salary, 0) },
          established: { count: salaryBands.established.length, totalSalary: salaryBands.established.reduce((sum, p) => sum + p.salary, 0) },
          developing: { count: salaryBands.developing.length, totalSalary: salaryBands.developing.reduce((sum, p) => sum + p.salary, 0) },
          rookie: { count: salaryBands.rookie.length, totalSalary: salaryBands.rookie.reduce((sum, p) => sum + p.salary, 0) }
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get salary cap information" });
    }
  });

  app.put('/api/players/:playerId/contract', async (req, res) => {
    try {
      const { playerId } = req.params;
      const { salary, contractYears } = req.body;
      
      if (!salary || !contractYears) {
        return res.status(400).json({ message: "Salary and contract years are required" });
      }
      
      // Get player to check team salary cap compliance
      const player = await storage.getPlayer(playerId);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      
      // Check if new salary would breach cap
      const teamPlayers = await storage.getPlayersByTeamId(player.teamId);
      const currentTeamSalary = teamPlayers.reduce((sum, p) => sum + p.salary, 0);
      const newTeamSalary = currentTeamSalary - player.salary + salary;
      
      if (newTeamSalary > SALARY_CAP) {
        return res.status(400).json({ 
          message: "Contract would exceed salary cap",
          currentSalary: currentTeamSalary,
          newSalary: newTeamSalary,
          salaryCap: SALARY_CAP,
          excess: newTeamSalary - SALARY_CAP
        });
      }
      
      const updatedPlayer = await storage.updatePlayer(playerId, { salary, contractYears });
      res.json(updatedPlayer);
    } catch (error) {
      res.status(500).json({ message: "Failed to update player contract" });
    }
  });

  app.post('/api/teams/:teamId/salary-cap/adjust', async (req, res) => {
    try {
      const { teamId } = req.params;
      const players = await storage.getPlayersByTeamId(teamId);
      
      const totalSalary = players.reduce((sum, player) => sum + player.salary, 0);
      
      if (totalSalary <= SALARY_CAP) {
        return res.json({ message: "Team is already salary cap compliant", totalSalary, salaryCap: SALARY_CAP });
      }
      
      // Scale down all salaries proportionally to fit under cap
      const scaleFactor = (SALARY_CAP * 0.95) / totalSalary; // 95% of cap for safety
      
      const updatedPlayers = [];
      for (const player of players) {
        const newSalary = Math.round(player.salary * scaleFactor);
        const updatedPlayer = await storage.updatePlayer(player.id, { salary: newSalary });
        updatedPlayers.push(updatedPlayer);
      }
      
      const newTotalSalary = updatedPlayers.reduce((sum, player) => sum + player.salary, 0);
      
      res.json({
        message: "Salary cap adjusted successfully",
        playersAdjusted: updatedPlayers.length,
        oldTotalSalary: totalSalary,
        newTotalSalary,
        salaryCap: SALARY_CAP,
        scaleFactor: scaleFactor.toFixed(3)
      });
    } catch (error) {
      console.error("Salary cap adjustment error:", error);
      res.status(500).json({ message: "Failed to adjust salary cap" });
    }
  });

  // Award management endpoints
  
  // Get all active awards
  app.get('/api/awards', async (req, res) => {
    try {
      const awards = await storage.getActiveAwards();
      res.status(200).json({ awards });
    } catch (error) {
      console.error('Get awards error:', error);
      res.status(500).json({ message: 'Failed to get awards' });
    }
  });

  // Initialize standard AFL awards
  app.post('/api/awards/initialize', async (req, res) => {
    try {
      const awards = await storage.initializeStandardAwards();
      res.status(201).json({ 
        message: 'Standard awards initialized successfully',
        awards 
      });
    } catch (error) {
      console.error('Initialize awards error:', error);
      res.status(500).json({ message: 'Failed to initialize awards' });
    }
  });

  // Get season awards
  app.get('/api/seasons/:seasonId/awards', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const awards = await storage.getSeasonAwardsBySeasonId(seasonId);
      res.status(200).json({ awards });
    } catch (error) {
      console.error('Get season awards error:', error);
      res.status(500).json({ message: 'Failed to get season awards' });
    }
  });

  // Calculate Sherrin Medal winner (SFL custom award)
  app.get('/api/seasons/:seasonId/awards/sherrin', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const winner = await storage.calculateBrownlowWinner(seasonId);
      res.status(200).json({ winner });
    } catch (error) {
      console.error('Calculate Sherrin error:', error);
      res.status(500).json({ message: 'Failed to calculate Sherrin winner' });
    }
  });

  // Calculate Brownlow Medal winner (legacy endpoint)
  app.get('/api/seasons/:seasonId/awards/brownlow', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const winner = await storage.calculateBrownlowWinner(seasonId);
      res.status(200).json({ winner });
    } catch (error) {
      console.error('Calculate Brownlow error:', error);
      res.status(500).json({ message: 'Failed to calculate Brownlow winner' });
    }
  });

  // Calculate Coleman Medal winner
  app.get('/api/seasons/:seasonId/awards/coleman', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const winner = await storage.calculateColemanWinner(seasonId);
      res.status(200).json({ winner });
    } catch (error) {
      console.error('Calculate Coleman error:', error);
      res.status(500).json({ message: 'Failed to calculate Coleman winner' });
    }
  });

  // Calculate Rising Star candidates
  app.get('/api/seasons/:seasonId/awards/rising-star', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const candidates = await storage.calculateRisingStarCandidates(seasonId);
      res.status(200).json({ candidates });
    } catch (error) {
      console.error('Calculate Rising Star error:', error);
      res.status(500).json({ message: 'Failed to calculate Rising Star candidates' });
    }
  });

  // Calculate Club Champion (SFL custom award)
  app.get('/api/seasons/:seasonId/teams/:teamId/awards/club-champion', async (req, res) => {
    try {
      const { seasonId, teamId } = req.params;
      const winner = await storage.calculateClubBestAndFairest(seasonId, teamId);
      res.status(200).json({ winner });
    } catch (error) {
      console.error('Calculate Club Champion error:', error);
      res.status(500).json({ message: 'Failed to calculate Club Champion' });
    }
  });

  // Calculate Club Best & Fairest (legacy endpoint)
  app.get('/api/seasons/:seasonId/teams/:teamId/awards/best-fairest', async (req, res) => {
    try {
      const { seasonId, teamId } = req.params;
      const winner = await storage.calculateClubBestAndFairest(seasonId, teamId);
      res.status(200).json({ winner });
    } catch (error) {
      console.error('Calculate Club B&F error:', error);
      res.status(500).json({ message: 'Failed to calculate Club Best & Fairest' });
    }
  });

  // Calculate All-SFL Team (SFL custom award)
  app.get('/api/seasons/:seasonId/awards/all-sfl', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const team = await storage.calculateAllAustralianTeam(seasonId);
      res.status(200).json({ team });
    } catch (error) {
      console.error('Calculate All-SFL error:', error);
      res.status(500).json({ message: 'Failed to calculate All-SFL team' });
    }
  });

  // Calculate All-Australian Team (legacy endpoint)
  app.get('/api/seasons/:seasonId/awards/all-australian', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const team = await storage.calculateAllAustralianTeam(seasonId);
      res.status(200).json({ team });
    } catch (error) {
      console.error('Calculate All-Australian error:', error);
      res.status(500).json({ message: 'Failed to calculate All-Australian team' });
    }
  });

  // Get player season statistics
  app.get('/api/seasons/:seasonId/players/:playerId/stats', async (req, res) => {
    try {
      const { seasonId, playerId } = req.params;
      const stats = await storage.getPlayerSeasonStats(playerId, seasonId);
      res.status(200).json({ stats });
    } catch (error) {
      console.error('Get player stats error:', error);
      res.status(500).json({ message: 'Failed to get player statistics' });
    }
  });

  // Get all player season stats for a season
  app.get('/api/seasons/:seasonId/stats', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const stats = await storage.getPlayerSeasonStatsBySeasonId(seasonId);
      res.status(200).json({ stats });
    } catch (error) {
      console.error('Get season stats error:', error);
      res.status(500).json({ message: 'Failed to get season statistics' });
    }
  });

  // Get Brownlow votes for a player
  app.get('/api/seasons/:seasonId/players/:playerId/brownlow-votes', async (req, res) => {
    try {
      const { seasonId, playerId } = req.params;
      const votes = await storage.getBrownlowVotesBySeasonAndPlayer(seasonId, playerId);
      res.status(200).json({ votes });
    } catch (error) {
      console.error('Get Brownlow votes error:', error);
      res.status(500).json({ message: 'Failed to get Brownlow votes' });
    }
  });

  // DRAFT ENDPOINTS

  // Get draft prospects for a season
  app.get('/api/seasons/:seasonId/draft/prospects', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const prospects = await storage.getDraftProspectsBySeasonId(seasonId);
      res.status(200).json({ prospects });
    } catch (error) {
      console.error('Get draft prospects error:', error);
      res.status(500).json({ message: 'Failed to get draft prospects' });
    }
  });

  // Create draft prospect
  app.post('/api/seasons/:seasonId/draft/prospects', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const prospectData = insertDraftProspectSchema.parse({ ...req.body, seasonId });
      const prospect = await storage.createDraftProspect(prospectData);
      res.status(201).json({ prospect });
    } catch (error) {
      console.error('Create draft prospect error:', error);
      res.status(500).json({ message: 'Failed to create draft prospect' });
    }
  });

  // Generate draft prospects for a season
  app.post('/api/seasons/:seasonId/draft/generate-prospects', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const { count = 250 } = req.body;
      const prospects = await storage.generateDraftProspects(seasonId, count);
      res.status(201).json({ prospects, count: prospects.length });
    } catch (error) {
      console.error('Generate draft prospects error:', error);
      res.status(500).json({ message: 'Failed to generate draft prospects' });
    }
  });

  // Get draft picks for a season
  app.get('/api/seasons/:seasonId/draft/picks', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const picks = await storage.getDraftPicksBySeasonId(seasonId);
      res.status(200).json({ picks });
    } catch (error) {
      console.error('Get draft picks error:', error);
      res.status(500).json({ message: 'Failed to get draft picks' });
    }
  });

  // Get draft picks for a team
  app.get('/api/seasons/:seasonId/teams/:teamId/draft/picks', async (req, res) => {
    try {
      const { seasonId, teamId } = req.params;
      const picks = await storage.getDraftPicksByTeamId(seasonId, teamId);
      res.status(200).json({ picks });
    } catch (error) {
      console.error('Get team draft picks error:', error);
      res.status(500).json({ message: 'Failed to get team draft picks' });
    }
  });

  // Generate draft order for a season
  app.post('/api/seasons/:seasonId/draft/generate-order', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const { rounds = 6 } = req.body;
      const picks = await storage.generateDraftOrder(seasonId, rounds);
      res.status(201).json({ picks, rounds, totalPicks: picks.length });
    } catch (error) {
      console.error('Generate draft order error:', error);
      res.status(500).json({ message: 'Failed to generate draft order' });
    }
  });

  // Make a draft selection
  app.post('/api/draft/picks/:pickId/select', async (req, res) => {
    try {
      const { pickId } = req.params;
      const { prospectId } = req.body;
      
      if (!prospectId) {
        return res.status(400).json({ message: 'Prospect ID is required' });
      }
      
      const result = await storage.makeDraftSelection(pickId, prospectId);
      res.status(200).json({ 
        message: 'Draft selection successful',
        pick: result.pick,
        prospect: result.prospect,
        player: result.player
      });
    } catch (error) {
      console.error('Draft selection error:', error);
      res.status(500).json({ message: (error as Error).message || 'Failed to make draft selection' });
    }
  });

  // Get trades for a season
  app.get('/api/seasons/:seasonId/trades', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const trades = await storage.getTradesBySeasonId(seasonId);
      res.status(200).json({ trades });
    } catch (error) {
      console.error('Get trades error:', error);
      res.status(500).json({ message: 'Failed to get trades' });
    }
  });

  // Create a trade proposal
  app.post('/api/seasons/:seasonId/trades', async (req, res) => {
    try {
      const { seasonId } = req.params;
      const tradeData = insertTradeSchema.parse({ ...req.body, seasonId });
      const trade = await storage.createTrade(tradeData);
      res.status(201).json({ trade });
    } catch (error) {
      console.error('Create trade error:', error);
      res.status(500).json({ message: 'Failed to create trade' });
    }
  });

  // Add trade items to a trade
  app.post('/api/trades/:tradeId/items', async (req, res) => {
    try {
      const { tradeId } = req.params;
      const itemData = insertTradeItemSchema.parse({ ...req.body, tradeId });
      const item = await storage.createTradeItem(itemData);
      res.status(201).json({ item });
    } catch (error) {
      console.error('Create trade item error:', error);
      res.status(500).json({ message: 'Failed to create trade item' });
    }
  });

  // Accept/reject a trade
  app.put('/api/trades/:tradeId/status', async (req, res) => {
    try {
      const { tradeId } = req.params;
      const { status } = req.body;
      
      if (!['accepted', 'rejected'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status. Must be accepted or rejected' });
      }
      
      const updateData: any = { status };
      if (status === 'accepted' || status === 'rejected') {
        updateData.respondedAt = new Date();
      }
      
      const trade = await storage.updateTrade(tradeId, updateData);
      
      // If accepted, process the trade
      if (status === 'accepted') {
        await storage.processTrade(tradeId);
      }
      
      res.status(200).json({ trade });
    } catch (error) {
      console.error('Update trade status error:', error);
      res.status(500).json({ message: 'Failed to update trade status' });
    }
  });

  // Process an accepted trade
  app.post('/api/trades/:tradeId/process', async (req, res) => {
    try {
      const { tradeId } = req.params;
      const trade = await storage.processTrade(tradeId);
      res.status(200).json({ trade, message: 'Trade processed successfully' });
    } catch (error) {
      console.error('Process trade error:', error);
      const message = error instanceof Error ? error.message : 'Failed to process trade';
      res.status(500).json({ message });
    }
  });

  // Delete/cancel a trade proposal
  app.delete('/api/trades/:tradeId', async (req, res) => {
    try {
      const { tradeId } = req.params;
      const trade = await storage.getTrade(tradeId);
      if (!trade) {
        return res.status(404).json({ message: 'Trade not found' });
      }
      
      // Only allow deletion of pending trades
      if (trade.status !== 'proposed') {
        return res.status(400).json({ message: 'Can only cancel pending trade proposals' });
      }
      
      await storage.deleteTrade(tradeId);
      res.status(200).json({ message: 'Trade proposal cancelled successfully' });
    } catch (error) {
      console.error('Delete trade error:', error);
      res.status(500).json({ message: 'Failed to cancel trade' });
    }
  });

  // Get team's tradeable assets
  app.get('/api/teams/:teamId/trade-assets', async (req, res) => {
    try {
      const { teamId } = req.params;
      const { seasonId } = req.query as { seasonId?: string };
      
      if (!seasonId) {
        return res.status(400).json({ message: 'seasonId query parameter is required' });
      }
      
      const assets = await storage.getTeamTradeableAssets(teamId, seasonId);
      res.status(200).json({ assets });
    } catch (error) {
      console.error('Get tradeable assets error:', error);
      res.status(500).json({ message: 'Failed to get tradeable assets' });
    }
  });

  // Validate a trade proposal
  app.post('/api/trades/validate', async (req, res) => {
    try {
      const { tradeId } = req.body;
      
      if (!tradeId) {
        return res.status(400).json({ message: 'tradeId is required' });
      }
      
      const validation = await storage.validateTrade(tradeId);
      res.status(200).json({ validation });
    } catch (error) {
      console.error('Validate trade error:', error);
      const message = error instanceof Error ? error.message : 'Failed to validate trade';
      res.status(500).json({ message });
    }
  });

  // Accept a trade proposal (alternative endpoint)
  app.put('/api/trades/:tradeId/accept', async (req, res) => {
    try {
      const { tradeId } = req.params;
      
      // Validate trade first
      const validation = await storage.validateTrade(tradeId);
      if (!validation.isValid) {
        return res.status(400).json({ 
          message: 'Trade validation failed',
          errors: validation.errors,
          warnings: validation.warnings
        });
      }
      
      const trade = await storage.updateTrade(tradeId, {
        status: 'accepted'
      });
      
      // Process the trade immediately
      await storage.processTrade(tradeId);
      
      res.status(200).json({ trade, message: 'Trade accepted and processed successfully' });
    } catch (error) {
      console.error('Accept trade error:', error);
      const message = error instanceof Error ? error.message : 'Failed to accept trade';
      res.status(500).json({ message });
    }
  });

  // Reject a trade proposal (alternative endpoint)
  app.put('/api/trades/:tradeId/reject', async (req, res) => {
    try {
      const { tradeId } = req.params;
      const { reason } = req.body;
      
      const trade = await storage.updateTrade(tradeId, {
        status: 'rejected',
        notes: reason || 'Trade rejected'
      });
      
      res.status(200).json({ trade, message: 'Trade rejected successfully' });
    } catch (error) {
      console.error('Reject trade error:', error);
      const message = error instanceof Error ? error.message : 'Failed to reject trade';
      res.status(500).json({ message });
    }
  });

  // GAME CALENDAR ENDPOINTS

  // Advance game day
  app.post('/api/game/advance-day', async (req, res) => {
    try {
      const { userId } = req.query;
      if (!userId) {
        return res.status(400).json({ message: 'userId is required' });
      }

      const result = await storage.advanceGameDay(userId as string);
      res.status(200).json({ 
        message: 'Day advanced successfully',
        currentDate: result.currentDate,
        currentRound: result.currentRound,
        seasonPhase: result.seasonPhase,
        weather: result.weather
      });
    } catch (error) {
      console.error('Advance day error:', error);
      const message = error instanceof Error ? error.message : 'Failed to advance day';
      res.status(500).json({ message });
    }
  });

  // Get current game calendar info
  app.get('/api/game/calendar', async (req, res) => {
    try {
      const { userId } = req.query;
      if (!userId) {
        return res.status(400).json({ message: 'userId is required' });
      }

      const calendar = await storage.getGameCalendar(userId as string);
      res.status(200).json({ calendar });
    } catch (error) {
      console.error('Get calendar error:', error);
      const message = error instanceof Error ? error.message : 'Failed to get game calendar';
      res.status(500).json({ message });
    }
  });

  // Get all teams (for clubs page)
  app.get('/api/teams/all', async (req, res) => {
    try {
      const teams = await storage.getAllTeams();
      res.status(200).json({ teams });
    } catch (error) {
      console.error('Get all teams error:', error);
      res.status(500).json({ message: 'Failed to get all teams' });
    }
  });

  // INJURY ENDPOINTS
  
  // Get injuries for a season
  app.get('/api/injuries', async (req, res) => {
    try {
      const { seasonId } = req.query;
      if (!seasonId) {
        return res.status(400).json({ message: 'seasonId is required' });
      }
      
      const injuries = await storage.getInjuriesBySeasonId(seasonId as string);
      res.json({ injuries });
    } catch (error) {
      console.error('Get injuries error:', error);
      const message = error instanceof Error ? error.message : 'Failed to fetch injuries';
      res.status(500).json({ message });
    }
  });

  // Get specific injury
  app.get('/api/injuries/:id', async (req, res) => {
    try {
      const injury = await storage.getInjury(req.params.id);
      if (!injury) {
        return res.status(404).json({ message: 'Injury not found' });
      }
      res.json({ injury });
    } catch (error) {
      console.error('Get injury error:', error);
      const message = error instanceof Error ? error.message : 'Failed to fetch injury';
      res.status(500).json({ message });
    }
  });

  // Create new injury
  app.post('/api/injuries', async (req, res) => {
    try {
      const validatedData = insertInjurySchema.parse(req.body);
      const injury = await storage.createInjury(validatedData);
      res.status(201).json({ injury });
    } catch (error) {
      console.error('Create injury error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid injury data', errors: error.errors });
      }
      const message = error instanceof Error ? error.message : 'Failed to create injury';
      res.status(500).json({ message });
    }
  });

  // Update injury
  app.put('/api/injuries/:id', async (req, res) => {
    try {
      const validatedData = updateInjurySchema.parse(req.body);
      const injury = await storage.updateInjury(req.params.id, validatedData);
      res.json({ injury });
    } catch (error) {
      console.error('Update injury error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid injury data', errors: error.errors });
      }
      const message = error instanceof Error ? error.message : 'Failed to update injury';
      res.status(500).json({ message });
    }
  });

  // Delete injury
  app.delete('/api/injuries/:id', async (req, res) => {
    try {
      await storage.deleteInjury(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error('Delete injury error:', error);
      const message = error instanceof Error ? error.message : 'Failed to delete injury';
      res.status(500).json({ message });
    }
  });

  // SUSPENSION ENDPOINTS
  
  // Get suspensions for a season
  app.get('/api/suspensions', async (req, res) => {
    try {
      const { seasonId } = req.query;
      if (!seasonId) {
        return res.status(400).json({ message: 'seasonId is required' });
      }
      
      const suspensions = await storage.getSuspensionsBySeasonId(seasonId as string);
      res.json({ suspensions });
    } catch (error) {
      console.error('Get suspensions error:', error);
      const message = error instanceof Error ? error.message : 'Failed to fetch suspensions';
      res.status(500).json({ message });
    }
  });

  // Get specific suspension
  app.get('/api/suspensions/:id', async (req, res) => {
    try {
      const suspension = await storage.getSuspension(req.params.id);
      if (!suspension) {
        return res.status(404).json({ message: 'Suspension not found' });
      }
      res.json({ suspension });
    } catch (error) {
      console.error('Get suspension error:', error);
      const message = error instanceof Error ? error.message : 'Failed to fetch suspension';
      res.status(500).json({ message });
    }
  });

  // Create new suspension
  app.post('/api/suspensions', async (req, res) => {
    try {
      const validatedData = insertSuspensionSchema.parse(req.body);
      const suspension = await storage.createSuspension(validatedData);
      res.status(201).json({ suspension });
    } catch (error) {
      console.error('Create suspension error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid suspension data', errors: error.errors });
      }
      const message = error instanceof Error ? error.message : 'Failed to create suspension';
      res.status(500).json({ message });
    }
  });

  // Update suspension
  app.put('/api/suspensions/:id', async (req, res) => {
    try {
      const validatedData = updateSuspensionSchema.parse(req.body);
      const suspension = await storage.updateSuspension(req.params.id, validatedData);
      res.json({ suspension });
    } catch (error) {
      console.error('Update suspension error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid suspension data', errors: error.errors });
      }
      const message = error instanceof Error ? error.message : 'Failed to update suspension';
      res.status(500).json({ message });
    }
  });

  // Delete suspension
  app.delete('/api/suspensions/:id', async (req, res) => {
    try {
      await storage.deleteSuspension(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error('Delete suspension error:', error);
      const message = error instanceof Error ? error.message : 'Failed to delete suspension';
      res.status(500).json({ message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
