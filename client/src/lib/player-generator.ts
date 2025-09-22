import { AFL_POSITIONS, FIRST_NAMES, LAST_NAMES, SALARY_BANDS, SALARY_CAP } from './constants';
import { type InsertPlayer } from '@shared/schema';

interface GeneratedName {
  firstName: string;
  lastName: string;
}

class PlayerGenerator {
  private usedNames = new Set<string>();
  private usedSurnamesByTeam = new Map<string, Set<string>>();

  // Generate unique name with strict requirements
  private generateUniqueName(teamId: string, maxAttempts = 1000): GeneratedName {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      
      const fullName = `${firstName} ${lastName}`;
      
      // Check max name length (17 characters including space)
      if (fullName.length > 17) {
        attempts++;
        continue;
      }
      
      // Check for unique full name globally
      if (this.usedNames.has(fullName)) {
        attempts++;
        continue;
      }
      
      // Check for unique surname within team
      const teamSurnames = this.usedSurnamesByTeam.get(teamId) || new Set();
      if (teamSurnames.has(lastName)) {
        attempts++;
        continue;
      }
      
      // Valid name found - register it
      this.usedNames.add(fullName);
      teamSurnames.add(lastName);
      this.usedSurnamesByTeam.set(teamId, teamSurnames);
      
      return { firstName, lastName };
    }
    
    throw new Error(`Could not generate unique name after ${maxAttempts} attempts`);
  }

  // Calculate weight based on height with variation
  private calculateWeight(height: number): number {
    const baseWeight = 70 + ((height - 170) * 0.6);
    const variation = (Math.random() - 0.5) * 10; // ±5kg variation
    const weight = Math.round(baseWeight + variation);
    
    // Ensure bounds [65, 120]
    return Math.max(65, Math.min(120, weight));
  }

  // Generate player attributes based on position
  private generateAttributes(position: keyof typeof AFL_POSITIONS, age: number): Partial<InsertPlayer> {
    const positionData = AFL_POSITIONS[position];
    const baseAttributes = positionData.attributes as any;
    
    // Age modifier (peak at 25-28, decline after 30)
    const ageModifier = age <= 22 ? 0.9 : 
                       age <= 25 ? 1.0 : 
                       age <= 28 ? 1.05 : 
                       age <= 32 ? 0.95 : 0.85;
    
    // Generate attributes with variation and age modifier
    const generateStat = (base: number) => {
      const variation = (Math.random() - 0.5) * 20; // ±10 variation
      const adjusted = Math.round((base + variation) * ageModifier);
      return Math.max(20, Math.min(100, adjusted)); // Bounds 20-100
    };

    return {
      pace: generateStat(baseAttributes.pace || 70),
      defending: generateStat(baseAttributes.defending || 70),
      marking: generateStat(baseAttributes.marking || 70),
      kicking: generateStat(baseAttributes.kicking || 70),
      agility: generateStat(baseAttributes.agility || 70),
      strength: generateStat(baseAttributes.strength || 70),
      endurance: generateStat(baseAttributes.endurance || 70),
      vision: generateStat(baseAttributes.vision || 70),
      leadership: generateStat(baseAttributes.leadership || 70),
      contested: generateStat(baseAttributes.contested || 70),
      pressure: generateStat(baseAttributes.pressure || 70),
      goalAccuracy: generateStat(baseAttributes.goalAccuracy || 70),
      versatility: generateStat(baseAttributes.versatility || 70)
    };
  }

  // Determine salary based on overall rating and age
  private calculateSalary(overallRating: number, age: number): { salary: number; contractYears: number } {
    let band: keyof typeof SALARY_BANDS;
    
    if (overallRating >= 90) band = 'superstar';
    else if (overallRating >= 80) band = 'star';
    else if (overallRating >= 70) band = 'established';
    else if (overallRating >= 60) band = 'developing';
    else band = 'rookie';
    
    // Age factor - younger players get longer contracts
    const ageFactor = age <= 22 ? 1.2 : age <= 26 ? 1.0 : age <= 30 ? 0.9 : 0.7;
    
    const salaryData = SALARY_BANDS[band];
    const baseSalary = salaryData.range[0] + Math.random() * (salaryData.range[1] - salaryData.range[0]);
    const salary = Math.round(baseSalary * ageFactor);
    
    const contractYears = salaryData.years[0] + Math.floor(Math.random() * (salaryData.years[1] - salaryData.years[0] + 1));
    
    return { salary, contractYears };
  }

  // Generate modular portrait data
  private generatePortraitData() {
    return {
      faceShape: Math.floor(Math.random() * 6),
      eyes: Math.floor(Math.random() * 25),
      nose: Math.floor(Math.random() * 16),
      mouth: Math.floor(Math.random() * 14),
      ears: Math.floor(Math.random() * 10),
      hairStyle: Math.floor(Math.random() * 32),
      facialHair: Math.floor(Math.random() * 18),
      scarsAndMarks: Math.floor(Math.random() * 18),
      skinTone: Math.floor(Math.random() * 9)
    };
  }

  // Calculate overall rating from attributes
  private calculateOverallRating(attributes: Partial<InsertPlayer>): number {
    const stats = [
      attributes.pace, attributes.defending, attributes.marking, attributes.kicking,
      attributes.agility, attributes.strength, attributes.endurance, attributes.vision,
      attributes.leadership, attributes.contested, attributes.pressure, attributes.goalAccuracy,
      attributes.versatility
    ];
    
    const validStats = stats.filter(stat => stat !== undefined) as number[];
    const average = validStats.reduce((sum, stat) => sum + stat, 0) / validStats.length;
    
    return Math.round(average);
  }

  // Generate a single player for a specific position and team
  generatePlayer(teamId: string, position: keyof typeof AFL_POSITIONS): InsertPlayer {
    const positionData = AFL_POSITIONS[position];
    const { firstName, lastName } = this.generateUniqueName(teamId);
    
    // Generate age (18-35, weighted towards prime years)
    const age = Math.floor(Math.random() * 17) + 18;
    
    // Generate height within position range
    const [minHeight, maxHeight] = positionData.heightRange;
    const height = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
    
    // Calculate weight
    const weight = this.calculateWeight(height);
    
    // Generate attributes
    const attributes = this.generateAttributes(position, age);
    
    // Calculate overall rating and salary
    const overallRating = this.calculateOverallRating(attributes);
    const { salary, contractYears } = this.calculateSalary(overallRating, age);
    
    // Generate experience (0-15 seasons, weighted by age)
    const experience = Math.max(0, age - 18 + Math.floor(Math.random() * 3) - 1);
    
    return {
      firstName,
      lastName,
      position,
      height,
      weight,
      age,
      teamId,
      salary,
      contractYears,
      experience,
      portraitData: this.generatePortraitData(),
      isCaptain: false,
      isViceCaptain: false,
      ...attributes
    };
  }

  // Generate full 44-player squad for a team
  generateSquad(teamId: string): InsertPlayer[] {
    const squad: InsertPlayer[] = [];
    
    // Generate players for each position according to AFL_POSITIONS counts
    for (const [position, data] of Object.entries(AFL_POSITIONS)) {
      for (let i = 0; i < data.count; i++) {
        const player = this.generatePlayer(teamId, position as keyof typeof AFL_POSITIONS);
        squad.push(player);
      }
    }
    
    // Ensure salary cap compliance (approximately $13M total)
    this.adjustSalaryCapCompliance(squad);
    
    return squad;
  }

  // Adjust squad salaries to fit under salary cap
  private adjustSalaryCapCompliance(squad: InsertPlayer[]) {
    const totalSalary = squad.reduce((sum, player) => sum + player.salary, 0);
    
    if (totalSalary > SALARY_CAP) {
      const adjustmentFactor = SALARY_CAP / totalSalary;
      squad.forEach(player => {
        player.salary = Math.max(50000, Math.round(player.salary * adjustmentFactor));
      });
    }
  }

  // Get eligible captains (Leadership 75+, Experience 3+ seasons)
  getEligibleCaptains(squad: InsertPlayer[]): InsertPlayer[] {
    return squad.filter(player => 
      player.leadership >= 75 && 
      (player.experience || 0) >= 3
    ).sort((a, b) => {
      // Sort by leadership descending, then experience descending
      if (a.leadership !== b.leadership) return b.leadership - a.leadership;
      return (b.experience || 0) - (a.experience || 0);
    });
  }

  // Reset name tracking (for new game)
  reset() {
    this.usedNames.clear();
    this.usedSurnamesByTeam.clear();
  }
}

export const playerGenerator = new PlayerGenerator();
