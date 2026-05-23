// pages/DashboardPage.jsx
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../hooks/useData';
import { useToast } from '../hooks/useToast';
import Header from '../components/dashboard/Header';
import Sidebar from '../components/dashboard/Sidebar';
import CategoryCard from '../components/dashboard/CategoryCard';
import AddCategoryModal from '../components/dashboard/AddCategoryModal';
import Toast from '../components/ui/Toast';
import ParticleCanvas from '../components/ui/ParticleCanvas';

export default function DashboardPage() {
  const { categories, loading, loadCategories, editMode } = useData();
  const { toast, showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addCatOpen, setAddCatOpen] = useState(false);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  const scrollToCard = (id) => {
    const el = document.getElementById(`card-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={`layout scanlines${editMode ? ' edit-mode' : ''}`}>
      <ParticleCanvas />

      <Header
        onHamburger={() => setSidebarOpen((v) => !v)}
        sidebarOpen={sidebarOpen}
      />

      <div className="body-area">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="sidebar-overlay show"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNavClick={scrollToCard}
          onAddCategory={() => setAddCatOpen(true)}
        />

        <main className="site-main" id="main">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '60px' }}>
              <div className="loading-spinner" />
            </div>
          ) : (
            <AnimatePresence>
              {categories.map((cat, i) => (
                <CategoryCard
                  key={cat.id}
                  category={cat}
                  index={i}
                  onToast={showToast}
                />
              ))}
            </AnimatePresence>
          )}
        </main>
      </div>

      <AddCategoryModal
        visible={addCatOpen}
        onClose={() => setAddCatOpen(false)}
        onToast={showToast}
      />

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  );
}
