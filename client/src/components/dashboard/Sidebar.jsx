// components/dashboard/Sidebar.jsx
import { motion } from 'framer-motion';
import { useData } from '../../hooks/useData';
import { calcCategoryProgress } from '../../utils/helpers';

export default function Sidebar({ isOpen, onClose, onNavClick, onAddCategory }) {
  const { categories, editMode } = useData();

  return (
    <aside className={`site-sidebar${isOpen ? ' open' : ''}`} id="sidebar">
      <div className="sidebar-label">Navigation</div>
      <nav id="navlist">
        {categories.map((cat, i) => {
          const { done, total } = calcCategoryProgress(cat);
          return (
            <motion.div
              key={cat.id}
              className="nav-item"
              id={`nv-${cat.id}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => { onNavClick(cat.id); onClose(); }}
              whileHover={{ x: 3 }}
            >
              <span className="nav-icon">{cat.icon}</span>
              <span className="nav-text">{cat.title}</span>
              <span className="nav-badge" id={`nb-${cat.id}`}>{done}/{total}</span>
            </motion.div>
          );
        })}
      </nav>

      {editMode && (
        <motion.button
          className="add-cat-btn"
          onClick={onAddCategory}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileHover={{ x: 3 }}
        >
          ＋ ADD CATEGORY
        </motion.button>
      )}
    </aside>
  );
}
