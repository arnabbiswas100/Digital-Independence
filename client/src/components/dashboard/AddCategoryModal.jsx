// components/dashboard/AddCategoryModal.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EMOJIS, COLOR_KEYS, COLORS } from '../../utils/helpers';
import { useData } from '../../hooks/useData';

export default function AddCategoryModal({ visible, onClose, onToast }) {
  const { addCategory } = useData();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🔧');
  const [color, setColor] = useState('cyan');
  const [loading, setLoading] = useState(false);

  const reset = () => { setName(''); setEmoji('🔧'); setColor('cyan'); };

  const handleClose = () => { reset(); onClose(); };

  const handleCreate = async () => {
    if (!name.trim()) { onToast('⚠ Enter a name'); return; }
    setLoading(true);
    try {
      await addCategory({ icon: emoji, title: name.trim(), color });
      onToast('✓ Category created');
      handleClose();
    } catch { onToast('⚠ Error creating category'); }
    finally { setLoading(false); }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="modal-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <motion.div
            className="modal-box"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="modal-title">ADD CATEGORY</div>

            <div className="modal-field">
              <label className="modal-label">Name</label>
              <input
                className="modal-input"
                placeholder="Category name..."
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                autoFocus
              />
            </div>

            <div className="modal-field">
              <label className="modal-label">Icon</label>
              <div className="emoji-grid">
                {EMOJIS.map((em) => (
                  <div
                    key={em}
                    className={`emoji-opt${emoji === em ? ' sel' : ''}`}
                    onClick={() => setEmoji(em)}
                  >{em}</div>
                ))}
              </div>
            </div>

            <div className="modal-field">
              <label className="modal-label">Color</label>
              <div className="color-grid">
                {COLOR_KEYS.map((k) => (
                  <div
                    key={k}
                    className={`modal-csw${color === k ? ' sel' : ''}`}
                    style={{ background: COLORS[k] }}
                    onClick={() => setColor(k)}
                  />
                ))}
              </div>
            </div>

            <div className="modal-btns">
              <button className="btn btn-cancel" onClick={handleClose}>CANCEL</button>
              <button className="btn btn-confirm" onClick={handleCreate} disabled={loading}>
                {loading ? 'CREATING...' : 'CREATE'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
