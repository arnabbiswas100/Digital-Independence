// components/ui/ColorPicker.jsx
import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COLORS, COLOR_KEYS } from '../../utils/helpers';

export default function ColorPicker({ visible, position, currentColor, onSelect, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!visible) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    setTimeout(() => document.addEventListener('click', handler), 0);
    return () => document.removeEventListener('click', handler);
  }, [visible, onClose]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={ref}
          className="color-picker-popup"
          style={{ top: position.top, left: position.left }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        >
          {COLOR_KEYS.map((key) => (
            <div
              key={key}
              className={`color-swatch${currentColor === key ? ' sel' : ''}`}
              style={{ background: COLORS[key] }}
              title={key}
              onClick={() => { onSelect(key); onClose(); }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
