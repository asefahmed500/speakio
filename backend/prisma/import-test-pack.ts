/**
 * Import an IELTS practice pack (JSON) into TestSet/Question tables.
 * Use for content you have rights to (e.g. your own exported/authorized pack).
 * Usage: npx ts-node --transpile-only prisma/import-test-pack.ts prisma/packs/my-pack.json
 */
import { PrismaClient, SkillType, ModuleType, Prisma } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

type Item = { id: string; questionType: string; prompt: string; options?: string[]; correctAnswer?: string; acceptedAnswers?: string[]; passage?: string };
type Pack = { id: string; title: string; skill: 'LISTENING'|'READING'|'WRITING'|'SPEAKING'; moduleType?: 'ACADEMIC'|'GENERAL'; timeLimitMinutes: number; passage?: string; questions: Item[] };

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error('Provide a JSON pack path, e.g. prisma/packs/british-council-sample.json');
  const full = path.resolve(process.cwd(), file);
  const pack = JSON.parse(fs.readFileSync(full, 'utf8')) as Pack;
  if (!pack?.id || !pack?.title || !pack?.skill || !Array.isArray(pack?.questions)) throw new Error('Invalid pack format');
  await prisma.testSet.upsert({
    where: { id: pack.id }, update: { title: pack.title, timeLimitMinutes: pack.timeLimitMinutes },
    create: { id: pack.id, title: pack.title, skill: SkillType[pack.skill], moduleType: ModuleType[pack.moduleType ?? 'ACADEMIC'], timeLimitMinutes: pack.timeLimitMinutes },
  });
  for (let i = 0; i < pack.questions.length; i++) {
    const q = pack.questions[i];
    const meta: Record<string, unknown> = {};
    if (q.options) { meta.options = q.options; meta.correctAnswer = q.correctAnswer; }
    if (q.acceptedAnswers) { meta.acceptedAnswers = q.acceptedAnswers; meta.correctAnswer = q.acceptedAnswers[0]; }
    await prisma.question.upsert({
      where: { id: q.id }, update: {},
      create: { id: q.id, testSetId: pack.id, partNumber: 1, questionType: q.questionType, prompt: q.prompt, passage: i === 0 ? (pack.passage ?? q.passage ?? null) : (q.passage ?? null), metadata: meta as Prisma.InputJsonValue, orderIndex: i },
    });
  }
  console.log(`Imported: ${pack.title} (${pack.questions.length} questions)`);
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });