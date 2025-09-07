import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-team-diversity.ts';
import '@/ai/flows/generate-hiring-rationale.ts';
import '@/ai/flows/rank-candidates.ts';