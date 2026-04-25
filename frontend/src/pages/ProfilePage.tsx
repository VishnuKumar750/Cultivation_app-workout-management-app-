import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { workoutApi } from '../api/client';
import { useAuth } from '../store/authStore';
import { REALM_NAMES } from '../types';
import { getRealmColor, getPathColor, formatXP } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame, Zap, Trophy, Calendar, TrendingUp } from 'lucide-react';

const StatCard = ({ icon, label, value, color }: {
  icon: React.ReactNode; label: string; value: string | number; color: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-xl p-4"
    style={{ background: '#0e0e14', border: '1px solid #1e1e2a' }}
  >
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <span className="text-xs uppercase tracking-widest" style={{ color: '#8888a8' }}>{label}</span>
    </div>
    <div className="text-2xl font-light" style={{ color }}>{value}</div>
  </motion.div>
);

const ProfilePage = () => {
  const { user, logout } = useAuth();

  const { data: historyData } = useQuery({
    queryKey: ['xp-history'],
    queryFn: () => workoutApi.getHistory().then(r => r.data.data.logs),
    staleTime: 30000,
  });

  if (!user) return null;

  const pathColor = getPathColor(user.path);
  const realmColor = getRealmColor(user.currentRealm);

  const chartData = (historyData || [])
    .slice(0, 14)
    .reverse()
    .map((log: any, i: number) => ({
      day: `D${i + 1}`,
      xp: log.totalXPEarned,
      date: log.date,
    }));

  const totalWorkouts = historyData?.length || 0;
  const breakthroughs = historyData?.filter((l: any) => l.breakthroughPassed).length || 0;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Profile header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 relative overflow-hidden"
        style={{ background: '#0e0e14', border: `1px solid ${pathColor}25` }}
      >
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(ellipse at top left, ${pathColor}08, transparent 60%)` }} />
        <div className="relative flex items-start gap-4">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: `${pathColor}15`, border: `1px solid ${pathColor}30` }}>
            <span className="font-display text-2xl" style={{ color: pathColor }}>
              {user.username[0].toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-2xl font-light mb-0.5" style={{ color: '#f8f8fc' }}>
              {user.username}
            </h1>
            <p className="text-xs mb-2" style={{ color: '#8888a8' }}>{user.email}</p>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-2 py-1 rounded"
                style={{ background: `${pathColor}15`, color: pathColor }}>
                {user.path === 'celestial' ? '☯' : '⚡'} {user.path} path
              </span>
              <span className="text-xs px-2 py-1 rounded"
                style={{ background: `${realmColor}15`, color: realmColor }}>
                {REALM_NAMES[user.currentRealm]} Realm · Level {user.currentLevel}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-5 pt-5" style={{ borderTop: '1px solid #1e1e2a' }}>
          <div className="flex items-center justify-between text-xs mb-2" style={{ color: '#8888a8' }}>
            <span>Total XP</span>
            <span>{formatXP(user.totalXP)} XP</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1e1e2a' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((user.totalXP / 10000) * 100, 100)}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${pathColor}88, ${pathColor})` }}
            />
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={<Flame size={14} color="#d4a843" />} label="Streak" value={`${user.streakDays}d`} color="#d4a843" />
        <StatCard icon={<Zap size={14} color={pathColor} />} label="Total XP" value={formatXP(user.totalXP)} color={pathColor} />
        <StatCard icon={<Calendar size={14} color="#52c278" />} label="Sessions" value={totalWorkouts} color="#52c278" />
        <StatCard icon={<Trophy size={14} color="#d4a843" />} label="Breakthroughs" value={breakthroughs} color="#d4a843" />
      </div>

      {/* XP Chart */}
      {chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl p-5"
          style={{ background: '#0e0e14', border: '1px solid #1e1e2a' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} color={pathColor} />
            <h2 className="text-xs uppercase tracking-widest" style={{ color: '#8888a8' }}>
              14-Day XP History
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={pathColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={pathColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: '#8888a8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8888a8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#16161f', border: '1px solid #2a2a38', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#8888a8' }}
                itemStyle={{ color: pathColor }}
              />
              <Area type="monotone" dataKey="xp" stroke={pathColor} strokeWidth={1.5}
                fill="url(#xpGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Recent history */}
      {historyData && historyData.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="rounded-2xl overflow-hidden" style={{ border: '1px solid #1e1e2a' }}>
          <div className="px-5 py-3" style={{ background: '#0e0e14', borderBottom: '1px solid #1e1e2a' }}>
            <span className="text-xs uppercase tracking-widest" style={{ color: '#8888a8' }}>Recent Sessions</span>
          </div>
          <div className="divide-y" style={{ borderColor: '#1e1e2a' }}>
            {historyData.slice(0, 7).map((log: any) => (
              <div key={log._id} className="px-5 py-3 flex items-center justify-between"
                style={{ background: '#080810' }}>
                <div>
                  <div className="text-sm" style={{ color: '#c4c4d8' }}>
                    {REALM_NAMES[log.realm]} Realm · Level {log.level}
                  </div>
                  <div className="text-xs" style={{ color: '#8888a8' }}>{log.date}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm" style={{ color: '#52c278' }}>+{log.totalXPEarned} XP</div>
                  {log.breakthroughPassed && (
                    <div className="text-xs" style={{ color: '#d4a843' }}>Breakthrough ✓</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Logout */}
      <div className="pt-2">
        <button onClick={logout}
          className="w-full py-3 rounded-xl text-sm tracking-widest uppercase transition-all duration-200"
          style={{ background: '#0e0e14', border: '1px solid #1e1e2a', color: '#8888a8' }}
          onMouseEnter={e => { (e.target as HTMLButtonElement).style.borderColor = '#e05555'; (e.target as HTMLButtonElement).style.color = '#e05555'; }}
          onMouseLeave={e => { (e.target as HTMLButtonElement).style.borderColor = '#1e1e2a'; (e.target as HTMLButtonElement).style.color = '#8888a8'; }}
        >
          Leave the Realm
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
