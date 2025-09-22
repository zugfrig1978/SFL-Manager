// AFL Position definitions with specific requirements
export const AFL_POSITIONS = {
  'Back Pocket': { 
    group: 'defenders', 
    count: 4, 
    heightRange: [175, 190],
    attributes: { pace: 80, defending: 85, marking: 75, kicking: 70, agility: 85 }
  },
  'Full Back': { 
    group: 'defenders', 
    count: 3, 
    heightRange: [188, 200],
    attributes: { marking: 85, defending: 90, pace: 65, kicking: 70, strength: 85 }
  },
  'Half-Back': { 
    group: 'defenders', 
    count: 8, 
    heightRange: [180, 195],
    attributes: { pace: 75, kicking: 80, defending: 75, marking: 70, vision: 75 }
  },
  'Wing': { 
    group: 'midfielders', 
    count: 4, 
    heightRange: [175, 190],
    attributes: { pace: 85, kicking: 75, endurance: 85, marking: 65, vision: 80 }
  },
  'Centre': { 
    group: 'midfielders', 
    count: 3, 
    heightRange: [178, 192],
    attributes: { pace: 80, kicking: 85, vision: 85, marking: 70, leadership: 80 }
  },
  'Midfield': { 
    group: 'midfielders', 
    count: 4, 
    heightRange: [175, 190],
    attributes: { endurance: 85, kicking: 80, vision: 80, pace: 75, contested: 85 }
  },
  'Ruck': { 
    group: 'midfielders', 
    count: 2, 
    heightRange: [195, 210],
    attributes: { marking: 90, strength: 90, pace: 55, kicking: 65, contested: 90 }
  },
  'Rover': { 
    group: 'midfielders', 
    count: 1, 
    heightRange: [170, 185],
    attributes: { pace: 85, agility: 85, kicking: 80, vision: 80, pressure: 85 }
  },
  'Ruck-Rover': { 
    group: 'midfielders', 
    count: 1, 
    heightRange: [175, 195],
    attributes: { pace: 80, marking: 80, kicking: 75, vision: 75, contested: 80 }
  },
  'Half-Forward': { 
    group: 'forwards', 
    count: 6, 
    heightRange: [180, 195],
    attributes: { marking: 80, kicking: 85, pace: 75, goalAccuracy: 80, pressure: 75 }
  },
  'Centre Half-Forward': { 
    group: 'forwards', 
    count: 2, 
    heightRange: [185, 205],
    attributes: { marking: 85, kicking: 80, strength: 80, goalAccuracy: 85, contested: 85 }
  },
  'Forward Pocket': { 
    group: 'forwards', 
    count: 4, 
    heightRange: [170, 185],
    attributes: { pace: 85, agility: 85, goalAccuracy: 85, kicking: 75, pressure: 90 }
  },
  'Full Forward': { 
    group: 'forwards', 
    count: 2, 
    heightRange: [185, 205],
    attributes: { marking: 90, strength: 85, goalAccuracy: 90, kicking: 70, contested: 85 }
  }
} as const;

export const MASCOT_OPTIONS = [
  { value: 'Bats', ground: 'Bat Cave', emoji: '🦇' },
  { value: 'Bees', ground: 'Hive Oval', emoji: '🐝' },
  { value: 'Chickens', ground: 'Egg Arena', emoji: '🐔' },
  { value: 'Cobras', ground: 'Pit Park', emoji: '🐍' },
  { value: 'Cows', ground: 'Paddock Park', emoji: '🐄' },
  { value: 'Diamonds', ground: 'Gem Stadium', emoji: '💎' },
  { value: 'Dragons', ground: 'Fire Arena', emoji: '🐉' },
  { value: 'Ducks', ground: 'The Pond', emoji: '🦆' },
  { value: 'Farmers', ground: 'Crop Circle', emoji: '👨‍🌾' },
  { value: 'Frogs', ground: 'Lily Pad', emoji: '🐸' },
  { value: 'Heart', ground: 'Aorta Arena', emoji: '❤️' },
  { value: 'Jets', ground: 'The Hanger', emoji: '✈️' },
  { value: 'Jokers', ground: 'Circus Dome', emoji: '🃏' },
  { value: 'Kings', ground: 'The Castle', emoji: '👑' },
  { value: 'Magic', ground: 'Houdini Hill', emoji: '🎩' },
  { value: 'Monkeys', ground: 'Jungle Gym', emoji: '🐵' },
  { value: 'Owls', ground: 'Wisdom Wood', emoji: '🦉' },
  { value: 'Pandas', ground: 'Bamboo Bowl', emoji: '🐼' },
  { value: 'Penguins', ground: 'Ice Arena', emoji: '🐧' },
  { value: 'Pigs', ground: 'Mud Park', emoji: '🐷' },
  { value: 'Pirates', ground: 'East Beach', emoji: '🏴‍☠️' },
  { value: 'Rabbits', ground: 'The Burrow', emoji: '🐰' },
  { value: 'Rats', ground: 'The Nest', emoji: '🐀' },
  { value: 'Robots', ground: 'The Laboratory', emoji: '🤖' },
  { value: 'Rockets', ground: 'The Launch Pad', emoji: '🚀' },
  { value: 'Snakes', ground: 'Serpent Stadium', emoji: '🐍' },
  { value: 'Spiders', ground: 'Web Arena', emoji: '🕷️' },
  { value: 'Tigers', ground: 'Tiger Territory', emoji: '🐅' },
  { value: 'Vikings', ground: 'Valhalla', emoji: '⚔️' },
  { value: 'Wizards', ground: 'Magic Circle', emoji: '🧙‍♂️' },
  { value: 'Zebras', ground: 'Stripe Field', emoji: '🦓' }
] as const;

export const SALARY_BANDS = {
  rookie: { range: [50000, 100000], years: [1, 2], description: "First-year players, unproven" },
  developing: { range: [100000, 300000], years: [2, 3], description: "Showing potential, gaining experience" },
  established: { range: [300000, 600000], years: [3, 4], description: "Proven performers, regular best 22" },
  star: { range: [600000, 1000000], years: [4, 5], description: "Elite players, match winners" },
  superstar: { range: [1000000, 1500000], years: [5, 6], description: "League's best, franchise players" }
} as const;

export const SALARY_CAP = 13000000; // $13 million per team

export const FIRST_NAMES = [
  'Adam', 'Alexander', 'Andrew', 'Archie', 'Arthur', 'Austin', 'Benjamin', 'Blake', 'Bradley', 'Brandon', 'Brayden', 'Caleb', 'Charlie', 'Christian', 'Christopher', 'Connor', 'Daniel', 'David', 'Dylan', 'Edward', 'Elijah', 'Elliott', 'Ethan', 'Finn', 'Flynn', 'George', 'Harry', 'Hudson', 'Isaac', 'Jack', 'Jackson', 'Jacob', 'James', 'Jasper', 'Jaxon', 'Jay', 'Jayden', 'Joseph', 'Joshua', 'Jude', 'Kaden', 'Leo', 'Liam', 'Lincoln', 'Lucas', 'Luke', 'Mason', 'Matthew', 'Max', 'Michael', 'Nathan', 'Noah', 'Oliver', 'Oscar', 'Owen', 'Patrick', 'Riley', 'Ryan', 'Samuel', 'Sebastian', 'Seth', 'Simon', 'Thomas', 'Toby', 'Tyler', 'William', 'Xavier', 'Zachary'
] as const;

export const LAST_NAMES = [
  'Abbott', 'Adams', 'Anderson', 'Archer', 'Ashton', 'Atkins', 'Bailey', 'Baker', 'Barker', 'Barlow', 'Barnes', 'Barrett', 'Bates', 'Bell', 'Bennett', 'Bentley', 'Berry', 'Bishop', 'Black', 'Blair', 'Blake', 'Bond', 'Booth', 'Boyd', 'Bradley', 'Brady', 'Brennan', 'Briggs', 'Brooks', 'Brown', 'Burke', 'Burns', 'Burton', 'Butler', 'Byrne', 'Cameron', 'Campbell', 'Carter', 'Chapman', 'Clark', 'Clarkson', 'Clayton', 'Coleman', 'Collier', 'Collins', 'Connolly', 'Conway', 'Cook', 'Cooper', 'Copeland', 'Cox', 'Craig', 'Crawford', 'Cross', 'Curtis', 'Daniels', 'Davies', 'Davis', 'Dawson', 'Dean', 'Dempsey', 'Dixon', 'Douglas', 'Doyle', 'Drake', 'Duncan', 'Edwards', 'Elliott', 'Ellis', 'Evans', 'Farmer', 'Field', 'Fisher', 'Fletcher', 'Flynn', 'Ford', 'Foster', 'Fox', 'Francis', 'Franklin', 'Fraser', 'Freeman', 'Gardner', 'Garrett', 'Gibson', 'Gill', 'Goodwin', 'Gordon', 'Graham', 'Grant', 'Gray', 'Green', 'Hall', 'Hamilton', 'Harper', 'Harris', 'Harrison', 'Hart', 'Harvey', 'Hayes', 'Higgins', 'Hill', 'Hodgson', 'Holland', 'Holmes', 'Hopkins', 'House', 'Howard', 'Howe', 'Hudson', 'Hughes', 'Hunt', 'Hunter', 'Hurst', 'Irving', 'Jackson', 'James', 'Jenkins', 'Johnson', 'Johnston', 'Jones', 'Jordan', 'Kane', 'Kelly', 'Kennedy', 'Kent', 'Kerr', 'King', 'Knight', 'Lane', 'Lawrence', 'Lawson', 'Lee', 'Lewis', 'Lloyd', 'Lynch', 'Mann', 'Manning', 'Marshall', 'Martin', 'Mason', 'Matthews', 'Maxwell', 'Mccann', 'Mcdonald', 'Mcgrath', 'Mckenzie', 'Mclean', 'Mcleod', 'Mills', 'Mitchell', 'Mooney', 'Moore', 'Moran', 'Morgan', 'Morris', 'Morton', 'Murphy', 'Murray', 'Nash', 'Neal', 'Nelson', 'Newman', 'Nolan', 'Norton', 'Obrien', 'Oconnor', 'Oneill', 'Owen', 'Page', 'Palmer', 'Parker', 'Patel', 'Payne', 'Pearson', 'Perkins', 'Perry', 'Peters', 'Peterson', 'Phillips', 'Pierce', 'Poole', 'Porter', 'Powell', 'Power', 'Price', 'Quinn', 'Ramsey', 'Rankin', 'Ray', 'Reed', 'Reid', 'Reynolds', 'Rice', 'Richards', 'Ridge', 'Riley', 'Roberts', 'Robinson', 'Rogers', 'Rose', 'Ross', 'Rowe', 'Russell', 'Ryan', 'Saunders', 'Scott', 'Shaw', 'Shepherd', 'Simpson', 'Sinclair', 'Smith', 'Spencer', 'Stephens', 'Stevens', 'Stewart', 'Stone', 'Stuart', 'Sullivan', 'Sutton', 'Sweeney', 'Sykes', 'Tanner', 'Taylor', 'Terry', 'Thomas', 'Thompson', 'Townsend', 'Tucker', 'Turner', 'Vale', 'Vaughan', 'Vincent', 'Walker', 'Wallace', 'Walsh', 'Ward', 'Warner', 'Warren', 'Watson', 'Webb', 'Wells', 'West', 'Wheeler', 'White', 'Wilde', 'Williams', 'Wilson', 'Wood', 'Wright', 'Wyatt', 'Young'
] as const;

export const WEATHER_CONDITIONS = {
  clear: { pace: 1.0, accuracy: 1.0, description: "Perfect conditions" },
  light_rain: { pace: 0.95, accuracy: 0.9, description: "Light shower" },
  heavy_rain: { pace: 0.8, accuracy: 0.75, description: "Heavy rain, slippery ball" },
  windy: { pace: 0.9, accuracy: 0.8, description: "Strong winds affecting kicking" }
} as const;

export const TACTICS = [
  {
    name: "Attacking Flair",
    description: "Fast-paced, high-scoring approach with emphasis on forward movement",
    advantages: ["Higher scoring potential", "Exciting gameplay", "Momentum shifts"],
    risks: ["Defensive vulnerabilities", "Turnover susceptibility"],
    gameplayEffect: "+15% scoring, -10% defensive strength"
  },
  {
    name: "Defensive Wall",
    description: "Rock-solid defense with disciplined structure",
    advantages: ["Lower scores against", "Consistent performance", "Pressure resistance"],
    risks: ["Limited scoring", "Slow starts", "Boring spectacle"],
    gameplayEffect: "+20% defensive strength, -10% scoring"
  },
  {
    name: "Balanced Game Plan",
    description: "Well-rounded approach balancing attack and defense",
    advantages: ["Adaptable", "Consistent", "Lower risk"],
    risks: ["Not specialized", "Potentially predictable"],
    gameplayEffect: "No bonuses or penalties, steady performance"
  },
  {
    name: "High Tempo",
    description: "Relentless pace and pressure to overwhelm opponents",
    advantages: ["Opponent fatigue", "Momentum control", "Exciting play"],
    risks: ["Player burnout", "Late-game fadeout"],
    gameplayEffect: "+25% first half, -15% fourth quarter"
  }
] as const;
