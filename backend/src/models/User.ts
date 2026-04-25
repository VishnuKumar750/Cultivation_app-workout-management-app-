import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export type CultivationPath = 'celestial' | 'demonic';

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  path: CultivationPath | null;
  currentRealm: number;
  currentLevel: number;
  totalXP: number;
  dailyXP: number;
  streakDays: number;
  lastActiveDate: Date | null;
  breakthroughUnlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username must be at most 20 characters'],
      match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscores'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    path: { type: String, enum: ['celestial', 'demonic'], default: null },
    currentRealm: { type: Number, default: 1, min: 1, max: 5 },
    currentLevel: { type: Number, default: 1, min: 1, max: 9 },
    totalXP: { type: Number, default: 0, min: 0 },
    dailyXP: { type: Number, default: 0, min: 0 },
    streakDays: { type: Number, default: 0, min: 0 },
    lastActiveDate: { type: Date, default: null },
    breakthroughUnlocked: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const r = ret as Record<string, unknown>;
        delete r.password;
        delete r.__v;
        return r;
      },
    },
  }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const rounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
  this.password = await bcrypt.hash(this.password, rounds);
  next();
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });

export default mongoose.model<IUser>('User', UserSchema);
