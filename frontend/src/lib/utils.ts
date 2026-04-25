import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const getRealmColor = (realm: number): string => {
  const colors = ['', '#52c278', '#7ec8e3', '#b07fe3', '#d4a843', '#e05555'];
  return colors[realm] || '#7ec8e3';
};

export const getRealmGlow = (realm: number): string => {
  const glows = [
    '', 'rgba(82,194,120,0.25)', 'rgba(126,200,227,0.25)',
    'rgba(176,127,227,0.25)', 'rgba(212,168,67,0.25)', 'rgba(224,85,85,0.25)',
  ];
  return glows[realm] || '';
};

export const getPathColor = (path: string | null) =>
  path === 'demonic' ? '#e05555' : '#7ec8e3';

export const getXPToNextLevel = (level: number): number => {
  const thresholds = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700];
  return thresholds[level] || 100;
};

export const formatXP = (xp: number): string => {
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}k`;
  return xp.toString();
};
