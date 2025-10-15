export type Entrant = {
  id: string;
  bib?: string;
  primaryName?: string;
  partnerName?: string; // optional
  notes?: string;
};

export type ContestRound = 'prelim' | 'final';

export type Contest = {
  id: string;
  name: string;
  dateISO: string;        // e.g., 2025-10-15
  round: ContestRound;    // only contest type now
  entrants: Entrant[];
  scores: Record<string, number | null>; // entrantId -> score
};
