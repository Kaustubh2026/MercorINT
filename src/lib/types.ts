
// This schema is based on the structure of your data in form-submissions.json
export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  submitted_at: string;
  work_availability: string[];
  annual_salary_expectation?: {
    'full-time'?: string;
    'part-time'?: string;
  };
  work_experiences: Array<{
    company: string;
    roleName: string;
  }>;
  education: {
    highest_level: string;
    degrees: Array<{
      degree: string;
      subject: string;
      school: string;
      gpa?: string;
      startDate: string;
      endDate: string;
      originalSchool: string;
      isTop50: boolean;
    }>;
  };
  skills: string[];
}

// The ranked candidate adds a ranking score.
export type RankedCandidate = Candidate & { rankingScore: number };
