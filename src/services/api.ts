import { Match, Standing } from "../types";

export const fetchMatches = async (): Promise<{ 
  premierLeague: Match[]; 
  laLiga: Match[]; 
  bundesliga: Match[]; 
  serieA: Match[];
  ligue1: Match[];
  worldCup: Match[] 
}> => {
  const response = await fetch("/api/matches");
  if (!response.ok) throw new Error("Failed to fetch matches");
  return response.json();
};

export const fetchMatchDetails = async (id: number): Promise<any> => {
  const response = await fetch(`/api/matches/${id}`);
  if (!response.ok) throw new Error("Failed to fetch match details");
  return response.json();
};

export const fetchStandings = async (leagueCode: string): Promise<Standing[]> => {
  const response = await fetch(`/api/standings/${leagueCode}`);
  if (!response.ok) throw new Error("Failed to fetch standings");
  const data = await response.json();
  if (data.standings && data.standings.length > 0) {
    return data.standings[0].table || [];
  }
  return [];
};
