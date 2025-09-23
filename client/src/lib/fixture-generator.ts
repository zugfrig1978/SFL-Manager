import { type InsertFixture } from '@shared/schema';

class FixtureGenerator {
  // Generate 22-round double round-robin fixtures using circle method
  generateSeasonFixtures(seasonId: string, teamIds: string[]): InsertFixture[] {
    if (teamIds.length !== 12) {
      throw new Error('Exactly 12 teams required for SFL season');
    }

    const fixtures: InsertFixture[] = [];
    
    // Circle method for 12 teams (11 rounds home, 11 rounds away = 22 total)
    const teams = [...teamIds];
    
    // Generate first 11 rounds (home-away)
    for (let round = 1; round <= 11; round++) {
      const roundFixtures = this.generateRoundFixtures(seasonId, teams, round, false);
      fixtures.push(...roundFixtures);
      
      // Rotate teams for next round (keep first team fixed, rotate others)
      teams.splice(1, 0, teams.pop()!);
    }
    
    // Generate rounds 12-22 (away-home - reverse of first 11 rounds)
    teams.splice(0); // Clear array
    teams.push(...teamIds); // Reset to original order
    
    for (let round = 12; round <= 22; round++) {
      const originalRound = round - 11;
      const roundFixtures = this.generateRoundFixtures(seasonId, teams, round, true);
      fixtures.push(...roundFixtures);
      
      // Rotate teams to match original round pattern
      teams.splice(1, 0, teams.pop()!);
    }
    
    return fixtures;
  }

  // Generate fixtures for a single round
  private generateRoundFixtures(
    seasonId: string, 
    teams: string[], 
    round: number, 
    reverseHomeAway: boolean
  ): InsertFixture[] {
    const fixtures: InsertFixture[] = [];
    
    // 6 matches per round (12 teams / 2)
    for (let i = 0; i < 6; i++) {
      let homeTeamId: string;
      let awayTeamId: string;
      
      if (i === 0) {
        // First match: teams[0] vs teams[6]
        homeTeamId = teams[0];
        awayTeamId = teams[6];
      } else {
        // Other matches: pair up remaining teams
        homeTeamId = teams[i];
        awayTeamId = teams[12 - i];
      }
      
      // Reverse home/away for second half of season
      if (reverseHomeAway) {
        [homeTeamId, awayTeamId] = [awayTeamId, homeTeamId];
      }
      
      // Generate match date - all matches on Saturdays starting April 4th, 2026
      const baseDate = new Date(2026, 3, 4); // April 4, 2026 (Saturday)
      const matchDate = new Date(baseDate);
      matchDate.setDate(baseDate.getDate() + ((round - 1) * 7)); // Weekly intervals, all on Saturday
      
      const fixture: InsertFixture = {
        seasonId,
        round,
        homeTeamId,
        awayTeamId,
        homeScore: null,
        awayScore: null,
        isCompleted: false,
        weather: null,
        matchData: null,
        scheduledDate: matchDate,
        completedAt: null
      };
      
      fixtures.push(fixture);
    }
    
    return fixtures;
  }

  // Generate McIntyre Final 5 playoff fixtures
  generatePlayoffFixtures(seasonId: string, topTeams: string[]): InsertFixture[] {
    if (topTeams.length !== 5) {
      throw new Error('Exactly 5 teams required for McIntyre Final 5 system');
    }

    const fixtures: InsertFixture[] = [];
    // Finals start the Saturday after Round 22 (September 5, 2026)
    const baseDate = new Date(2026, 8, 5); // September 5, 2026 (Saturday)
    
    // Week 1: Elimination Final (4th vs 5th)
    fixtures.push({
      seasonId,
      round: 23, // First week of finals
      homeTeamId: topTeams[3], // 4th place (home advantage)
      awayTeamId: topTeams[4], // 5th place
      homeScore: null,
      awayScore: null,
      isCompleted: false,
      weather: null,
      matchData: null,
      scheduledDate: new Date(baseDate.getTime() + (0 * 7 * 24 * 60 * 60 * 1000)), // First Saturday
      completedAt: null
    });
    
    // Week 1: Qualifying Final (2nd vs 3rd)
    fixtures.push({
      seasonId,
      round: 23,
      homeTeamId: topTeams[1], // 2nd place (home advantage)
      awayTeamId: topTeams[2], // 3rd place
      homeScore: null,
      awayScore: null,
      isCompleted: false,
      weather: null,
      matchData: null,
      scheduledDate: new Date(baseDate.getTime() + (7 * 24 * 60 * 60 * 1000)), // Next Saturday
      completedAt: null
    });
    
    // Week 2: Semi Final (1st vs winner of 2v3, loser of 2v3 vs winner of 4v5)
    // These would be generated dynamically based on Week 1 results
    
    return fixtures;
  }

  // Apply weather conditions to fixtures
  applyWeatherConditions(fixtures: InsertFixture[]): InsertFixture[] {
    const weatherOptions = ['clear', 'light_rain', 'heavy_rain', 'windy'];
    const weatherProbabilities = {
      march: { clear: 60, light_rain: 25, heavy_rain: 10, windy: 5 },
      april: { clear: 55, light_rain: 30, heavy_rain: 10, windy: 5 },
      may: { clear: 45, light_rain: 35, heavy_rain: 15, windy: 5 },
      june: { clear: 40, light_rain: 35, heavy_rain: 20, windy: 5 },
      july: { clear: 40, light_rain: 35, heavy_rain: 20, windy: 5 },
      august: { clear: 45, light_rain: 35, heavy_rain: 15, windy: 5 },
      september: { clear: 50, light_rain: 30, heavy_rain: 15, windy: 5 }
    };
    
    return fixtures.map(fixture => {
      if (fixture.scheduledDate) {
        const month = fixture.scheduledDate.getMonth();
        const monthKey = ['march', 'april', 'may', 'june', 'july', 'august', 'september'][month - 2] || 'march';
        
        // Simple weather selection based on probabilities
        const rand = Math.random() * 100;
        let weather = 'clear';
        
        const probs = weatherProbabilities[monthKey as keyof typeof weatherProbabilities];
        if (rand < probs.windy) weather = 'windy';
        else if (rand < probs.windy + probs.heavy_rain) weather = 'heavy_rain';
        else if (rand < probs.windy + probs.heavy_rain + probs.light_rain) weather = 'light_rain';
        
        return { ...fixture, weather };
      }
      
      return fixture;
    });
  }
}

export const fixtureGenerator = new FixtureGenerator();
