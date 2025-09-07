import { promises as fs } from 'fs';
import path from 'path';
import { Header } from '@/components/header';
import TeamAssemblerClient from '@/components/team-assembler-client';
import type { Candidate } from '@/lib/types';

export default async function Home() {
  const filePath = path.join(process.cwd(), 'src/data/form-submissions.json');
  const jsonData = await fs.readFile(filePath, 'utf-8');
  const candidatesData: Omit<Candidate, 'id'>[] = JSON.parse(jsonData);

  // Add a unique id to each candidate for react keys
  const candidates: Candidate[] = candidatesData.map((c) => ({ ...c, id: c.email }));

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <TeamAssemblerClient initialCandidates={candidates} />
    </div>
  );
}
