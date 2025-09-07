'use server';
/**
 * @fileOverview Ranks candidates based on their experience, skills, and education.
 *
 * - rankCandidates - A function that ranks candidates.
 * - RankCandidatesInput - The input type for the rankCandidates function.
 * - RankCandidatesOutput - The return type for the rankCandidates function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CandidateSchema = z.object({
  name: z.string().describe('Candidate name'),
  email: z.string().email().describe('Candidate email'),
  phone: z.string().describe('Candidate phone number'),
  location: z.string().describe('Candidate location'),
  submitted_at: z.string().describe('Date and time of submission'),
  work_availability: z.array(z.string()).describe('Work availability (full-time, part-time)'),
  annual_salary_expectation: z.record(z.string(), z.string()).describe('Annual salary expectation'),
  work_experiences: z.array(z.object({
    company: z.string(),
    roleName: z.string()
  })).describe('List of work experiences'),
  education: z.object({
    highest_level: z.string(),
    degrees: z.array(z.object({
      degree: z.string(),
      subject: z.string(),
      school: z.string(),
      gpa: z.string(),
      startDate: z.string(),
      endDate: z.string(),
      originalSchool: z.string(),
      isTop50: z.boolean()
    }))
  }).describe('Education details'),
  skills: z.array(z.string()).describe('List of skills')
});

export type Candidate = z.infer<typeof CandidateSchema>;

const RankCandidatesInputSchema = z.array(CandidateSchema).describe('List of candidates to rank');
export type RankCandidatesInput = z.infer<typeof RankCandidatesInputSchema>;

const RankedCandidateSchema = CandidateSchema.extend({
  rankingScore: z.number().describe('A score representing the ranking of the candidate')
});

const RankCandidatesOutputSchema = z.array(RankedCandidateSchema).describe('List of ranked candidates');
export type RankCandidatesOutput = z.infer<typeof RankCandidatesOutputSchema>;


export async function rankCandidates(input: RankCandidatesInput): Promise<RankCandidatesOutput> {
  return rankCandidatesFlow(input);
}

const rankCandidatesPrompt = ai.definePrompt({
  name: 'rankCandidatesPrompt',
  input: {schema: RankCandidatesInputSchema},
  output: {schema: RankCandidatesOutputSchema},
  prompt: `You are an expert recruiter tasked with ranking candidates based on their qualifications.

  Given the following list of candidates, analyze their experience, skills, and education to assign each a ranking score.
  The ranking score should be a number between 0 and 100, with higher scores indicating more promising candidates.
  Consider factors such as relevance of work experience, strength of skills, and quality of education.

  Return the list of candidates with an added "rankingScore" field for each candidate.

  Candidates:
  {{#each this}}
  - Name: {{name}}
    Email: {{email}}
    Phone: {{phone}}
    Location: {{location}}
    Work Experience:
      {{#each work_experiences}}
      - Company: {{company}}, Role: {{roleName}}
      {{/each}}
    Education:
      {{#each education.degrees}}
      - Degree: {{degree}}, Subject: {{subject}}, School: {{school}}
      {{/each}}
    Skills: {{skills}}
  {{/each}}`
});

const rankCandidatesFlow = ai.defineFlow(
  {
    name: 'rankCandidatesFlow',
    inputSchema: RankCandidatesInputSchema,
    outputSchema: RankCandidatesOutputSchema,
  },
  async input => {
    const {output} = await rankCandidatesPrompt(input);
    return output!;
  }
);
