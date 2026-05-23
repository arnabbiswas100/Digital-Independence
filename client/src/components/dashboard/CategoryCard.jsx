// components/dashboard/CategoryCard.jsx
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../../hooks/useData';
import { calcCategoryProgress, getColor } from '../../utils/helpers';
import SectionGroup from './SectionGroup';
import ColorPicker from '../ui/ColorPicker';

export default function CategoryCard({ category, index, onToast }) {
  const [expanded, setExpanded] = useState(index === 0);
  const [cpVisible, setCpVisible] = useState(false);
  const [cpPos, setCpPos] = useState({ top: 0, left: 0 });
  const { editMode, updateCategory, removeCategory, moveCategory, addSection } = useData();
  const titleRef = useRef(null);
  const colorBtnRef = useRef(null);
  const col = getColor(category.color);
  const { pct } = calcCategoryProgress(category);

  const handleTitleBlur = async () => {
    if (!editMode) return;
    const v = titleRef.current?.textContent?.trim();
    if (v && v !== category.title.toUpperCase()) {
      const newTitle = v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
      await updateCategory(category.id, { title: newTitle });
      if (titleRef.current) titleRef.current.textContent = newTitle.toUpperCase();
    } else if (titleRef.current) {
      titleRef.current.textContent = category.title.toUpperCase();
    }
  };

  const openColorPicker = (e) => {
    e.stopPropagation();
    const r = colorBtnRef.current.getBoundingClientRect();
    setCpPos({ top: r.bottom + window.scrollY + 6, left: Math.min(r.left + window.scrollX, window.innerWidth - 170) });
    setCpVisible(true);
  };

  const handleColorSelect = async (color) => {
    await updateCategory(category.id, { color });
  };

  const handleAddSection = async () => {
    try {
      await addSection(category.id, 'New Section');
      onToast('+ Subsection added');
    } catch { onToast('⚠ Error adding section'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this entire category and all its contents?')) return;
    await removeCategory(category.id);
    onToast('🗑 Category deleted');
  };

  return (
    <>
      <motion.div
        className={`card${expanded ? ' expanded' : ''}`}
        id={`card-${category.id}`}
        layout
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.06, duration: 0.4 }}
        style={{ '--cc': col }}
      >
        {/* Header */}
        <div className="card-hdr" onClick={(e) => { if (!e.target.closest('.card-edit-actions')) setExpanded((v) => !v); }}>
          <div className="card-group">
            <div className="card-icon-wrap" id={`ci-${category.id}`}>{category.icon}</div>
            <div
              ref={titleRef}
              className={`card-title-text${editMode ? ' editable' : ''}`}
              contentEditable={editMode}
              suppressContentEditableWarning
              onBlur={handleTitleBlur}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); titleRef.current?.blur(); } }}
              onClick={(e) => editMode && e.stopPropagation()}
            >
              {category.title.toUpperCase()}
            </div>
          </div>

          <span className="card-pct" id={`pe-${category.id}`}>{pct}%</span>

          <div className="card-edit-actions" onClick={(e) => e.stopPropagation()}>
            <div className="cab m" onClick={() => moveCategory(category.id, -1)}>▲</div>
            <div className="cab m" onClick={() => moveCategory(category.id, 1)}>▼</div>
            <div ref={colorBtnRef} className="cab c" onClick={openColorPicker}>🎨</div>
            <div className="cab d" onClick={handleDelete}>✕</div>
          </div>

          <motion.span
            className="card-chevron"
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >▼</motion.span>
        </div>

        {/* Progress bar */}
        <div className="card-progress-bar">
          <motion.div
            className="card-progress-fill"
            id={`f-${category.id}`}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            style={{ background: col, boxShadow: `0 0 6px ${col}` }}
          />
        </div>

        {/* Body */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              className="card-body"
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div className="card-body-inner" id={`bi-${category.id}`}>
                {category.sections?.map((sec, si) => (
                  <SectionGroup
                    key={sec.id}
                    section={sec}
                    categoryId={category.id}
                    isFirst={si === 0}
                    onToast={onToast}
                  />
                ))}
                <button className="add-sec-btn" onClick={handleAddSection}>＋ ADD SUBSECTION</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <ColorPicker
        visible={cpVisible}
        position={cpPos}
        currentColor={category.color}
        onSelect={handleColorSelect}
        onClose={() => setCpVisible(false)}
      />
    </>
  );
}
