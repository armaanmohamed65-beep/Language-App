import type {
  Course,
  Lesson,
  MistakeEntry,
  PlatformSettings,
  VocabNote,
} from '../types/lingora';
import type { PlacementQuestion } from '../utils/lingoraLogic';

export const OWNER_ADMIN_EMAIL = 'armaanmohamed65@gmail.com';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  monthlyProPriceUsd: 14.99,
  annualProPriceUsd: 107.88,
  certificatePriceUsd: 29.0,
  trialDays: 7,
  featuredAnnouncement: 'Autumn Cohort: New C1 Executive Negotiation & IELTS Speaking clinics now live.',
  updatedBy: 'system',
};

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pq-1',
    prompt: 'Choose the correct sentence: "She ____ to the office every morning by train."',
    options: ['commutes', 'commute', 'commuting', 'is commute'],
    correctIndex: 0,
    weight: 10,
  },
  {
    id: 'pq-2',
    prompt: 'Select the best completion: "We have lived in Lisbon ____ 2021."',
    options: ['for', 'since', 'during', 'from'],
    correctIndex: 1,
    weight: 15,
  },
  {
    id: 'pq-3',
    prompt: 'Which option fits best? "If I ____ earlier, I wouldn’t have missed the briefing."',
    options: ['left', 'would leave', 'had left', 'have left'],
    correctIndex: 2,
    weight: 20,
  },
  {
    id: 'pq-4',
    prompt: 'Identify the natural collocation: "The committee reached a ____ decision after three hours."',
    options: ['unanimous', 'monotonous', 'perpendicular', 'complimentary'],
    correctIndex: 0,
    weight: 25,
  },
  {
    id: 'pq-5',
    prompt: 'Choose the inverted formal structure: "____ had the keynote ended than questions flooded the floor."',
    options: ['Hardly', 'No sooner', 'Scarcely', 'Seldom'],
    correctIndex: 1,
    weight: 30,
  },
];

export const SEED_COURSES: Course[] = [
  {
    id: 'course-a1-foundations',
    title: 'Everyday Foundations (A1)',
    description: 'Build clear daily sentences, present tense rhythms, and confident polite introductions.',
    cefrLevel: 'A1',
    category: 'Daily English',
    isPro: false,
    isPublished: true,
    priceUsd: 0,
    authorId: 'lingora-editorial',
  },
  {
    id: 'course-a2-momentum',
    title: 'Elementary Stories & Past Tense (A2)',
    description: 'Narrate weekend events, navigate travel, and master essential phrasal verbs.',
    cefrLevel: 'A2',
    category: 'English Conversations',
    isPro: false,
    isPublished: true,
    priceUsd: 0,
    authorId: 'lingora-editorial',
  },
  {
    id: 'course-b1-clarity',
    title: 'Intermediate Fluency & Grammar (B1)',
    description: 'Connect ideas smoothly using conditionals, phrasal verbs, and structured paragraph writing.',
    cefrLevel: 'B1',
    category: 'Grammar',
    isPro: false,
    isPublished: true,
    priceUsd: 0,
    authorId: 'lingora-editorial',
  },
  {
    id: 'course-b2-precision',
    title: 'Upper-Intermediate Rhetoric & Business (B2)',
    description: 'Persuasive meetings, subtle pronunciation stress, and idiomatic fluency for workplace impact.',
    cefrLevel: 'B2',
    category: 'Business English',
    isPro: true,
    isPublished: true,
    priceUsd: 39,
    authorId: 'lingora-editorial',
  },
  {
    id: 'course-c1-executive',
    title: 'Advanced Executive & Academic Mastery (C1)',
    description: 'Inversion, hedging language, academic synthesis, and high-stakes diplomatic English.',
    cefrLevel: 'C1',
    category: 'Academic English',
    isPro: true,
    isPublished: true,
    priceUsd: 59,
    authorId: 'lingora-editorial',
  },
  {
    id: 'course-c2-distinction',
    title: 'Proficiency & Exam Distinction (C2)',
    description: 'Nuanced register, literary precision, and full C2 / IELTS Band 8.5+ readiness assessments.',
    cefrLevel: 'C2',
    category: 'English Exams',
    isPro: true,
    isPublished: true,
    priceUsd: 79,
    authorId: 'lingora-editorial',
  },
];

export const SEED_LESSONS: Lesson[] = [
  {
    id: 'lesson-a1-present-rhythm',
    courseId: 'course-a1-foundations',
    title: 'Present Simple & Daily Routines',
    summary: 'Describe your morning schedule, work habits, and ask clear follow-up questions.',
    cefrLevel: 'A1',
    category: 'Grammar',
    isPro: false,
    isPublished: true,
    isExam: false,
    durationMinutes: 8,
    grammarExplanation:
      'Use the Present Simple for habits, timetables, and permanent facts. Add -s or -es for third-person singular subjects (he, she, it). Use "do" or "does" in questions and negatives.',
    readingPassage:
      'Every weekday at 7:15, Maya brews black coffee and reviews her studio notes. She walks twenty minutes to the design atelier before the morning stand-up begins at nine.',
    imageUrl: '/src/assets/images/onboarding_conversation_scene_1796222455990.jpg',
    vocabulary: [
      {
        word: 'commute',
        phonetic: '/kəˈmjuːt/',
        partOfSpeech: 'verb',
        definition: 'To travel regularly between home and work or school.',
        example: 'She commutes to central London by train.',
      },
      {
        word: 'schedule',
        phonetic: '/ˈʃedʒuːl/',
        partOfSpeech: 'noun',
        definition: 'A plan of planned activities and times.',
        example: 'My Tuesday schedule leaves an hour for reading.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Which sentence is grammatically accurate?',
        options: [
          'David take the bus at eight.',
          'David takes the bus at eight.',
          'David taking the bus at eight.',
          'Does David takes the bus at eight?',
        ],
        correctIndex: 1,
        explanation: 'Third-person singular subjects (David / he) require -s on the main verb in affirmative Present Simple.',
      },
      {
        id: 'q2',
        prompt: 'Choose the correct question form:',
        options: [
          'Where she works?',
          'Where does she works?',
          'Where does she work?',
          'Where is she work?',
        ],
        correctIndex: 2,
        explanation: 'After "does", the main verb stays in its base infinitive form ("work").',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-a1-polite-cafes',
    courseId: 'course-a1-foundations',
    title: 'Natural Cafe & Travel Exchanges',
    summary: 'Order smoothly, clarify preferences, and use warm polite requests without sounding stiff.',
    cefrLevel: 'A1',
    category: 'Daily English',
    isPro: false,
    isPublished: true,
    isExam: false,
    durationMinutes: 7,
    grammarExplanation:
      '"Could I have..." and "I’d like..." are softer and more natural in service interactions than "I want...". Add "please" at the end of a request.',
    readingPassage:
      'Barista: "Morning! What can I get started for you?"\nGuest: "Could I have an oat flat white to stay, please? And do you happen to have almond croissants today?"',
    vocabulary: [
      {
        word: 'to stay',
        phonetic: '/tə steɪ/',
        partOfSpeech: 'phrase',
        definition: 'Eaten or drunk inside the cafe rather than taken away.',
        example: 'I would like a green tea to stay, please.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Which request sounds polite and natural?',
        options: [
          'Give me a black coffee.',
          'Could I have a black coffee, please?',
          'I want you make a coffee.',
          'Bring coffee now.',
        ],
        correctIndex: 1,
        explanation: '"Could I have..." is the standard polite phrasing in English service settings.',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-a2-phrasal-travel',
    courseId: 'course-a2-momentum',
    title: 'Essential Phrasal Verbs in Motion',
    summary: 'Master check in, set off, pick up, and look around in everyday conversations.',
    cefrLevel: 'A2',
    category: 'Phrasal Verbs',
    isPro: false,
    isPublished: true,
    isExam: false,
    durationMinutes: 10,
    grammarExplanation:
      'A phrasal verb combines a verb with a particle (preposition or adverb) to create a new meaning. Separable phrasal verbs allow object pronouns in the middle: "pick it up".',
    readingPassage:
      'We set off at dawn so we could check in early, drop off our bags, and look around the harbor before noon.',
    vocabulary: [
      {
        word: 'set off',
        phonetic: '/set ɒf/',
        partOfSpeech: 'phrasal verb',
        definition: 'To begin a journey.',
        example: 'They set off for Edinburgh before sunrise.',
      },
      {
        word: 'pick up',
        phonetic: '/pɪk ʌp/',
        partOfSpeech: 'phrasal verb',
        definition: 'To collect someone or something, or learn informally.',
        example: 'I picked up a few useful idioms during the trip.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'What does "set off" mean in "We set off at 6 a.m."?',
        options: [
          'Cancelled a booking',
          'Started a journey',
          'Arrived at a hotel',
          'Lost our luggage',
        ],
        correctIndex: 1,
        explanation: '"Set off" means to begin traveling.',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-a2-pronunciation-vowels',
    courseId: 'course-a2-momentum',
    title: 'Word Stress & Connected Speech',
    summary: 'Hear and reproduce natural English rhythm, schwa reductions, and consonant linking.',
    cefrLevel: 'A2',
    category: 'Pronunciation',
    isPro: false,
    isPublished: true,
    isExam: false,
    durationMinutes: 9,
    grammarExplanation:
      'English is stress-timed: content words (nouns, main verbs) receive clear stress while function words (a, the, to, for) relax into the unstressed schwa /ə/.',
    readingPassage:
      'Notice how "cup of tea" links smoothly into "cup-uh-tea", and "turn it off" flows as "tur-ni-toff".',
    vocabulary: [
      {
        word: 'emphasis',
        phonetic: '/ˈemfəsɪs/',
        partOfSpeech: 'noun',
        definition: 'Special stress or prominence given to a syllable or word.',
        example: 'Place the emphasis on the first syllable of "emphasis".',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Which syllable carries primary stress in "photograph"?',
        options: ['pho- (first)', '-to- (second)', '-graph (third)', 'Equal stress on all'],
        correctIndex: 0,
        explanation: '"PHO-to-graph" stresses the first syllable, unlike "pho-TO-gra-phy".',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-b1-conditionals',
    courseId: 'course-b1-clarity',
    title: 'Second & Third Conditionals in Action',
    summary: 'Express hypothetical plans, polite advice, and past reflections without tense slips.',
    cefrLevel: 'B1',
    category: 'Grammar',
    isPro: false,
    isPublished: true,
    isExam: false,
    durationMinutes: 12,
    grammarExplanation:
      'Second Conditional (If + Past Simple, would + base verb) imagines unlikely present/future scenarios. Third Conditional (If + Past Perfect, would have + past participle) reflects on unreal past outcomes.',
    readingPassage:
      'If our team had rehearsed the opening transition twice, the client Q&A would have felt effortless. Next quarter, if we had an extra designer, we would localize three more modules.',
    vocabulary: [
      {
        word: 'hypothetical',
        phonetic: '/ˌhaɪpəˈθetɪkəl/',
        partOfSpeech: 'adjective',
        definition: 'Based on an imagined situation rather than actual fact.',
        example: 'Let us walk through a hypothetical budget scenario.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Complete the Third Conditional: "If she ____ the memo, she would have joined the call."',
        options: ['reads', 'read', 'had read', 'would read'],
        correctIndex: 2,
        explanation: 'Third Conditional uses Past Perfect ("had + past participle") in the if-clause.',
      },
      {
        id: 'q2',
        prompt: 'Complete the Second Conditional: "If I ____ fluent in Japanese, I would work in Kyoto."',
        options: ['am', 'were', 'had been', 'will be'],
        correctIndex: 1,
        explanation: 'Use Past Simple ("were" or "was", preferring "were" in formal English) for unreal present conditions.',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-b1-spelling-writing',
    courseId: 'course-b1-clarity',
    title: 'Precision Spelling & Cohesive Paragraphs',
    summary: 'Eliminate high-frequency spelling traps (accommodate, separate, definitely) and link arguments cleanly.',
    cefrLevel: 'B1',
    category: 'Writing',
    isPro: false,
    isPublished: true,
    isExam: false,
    durationMinutes: 11,
    grammarExplanation:
      'Strong paragraphs pair a clear topic sentence with concrete evidence and logical transitions (Consequently, Nevertheless, Furthermore). Watch doubled consonants in "accommodate" (cc, mm) and "recommend" (c, mm).',
    readingPassage:
      'Remote collaboration increases flexibility; nevertheless, asynchronous teams must document decisions explicitly so new contributors stay aligned.',
    vocabulary: [
      {
        word: 'nevertheless',
        phonetic: '/ˌnevəðəˈles/',
        partOfSpeech: 'adverb',
        definition: 'In spite of that; however.',
        example: 'The timeline was tight; nevertheless, we shipped on schedule.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Which spelling is standard English?',
        options: ['acommodate', 'accommodate', 'accomodate', 'acomodate'],
        correctIndex: 1,
        explanation: '"Accommodate" contains double "c" and double "m".',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-b1-checkpoint-exam',
    courseId: 'course-b1-clarity',
    title: 'B1 Intermediate Certification Assessment',
    summary: 'Official B1 mastery check covering grammar, reading comprehension, and contextual vocabulary.',
    cefrLevel: 'B1',
    category: 'English Exams',
    isPro: false,
    isPublished: true,
    isExam: true,
    passingScore: 75,
    durationMinutes: 15,
    grammarExplanation:
      'Assessment Scope: Conditionals, cohesive linkers, phrasal verbs, and reading inference. Score 75% or above alongside completed B1 lessons to qualify for your LINGORA B1 Certificate.',
    readingPassage:
      'Urban libraries have quietly reinvented themselves. Beyond lending books, they now host language circles, civic workshops, and quiet digital workspaces open to everyone.',
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'According to the passage, modern urban libraries primarily:',
        options: [
          'Restrict public workshops to members',
          'Serve as multifaceted community and learning hubs',
          'Replaced all printed collections',
          'Charge hourly workspace fees',
        ],
        correctIndex: 1,
        explanation: 'The passage notes they host language circles, workshops, and open digital workspaces.',
      },
      {
        id: 'q2',
        prompt: 'Choose the correct phrasal verb: "We had to ____ the outdoor seminar due to heavy rain."',
        options: ['call off', 'put up', 'turn into', 'get over'],
        correctIndex: 0,
        explanation: '"Call off" means to cancel an event.',
      },
      {
        id: 'q3',
        prompt: 'Select the accurate conditional: "If we had left earlier, we ____ in traffic now."',
        options: ['would not sit', 'would not be sitting', 'did not sit', 'had not sat'],
        correctIndex: 1,
        explanation: 'Mixed conditional links a past unreal condition with a present continuous result.',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-b2-negotiation',
    courseId: 'course-b2-precision',
    title: 'Diplomatic Disagreement & Boardroom Idioms',
    summary: 'Push back respectfully in meetings, reframe proposals, and decode executive idioms.',
    cefrLevel: 'B2',
    category: 'Business English',
    isPro: true,
    isPublished: true,
    isExam: false,
    durationMinutes: 14,
    grammarExplanation:
      'Use softeners ("I see where you’re coming from, though...", "To play devil’s advocate...") to challenge ideas without alienating stakeholders.',
    readingPassage:
      'Elena: "I appreciate the urgency to ship by Friday; however, cutting QA corners could come back to bite us. What if we phase the rollout so core billing goes live first?"',
    imageUrl: '/src/assets/images/pro_mastery_ascent_1796222456548.jpg',
    vocabulary: [
      {
        word: 'ballpark figure',
        phonetic: '/ˈbɔːlpɑːk ˈfɪɡər/',
        partOfSpeech: 'idiom',
        definition: 'A rough numerical estimate.',
        example: 'Could you give us a ballpark figure for Q4 localization costs?',
      },
      {
        word: 'touch base',
        phonetic: '/tʌtʃ beɪs/',
        partOfSpeech: 'idiom',
        definition: 'To briefly reconnect or update someone.',
        example: 'Let us touch base on Thursday morning after the client review.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Which response disagrees diplomatically in an executive meeting?',
        options: [
          'That idea makes zero sense.',
          'You are completely wrong about the timeline.',
          'I see the appeal of launching early; however, a phased rollout protects reliability.',
          'Ignore the QA team and deploy.',
        ],
        correctIndex: 2,
        explanation: 'Acknowledging intent before presenting a structured counter-proposal preserves alignment.',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-c1-inversion-hedging',
    courseId: 'course-c1-executive',
    title: 'Negative Inversion & Academic Hedging',
    summary: 'Elevate essays and speeches with "Not only...", "Seldom...", and calibrated academic claims.',
    cefrLevel: 'C1',
    category: 'Academic English',
    isPro: true,
    isPublished: true,
    isExam: false,
    durationMinutes: 16,
    grammarExplanation:
      'When a negative or restrictive adverbial opens a sentence (Seldom, Rarely, Not only, Under no circumstances), invert the auxiliary verb and subject: "Rarely have scholars observed...".',
    readingPassage:
      'Not only does longitudinal immersion accelerate syntactic intuition, but it also appears to strengthen pragmatic awareness across formal and informal registers.',
    vocabulary: [
      {
        word: 'longitudinal',
        phonetic: '/ˌlɒndʒɪˈtjuːdɪnəl/',
        partOfSpeech: 'adjective',
        definition: 'Involving repeated observations of the same variables over long periods.',
        example: 'A longitudinal study tracked bilingual fluency over eight years.',
      },
    ],
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Choose the grammatically inverted C1 opening:',
        options: [
          'Seldom we encounter such lucid prose.',
          'Seldom do we encounter such lucid prose.',
          'Seldom encountering such lucid prose.',
          'Seldom we do encounter such lucid prose.',
        ],
        correctIndex: 1,
        explanation: '"Seldom" at the start of a clause triggers auxiliary-subject inversion ("do we encounter").',
      },
    ],
    authorId: 'lingora-editorial',
  },
  {
    id: 'lesson-c2-rhetoric-exam',
    courseId: 'course-c2-distinction',
    title: 'C2 Register, Nuance & Mastery Exam',
    summary: 'Distinguish subtle connotations, literary devices, and pass the C2 Proficiency verification.',
    cefrLevel: 'C2',
    category: 'English Exams',
    isPro: true,
    isPublished: true,
    isExam: true,
    passingScore: 80,
    durationMinutes: 20,
    grammarExplanation:
      'C2 mastery evaluates precision under ambiguity: distinguishing near-synonyms (e.g., "disinterested" vs "uninterested"), cleft emphasis, and rhetorical economy.',
    readingPassage:
      'What distinguishes compelling rhetoric is rarely ornate vocabulary; rather, it is the calibrated cadence of restraint—knowing precisely which adjective to omit.',
    quizQuestions: [
      {
        id: 'q1',
        prompt: 'Which word means "impartial and free of personal bias"?',
        options: ['uninterested', 'disinterested', 'apathetic', 'indifferent'],
        correctIndex: 1,
        explanation: '"Disinterested" denotes impartiality, whereas "uninterested" means lacking curiosity.',
      },
      {
        id: 'q2',
        prompt: 'Identify the it-cleft structure emphasizing timing:',
        options: [
          'It was only after the audit that the discrepancy surfaced.',
          'The discrepancy surfaced after the audit.',
          'After the audit, there was a discrepancy.',
          'What surfaced was an audit.',
        ],
        correctIndex: 0,
        explanation: '"It was [focused element] that..." forms a classic cleft sentence for emphasis.',
      },
    ],
    authorId: 'lingora-editorial',
  },
];

export const DAILY_WORD_OF_THE_DAY = {
  word: 'articulate',
  phonetic: '/ɑːˈtɪkjələt/',
  partOfSpeech: 'adjective & verb',
  cefrLevel: 'B2' as const,
  definition: 'Able to express thoughts and ideas clearly, fluently, and persuasively.',
  example: 'Practicing aloud for ten minutes daily helps learners articulate complex viewpoints with calm confidence.',
  synonyms: ['eloquent', 'lucid', 'coherent'],
};

export const DAILY_CHALLENGE = {
  id: 'daily-2026-12-02',
  title: 'Nuance in Everyday Replies',
  prompt: 'A colleague apologizes for sending a report late. Which reply sounds warm, natural, and professional?',
  options: [
    'No worries at all — thanks for getting it over to me before the afternoon review.',
    'You were late, but I accept your apology.',
    'Do not repeat this mistake next week.',
    'I am totally fine with your tardiness.',
  ],
  correctIndex: 0,
  explanation: '"No worries at all — thanks for..." acknowledges the effort warmly while keeping communication constructive.',
  xpReward: 40,
};

export const SENTENCE_BUILDER_CHALLENGES = [
  {
    id: 'sb-1',
    level: 'B1' as const,
    hint: 'Express a polite counterfactual about arriving earlier.',
    target: 'Had we known earlier, we would have acted.',
    tiles: ['acted.', 'earlier,', 'we', 'Had', 'have', 'known', 'would', 'we'],
  },
  {
    id: 'sb-2',
    level: 'B2' as const,
    hint: 'Present a diplomatic contrast in a product review.',
    target: 'Although the timeline is ambitious, our team can deliver.',
    tiles: ['deliver.', 'timeline', 'Although', 'can', 'is', 'ambitious,', 'the', 'team', 'our'],
  },
  {
    id: 'sb-3',
    level: 'A2' as const,
    hint: 'Describe a daily habit clearly.',
    target: 'She always reviews new vocabulary before breakfast.',
    tiles: ['breakfast.', 'new', 'reviews', 'She', 'before', 'always', 'vocabulary'],
  },
];

export const LISTENING_CHALLENGES = [
  {
    id: 'lc-1',
    level: 'B1' as const,
    title: 'Studio Briefing Update',
    transcript:
      'Good morning everyone. Due to the client workshop moving to Thursday afternoon, we are pushing the prototype rehearsal to Wednesday at ten-thirty in Studio B. Please upload your revised slides tonight.',
    question: 'When will the prototype rehearsal take place?',
    options: [
      'Thursday afternoon',
      'Wednesday at 10:30 in Studio B',
      'Tonight before uploading slides',
      'Friday morning in Studio A',
    ],
    correctIndex: 1,
    explanation: 'The speaker states the prototype rehearsal moved to Wednesday at ten-thirty in Studio B.',
  },
  {
    id: 'lc-2',
    level: 'B2' as const,
    title: 'Airport Gate Announcement',
    transcript:
      'Passengers traveling on Flight LG 408 to Edinburgh please note that boarding has transferred from Gate 14 to Gate 22. Priority boarding commences in fifteen minutes.',
    question: 'What change should Flight LG 408 passengers follow?',
    options: [
      'The flight is delayed by two hours',
      'Proceed to Gate 22 instead of Gate 14',
      'Priority boarding has already closed',
      'Flight LG 408 is departing from Gate 14',
    ],
    correctIndex: 1,
    explanation: 'Boarding transferred from Gate 14 to Gate 22.',
  },
];

export const SPEAKING_PROMPTS = [
  {
    id: 'sp-1',
    level: 'B1' as const,
    title: 'Describe a Skill You Built Recently',
    targetPhrase: 'Over the past few months, I have been practicing English for twenty minutes every morning.',
    phoneticTip: 'Link "past few" smoothly and stress "twenty", "minutes", and "morning".',
  },
  {
    id: 'sp-2',
    level: 'B2' as const,
    title: 'Diplomatic Meeting Pivot',
    targetPhrase: 'I see your point about speed, yet testing early prevents costly revisions later.',
    phoneticTip: 'Pause briefly after "speed" to emphasize the contrast with "yet".',
  },
];

export const INITIAL_VOCAB_NOTES: VocabNote[] = [
  {
    id: 'voc-1',
    userId: 'guest-learner',
    word: 'concise',
    phonetic: '/kənˈsaɪs/',
    partOfSpeech: 'adjective',
    definition: 'Giving a lot of information clearly and in few words.',
    example: 'Keep your executive summary concise and data-backed.',
    cefrLevel: 'B2',
    mastered: false,
    reviewCount: 2,
  },
  {
    id: 'voc-2',
    userId: 'guest-learner',
    word: 'resilient',
    phonetic: '/rɪˈzɪliənt/',
    partOfSpeech: 'adjective',
    definition: 'Able to recover quickly from difficulty or adapt smoothly to change.',
    example: 'Consistent daily habits build resilient language fluency.',
    cefrLevel: 'B2',
    mastered: true,
    reviewCount: 5,
  },
  {
    id: 'voc-3',
    userId: 'guest-learner',
    word: 'nuance',
    phonetic: '/ˈnjuːɑːns/',
    partOfSpeech: 'noun',
    definition: 'A subtle difference in meaning, expression, or tone.',
    example: 'Understanding cultural nuance transforms good English into great English.',
    cefrLevel: 'C1',
    mastered: false,
    reviewCount: 1,
  },
];

export const INITIAL_MISTAKES: MistakeEntry[] = [
  {
    id: 'mis-1',
    userId: 'guest-learner',
    source: 'grammar',
    prompt: 'Select the accurate conditional: "If I ____ earlier, I would have caught the ferry."',
    userAnswer: 'left',
    correctAnswer: 'had left',
    explanation: 'Third conditional requires Past Perfect ("had + past participle") in the if-clause for unreal past events.',
    resolved: false,
  },
];
