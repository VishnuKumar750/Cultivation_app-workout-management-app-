import mongoose, { Document, Schema } from 'mongoose';

export interface ICompletedExercise {
  exerciseName: string;
  setsCompleted: number;
  xpEarned: number;
}

export interface IXPLog extends Document {
  userId: mongoose.Types.ObjectId;
  date: string;
  realm: number;
  level: number;
  completedExercises: ICompletedExercise[];
  totalXPEarned: number;
  completionBonus: number;
  streakBonus: number;
  breakthroughAttempted: boolean;
  breakthroughPassed: boolean;
  createdAt: Date;
}

const CompletedExerciseSchema = new Schema<ICompletedExercise>({
  exerciseName: String,
  setsCompleted: Number,
  xpEarned: Number,
});

const XPLogSchema = new Schema<IXPLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    realm: { type: Number, required: true },
    level: { type: Number, required: true },
    completedExercises: [CompletedExerciseSchema],
    totalXPEarned: { type: Number, default: 0 },
    completionBonus: { type: Number, default: 0 },
    streakBonus: { type: Number, default: 0 },
    breakthroughAttempted: { type: Boolean, default: false },
    breakthroughPassed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

XPLogSchema.index({ userId: 1, date: 1 }, { unique: true });
XPLogSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model<IXPLog>('XPLog', XPLogSchema);
