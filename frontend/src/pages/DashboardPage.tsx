import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutApi } from '../api/client';
import { useAuth } from '../store/authStore';
import { TodayWorkout, Exercise, REALM_NAMES } from '../types';
import { getRealmColor, getXPToNextLevel, formatXP, getPathColor } from '../lib/utils';
import { Flame, Zap, Trophy, ChevronRight, CheckCircle2, Circle, Star } from 'lucide-react';

const XPBar = ({ current, max, color }: { current: number; max: number; color: string }) => {
  const pct = Math.min((current / max) * 100, 100);
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1e1e2a' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
        className="h-full rounded-full"
        style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
      />
    </div>
  );
};

const ExerciseCard = ({
  exercise, index, completed, onComplete, pathColor, loading,
}: {
  exercise: Exercise; index: number; completed: boolean;
  onComplete: () => void; pathColor: string; loading: boolean;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.08, duration: 0.4 }}
    className="rounded-xl p-5 transition-all duration-300"
    style={{
      background: completed ? `${pathColor}08` : '#0e0e14',
      border: `1px solid ${completed ? `${pathColor}30` : '#1e1e2a'}`,
    }}
  >
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-sm font-medium truncate" style={{ color: completed ? pathColor : '#e8e8f0' }}>
            {exercise.name}
          </h3>
          <div className="flex gap-1 flex-wrap">
            {exercise.muscleGroups.slice(0, 2).map((m) => (
              <span key={m} className="text-xs px-1.5 py-0.5 rounded"
                style={{ background: '#1e1e2a', color: '#8888a8', fontSize: '10px' }}>{m}</span>
            ))}
          </div>
        </div>
        <p className="text-xs mb-3" style={{ color: '#8888a8' }}>{exercise.description}</p>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-lg font-light" style={{ color: pathColor }}>{exercise.sets}</div>
            <div className="text-xs" style={{ color: '#8888a8' }}>sets</div>
          </div>
          <div className="text-xs" style={{ color: '#3d3d52' }}>×</div>
          <div className="text-center">
            <div className="text-lg font-light" style={{ color: pathColor }}>{exercise.reps}</div>
            <div className="text-xs" style={{ color: '#8888a8' }}>reps</div>
          </div>
          <div className="text-center ml-2">
            <div className="text-xs" style={{ color: '#52c278' }}>+{exercise.xpPerSet * exercise.sets} XP</div>
            <div className="text-xs" style={{ color: '#8888a8' }}>{exercise.restSeconds}s rest</div>
          </div>
        </div>
      </div>
      <button
        onClick={onComplete}
        disabled={completed || loading}
        className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
        style={{
          background: completed ? `${pathColor}20` : '#1e1e2a',
          border: `1px solid ${completed ? pathColor : '#3d3d52'}`,
          cursor: completed ? 'default' : 'pointer',
        }}
      >
        {completed
          ? <CheckCircle2 size={18} color={pathColor} />
          : loading
            ? <div className="w-4 h-4 rounded-full border border-t-transparent animate-spin" style={{ borderColor: '#8888a8', borderTopColor: 'transparent' }} />
            : <Circle size={18} color="#3d3d52" />
        }
      </button>
    </div>
  </motion.div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [completingExercise, setCompletingExercise] = useState<string | null>(null);
  const [xpNotifs, setXpNotifs] = useState<{ id: number; msg: string }[]>([]);
  const [showBreakthrough, setShowBreakthrough] = useState(false);
  const [breakthroughResult, setBreakthroughResult] = useState<boolean | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['today-workout'],
    queryFn: () => workoutApi.getToday().then(r => r.data.data as TodayWorkout),
    refetchOnWindowFocus: false,
  });

  const completeMutation = useMutation({
    mutationFn: ({ name, sets }: { name: string; sets: number }) =>
      workoutApi.completeExercise(name, sets),
    onMutate: ({ name }) => setCompletingExercise(name),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['today-workout'] });
      qc.invalidateQueries({ queryKey: ['xp-history'] });
      const msg = res.data.message;
      const id = Date.now();
      setXpNotifs(prev => [...prev, { id, msg }]);
      setTimeout(() => setXpNotifs(prev => prev.filter(n => n.id !== id)), 3000);
    },
    onSettled: () => setCompletingExercise(null),
  });

  const breakthroughMutation = useMutation({
    mutationFn: (passed: boolean) => workoutApi.attemptBreakthrough(passed),
    onSuccess: (res) => {
      setBreakthroughResult(res.data.data.passed);
      qc.invalidateQueries({ queryKey: ['today-workout'] });
    },
  });

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 rounded-full border border-t-transparent animate-spin mx-auto"
          style={{ borderColor: '#7ec8e3', borderTopColor: 'transparent' }} />
        <p className="text-xs tracking-widest" style={{ color: '#8888a8' }}>SUMMONING YOUR TRIAL</p>
      </div>
    </div>
  );

  if (!data) return null;

  const pathColor = getPathColor(data.path);
  const realmColor = getRealmColor(data.realm);
  const xpForLevel = getXPToNextLevel(data.level);
  const completedNames = new Set(data.todayLog?.completedExercises.map(e => e.exerciseName) || []);
  const completedCount = completedNames.size;
  const totalCount = data.exercises.length;
  const allDone = completedCount === totalCount;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6 relative">
      {/* XP notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2 pointer-events-none">
        <AnimatePresence>
          {xpNotifs.map(n => (
            <motion.div key={n.id}
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20 }}
              className="px-3 py-2 rounded-lg text-xs font-medium"
              style={{ background: '#1e1e2a', border: '1px solid #52c278', color: '#52c278' }}
            >
              {n.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Realm header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 relative overflow-hidden"
        style={{ background: '#0e0e14', border: `1px solid ${realmColor}25` }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(ellipse at top right, ${realmColor}08 0%, transparent 60%)` }} />
        <div className="relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{ color: '#8888a8' }}>
                {data.path} cultivator
              </p>
              <h2 className="font-display text-3xl font-light" style={{ color: realmColor, letterSpacing: '0.05em' }}>
                {REALM_NAMES[data.realm]} Realm
              </h2>
              <p className="text-sm mt-0.5" style={{ color: '#8888a8' }}>
                Level {data.level} — {data.levelTitle}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-light" style={{ color: '#f8f8fc' }}>{formatXP(data.totalXP)}</div>
              <div className="text-xs" style={{ color: '#8888a8' }}>total XP</div>
            </div>
          </div>

          {/* XP bar */}
          <div className="mb-2">
            <div className="flex justify-between text-xs mb-1.5" style={{ color: '#8888a8' }}>
              <span>Level Progress</span>
              <span>{data.dailyXP} / {xpForLevel} XP</span>
            </div>
            <XPBar current={data.dailyXP} max={xpForLevel} color={pathColor} />
          </div>

          {/* Stats row */}
          <div className="flex gap-4 mt-4">
            <div className="flex items-center gap-1.5">
              <Flame size={13} color="#d4a843" />
              <span className="text-xs" style={{ color: '#8888a8' }}>{data.streakDays} day streak</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap size={13} color={pathColor} />
              <span className="text-xs" style={{ color: '#8888a8' }}>{completedCount}/{totalCount} today</span>
            </div>
            {allDone && (
              <div className="flex items-center gap-1.5">
                <Star size={13} color="#52c278" />
                <span className="text-xs" style={{ color: '#52c278' }}>Daily complete!</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Breakthrough banner */}
      {data.breakthroughUnlocked && !showBreakthrough && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl p-5 cursor-pointer relative overflow-hidden glow-gold"
          onClick={() => setShowBreakthrough(true)}
          style={{ background: 'rgba(212,168,67,0.08)', border: '1px solid rgba(212,168,67,0.3)' }}
        >
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at center, rgba(212,168,67,0.06), transparent 70%)' }} />
          <div className="flex items-center justify-between relative">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Trophy size={16} color="#d4a843" />
                <span className="text-sm font-medium text-glow-gold" style={{ color: '#d4a843' }}>
                  Breakthrough Unlocked
                </span>
              </div>
              <p className="text-xs" style={{ color: '#8888a8' }}>
                Attempt to advance to the {REALM_NAMES[data.realm + 1] || 'next'} Realm
              </p>
            </div>
            <ChevronRight size={18} color="#d4a843" />
          </div>
        </motion.div>
      )}

      {/* Breakthrough modal */}
      <AnimatePresence>
        {showBreakthrough && breakthroughResult === null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="rounded-2xl p-6 text-center"
            style={{ background: '#0e0e14', border: '1px solid rgba(212,168,67,0.3)' }}
          >
            <Trophy size={32} color="#d4a843" className="mx-auto mb-3" />
            <h3 className="font-display text-2xl font-light mb-2" style={{ color: '#f0c866' }}>
              Realm Breakthrough Trial
            </h3>
            <p className="text-sm mb-6" style={{ color: '#8888a8', lineHeight: '1.7' }}>
              Complete the breakthrough trial to advance to the{' '}
              <span style={{ color: getRealmColor(data.realm + 1) }}>{REALM_NAMES[data.realm + 1]} Realm</span>.
              This challenge requires 150% of your current workout. Did you complete it?
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setShowBreakthrough(false)}
                className="px-5 py-2 rounded-lg text-sm"
                style={{ background: '#1e1e2a', color: '#8888a8', border: '1px solid #2a2a38' }}>
                Not yet
              </button>
              <button onClick={() => breakthroughMutation.mutate(false)}
                className="px-5 py-2 rounded-lg text-sm"
                style={{ background: 'rgba(224,85,85,0.1)', color: '#e05555', border: '1px solid rgba(224,85,85,0.3)' }}>
                Failed
              </button>
              <button onClick={() => breakthroughMutation.mutate(true)}
                className="px-5 py-2 rounded-lg text-sm"
                style={{ background: 'rgba(212,168,67,0.15)', color: '#d4a843', border: '1px solid rgba(212,168,67,0.4)' }}>
                Succeeded!
              </button>
            </div>
          </motion.div>
        )}

        {breakthroughResult !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl p-8 text-center"
            style={{
              background: breakthroughResult ? 'rgba(212,168,67,0.08)' : 'rgba(224,85,85,0.08)',
              border: `1px solid ${breakthroughResult ? 'rgba(212,168,67,0.3)' : 'rgba(224,85,85,0.3)'}`,
            }}
          >
            <div className="text-4xl mb-3">{breakthroughResult ? '🏆' : '💀'}</div>
            <h3 className="font-display text-2xl font-light mb-2"
              style={{ color: breakthroughResult ? '#d4a843' : '#e05555' }}>
              {breakthroughResult ? 'Breakthrough!' : 'Failed'}
            </h3>
            <p className="text-sm" style={{ color: '#8888a8' }}>
              {breakthroughResult
                ? `You have entered the ${REALM_NAMES[data.realm]} Realm. A new chapter begins.`
                : 'Your foundation is not yet complete. Train harder.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's exercises */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm tracking-widest uppercase" style={{ color: '#8888a8' }}>
            Today's Training
          </h2>
          <span className="text-xs px-2 py-1 rounded"
            style={{ background: '#1e1e2a', color: '#8888a8' }}>
            {completedCount}/{totalCount} complete
          </span>
        </div>

        <div className="space-y-3">
          {data.exercises.map((ex, i) => (
            <ExerciseCard
              key={ex.name}
              exercise={ex}
              index={i}
              completed={completedNames.has(ex.name)}
              loading={completingExercise === ex.name}
              pathColor={pathColor}
              onComplete={() => completeMutation.mutate({ name: ex.name, sets: ex.sets })}
            />
          ))}
        </div>
      </div>

      {/* All done */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl p-4 text-center"
            style={{ background: 'rgba(82,194,120,0.08)', border: '1px solid rgba(82,194,120,0.25)' }}
          >
            <p className="text-sm" style={{ color: '#52c278' }}>
              ✦ All exercises complete. Qi consolidating. Come back tomorrow.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardPage;
