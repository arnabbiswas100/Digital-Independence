// components/dashboard/GlobalProgress.jsx
import { motion } from 'framer-motion';
import { calcGlobalProgress } from '../../utils/helpers';

export default function GlobalProgress({ categories }) {
  const { total, done, pct } = calcGlobalProgress(categories);

  return (
    <div className="gbar-wrap">
      <div className="gbar-label">GLOBAL PROGRESS</div>
      <div className="gbar-outer">
        <motion.div
          className="gbar-inner"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>
      <motion.div
        className="gbar-pct"
        key={pct}
        initial={{ scale: 1.15, color: '#ffffff' }}
        animate={{ scale: 1, color: '#00f5ff' }}
        transition={{ duration: 0.3 }}
      >
        {pct}%
      </motion.div>
    </div>
  );
}
