import mongoose, { Document, Schema } from 'mongoose';

export interface IExercise {
  name: string;
  sets: number;
  repsCelestial: number;
  repsDemonic: number;
  restSeconds: number;
  xpPerSet: number;
  description: string;
  muscleGroups: string[];
}

export interface IWorkoutPlan extends Document {
  realm: number;
  level: number;
  realmName: string;
  levelTitle: string;
  exercises: IExercise[];
  completionXP: number;
  breakthroughXPRequired: number;
  breakthroughExercises: IExercise[];
}

const ExerciseSchema = new Schema<IExercise>({
  name: { type: String, required: true },
  sets: { type: Number, required: true },
  repsCelestial: { type: Number, required: true },
  repsDemonic: { type: Number, required: true },
  restSeconds: { type: Number, default: 60 },
  xpPerSet: { type: Number, required: true },
  description: { type: String, default: '' },
  muscleGroups: [{ type: String }],
});

const WorkoutPlanSchema = new Schema<IWorkoutPlan>({
  realm: { type: Number, required: true, min: 1, max: 5 },
  level: { type: Number, required: true, min: 1, max: 9 },
  realmName: { type: String, required: true },
  levelTitle: { type: String, required: true },
  exercises: [ExerciseSchema],
  completionXP: { type: Number, required: true },
  breakthroughXPRequired: { type: Number, required: true },
  breakthroughExercises: [ExerciseSchema],
});

WorkoutPlanSchema.index({ realm: 1, level: 1 }, { unique: true });

export default mongoose.model<IWorkoutPlan>('WorkoutPlan', WorkoutPlanSchema);
