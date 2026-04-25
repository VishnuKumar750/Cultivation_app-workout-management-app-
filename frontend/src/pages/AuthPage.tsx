import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

const AuthPage = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.username, form.email, form.password);
      }
      navigate('/');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || 'Something went wrong';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: '#050508' }}>
      {/* Background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #7ec8e3 0%, transparent 70%)', filter: 'blur(40px)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #e05555 0%, transparent 70%)', filter: 'blur(40px)' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-md mx-4 relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="font-display text-5xl font-light tracking-widest mb-2"
              style={{ color: '#f8f8fc', letterSpacing: '0.2em' }}>
              CULTIVATE
            </h1>
            <div className="flex items-center justify-center gap-3 mb-1">
              <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, transparent, #3d3d52)' }} />
              <span className="text-xs tracking-[0.3em] uppercase" style={{ color: '#8888a8' }}>Forge Your Path</span>
              <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, #3d3d52, transparent)' }} />
            </div>
          </motion.div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border p-8"
          style={{ background: 'rgba(14,14,20,0.8)', backdropFilter: 'blur(20px)', borderColor: '#2a2a38' }}>
          {/* Mode toggle */}
          <div className="flex rounded-lg p-1 mb-8" style={{ background: '#16161f' }}>
            {(['login', 'register'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className="flex-1 py-2 text-sm rounded-md transition-all duration-300 capitalize tracking-widest"
                style={{
                  background: mode === m ? '#2a2a38' : 'transparent',
                  color: mode === m ? '#f8f8fc' : '#8888a8',
                  letterSpacing: '0.1em',
                }}>
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {mode === 'register' && (
                <motion.div
                  key="username"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <label className="block text-xs tracking-widest mb-2 uppercase" style={{ color: '#8888a8' }}>
                    Cultivator Name
                  </label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="your_name"
                    required
                    minLength={3}
                    maxLength={20}
                    className="w-full px-4 py-3 rounded-lg text-sm transition-all duration-200"
                    style={{
                      background: '#16161f', border: '1px solid #2a2a38',
                      color: '#f8f8fc', outline: 'none',
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#7ec8e3'}
                    onBlur={(e) => e.target.style.borderColor = '#2a2a38'}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-xs tracking-widest mb-2 uppercase" style={{ color: '#8888a8' }}>
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="cultivator@realm.com"
                required
                className="w-full px-4 py-3 rounded-lg text-sm transition-all duration-200"
                style={{ background: '#16161f', border: '1px solid #2a2a38', color: '#f8f8fc', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#7ec8e3'}
                onBlur={(e) => e.target.style.borderColor = '#2a2a38'}
              />
            </div>

            <div>
              <label className="block text-xs tracking-widest mb-2 uppercase" style={{ color: '#8888a8' }}>
                Password {mode === 'register' && <span style={{ color: '#3d3d52' }}>(min 8 chars, A-z, 0-9)</span>}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
                minLength={8}
                className="w-full px-4 py-3 rounded-lg text-sm transition-all duration-200"
                style={{ background: '#16161f', border: '1px solid #2a2a38', color: '#f8f8fc', outline: 'none' }}
                onFocus={(e) => e.target.style.borderColor = '#7ec8e3'}
                onBlur={(e) => e.target.style.borderColor = '#2a2a38'}
              />
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-sm px-3 py-2 rounded-lg"
                  style={{ background: 'rgba(224,85,85,0.1)', color: '#f08080', border: '1px solid rgba(224,85,85,0.2)' }}
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg text-sm font-medium tracking-widest uppercase transition-all duration-300 mt-2"
              style={{
                background: loading ? '#2a2a38' : 'linear-gradient(135deg, rgba(126,200,227,0.2), rgba(126,200,227,0.1))',
                border: '1px solid rgba(126,200,227,0.3)',
                color: loading ? '#8888a8' : '#7ec8e3',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-t-transparent animate-spin"
                    style={{ borderColor: '#7ec8e3', borderTopColor: 'transparent' }} />
                  Channeling...
                </span>
              ) : mode === 'login' ? 'Enter the Realm' : 'Begin Cultivation'}
            </button>
          </form>
        </div>

        <p className="text-center mt-6 text-xs" style={{ color: '#3d3d52' }}>
          Your cultivation journey awaits.
        </p>
      </motion.div>
    </div>
  );
};

export default AuthPage;
