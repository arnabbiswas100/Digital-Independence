// components/dashboard/ItemRow.jsx
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useData } from '../../hooks/useData';

export default function ItemRow({ item, categoryId, sectionId, onToast }) {
  const { toggleItem, updateItem, removeItem, moveItem, editMode } = useData();
  const labelRef = useRef(null);

  const handleToggle = async () => {
    try {
      const r = await toggleItem(categoryId, sectionId, item.id);
      onToast(r.isChecked ? '✓ Completed' : '○ Unmarked');
    } catch { onToast('⚠ Error updating item'); }
  };

  const handleLabelBlur = async () => {
    if (!editMode) return;
    const newLabel = labelRef.current?.textContent?.trim();
    if (newLabel && newLabel !== item.label) {
      try { await updateItem(categoryId, sectionId, item.id, newLabel); }
      catch { if (labelRef.current) labelRef.current.textContent = item.label; }
    } else if (!newLabel && labelRef.current) {
      labelRef.current.textContent = item.label;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); labelRef.current?.blur(); }
  };

  return (
    <motion.div
      className="item-row"
      id={`itm-${item.id}`}
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.2 }}
    >
      <input
        type="checkbox"
        className="item-check"
        id={`chk-${item.id}`}
        checked={item.isChecked}
        onChange={handleToggle}
      />

      <div
        ref={labelRef}
        className={`item-label${item.isChecked ? ' done' : ''}${editMode ? ' editable' : ''}`}
        contentEditable={editMode}
        suppressContentEditableWarning
        onBlur={handleLabelBlur}
        onKeyDown={handleKeyDown}
      >
        {item.label}
      </div>

      <span className={`item-badge ${item.isChecked ? 'done-b' : 'pending-b'}`}>
        {item.isChecked ? 'DONE' : 'PENDING'}
      </span>

      <div className="item-edit-btns" onClick={(e) => e.stopPropagation()}>
        <div className="ib m" title="Up" onClick={() => moveItem(categoryId, sectionId, item.id, -1)}>▲</div>
        <div className="ib m" title="Down" onClick={() => moveItem(categoryId, sectionId, item.id, 1)}>▼</div>
        <div className="ib d" title="Delete" onClick={async () => {
          await removeItem(categoryId, sectionId, item.id);
          onToast('🗑 Item deleted');
        }}>✕</div>
      </div>
    </motion.div>
  );
}
