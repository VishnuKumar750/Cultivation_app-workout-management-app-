import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import User from '../models/User';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from '../utils/jwt';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const { username, email, password } = req.body;

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      next(createError('Username or email already in use', 409));
      return;
    }

    const user = await User.create({ username, email, password });

    const payload = { userId: user._id.toString(), username: user.username };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    setRefreshTokenCookie(res, refreshToken);

    res.status(201).json({
      success: true,
      message: 'Account created. Choose your cultivation path.',
      data: { user, accessToken },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      next(createError('Invalid credentials', 401));
      return;
    }

    const payload = { userId: user._id.toString(), username: user.username };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    setRefreshTokenCookie(res, refreshToken);

    res.json({
      success: true,
      data: { user, accessToken },
    });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      next(createError('No refresh token', 401));
      return;
    }

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.userId);
    if (!user) {
      next(createError('User not found', 401));
      return;
    }

    const payload = { userId: user._id.toString(), username: user.username };
    const accessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    setRefreshTokenCookie(res, newRefreshToken);
    res.json({ success: true, data: { accessToken } });
  } catch {
    next(createError('Invalid refresh token', 401));
  }
};

export const logout = (_req: Request, res: Response): void => {
  clearRefreshTokenCookie(res);
  res.json({ success: true, message: 'Logged out' });
};

export const selectPath = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { path } = req.body;
    if (!['celestial', 'demonic'].includes(path)) {
      next(createError('Invalid path. Choose celestial or demonic.', 400));
      return;
    }

    const user = await User.findById(req.user!.userId);
    if (!user) {
      next(createError('User not found', 404));
      return;
    }

    if (user.path) {
      next(createError('Cultivation path already chosen and cannot be changed.', 400));
      return;
    }

    user.path = path;
    await user.save();

    res.json({ success: true, message: `You have chosen the ${path} path.`, data: { user } });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      next(createError('User not found', 404));
      return;
    }
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};
