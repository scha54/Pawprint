import { GoogleGenerativeAI } from '@google/generative-ai';
import type { DogCharacter, DogAbility, RarityType } from '../types/character';
import type { QuestionOption } from '../types/questions';

// Helper to check if API key is available
export const isGeminiConfigured = (): boolean => {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof key === 'string' && key.trim().length > 0 && key !== 'YOUR_GEMINI_API_KEY';
};

// Generates a mock card locally based on answers and dog details
export const generateMockCharacter = (
  dogName: string,
  dogBreed: string,
  answers: QuestionOption[],
  imageUrl: string
): DogCharacter => {
  // 1. Calculate stats based on options selected
  let hp = 50;
  let attack = 50;
  let defense = 50;
  let speed = 50;

  const classCounts: Record<string, number> = {};
  
  answers.forEach((ans) => {
    if (ans.statModifier.hp) hp += ans.statModifier.hp;
    if (ans.statModifier.attack) attack += ans.statModifier.attack;
    if (ans.statModifier.defense) defense += ans.statModifier.defense;
    if (ans.statModifier.speed) speed += ans.statModifier.speed;

    if (ans.suggestedClass) {
      classCounts[ans.suggestedClass] = (classCounts[ans.suggestedClass] || 0) + 1;
    }
  });

  // Clamp stats to [15, 100]
  hp = Math.max(15, Math.min(100, hp));
  attack = Math.max(15, Math.min(100, attack));
  defense = Math.max(15, Math.min(100, defense));
  speed = Math.max(15, Math.min(100, speed));

  // Determine class
  let finalClass = 'Chaos Ranger';
  let maxCount = 0;
  Object.entries(classCounts).forEach(([className, count]) => {
    if (count > maxCount) {
      maxCount = count;
      finalClass = className;
    }
  });

  // Pick rarity randomly
  const rarities: RarityType[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  const weights = [0.2, 0.3, 0.25, 0.15, 0.1]; // Common (20%), Uncommon (30%), Rare (25%), Epic (15%), Legendary (10%)
  
  let rand = Math.random();
  let rarity: RarityType = 'common';
  let sum = 0;
  for (let i = 0; i < rarities.length; i++) {
    sum += weights[i];
    if (rand <= sum) {
      rarity = rarities[i];
      break;
    }
  }

  // Generate class-based elements
  let abilities: DogAbility[] = [
    {
      name: 'Treat Radar',
      description: 'Can locate an opened cheese wrapper from three rooms away, even while asleep.',
      type: 'passive',
    },
    {
      name: 'Belly Roll Deflection',
      description: 'Exposes belly to instantly pacify all attackers, rendering them unable to strike.',
      type: 'ultimate',
    },
  ];

  let weakness = 'The Mailman';
  let backstory = `${dogName} was a regular dog until the fateful day they found a radioactive bacon strip. Now, they wander the living room, defending it against invisible intruders.`;

  if (finalClass === 'Bark Mage') {
    abilities = [
      {
        name: 'Acoustic Barrier',
        description: 'Emits a high-frequency bark that creates a shockwave, disorienting threats.',
        type: 'active',
      },
      {
        name: 'Siren Mimicry',
        description: 'Howls in perfect synchronization with passing emergency vehicles, calling for reinforcements.',
        type: 'ultimate',
      },
    ];
    weakness = 'Lemon Slices';
    backstory = `Trained in the mysterious Echo Chambers, ${dogName} has mastered the arcane art of sound. They can summon sonic vibrations to request extra treats or warn of incoming squirrels.`;
  } else if (finalClass === 'Treat Paladin') {
    abilities = [
      {
        name: 'Gaze of Unyielding Hunger',
        description: 'Stares unblinkingly at food, decreasing target\'s focus and resolve by 80%.',
        type: 'passive',
      },
      {
        name: 'Holy Drool Barrier',
        description: 'Coats the floor in a slippery layer of drool, reducing enemies\' speed and traction.',
        type: 'ultimate',
      },
    ];
    weakness = 'Empty Treat Jar';
    backstory = `A devout follower of the Order of the Sizzling Bacon. ${dogName} swore a sacred oath to guard the kitchen floor, making sure no fallen scrap goes un-eaten.`;
  } else if (finalClass === 'Nap Rogue') {
    abilities = [
      {
        name: 'Sofa Camouflage',
        description: 'Blends seamlessly into soft furnishings, becoming completely invisible to anyone looking to go on a walk.',
        type: 'passive',
      },
      {
        name: 'Sudden Zoomies Strike',
        description: 'Bursts from deep slumber into a 100mph sprint, confusing and knocking down targets.',
        type: 'ultimate',
      },
    ];
    weakness = 'Bath Time';
    backstory = `A master of shadow naps and silent treat-stealing. ${dogName} operates in the quiet corners of the house, striking only when the rustle of a bag is heard.`;
  } else if (finalClass === 'Chaos Ranger') {
    abilities = [
      {
        name: 'Sock Relocation',
        description: 'Silently steals socks and hides them in remote dimensions (usually under the sofa).',
        type: 'active',
      },
      {
        name: 'Tail Spin Cyclone',
        description: 'Spins in circles chasing their tail, generating a tornado of pure happiness and flying fur.',
        type: 'ultimate',
      },
    ];
    weakness = 'The Dreaded Vacuum Cleaner';
    backstory = `A wild spirit born from the ancient dust bunnies. ${dogName} thrives on unspooled toilet rolls, dug-up gardens, and the sheer joy of living in the moment.`;
  }

  // Adjust stats slightly based on rarity
  const rarityBonus = {
    common: 0,
    uncommon: 5,
    rare: 10,
    epic: 15,
    legendary: 25,
  }[rarity];

  hp = Math.min(100, hp + rarityBonus);
  attack = Math.min(100, attack + rarityBonus);
  defense = Math.min(100, defense + rarityBonus);
  speed = Math.min(100, speed + rarityBonus);

  return {
    id: `dog_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
    name: dogName || 'Unlabeled Pup',
    breed: dogBreed || 'Unknown Breed',
    rarity,
    class: finalClass,
    stats: { hp, attack, defense, speed },
    abilities,
    weakness,
    backstory,
    imageUrl,
    createdAt: new Date().toISOString(),
  };
};

export const generateCharacterCard = async (
  dogName: string,
  dogBreed: string,
  answers: QuestionOption[],
  imageBase64: string, // Full data URL (e.g. "data:image/jpeg;base64,...")
  _imageBlobUrl: string // For compatibility/offline rendering
): Promise<DogCharacter> => {
  if (!isGeminiConfigured()) {
    console.log('Gemini API is not configured. Running in Demo Mode.');
    return generateMockCharacter(dogName, dogBreed, answers, imageBase64);
  }

  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(apiKey);

    // Parse base64 parts
    const matches = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
    if (!matches || matches.length < 3) {
      throw new Error('Invalid base64 image data');
    }
    const mimeType = matches[1];
    const base64Data = matches[2];

    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType,
      },
    };

    const promptText = `
You are PawPrint AI, a legendary designer of dog-themed RPG character cards.
Analyze this photo of a dog named "${dogName}" (breed suggestion: "${dogBreed}") and the dog's answers to these personality questions:
${answers.map((a, idx) => `Question ${idx + 1}: Selected option: "${a.text}" (suggested class: ${a.suggestedClass})`).join('\n')}

Generate a JSON object representing this dog's RPG character card. The object should match the following typescript structure:
{
  "name": string (creative, stylized hero name e.g., "Sir Barkalot" or "Luna the Shadow Nap"),
  "breed": string (detected breed from the image, or "${dogBreed}" if accurate),
  "class": string (select one of: "Bark Mage", "Treat Paladin", "Nap Rogue", "Chaos Ranger", or create a unique hybrid based on answers),
  "rarity": string (select one of: "common", "uncommon", "rare", "epic", "legendary" - match the vibe and quality of the dog),
  "stats": {
    "hp": number (between 10 and 100),
    "attack": number (between 10 and 100),
    "defense": number (between 10 and 100),
    "speed": number (between 10 and 100)
  },
  "abilities": [
    {
      "name": string (witty ability name),
      "description": string (humorous, detailed description of how it works in a battle/home environment),
      "type": "passive" or "active" or "ultimate"
    },
    {
      "name": string (witty second ability/ultimate name),
      "description": string (humorous, detailed description),
      "type": "ultimate"
    }
  ],
  "weakness": string (hilarious weakness e.g., "The Vacuum Cleaner", "Postmen", "Baths", "Citrus slices"),
  "backstory": string (a short, dramatic, highly entertaining paragraph about their origin story and why they are a hero)
}

Ensure your response is pure, valid JSON only. Do not wrap in markdown blocks, just return raw JSON text.
`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const result = await model.generateContent([promptText, imagePart]);
    const responseText = result.response.text();
    if (!responseText) {
      throw new Error('Empty response from Gemini API');
    }

    const cardData = JSON.parse(responseText.trim());

    return {
      id: `dog_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      name: cardData.name || dogName,
      breed: cardData.breed || dogBreed || 'Unknown Breed',
      rarity: (cardData.rarity || 'common').toLowerCase() as RarityType,
      class: cardData.class || 'Chaos Ranger',
      stats: {
        hp: Number(cardData.stats?.hp) || 50,
        attack: Number(cardData.stats?.attack) || 50,
        defense: Number(cardData.stats?.defense) || 50,
        speed: Number(cardData.stats?.speed) || 50,
      },
      abilities: cardData.abilities || [],
      weakness: cardData.weakness || 'The Vacuum Cleaner',
      backstory: cardData.backstory || 'A legendary pup.',
      imageUrl: imageBase64, // Use base64 for persistent offline rendering
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Failed to generate character using Gemini API, falling back to Mock:', error);
    return generateMockCharacter(dogName, dogBreed, answers, imageBase64);
  }
};
