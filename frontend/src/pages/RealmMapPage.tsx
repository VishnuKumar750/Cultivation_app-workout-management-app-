import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { workoutApi } from '../api/client';
import { useAuth } from '../store/authStore';
import { REALM_NAMES, REALM_COLORS } from '../types';
import { getRealmColor } from '../lib/utils';
import { Lock, CheckCircle, Loader2 } from 'lucide-react';

const REALMS = [1, 2, 3, 4, 5];
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const RealmMapPage = () => {
  const { user } = useAuth();
  const [selectedRealm, setSelectedRealm] = useState(user?.currentRealm || 1);

  const { data: planData, isLoading } = useQuery({
    queryKey: ['realm-plan', selectedRealm],
    queryFn: () => workoutApi.getRealmPlan(selectedRealm).then(r => r.data.data.plans),
    staleTime: 60000,
  });

  if (!user) return null;

  const realmColor = getRealmColor(selectedRealm);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <p className="text-xs tracking-[0.3em] uppercase mb-2" style={{ color: '#8888a8' }}>Cultivation Map</p>
        <h1 className="font-display text-4xl font-light" style={{ color: '#f8f8fc' }}>
          The Five Realms
        </h1>
      </motion.div>

      {/* Realm selector */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {REALMS.map((r) => {
          const unlocked = r <= user.currentRealm;
          const current = r === user.currentRealm;
          const color = REALM_COLORS[r];
          return (
            <button key={r} onClick={() => unlocked && setSelectedRealm(r)}
              className="shrink-0 px-4 py-3 rounded-xl transition-all duration-300 text-left"
              style={{
                background: selectedRealm === r ? `${color}15` : '#0e0e14',
                border: `1px solid ${selectedRealm === r ? `${color}50` : '#1e1e2a'}`,
                opacity: unlocked ? 1 : 0.4,
                cursor: unlocked ? 'pointer' : 'not-allowed',
                minWidth: '100px',
              }}>
              <div className="flex items-center gap-1.5 mb-1">
                {!unlocked ? <Lock size={10} color="#8888a8" /> :
                  current ? <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: color }} /> :
                    <CheckCircle size={10} color={color} />}
                <span className="text-xs" style={{ color: selectedRealm === r ? color : '#8888a8' }}>
                  Realm {r}
                </span>
              </div>
              <div className="text-sm font-medium" style={{ color: selectedRealm === r ? color : '#c4c4d8' }}>
                {REALM_NAMES[r]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Level grid */}
      <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid #1e1e2a' }}>
        <div className="px-5 py-4 flex items-center justify-between"
          style={{ background: '#0e0e14', borderBottom: '1px solid #1e1e2a' }}>
          <h2 className="font-display text-xl" style={{ color: realmColor }}>
            {REALM_NAMES[selectedRealm]} Realm — 9 Levels
          </h2>
          {isLoading && <Loader2 size={14} className="animate-spin" color="#8888a8" />}
        </div>

        <div className="divide-y" style={{ borderColor: '#1e1e2a' }}>
          {LEVELS.map((lvl) => {
            const plan = planData?.find((p: any) => p.level === lvl);
            const isCurrentLevel = selectedRealm === user.currentRealm && lvl === user.currentLevel;
            const isPassed = selectedRealm < user.currentRealm ||
              (selectedRealm === user.currentRealm && lvl < user.currentLevel);
            const isLocked = selectedRealm > user.currentRealm ||
              (selectedRealm === user.currentRealm && lvl > user.currentLevel);

            return (
              <motion.div key={lvl}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: lvl * 0.04 }}
                className="px-5 py-4 flex items-center gap-4"
                style={{
                  background: isCurrentLevel ? `${realmColor}06` : 'transparent',
                  opacity: isLocked ? 0.4 : 1,
                }}>
                {/* Level number */}
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    background: isCurrentLevel ? `${realmColor}20` : isPassed ? '#1e1e2a' : '#0e0e14',
                    border: `1px solid ${isCurrentLevel ? realmColor : '#2a2a38'}`,
                  }}>
                  {isPassed
                    ? <CheckCircle size={14} color={realmColor} />
                    : isLocked
                      ? <Lock size={12} color="#3d3d52" />
                      : <span className="text-xs font-medium" style={{ color: realmColor }}>{lvl}</span>}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm" style={{ color: isCurrentLevel ? '#f8f8fc' : '#c4c4d8' }}>
                      Level {lvl}
                    </span>
                    {isCurrentLevel && (
                      <span className="text-xs px-2 py-0.5 rounded"
                        style={{ background: `${realmColor}20`, color: realmColor }}>current</span>
                    )}
                  </div>
                  {plan && (
                    <p className="text-xs truncate" style={{ color: '#8888a8' }}>
                      {plan.levelTitle} · {plan.exercises.length} exercises
                    </p>
                  )}
                </div>

                {/* Exercises preview */}
                {plan && !isLocked && (
                  <div className="hidden sm:flex gap-1 flex-wrap justify-end max-w-[200px]">
                    {plan.exercises.slice(0, 3).map((ex: any) => (
                      <span key={ex.name} className="text-xs px-1.5 py-0.5 rounded"
                        style={{ background: '#1e1e2a', color: '#8888a8', fontSize: '10px' }}>
                        {ex.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* XP */}
                {plan && !isLocked && (
                  <div className="text-right shrink-0">
                    <div className="text-xs" style={{ color: '#52c278' }}>+{plan.completionXP}</div>
                    <div className="text-xs" style={{ color: '#3d3d52' }}>XP</div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RealmMapPage;
