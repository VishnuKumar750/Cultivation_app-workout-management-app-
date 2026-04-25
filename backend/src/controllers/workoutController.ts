import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import WorkoutPlan from '../models/WorkoutPlan';
import XPLog from '../models/XPLog';
import User from '../models/User';
import { createError } from '../middleware/errorHandler';
import {
  calculateStreakMultiplier,
  calculateCompletionBonus,
  todayString,
  checkBreakthroughUnlock,
  getRealmName,
  getLevelTitle,
} from '../utils/xp';

export const getTodayWorkout = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user || !user.path) { next(createError('Cultivation path not selected', 400)); return; }

    const plan = await WorkoutPlan.findOne({ realm: user.currentRealm, level: user.currentLevel });
    if (!plan) { next(createError('Workout plan not found', 404)); return; }

    const today = todayString();
    const existingLog = await XPLog.findOne({ userId: user._id, date: today });

    const exercises = plan.exercises.map((ex) => ({
      name: ex.name,
      sets: ex.sets,
      reps: user.path === 'celestial' ? ex.repsCelestial : ex.repsDemonic,
      restSeconds: ex.restSeconds,
      xpPerSet: user.path === 'demonic' ? Math.ceil(ex.xpPerSet * 1.3) : ex.xpPerSet,
      description: ex.description,
      muscleGroups: ex.muscleGroups,
    }));

    res.json({
      success: true,
      data: {
        realm: user.currentRealm,
        realmName: getRealmName(user.currentRealm),
        level: user.currentLevel,
        levelTitle: getLevelTitle(user.currentRealm, user.currentLevel),
        path: user.path,
        exercises,
        todayCompleted: !!existingLog,
        todayLog: existingLog,
        totalXP: user.totalXP,
        dailyXP: user.dailyXP,
        streakDays: user.streakDays,
        breakthroughUnlocked: user.breakthroughUnlocked,
      },
    });
  } catch (err) { next(err); }
};

export const completeExercise = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user || !user.path) { next(createError('Cultivation path not selected', 400)); return; }

    const { exerciseName, setsCompleted } = req.body;
    const plan = await WorkoutPlan.findOne({ realm: user.currentRealm, level: user.currentLevel });
    if (!plan) { next(createError('Workout plan not found', 404)); return; }

    const exercise = plan.exercises.find((e) => e.name === exerciseName);
    if (!exercise) { next(createError('Exercise not found in plan', 404)); return; }

    const baseXPPerSet = user.path === 'demonic' ? Math.ceil(exercise.xpPerSet * 1.3) : exercise.xpPerSet;
    const xpEarned = baseXPPerSet * setsCompleted;
    const today = todayString();
    let log = await XPLog.findOne({ userId: user._id, date: today });

    if (!log) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      const wasActiveYesterday = user.lastActiveDate
        ? user.lastActiveDate.toISOString().split('T')[0] === yesterdayStr : false;
      user.streakDays = wasActiveYesterday ? user.streakDays + 1 : 1;
      user.dailyXP = 0;
      log = new XPLog({
        userId: user._id, date: today, realm: user.currentRealm,
        level: user.currentLevel, completedExercises: [], totalXPEarned: 0,
      });
    }

    const alreadyCompleted = log.completedExercises.find((e) => e.exerciseName === exerciseName);
    if (alreadyCompleted) { res.json({ success: true, message: 'Already logged', data: { user } }); return; }

    const streakMultiplier = calculateStreakMultiplier(user.streakDays);
    const adjustedXP = Math.ceil(xpEarned * streakMultiplier);

    log.completedExercises.push({ exerciseName, setsCompleted, xpEarned: adjustedXP });
    const completionBonus = calculateCompletionBonus(log.completedExercises.length, plan.exercises.length);
    log.completionBonus = completionBonus;
    log.totalXPEarned = log.completedExercises.reduce((s, e) => s + e.xpEarned, 0) + completionBonus;
    user.totalXP += adjustedXP;
    user.dailyXP += adjustedXP;
    user.lastActiveDate = new Date();
    user.breakthroughUnlocked = checkBreakthroughUnlock(user.currentLevel, user.totalXP, user.currentRealm);

    await log.save();
    await user.save();

    res.json({
      success: true,
      message: `+${adjustedXP} XP earned${streakMultiplier > 1 ? ` (${streakMultiplier}x streak bonus)` : ''}`,
      data: { xpEarned: adjustedXP, streakMultiplier, totalXP: user.totalXP, dailyXP: user.dailyXP, streakDays: user.streakDays, breakthroughUnlocked: user.breakthroughUnlocked, completionBonus },
    });
  } catch (err) { next(err); }
};

export const attemptBreakthrough = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user || !user.path) { next(createError('Cultivation path not selected', 400)); return; }
    if (!user.breakthroughUnlocked) { next(createError('Breakthrough not yet unlocked.', 403)); return; }

    const { passed } = req.body;
    const today = todayString();
    let log = await XPLog.findOne({ userId: user._id, date: today });
    if (!log) log = new XPLog({ userId: user._id, date: today, realm: user.currentRealm, level: user.currentLevel });

    log.breakthroughAttempted = true;
    log.breakthroughPassed = passed;

    if (passed && user.currentRealm < 5) {
      user.currentRealm += 1;
      user.currentLevel = 1;
      user.dailyXP = 0;
      user.breakthroughUnlocked = false;
    }

    await log.save();
    await user.save();

    res.json({
      success: true,
      message: passed
        ? `Breakthrough! You have entered the ${getRealmName(user.currentRealm)} Realm!`
        : 'Breakthrough failed. Train harder.',
      data: { user, passed },
    });
  } catch (err) { next(err); }
};

export const getXPHistory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const logs = await XPLog.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, data: { logs } });
  } catch (err) { next(err); }
};

export const getRealmPlan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const plans = await WorkoutPlan.find({ realm: parseInt(req.params.realm as string) }).sort({ level: 1 });
    res.json({ success: true, data: { plans } });
  } catch (err) { next(err); }
};
