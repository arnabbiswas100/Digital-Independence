// components/dashboard/Header.jsx
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { calcGlobalProgress } from '../../utils/helpers';
import GlobalProgress from './GlobalProgress';

const TITLE = 'DIGITAL INDEPENDENCE';

export default function Header({ onHamburger, sidebarOpen }) {
  const { logout } = useAuth();
  const { categories, editMode, setEditMode } = useData();
  const { done, total } = calcGlobalProgress(categories);
  const active = categories.filter((c) => {
    const d = c.sections?.reduce((acc, s) => acc + s.items?.filter((i) => i.isChecked).length, 0) || 0;
    return d > 0;
  }).length;

  // Typing animation
  const [displayed, setDisplayed] = useState('');
  const [typed, setTyped] = useState(false);
  useEffect(() => {
    if (typed) return;
    let i = 0;
    const tick = () => {
      if (i < TITLE.length) {
        setDisplayed(TITLE.slice(0, i + 1));
        i++;
        setTimeout(tick, 65 + Math.random() * 55);
      } else {
        setTyped(true);
      }
    };
    setTimeout(tick, 300);
  }, [typed]);

  return (
    <header className="site-header">
      <div className="header-top">
        <div className="header-left">
          <div className="glitch-wrap">
            <span
              className={typed ? 'glitch-text' : ''}
              data-text={typed ? TITLE : ''}
            >
              {displayed}
              {!typed && <span className="typing-cursor" />}
            </span>
            <span style={{ display: 'block', fontSize: '.5em', color: 'var(--pink)', letterSpacing: '3px', marginTop: '2px', fontWeight: 400 }}>
              DASHBOARD
            </span>
          </div>
          <div className="site-subtitle">▸ JOURNEY TO FULL DIGITAL INDEPENDENCE</div>
        </div>

        <div className="header-right">
          <div className="stat-pill">{done} / {total} ITEMS</div>
          <div className="stat-pill">{active} ACTIVE</div>

          <motion.div
            className={`edit-toggle${editMode ? ' active' : ''}`}
            onClick={() => setEditMode(!editMode)}
            whileTap={{ scale: 0.96 }}
          >
            <span className="edit-dot" />
            <span>{editMode ? 'EDITING...' : 'EDIT MODE'}</span>
          </motion.div>

          <motion.button
            onClick={logout}
            whileTap={{ scale: 0.96 }}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(255,51,85,.06)', border: '1px solid rgba(255,51,85,.2)',
              borderRadius: '20px', padding: '6px 12px', cursor: 'pointer',
              fontFamily: 'Share Tech Mono, monospace', fontSize: '.64rem', color: 'var(--red)',
              transition: 'all .2s',
            }}
          >
            ⏻ LOGOUT
          </motion.button>

          <div className={`hamburger${sidebarOpen ? ' open' : ''}`} onClick={onHamburger} id="hamburger">
            <span /><span /><span />
          </div>
        </div>
      </div>

      <GlobalProgress categories={categories} />
    </header>
  );
}
