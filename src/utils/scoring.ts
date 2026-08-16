import type { DogCharacter } from '../types/character';

export interface BattleLogEntry {
  round: number;
  attacker: string;
  defender: string;
  actionName: string;
  damage: number;
  logText: string;
  attackerHp: number;
  defenderHp: number;
}

export interface BattleResult {
  winner: DogCharacter;
  loser: DogCharacter;
  winnerFinalHp: number;
  logs: BattleLogEntry[];
}

// Deterministic advantage multiplier
const getClassAdvantage = (classA: string, classB: string): number => {
  const normA = classA.toLowerCase();
  const normB = classB.toLowerCase();

  // Bark Mage beats Treat Paladin
  // Treat Paladin beats Nap Rogue
  // Nap Rogue beats Chaos Ranger
  // Chaos Ranger beats Bark Mage
  if (normA.includes('bark') && normB.includes('paladin')) return 1.25;
  if (normA.includes('paladin') && normB.includes('rogue')) return 1.25;
  if (normA.includes('rogue') && normB.includes('ranger')) return 1.25;
  if (normA.includes('ranger') && normB.includes('bark')) return 1.25;

  return 1.0;
};

// Generates a complete round-by-round simulation log and determines the winner
export const simulateBattle = (dogA: DogCharacter, dogB: DogCharacter): BattleResult => {
  const logs: BattleLogEntry[] = [];
  
  // Clone HPs
  let hpA = dogA.stats.hp * 3; // Scale HPs to make battles last 3-5 rounds
  let hpB = dogB.stats.hp * 3;
  const maxHpA = hpA;
  const maxHpB = hpB;

  let round = 1;
  // Deterministic turn order: fastest dog goes first
  let turn = dogA.stats.speed >= dogB.stats.speed ? 'A' : 'B';

  const battleTexts = [
    "{attacker} uses {ability}! {defender} is hit for {damage} damage.",
    "{attacker} charges with a swift headbutt, dealing {damage} damage to {defender}.",
    "{attacker} unleashes their ultimate {ability}! It deals {damage} critical damage.",
    "{attacker} performs the legendary zoomies! {defender} is dizzy and takes {damage} damage.",
    "{attacker} ignores {defender}'s threat to sniff a suspicious spot, dealing {damage} accidental damage.",
    "{attacker} drops a toy at {defender}'s feet, creating a distraction for {damage} damage."
  ];

  while (hpA > 0 && hpB > 0 && round <= 10) {
    const attacker = turn === 'A' ? dogA : dogB;
    const defender = turn === 'A' ? dogB : dogA;
    let currentHpA = hpA;
    let currentHpB = hpB;

    // Class advantage check
    const advantage = getClassAdvantage(attacker.class, defender.class);
    
    // Base damage calculation: (Attack / Defense) * base factor
    const baseDamage = Math.max(10, Math.floor((attacker.stats.attack / (defender.stats.defense * 0.8)) * 15));
    let damage = Math.floor(baseDamage * advantage);

    // Pick ability or action
    let actionName = 'Basic Pounce';
    let logText = '';

    if (round === 1) {
      // Passive/First ability activation
      const ab = attacker.abilities[0] || { name: 'Bark Attack', description: '' };
      actionName = ab.name;
      damage = Math.floor(damage * 1.2);
      logText = `${attacker.name} activates passive [${actionName}]! ${ab.description || ''} dealing ${damage} damage.`;
    } else if (round === 3 || hpB < maxHpB * 0.4 || hpA < maxHpA * 0.4) {
      // Ultimate ability activation
      const ab = attacker.abilities[1] || attacker.abilities[0] || { name: 'Ultimate Tailwhip', description: '' };
      actionName = ab.name;
      damage = Math.floor(damage * 1.6);
      logText = `${attacker.name} unleashes ultimate [${actionName}]! ${ab.description || ''} dealing a massive ${damage} damage!`;
    } else {
      // Random action from predefined array based on deterministic index
      const actionIndex = (round + attacker.name.length) % battleTexts.length;
      const ab = attacker.abilities[0];
      actionName = ab ? ab.name : 'Paw Strike';
      
      const template = battleTexts[actionIndex];
      logText = template
        .replace('{attacker}', attacker.name)
        .replace('{defender}', defender.name)
        .replace('{ability}', `[${actionName}]`)
        .replace('{damage}', damage.toString());
    }

    // Apply damage
    if (turn === 'A') {
      hpB = Math.max(0, hpB - damage);
      currentHpB = hpB;
    } else {
      hpA = Math.max(0, hpA - damage);
      currentHpA = hpA;
    }

    logs.push({
      round,
      attacker: attacker.name,
      defender: defender.name,
      actionName,
      damage,
      logText,
      attackerHp: turn === 'A' ? currentHpA : currentHpB,
      defenderHp: turn === 'A' ? currentHpB : currentHpA,
    });

    // Flip turn
    turn = turn === 'A' ? 'B' : 'A';
    round++;
  }

  // Determine winner
  const winner = hpA > 0 ? dogA : dogB;
  const loser = hpA > 0 ? dogB : dogA;
  const winnerFinalHp = hpA > 0 ? hpA : hpB;

  return {
    winner,
    loser,
    winnerFinalHp,
    logs,
  };
};
