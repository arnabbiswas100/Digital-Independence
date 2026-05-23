// components/ui/Toast.jsx
import { AnimatePresence, motion } from 'framer-motion';

export default function Toast({ message, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="toast"
          initial={{ y: 65, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 65, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="toast"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
