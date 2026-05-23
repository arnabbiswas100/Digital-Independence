// components/dashboard/SectionGroup.jsx
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../../hooks/useData';
import ItemRow from './ItemRow';

export default function SectionGroup({ section, categoryId, isFirst, onToast }) {
  const [open, setOpen] = useState(isFirst);
  const { addItem, updateSection, removeSection, moveSection, editMode } = useData();
  const titleRef = useRef(null);

  const handleTitleBlur = async () => {
    if (!editMode) return;
    const newTitle = titleRef.current?.textContent?.trim();
    if (newTitle && newTitle !== section.title) {
      try { await updateSection(categoryId, section.id, newTitle); }
      catch { if (titleRef.current) titleRef.current.textContent = section.title; }
    } else if (!newTitle && titleRef.current) {
      titleRef.current.textContent = section.title;
    }
  };

  const handleAddItem = async () => {
    try {
      await addItem(categoryId, section.id, 'New Item');
      onToast('+ Item added');
    } catch { onToast('⚠ Error adding item'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this section and all its items?')) return;
    await removeSection(categoryId, section.id);
    onToast('🗑 Section deleted');
  };

  return (
    <div className="section-group" id={`sg-${section.id}`}>
      <div
        className={`section-hdr${open ? ' open' : ''}`}
        id={`sh-${section.id}`}
        onClick={() => !editMode && setOpen((v) => !v)}
      >
        <div
          ref={titleRef}
          className={`section-title${editMode ? ' editable' : ''}`}
          contentEditable={editMode}
          suppressContentEditableWarning
          onBlur={handleTitleBlur}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); titleRef.current?.blur(); } }}
          onClick={(e) => editMode && e.stopPropagation()}
        >
          {section.title}
        </div>

        <div className="section-edit-btns" onClick={(e) => e.stopPropagation()}>
          <div className="sb m" onClick={() => moveSection(categoryId, section.id, -1)}>▲</div>
          <div className="sb m" onClick={() => moveSection(categoryId, section.id, 1)}>▼</div>
          <div className="sb d" onClick={handleDelete}>✕</div>
        </div>

        <span className="section-chevron">▼</span>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="section-items"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div id={`il-${section.id}`}>
              <AnimatePresence>
                {section.items?.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    categoryId={categoryId}
                    sectionId={section.id}
                    onToast={onToast}
                  />
                ))}
              </AnimatePresence>
            </div>
            <button className="add-item-btn" onClick={handleAddItem}>＋ ADD ITEM</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
