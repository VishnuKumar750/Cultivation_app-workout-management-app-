import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../store/authStore';
import { getPathColor, getRealmColor } from '../../lib/utils';
import { Swords, Map, User, Flame } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Train', icon: Swords },
  { to: '/realms', label: 'Realms', icon: Map },
  { to: '/profile', label: 'Profile', icon: User },
];

const Layout = () => {
  const { user } = useAuth();
  const location = useLocation();
  const pathColor = getPathColor(user?.path || null);
  const realmColor = getRealmColor(user?.currentRealm || 1);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#050508' }}>
      {/* Top bar */}
      <header className="sticky top-0 z-40 px-4 py-3 flex items-center justify-between"
        style={{ background: 'rgba(5,5,8,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #1e1e2a' }}>
        <div className="flex items-center gap-3">
          <span className="font-display text-xl tracking-[0.2em]" style={{ color: '#f8f8fc' }}>
            CULTIVATE
          </span>
          {user?.path && (
            <span className="text-xs px-2 py-0.5 rounded tracking-widest hidden sm:inline"
              style={{ background: `${pathColor}15`, color: pathColor, border: `1px solid ${pathColor}25` }}>
              {user.path === 'celestial' ? '☯' : '⚡'} {user.path}
            </span>
          )}
        </div>
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Flame size={13} color="#d4a843" />
              <span className="text-xs" style={{ color: '#8888a8' }}>{user.streakDays}d</span>
            </div>
            <div className="text-xs px-2 py-1 rounded"
              style={{ background: `${realmColor}15`, color: realmColor }}>
              {user.totalXP} XP
            </div>
          </div>
        )}
      </header>

      {/* Page content */}
      <main className="flex-1 relative z-10">
        <Outlet />
      </main>

      {/* Bottom nav */}
      <nav className="sticky bottom-0 z-40 px-4 pb-safe"
        style={{ background: 'rgba(5,5,8,0.9)', backdropFilter: 'blur(12px)', borderTop: '1px solid #1e1e2a' }}>
        <div className="flex justify-around max-w-sm mx-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(to);
            return (
              <NavLink key={to} to={to}
                className="flex flex-col items-center gap-1 py-3 px-5 relative transition-all duration-200">
                {active && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `${pathColor}10` }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon size={18} color={active ? pathColor : '#3d3d52'} className="relative z-10" />
                <span className="text-xs relative z-10 tracking-wider"
                  style={{ color: active ? pathColor : '#3d3d52' }}>
                  {label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Layout;
