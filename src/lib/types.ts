import type { Candidate as AiCandidate, RankCandidatesOutput } from '@/ai/flows/rank-candidates';

// The AI flow has a comprehensive schema, we can reuse it.
export type Candidate = AiCandidate & { id: string };

// The ranked candidate adds a ranking score.
export type RankedCandidate = RankCandidatesOutput[0] & { id: string };
