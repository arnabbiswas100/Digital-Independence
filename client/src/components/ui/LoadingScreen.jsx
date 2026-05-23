// components/ui/LoadingScreen.jsx
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loading"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'var(--bg-deep)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '20px',
          }}
        >
          {/* Spinner */}
          <div className="loading-spinner" />

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ textAlign: 'center' }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔐</div>
            <div className="loading-text">DIGITAL INDEPENDENCE</div>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '.6rem', color: 'var(--text-muted)', letterSpacing: '2px', marginTop: '6px' }}>
              INITIALIZING...
            </div>
          </motion.div>

          {/* Dots */}
          <div style={{ display: 'flex', gap: '6px' }}>
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--cyan)' }}
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
