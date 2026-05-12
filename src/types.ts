export enum League {
  PREMIER_LEAGUE = "PL",
  LA_LIGA = "PD",
  BUNDESLIGA = "BL1",
  SERIE_A = "SA",
  LIGUE_1 = "FL1",
  WORLD_CUP = "WC",
  ASSISTANT = "AI"
}

export interface Team {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
}

export interface Match {
  id: number;
  utcDate: string;
  status: string;
  matchday: number;
  stage: string;
  group: string | null;
  lastUpdated: string;
  homeTeam: Team;
  awayTeam: Team;
  score: {
    winner: string | null;
    duration: string;
    fullTime: {
      home: number | null;
      away: number | null;
    };
  };
  competition: {
    id: number;
    name: string;
    code: string;
    type: string;
    emblem: string;
  };
}

export interface Standing {
  position: number;
  team: Team;
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface Prediction {
  market: string;
  outcome: string;
  probability: number;
  reasoning: string;
}

export interface AIAnalysis {
  matchResult: Prediction[]; // 1, X, 2
  goals: Prediction[]; // O/U Totals
  teamGoals: {
    home: Prediction[];
    away: Prediction[];
  };
  corners: {
    total: Prediction[];
    home: Prediction[];
    away: Prediction[];
  };
  cards: {
    total: Prediction[];
    home: Prediction[];
    away: Prediction[];
  };
  fouls: Prediction[];
  firstHalf: Prediction[];
  handicaps: Prediction[];
  correctScore: Prediction[];
  formAnalysis: {
    home: string; // Last 5: WDLWW
    away: string;
  };
  topPrediction: Prediction;
  detailedAnalysis: string;
}
