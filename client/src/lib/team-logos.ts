// Team logo imports
import brokersLogo from '../assets/logos/teams/brokers.png';
import clownsLogo from '../assets/logos/teams/clowns.png';
import ghostsLogo from '../assets/logos/teams/ghosts.png';
import inmatesLogo from '../assets/logos/teams/inmates.png';
import lordsLogo from '../assets/logos/teams/lords.png';
import scientistsLogo from '../assets/logos/teams/scientists.png';
import senseisLogo from '../assets/logos/teams/senseis.png';
import sharksLogo from '../assets/logos/teams/sharks.png';
import slashersLogo from '../assets/logos/teams/slashers.png';
import southpawsLogo from '../assets/logos/teams/southpaws.png';
import veteransLogo from '../assets/logos/teams/veterans.png';
import sflLogo from '../assets/logos/sfl-logo.png';

// Team logo mapping based on nickname
const teamLogos: Record<string, string> = {
  'Brokers': brokersLogo,
  'Clowns': clownsLogo,
  'Ghosts': ghostsLogo,
  'Inmates': inmatesLogo,
  'Lords': lordsLogo,
  'Scientists': scientistsLogo,
  'Senseis': senseisLogo,
  'Sharks': sharksLogo,
  'Slashers': slashersLogo,
  'Southpaws': southpawsLogo,
  'Veterans': veteransLogo,
};

// User team mascot mapping (to be filled with user mascot options)
const mascotLogos: Record<string, string> = {
  // Will be populated with user team mascot options
};

export const getTeamLogo = (nickname: string): string | null => {
  return teamLogos[nickname] || null;
};

export const getMascotLogo = (mascot: string): string | null => {
  return mascotLogos[mascot] || null;
};

export const getSFLLogo = (): string => {
  return sflLogo;
};

export { teamLogos, mascotLogos };