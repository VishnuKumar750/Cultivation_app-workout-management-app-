// XP thresholds per level within a realm
const XP_PER_LEVEL = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700];
const BREAKTHROUGH_XP_THRESHOLD = 3000; // XP needed at level 9 to attempt breakthrough

export const getXPForLevel = (realm: number, level: number): number => {
  return XP_PER_LEVEL[level] || 100;
};

export const getBreakthroughThreshold = (realm: number): number => {
  return BREAKTHROUGH_XP_THRESHOLD + (realm - 1) * 500;
};

export const calculateStreakMultiplier = (streakDays: number): number => {
  if (streakDays >= 30) return 3.0;
  if (streakDays >= 14) return 2.0;
  if (streakDays >= 7) return 1.5;
  if (streakDays >= 3) return 1.2;
  return 1.0;
};

export const calculateCompletionBonus = (
  completedCount: number,
  totalCount: number
): number => {
  if (completedCount === totalCount) return 50;
  if (completedCount >= Math.ceil(totalCount * 0.75)) return 25;
  return 0;
};

export const todayString = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const checkLevelUp = (
  currentLevel: number,
  dailyXP: number
): boolean => {
  const threshold = getXPForLevel(1, currentLevel);
  return dailyXP >= threshold && currentLevel < 9;
};

export const checkBreakthroughUnlock = (
  currentLevel: number,
  totalXP: number,
  realm: number
): boolean => {
  return currentLevel === 9 && totalXP >= getBreakthroughThreshold(realm);
};

export const getRealmName = (realm: number): string => {
  const names = ['', 'Mortal', 'Adept', 'Warrior', 'Sovereign', 'Immortal'];
  return names[realm] || 'Unknown';
};

export const getLevelTitle = (realm: number, level: number): string => {
  const mortalTitles = ['', 'Novice', 'Initiate', 'Practitioner', 'Cultivator', 'Disciple', 'Senior Disciple', 'Peak Disciple', 'Half-Step Adept', 'Pinnacle Mortal'];
  const adeptTitles = ['', 'New Adept', 'Junior Adept', 'Mid Adept', 'Senior Adept', 'Advanced Adept', 'Peak Adept', 'Grand Adept', 'Half-Step Warrior', 'Pinnacle Adept'];
  const warriorTitles = ['', 'New Warrior', 'Junior Warrior', 'Mid Warrior', 'Senior Warrior', 'Advanced Warrior', 'Peak Warrior', 'Grand Warrior', 'Half-Step Sovereign', 'Pinnacle Warrior'];
  const sovereignTitles = ['', 'New Sovereign', 'Junior Sovereign', 'Mid Sovereign', 'Senior Sovereign', 'Advanced Sovereign', 'Peak Sovereign', 'Grand Sovereign', 'Half-Step Immortal', 'Pinnacle Sovereign'];
  const immortalTitles = ['', 'Fledgling Immortal', 'Junior Immortal', 'Mid Immortal', 'Senior Immortal', 'Advanced Immortal', 'Peak Immortal', 'Grand Immortal', 'Half-Step Transcendent', 'Pinnacle Immortal'];

  const titleMap: Record<number, string[]> = {
    1: mortalTitles, 2: adeptTitles, 3: warriorTitles, 4: sovereignTitles, 5: immortalTitles,
  };
  return titleMap[realm]?.[level] || `Level ${level}`;
};
