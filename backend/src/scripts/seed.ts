import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import WorkoutPlan from '../models/WorkoutPlan';

const REALMS = [
  { name: 'Mortal', id: 1 },
  { name: 'Adept', id: 2 },
  { name: 'Warrior', id: 3 },
  { name: 'Sovereign', id: 4 },
  { name: 'Immortal', id: 5 },
];

const LEVEL_TITLES: Record<number, string[]> = {
  1: ['', 'Novice', 'Initiate', 'Practitioner', 'Cultivator', 'Disciple', 'Senior Disciple', 'Peak Disciple', 'Half-Step Adept', 'Pinnacle Mortal'],
  2: ['', 'New Adept', 'Junior Adept', 'Mid Adept', 'Senior Adept', 'Advanced Adept', 'Peak Adept', 'Grand Adept', 'Half-Step Warrior', 'Pinnacle Adept'],
  3: ['', 'New Warrior', 'Junior Warrior', 'Mid Warrior', 'Senior Warrior', 'Advanced Warrior', 'Peak Warrior', 'Grand Warrior', 'Half-Step Sovereign', 'Pinnacle Warrior'],
  4: ['', 'New Sovereign', 'Junior Sovereign', 'Mid Sovereign', 'Senior Sovereign', 'Advanced Sovereign', 'Peak Sovereign', 'Grand Sovereign', 'Half-Step Immortal', 'Pinnacle Sovereign'],
  5: ['', 'Fledgling Immortal', 'Junior Immortal', 'Mid Immortal', 'Senior Immortal', 'Advanced Immortal', 'Peak Immortal', 'Grand Immortal', 'Half-Step Transcendent', 'Pinnacle Immortal'],
};

const exercisePool = [
  { name: 'Push-ups', muscleGroups: ['chest', 'triceps', 'shoulders'], description: 'Standard push-up from plank position' },
  { name: 'Squats', muscleGroups: ['quads', 'glutes', 'hamstrings'], description: 'Bodyweight squat to parallel' },
  { name: 'Pull-ups', muscleGroups: ['back', 'biceps'], description: 'Full dead-hang pull-up' },
  { name: 'Plank Hold', muscleGroups: ['core', 'shoulders'], description: 'Hold plank position in seconds' },
  { name: 'Burpees', muscleGroups: ['full body'], description: 'Full burpee with jump' },
  { name: 'Lunges', muscleGroups: ['quads', 'glutes'], description: 'Alternating forward lunges' },
  { name: 'Diamond Push-ups', muscleGroups: ['triceps', 'chest'], description: 'Close-grip diamond push-up' },
  { name: 'Pike Push-ups', muscleGroups: ['shoulders', 'triceps'], description: 'Inverted V push-up for shoulders' },
  { name: 'Mountain Climbers', muscleGroups: ['core', 'cardio'], description: 'Fast alternating knee drives' },
  { name: 'Dips', muscleGroups: ['triceps', 'chest'], description: 'Parallel bar or chair dips' },
  { name: 'Hanging Leg Raises', muscleGroups: ['core', 'hip flexors'], description: 'Raise legs to parallel while hanging' },
  { name: 'Pistol Squats', muscleGroups: ['quads', 'balance'], description: 'Single-leg squat to full depth' },
  { name: 'Handstand Push-ups', muscleGroups: ['shoulders', 'triceps'], description: 'Wall-assisted handstand push-up' },
  { name: 'Muscle-ups', muscleGroups: ['full upper body'], description: 'Pull-up transitioning above bar' },
  { name: 'L-Sit Hold', muscleGroups: ['core', 'hip flexors'], description: 'Legs parallel to ground, suspended' },
];

const getExercisesForLevel = (realmId: number, level: number) => {
  const baseIndex = ((realmId - 1) * 3 + Math.floor((level - 1) / 3)) % exercisePool.length;
  const count = Math.min(3 + Math.floor(level / 3), 5);
  const selected = [];
  for (let i = 0; i < count; i++) {
    selected.push(exercisePool[(baseIndex + i) % exercisePool.length]);
  }

  const realmMultiplier = 1 + (realmId - 1) * 0.4;
  const levelMultiplier = 1 + (level - 1) * 0.15;

  return selected.map((ex, idx) => ({
    name: ex.name,
    muscleGroups: ex.muscleGroups,
    description: ex.description,
    sets: Math.min(2 + Math.floor(level / 3), 5),
    repsCelestial: Math.round((8 + idx * 2 + level * 2) * realmMultiplier),
    repsDemonic: Math.round((12 + idx * 3 + level * 3) * realmMultiplier),
    restSeconds: Math.max(90 - level * 5, 30),
    xpPerSet: Math.round(10 * realmMultiplier * levelMultiplier),
  }));
};

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cultivation_app');
  console.log('Connected to MongoDB');

  await WorkoutPlan.deleteMany({});
  console.log('Cleared existing workout plans');

  const plans = [];
  for (const realm of REALMS) {
    for (let level = 1; level <= 9; level++) {
      const exercises = getExercisesForLevel(realm.id, level);
      const breakthroughExercises = exercises.map((ex) => ({
        ...ex,
        sets: ex.sets + 1,
        repsCelestial: Math.round(ex.repsCelestial * 1.5),
        repsDemonic: Math.round(ex.repsDemonic * 1.5),
        xpPerSet: Math.round(ex.xpPerSet * 2),
      }));

      plans.push({
        realm: realm.id,
        level,
        realmName: realm.name,
        levelTitle: LEVEL_TITLES[realm.id][level],
        exercises,
        completionXP: exercises.reduce((sum, ex) => sum + ex.xpPerSet * ex.sets, 0),
        breakthroughXPRequired: 3000 + (realm.id - 1) * 500,
        breakthroughExercises,
      });
    }
  }

  await WorkoutPlan.insertMany(plans);
  console.log(`✓ Seeded ${plans.length} workout plans (5 realms × 9 levels)`);
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
