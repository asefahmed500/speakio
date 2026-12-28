import { PrismaClient, SkillType, ModuleType, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

type Item = { id: string; questionType: string; prompt: string; options?: string[]; correctAnswer?: string; acceptedAnswers?: string[] };
type Set = { id: string; title: string; skill: SkillType; minutes: number; passage?: string; items: Item[] };

const BANK: Set[] = [
  {
    id: 'free-reading-bank', title: 'Free Reading Bank - Academic Passages', skill: SkillType.READING, minutes: 20,
    passage: 'Urban Green Spaces and Public Health\n\nAccess to green space is increasingly recognised as a determinant of public health. A review of municipal records found that districts with more than twenty per cent tree cover reported lower rates of heat-related illness than comparable districts with little vegetation. Researchers caution, however, that the relationship is not purely causal: wealthier neighbourhoods tend to have both more trees and better healthcare.\n\nThe design of a park also matters. Spaces with multiple entrances, lighting and maintained paths are used more consistently by older residents and families with young children. Isolated or poorly maintained sites are avoided after dark. Planners therefore recommend distributing small parks throughout a city rather than concentrating investment in a single large site.\n\nWater management is a further benefit. Permeable surfaces and planted areas absorb rainfall, reducing the burden on drainage systems during storms. Cities adopting such measures report fewer incidents of localised flooding. Nevertheless, maintenance costs remain a barrier for smaller municipalities, and weak enforcement of planning rules can undermine sound designs.',
    items: [
      { id: 'fr-q1', questionType: 'MCQ', prompt: 'What did the municipal review compare?', options: ['Hospital funding across regions', 'Tree cover and heat-related illness', 'Air quality in rural areas', 'Public transport usage'], correctAnswer: 'Tree cover and heat-related illness' },
      { id: 'fr-q2', questionType: 'MCQ', prompt: 'Why is the relationship not purely causal?', options: ['The data was collected recently', 'Wealthier districts also had better healthcare', 'Trees grow slowly', 'Illness was self-reported'], correctAnswer: 'Wealthier districts also had better healthcare' },
      { id: 'fr-q3', questionType: 'MCQ', prompt: 'Which park feature is linked to consistent use by older residents?', options: ['Large lawns only', 'Multiple entrances and lighting', 'Exotic planting', 'Free parking'], correctAnswer: 'Multiple entrances and lighting' },
      { id: 'fr-q4', questionType: 'COMPLETION', prompt: 'The review found lower rates of ______-related illness in greener districts.', acceptedAnswers: ['heat'] },
      { id: 'fr-q5', questionType: 'COMPLETION', prompt: 'Planners recommend distributing small parks rather than concentrating investment in a single ______ site.', acceptedAnswers: ['large'] },
      { id: 'fr-q6', questionType: 'MCQ', prompt: 'How do planted areas help during storms?', options: ['They reflect sunlight', 'They absorb rainfall', 'They increase traffic flow', 'They lower prices'], correctAnswer: 'They absorb rainfall' },
      { id: 'fr-q7', questionType: 'MCQ', prompt: 'What is a barrier for smaller municipalities?', options: ['Lack of interest', 'Maintenance costs', 'Excess rainfall', 'Low population'], correctAnswer: 'Maintenance costs' },
      { id: 'fr-q8', questionType: 'COMPLETION', prompt: 'Weak enforcement of planning rules can ______ otherwise sound designs.', acceptedAnswers: ['undermine'] },
      { id: 'fr-q9', questionType: 'MCQ', prompt: 'Which statement matches the passage?', options: ['All large parks are unsuccessful', 'Green space is one factor among several', 'Healthcare is irrelevant', 'Trees eliminate heat illness'], correctAnswer: 'Green space is one factor among several' },
      { id: 'fr-q10', questionType: 'MCQ', prompt: 'The passage mainly discusses:', options: ['History of urban planning', 'Benefits and limits of urban green space', 'Hospital design', 'Storm damage'], correctAnswer: 'Benefits and limits of urban green space' },
      { id: 'fr-q11', questionType: 'COMPLETION', prompt: 'The text mentions districts with more than twenty ______ of tree cover.', acceptedAnswers: ['per cent', 'percent'] },
      { id: 'fr-q12', questionType: 'MCQ', prompt: 'Isolated sites are avoided after:', options: ['Rainfall', 'Dark', 'Midday', 'Weekends'], correctAnswer: 'Dark' },
    ],
  },
  {
    id: 'free-reading-bank-2', title: 'Free Reading Bank - The Future of Work', skill: SkillType.READING, minutes: 20,
    passage: 'Remote Work and Urban Economies\n\nThe rapid adoption of remote work has altered the geography of employment. Before 2020, most knowledge workers commuted daily to central business districts, supporting a network of cafes, transport services and retail outlets. When offices closed, city centres lost much of this routine foot traffic. Some businesses adapted by offering delivery or shifting to residential neighbourhoods; others closed permanently.\n\nThe effects have not been uniform. Large cities with diverse economies have recovered faster than smaller cities dependent on a single employer. Meanwhile, some towns have attracted new residents who can work from anywhere but prefer lower housing costs. This migration has raised local demand for broadband, schools and healthcare.\n\nEmployers remain divided. Supporters of remote work cite reduced office costs and access to a wider talent pool. Critics argue that informal collaboration and mentoring are harder to reproduce online. Many organisations have settled on hybrid models, requiring attendance on selected days. The long-term impact on productivity is still being studied, and early findings suggest outcomes depend heavily on management quality and role type.',
    items: [
      { id: 'fr2-q1', questionType: 'MCQ', prompt: 'What supported businesses in central business districts before 2020?', options: ['Tourism only', 'Daily commuting workers', 'Factory production', 'University students only'], correctAnswer: 'Daily commuting workers' },
      { id: 'fr2-q2', questionType: 'MCQ', prompt: 'How did some businesses adapt to office closures?', options: ['By hiring more commuters', 'By offering delivery or moving to residential areas', 'By stopping all sales', 'By raising city taxes'], correctAnswer: 'By offering delivery or moving to residential areas' },
      { id: 'fr2-q3', questionType: 'MCQ', prompt: 'Which cities recovered faster?', options: ['Cities with diverse economies', 'Cities with one employer', 'Cities with no broadband', 'Remote towns only'], correctAnswer: 'Cities with diverse economies' },
      { id: 'fr2-q4', questionType: 'COMPLETION', prompt: 'Some towns attracted workers who prefer lower ______ costs.', acceptedAnswers: ['housing'] },
      { id: 'fr2-q5', questionType: 'MCQ', prompt: 'What has migration increased demand for?', options: ['Broadband, schools and healthcare', 'Office towers', 'Commuter parking', 'City-centre cafes only'], correctAnswer: 'Broadband, schools and healthcare' },
      { id: 'fr2-q6', questionType: 'MCQ', prompt: 'What is one argument against remote work?', options: ['Higher office costs', 'Harder informal collaboration and mentoring', 'Smaller talent pool', 'Too much commuting'], correctAnswer: 'Harder informal collaboration and mentoring' },
      { id: 'fr2-q7', questionType: 'COMPLETION', prompt: 'Many organisations have adopted ______ models.', acceptedAnswers: ['hybrid'] },
      { id: 'fr2-q8', questionType: 'MCQ', prompt: 'Early findings suggest productivity depends on:', options: ['Office location only', 'Management quality and role type', 'Weather', 'Commute length only'], correctAnswer: 'Management quality and role type' },
    ],
  },
  {
    id: 'free-listening-bank', title: 'Free Listening Bank - Everyday Conversations', skill: SkillType.LISTENING, minutes: 30,
    passage: 'WOMAN: Good morning, I would like to register for the weekend photography workshop.\nMAN: Certainly. Could I have your full name?\nWOMAN: Sarah Miller. That is M-I-L-L-E-R.\nMAN: Thank you. The workshop begins at nine thirty on Saturday, and you should arrive fifteen minutes early to collect your camera.\nWOMAN: Where does it take place?\nMAN: In the art building, room two oh four. The fee is forty-five pounds, which includes a printed guide.\nWOMAN: Does it include lunch?\nMAN: No, but there is a cafe on the ground floor. Participants get a ten per cent discount there.\nWOMAN: Can I pay by card?\nMAN: Yes, we accept cards or cash.',
    items: [
      { id: 'fl-q1', questionType: 'MCQ', prompt: 'What is the caller surname?', options: ['Miller', 'Muller', 'Milar', 'Milner'], correctAnswer: 'Miller' },
      { id: 'fl-q2', questionType: 'MCQ', prompt: 'What time does the workshop start?', options: ['9:00', '9:15', '9:30', '10:00'], correctAnswer: '9:30' },
      { id: 'fl-q3', questionType: 'MCQ', prompt: 'Why should participants arrive early?', options: ['To pay the fee', 'To collect a camera', 'To meet the tutor', 'To choose a seat'], correctAnswer: 'To collect a camera' },
      { id: 'fl-q4', questionType: 'COMPLETION', prompt: 'The workshop is in room ______ of the art building.', acceptedAnswers: ['204', 'two oh four'] },
      { id: 'fl-q5', questionType: 'MCQ', prompt: 'How much is the fee?', options: ['40 pounds', '45 pounds', '50 pounds', '54 pounds'], correctAnswer: '45 pounds' },
      { id: 'fl-q6', questionType: 'MCQ', prompt: 'What is included in the fee?', options: ['Lunch', 'A printed guide', 'Transport', 'A camera'], correctAnswer: 'A printed guide' },
      { id: 'fl-q7', questionType: 'COMPLETION', prompt: 'Participants receive a ______ per cent discount at the cafe.', acceptedAnswers: ['10', 'ten'] },
      { id: 'fl-q8', questionType: 'MCQ', prompt: 'Which payment method is NOT mentioned?', options: ['Card', 'Cash', 'Bank transfer'], correctAnswer: 'Bank transfer' },
      { id: 'fl-q9', questionType: 'MCQ', prompt: 'Where is the cafe located?', options: ['Ground floor', 'Room 204', 'Outside the building', 'Second floor'], correctAnswer: 'Ground floor' },
      { id: 'fl-q10', questionType: 'COMPLETION', prompt: 'The workshop takes place on ______.', acceptedAnswers: ['Saturday'] },
    ],
  },
  {
    id: 'free-listening-bank-2', title: 'Free Listening Bank - Student Housing', skill: SkillType.LISTENING, minutes: 20,
    passage: 'MAN: Hello, Student Housing Office. How can I help?\nWOMAN: Hi, I am calling about the room I reserved for September.\nMAN: Sure. What is your surname?\nWOMAN: Patel, P-A-T-E-L.\nMAN: Thank you. I can see your booking. You chose the single room in Maple House.\nWOMAN: Yes. Is there a kitchen?\nMAN: There is a shared kitchen on each floor, and the laundry room is in the basement. The rent is six hundred and twenty pounds per month, including internet and water.\nWOMAN: What about electricity?\nMAN: Electricity is billed separately. The deposit is three hundred pounds, and you need to pay it by the first of August.\nWOMAN: Can I move in early?\nMAN: Early move-in is possible from the twenty-eighth of August for an extra twenty pounds per night.',
    items: [
      { id: 'fl2-q1', questionType: 'MCQ', prompt: 'Why is the woman calling?', options: ['To cancel a class', 'About a room reservation', 'To report a repair', 'To book a flight'], correctAnswer: 'About a room reservation' },
      { id: 'fl2-q2', questionType: 'COMPLETION', prompt: 'The caller\'s surname is ______.', acceptedAnswers: ['Patel'] },
      { id: 'fl2-q3', questionType: 'MCQ', prompt: 'Which room did she reserve?', options: ['A double room in Oak House', 'A single room in Maple House', 'A studio in Pine House', 'A shared room in Maple House'], correctAnswer: 'A single room in Maple House' },
      { id: 'fl2-q4', questionType: 'MCQ', prompt: 'Where is the laundry room?', options: ['On each floor', 'In the basement', 'Next to reception', 'In Maple House garden'], correctAnswer: 'In the basement' },
      { id: 'fl2-q5', questionType: 'MCQ', prompt: 'What is included in the rent?', options: ['Electricity and gas', 'Internet and water', 'Parking and meals', 'Laundry and electricity'], correctAnswer: 'Internet and water' },
      { id: 'fl2-q6', questionType: 'COMPLETION', prompt: 'The monthly rent is ______ pounds.', acceptedAnswers: ['620', 'six hundred and twenty'] },
      { id: 'fl2-q7', questionType: 'MCQ', prompt: 'How is electricity paid?', options: ['Included in rent', 'Billed separately', 'Paid yearly only', 'Free for students'], correctAnswer: 'Billed separately' },
      { id: 'fl2-q8', questionType: 'COMPLETION', prompt: 'The deposit must be paid by the first of ______.', acceptedAnswers: ['August'] },
    ],
  },
  {
    id: 'free-writing-bank', title: 'Free Writing Bank - Task 2 Prompts', skill: SkillType.WRITING, minutes: 60,
    items: [
      { id: 'fw-q1', questionType: 'ESSAY', prompt: 'Some people believe universities should focus on practical skills rather than academic theory. To what extent do you agree or disagree?' },
      { id: 'fw-q2', questionType: 'ESSAY', prompt: 'In many countries, people are working longer hours. What are the advantages and disadvantages of this trend?' },
      { id: 'fw-q3', questionType: 'ESSAY', prompt: 'Some governments invest in public libraries while others spend on digital services. Discuss both views and give your own opinion.' },
      { id: 'fw-q4', questionType: 'ESSAY', prompt: 'Many young people prefer to live in cities rather than rural areas. Why is this happening? Is it a positive or negative development?' },
      { id: 'fw-q5', questionType: 'ESSAY', prompt: 'Some believe environmental protection is the responsibility of individuals, not governments. To what extent do you agree?' },
      { id: 'fw-q6', questionType: 'ESSAY', prompt: 'Online learning has become common. Discuss the benefits and drawbacks of studying online compared with classroom education.' },
      { id: 'fw-q7', questionType: 'ESSAY', prompt: 'Some people think that public transport should be free in all cities. Do the advantages outweigh the disadvantages?' },
      { id: 'fw-q8', questionType: 'ESSAY', prompt: 'Many companies use social media to advertise products. Is this a positive or negative development for consumers?' },
    ],
  },
  {
    id: 'free-speaking-bank', title: 'Free Speaking Bank - Part 2 Cue Cards', skill: SkillType.SPEAKING, minutes: 15,
    items: [
      { id: 'fs-q1', questionType: 'SPEAKING_PROMPT', prompt: 'Describe a book you enjoyed reading. Say what it was, when you read it, why you chose it, and explain how it influenced you.' },
      { id: 'fs-q2', questionType: 'SPEAKING_PROMPT', prompt: 'Describe a place you visit to relax. Say where it is, how often you go, what you do there, and explain why it helps.' },
      { id: 'fs-q3', questionType: 'SPEAKING_PROMPT', prompt: 'Describe a person who taught you something useful. Say who they are, what they taught, how, and explain why it was useful.' },
      { id: 'fs-q4', questionType: 'SPEAKING_PROMPT', prompt: 'Describe a memorable journey. Say where you went, who you travelled with, what happened, and explain why it was memorable.' },
      { id: 'fs-q5', questionType: 'SPEAKING_PROMPT', prompt: 'Describe a piece of technology you use every day. Say what it is, how you use it, and explain why it is important to you.' },
      { id: 'fs-q6', questionType: 'SPEAKING_PROMPT', prompt: 'Describe a goal you would like to achieve. Say what it is, why you want it, your plan, and what success would mean.' },
    ],
  },
  {
    id: 'free-speaking-bank-p1p3', title: 'Free Speaking Bank - Part 1 & 3 Prompts', skill: SkillType.SPEAKING, minutes: 10,
    items: [
      { id: 'fsp-q1', questionType: 'SPEAKING_PROMPT', prompt: 'Part 1: What do you do for work or study? Do you enjoy it? What would you like to change about your daily routine?' },
      { id: 'fsp-q2', questionType: 'SPEAKING_PROMPT', prompt: 'Part 1: Do you prefer reading books or watching films? What kind of stories do you enjoy? How often do you read for pleasure?' },
      { id: 'fsp-q3', questionType: 'SPEAKING_PROMPT', prompt: 'Part 3: How has technology changed the way people communicate? Do you think face-to-face communication is still important? Why?' },
      { id: 'fsp-q4', questionType: 'SPEAKING_PROMPT', prompt: 'Part 3: What role should governments play in protecting the environment? Should individuals also be responsible? Give reasons.' },
      { id: 'fsp-q5', questionType: 'SPEAKING_PROMPT', prompt: 'Part 3: Do you think education will change a lot in the future? What skills will be most important for young people?' },
      { id: 'fsp-q6', questionType: 'SPEAKING_PROMPT', prompt: 'Part 1: Tell me about your hometown. What do you like about it? Is it a good place for young people? Why or why not?' },
    ],
  },
];

async function main() {
  for (const set of BANK) {
    await prisma.testSet.upsert({
      where: { id: set.id }, update: {},
      create: { id: set.id, title: set.title, skill: set.skill, moduleType: ModuleType.ACADEMIC, timeLimitMinutes: set.minutes },
    });
    for (let index = 0; index < set.items.length; index++) {
      const item = set.items[index];
      const meta: Record<string, unknown> = {};
      if (item.options) { meta.options = item.options; meta.correctAnswer = item.correctAnswer; }
      if (item.acceptedAnswers) { meta.acceptedAnswers = item.acceptedAnswers; meta.correctAnswer = item.acceptedAnswers[0]; }
      const metadata = meta as Prisma.InputJsonValue;
      await prisma.question.upsert({
        where: { id: item.id }, update: {},
        create: { id: item.id, testSetId: set.id, partNumber: 1, questionType: item.questionType, prompt: item.prompt, passage: index === 0 ? set.passage : null, metadata, orderIndex: index },
      });
    }
    console.log(`Free bank ready: ${set.title} (${set.items.length} questions)`);
  }
}
main().catch((error) => { console.error(error); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });