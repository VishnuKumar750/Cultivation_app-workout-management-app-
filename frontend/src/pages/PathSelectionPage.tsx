import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../store/authStore';

const PathSelectionPage = () => {
  const [selected, setSelected] = useState<'celestial' | 'demonic' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { selectPath, user } = useAuth();

  const handleConfirm = async () => {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      await selectPath(selected);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to select path');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: '#050508' }}>
      {/* Animated background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ opacity: selected === 'celestial' ? 0.12 : 0.03, scale: selected === 'celestial' ? 1.2 : 1 }}
          transition={{ duration: 1.5 }}
          className="absolute"
          style={{
            top: '10%', left: '5%', width: '40vw', height: '40vw',
            background: 'radial-gradient(circle, #7ec8e3 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <motion.div
          animate={{ opacity: selected === 'demonic' ? 0.12 : 0.03, scale: selected === 'demonic' ? 1.2 : 1 }}
          transition={{ duration: 1.5 }}
          className="absolute"
          style={{
            bottom: '10%', right: '5%', width: '40vw', height: '40vw',
            background: 'radial-gradient(circle, #e05555 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-4xl mx-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <p className="text-xs tracking-[0.4em] uppercase mb-4" style={{ color: '#8888a8' }}>
            Welcome, {user?.username}
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-light mb-4" style={{ color: '#f8f8fc', letterSpacing: '0.05em' }}>
            Choose Your Path
          </h1>
          <p className="text-sm" style={{ color: '#8888a8', maxWidth: '400px', margin: '0 auto' }}>
            This choice is permanent. Your path shapes your entire cultivation journey.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Celestial */}
          <motion.button
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            onClick={() => { setSelected('celestial'); setConfirming(false); }}
            className="relative rounded-2xl p-8 text-left transition-all duration-500 overflow-hidden group"
            style={{
              background: selected === 'celestial'
                ? 'rgba(126,200,227,0.08)'
                : 'rgba(14,14,20,0.6)',
              border: `1px solid ${selected === 'celestial' ? 'rgba(126,200,227,0.4)' : '#2a2a38'}`,
              backdropFilter: 'blur(20px)',
              boxShadow: selected === 'celestial' ? '0 0 40px rgba(126,200,227,0.1), inset 0 0 40px rgba(126,200,227,0.03)' : 'none',
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 opacity-20 pointer-events-none"
              style={{
                background: 'radial-gradient(circle at top right, #7ec8e3, transparent 70%)',
                display: selected === 'celestial' ? 'block' : 'none',
              }} />

            <div className="mb-6">
              <span className="text-4xl font-display">☯</span>
            </div>

            <h2 className="font-display text-3xl font-light mb-3"
              style={{ color: selected === 'celestial' ? '#a8dff0' : '#f8f8fc', letterSpacing: '0.05em' }}>
              Celestial Path
            </h2>
            <p className="text-sm mb-6" style={{ color: '#8888a8', lineHeight: '1.7' }}>
              The way of heaven. Balanced, disciplined cultivation. Standard rep counts with emphasis on perfect form and spiritual harmony.
            </p>

            <div className="space-y-2">
              {['Balanced progression', 'Standard rep targets', 'Focus on form & control', 'Steady XP accumulation'].map((trait) => (
                <div key={trait} className="flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full" style={{ background: '#7ec8e3' }} />
                  <span className="text-xs" style={{ color: '#8888a8' }}>{trait}</span>
                </div>
              ))}
            </div>

            {selected === 'celestial' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(126,200,227,0.2)', border: '1px solid #7ec8e3' }}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: '#7ec8e3' }} />
              </motion.div>
            )}
          </motion.button>

          {/* Demonic */}
          <motion.button
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            onClick={() => { setSelected('demonic'); setConfirming(false); }}
            className="relative rounded-2xl p-8 text-left transition-all duration-500 overflow-hidden"
            style={{
              background: selected === 'demonic' ? 'rgba(224,85,85,0.08)' : 'rgba(14,14,20,0.6)',
              border: `1px solid ${selected === 'demonic' ? 'rgba(224,85,85,0.4)' : '#2a2a38'}`,
              backdropFilter: 'blur(20px)',
              boxShadow: selected === 'demonic' ? '0 0 40px rgba(224,85,85,0.1), inset 0 0 40px rgba(224,85,85,0.03)' : 'none',
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 opacity-20 pointer-events-none"
              style={{
                background: 'radial-gradient(circle at top right, #e05555, transparent 70%)',
                display: selected === 'demonic' ? 'block' : 'none',
              }} />

            <div className="mb-6">
              <span className="text-4xl font-display">⚡</span>
            </div>

            <h2 className="font-display text-3xl font-light mb-3"
              style={{ color: selected === 'demonic' ? '#f08080' : '#f8f8fc', letterSpacing: '0.05em' }}>
              Demonic Path
            </h2>
            <p className="text-sm mb-6" style={{ color: '#8888a8', lineHeight: '1.7' }}>
              The way of slaughter. Aggressive, ruthless cultivation. Higher rep counts for faster power growth, at the cost of greater suffering.
            </p>

            <div className="space-y-2">
              {['Higher rep targets (+50%)', 'Faster XP gain (+30%)', 'Intense physical demand', 'Risk and reward philosophy'].map((trait) => (
                <div key={trait} className="flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full" style={{ background: '#e05555' }} />
                  <span className="text-xs" style={{ color: '#8888a8' }}>{trait}</span>
                </div>
              ))}
            </div>

            {selected === 'demonic' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(224,85,85,0.2)', border: '1px solid #e05555' }}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: '#e05555' }} />
              </motion.div>
            )}
          </motion.button>
        </div>

        {/* Confirm */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: selected ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="mt-8 text-center"
        >
          {!confirming ? (
            <button
              onClick={() => setConfirming(true)}
              disabled={!selected}
              className="px-10 py-3 rounded-lg text-sm tracking-widest uppercase transition-all duration-300"
              style={{
                background: 'transparent',
                border: `1px solid ${selected === 'celestial' ? 'rgba(126,200,227,0.4)' : selected === 'demonic' ? 'rgba(224,85,85,0.4)' : '#2a2a38'}`,
                color: selected === 'celestial' ? '#7ec8e3' : selected === 'demonic' ? '#e05555' : '#8888a8',
              }}
            >
              Commit to {selected} path
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <p className="text-sm" style={{ color: '#f08080' }}>
                ⚠ This decision cannot be undone. Are you certain?
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setConfirming(false)}
                  className="px-6 py-2 rounded-lg text-sm"
                  style={{ background: '#1e1e2a', color: '#8888a8', border: '1px solid #2a2a38' }}
                >
                  Reconsider
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={loading}
                  className="px-6 py-2 rounded-lg text-sm tracking-wider"
                  style={{
                    background: selected === 'celestial' ? 'rgba(126,200,227,0.15)' : 'rgba(224,85,85,0.15)',
                    color: selected === 'celestial' ? '#7ec8e3' : '#e05555',
                    border: `1px solid ${selected === 'celestial' ? 'rgba(126,200,227,0.4)' : 'rgba(224,85,85,0.4)'}`,
                  }}
                >
                  {loading ? 'Sealing fate...' : 'I am certain'}
                </button>
              </div>
              {error && <p className="text-sm" style={{ color: '#f08080' }}>{error}</p>}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default PathSelectionPage;
