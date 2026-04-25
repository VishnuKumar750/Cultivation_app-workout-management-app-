import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth';
import {
  getTodayWorkout,
  completeExercise,
  attemptBreakthrough,
  getXPHistory,
  getRealmPlan,
} from '../controllers/workoutController';

const router = Router();

router.use(authenticate);

router.get('/today', getTodayWorkout);
router.post(
  '/complete',
  [
    body('exerciseName').notEmpty().trim(),
    body('setsCompleted').isInt({ min: 1, max: 20 }),
  ],
  completeExercise
);
router.post('/breakthrough', [body('passed').isBoolean()], attemptBreakthrough);
router.get('/history', getXPHistory);
router.get('/realm/:realm', getRealmPlan);

export default router;
