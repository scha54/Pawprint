export interface QuestionOption {
  id: string;
  text: string;
  statModifier: {
    hp?: number;
    attack?: number;
    defense?: number;
    speed?: number;
  };
  suggestedClass?: string;
}

export interface Question {
  id: number;
  question: string;
  options: QuestionOption[];
}

export const PERSONALITY_QUESTIONS: Question[] = [
  {
    id: 1,
    question: "When the doorbell rings, what does your dog do?",
    options: [
      {
        id: "q1_a",
        text: "Launches a full-volume acoustic defense system (bark storm)",
        statModifier: { attack: 20 },
        suggestedClass: "Bark Mage"
      },
      {
        id: "q1_b",
        text: "Quietly investigates, hoping they brought a package (of treats)",
        statModifier: { defense: 20 },
        suggestedClass: "Treat Paladin"
      },
      {
        id: "q1_c",
        text: "Sprints to a safe zone under the bed/sofa instantly",
        statModifier: { speed: 20 },
        suggestedClass: "Nap Rogue"
      },
      {
        id: "q1_d",
        text: "Grabs the nearest shoe and executes a chaotic wiggle dance",
        statModifier: { hp: 20 },
        suggestedClass: "Chaos Ranger"
      }
    ]
  },
  {
    id: 2,
    question: "Which of these is your dog's ultimate kryptonite?",
    options: [
      {
        id: "q2_a",
        text: "The roaring vacuum cleaner (or any cleaning implement)",
        statModifier: { speed: 15, attack: 5 },
        suggestedClass: "Chaos Ranger"
      },
      {
        id: "q2_b",
        text: "The ultimate tragedy: getting a bath",
        statModifier: { defense: 10, hp: 10 },
        suggestedClass: "Nap Rogue"
      },
      {
        id: "q2_c",
        text: "Hearing the word 'NO' or 'All Done'",
        statModifier: { attack: 15, defense: 5 },
        suggestedClass: "Bark Mage"
      },
      {
        id: "q2_d",
        text: "An empty treat bowl (the horror!)",
        statModifier: { hp: 15, speed: 5 },
        suggestedClass: "Treat Paladin"
      }
    ]
  },
  {
    id: 3,
    question: "How does your dog handle a walk?",
    options: [
      {
        id: "q3_a",
        text: "Pulls like a diesel engine; they are walking you",
        statModifier: { attack: 15, hp: 10 },
        suggestedClass: "Treat Paladin"
      },
      {
        id: "q3_b",
        text: "Sniffs every single blade of grass, taking 45 minutes to go 100 feet",
        statModifier: { defense: 20, speed: -5 },
        suggestedClass: "Nap Rogue"
      },
      {
        id: "q3_c",
        text: "Trots like a majestic show dog, making eye contact with everyone",
        statModifier: { speed: 15, hp: 10 },
        suggestedClass: "Bark Mage"
      },
      {
        id: "q3_d",
        text: "Darts randomly after leaves, squirrels, and imaginary shadows",
        statModifier: { speed: 20, defense: 5 },
        suggestedClass: "Chaos Ranger"
      }
    ]
  },
  {
    id: 4,
    question: "What is your dog's sleeping style?",
    options: [
      {
        id: "q4_a",
        text: "The 'Dead Beetle': on their back with all legs pointing to the sky",
        statModifier: { hp: 20, defense: 10 },
        suggestedClass: "Nap Rogue"
      },
      {
        id: "q4_b",
        text: "The 'Bed Hog': somehow occupying 90% of a king-sized mattress",
        statModifier: { defense: 20, attack: 10 },
        suggestedClass: "Treat Paladin"
      },
      {
        id: "q4_c",
        text: "The 'Donut': tightly curled into the smallest possible circle",
        statModifier: { defense: 15, speed: 10 },
        suggestedClass: "Chaos Ranger"
      },
      {
        id: "q4_d",
        text: "Sleep? They only close their eyes when you aren't moving",
        statModifier: { speed: 20, attack: 10 },
        suggestedClass: "Bark Mage"
      }
    ]
  },
  {
    id: 5,
    question: "If your dog had a human job, what would it be?",
    options: [
      {
        id: "q5_a",
        text: "Professional Food Critic (focused purely on dropped floor scraps)",
        statModifier: { hp: 20 },
        suggestedClass: "Treat Paladin"
      },
      {
        id: "q5_b",
        text: "Corporate Alarm System (active bark at anything that moves)",
        statModifier: { attack: 20 },
        suggestedClass: "Bark Mage"
      },
      {
        id: "q5_c",
        text: "Professional Sofa Quality Inspector (testing mattress soft-spots)",
        statModifier: { defense: 20 },
        suggestedClass: "Nap Rogue"
      },
      {
        id: "q5_d",
        text: "Chief Chaos Officer (unrolling toilet paper, stealing socks)",
        statModifier: { speed: 20 },
        suggestedClass: "Chaos Ranger"
      }
    ]
  }
];
