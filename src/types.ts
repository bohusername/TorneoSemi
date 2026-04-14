export type Team = {
  id: number;
  name: string;
  logo_url?: string;
};

export type Match = {
  id: number;
  date: string;
  home_team_id: number;
  away_team_id: number;
  home_score: number | null;
  away_score: number | null;
};
