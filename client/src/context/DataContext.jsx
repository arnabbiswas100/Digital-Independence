// context/DataContext.jsx
import { createContext, useContext, useState, useCallback } from 'react';
import * as catApi from '../api/categories';
import * as secApi from '../api/sections';
import * as itemApi from '../api/items';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await catApi.getCategories();
      setCategories(data);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Categories ────────────────────────────────────────────────────────────
  const addCategory = useCallback(async (payload) => {
    const newCat = await catApi.createCategory(payload);
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  }, []);

  const updateCategory = useCallback(async (id, payload) => {
    const updated = await catApi.updateCategory(id, payload);
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  }, []);

  const removeCategory = useCallback(async (id) => {
    await catApi.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const moveCategory = useCallback(async (id, direction) => {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      const newIdx = idx + direction;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
      catApi.reorderCategories(next.map((c) => c.id)).catch(console.error);
      return next;
    });
  }, []);

  // ── Sections ──────────────────────────────────────────────────────────────
  const addSection = useCallback(async (categoryId, title) => {
    const newSec = await secApi.createSection({ categoryId, title });
    setCategories((prev) =>
      prev.map((c) => c.id === categoryId ? { ...c, sections: [...c.sections, newSec] } : c)
    );
    return newSec;
  }, []);

  const updateSection = useCallback(async (categoryId, sectionId, title) => {
    await secApi.updateSection(sectionId, { title });
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? { ...c, sections: c.sections.map((s) => s.id === sectionId ? { ...s, title } : s) }
          : c
      )
    );
  }, []);

  const removeSection = useCallback(async (categoryId, sectionId) => {
    await secApi.deleteSection(sectionId);
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId ? { ...c, sections: c.sections.filter((s) => s.id !== sectionId) } : c
      )
    );
  }, []);

  const moveSection = useCallback(async (categoryId, sectionId, direction) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId) return c;
        const secs = [...c.sections];
        const idx = secs.findIndex((s) => s.id === sectionId);
        const newIdx = idx + direction;
        if (newIdx < 0 || newIdx >= secs.length) return c;
        [secs[idx], secs[newIdx]] = [secs[newIdx], secs[idx]];
        secApi.reorderSections(secs.map((s) => s.id)).catch(console.error);
        return { ...c, sections: secs };
      })
    );
  }, []);

  // ── Items ─────────────────────────────────────────────────────────────────
  const addItem = useCallback(async (categoryId, sectionId, label) => {
    const newItem = await itemApi.createItem({ sectionId, label });
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              sections: c.sections.map((s) =>
                s.id === sectionId ? { ...s, items: [...s.items, newItem] } : s
              ),
            }
          : c
      )
    );
    return newItem;
  }, []);

  const updateItem = useCallback(async (categoryId, sectionId, itemId, label) => {
    await itemApi.updateItem(itemId, { label });
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              sections: c.sections.map((s) =>
                s.id === sectionId
                  ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, label } : i)) }
                  : s
              ),
            }
          : c
      )
    );
  }, []);

  const removeItem = useCallback(async (categoryId, sectionId, itemId) => {
    await itemApi.deleteItem(itemId);
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              sections: c.sections.map((s) =>
                s.id === sectionId ? { ...s, items: s.items.filter((i) => i.id !== itemId) } : s
              ),
            }
          : c
      )
    );
  }, []);

  const toggleItem = useCallback(async (categoryId, sectionId, itemId) => {
    const result = await itemApi.toggleItem(itemId);
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              sections: c.sections.map((s) =>
                s.id === sectionId
                  ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, isChecked: result.isChecked } : i)) }
                  : s
              ),
            }
          : c
      )
    );
    return result;
  }, []);

  const moveItem = useCallback(async (categoryId, sectionId, itemId, direction) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId) return c;
        return {
          ...c,
          sections: c.sections.map((s) => {
            if (s.id !== sectionId) return s;
            const items = [...s.items];
            const idx = items.findIndex((i) => i.id === itemId);
            const newIdx = idx + direction;
            if (newIdx < 0 || newIdx >= items.length) return s;
            [items[idx], items[newIdx]] = [items[newIdx], items[idx]];
            itemApi.reorderItems(items.map((i) => i.id)).catch(console.error);
            return { ...s, items };
          }),
        };
      })
    );
  }, []);

  return (
    <DataContext.Provider
      value={{
        categories, loading, editMode, setEditMode, loadCategories,
        addCategory, updateCategory, removeCategory, moveCategory,
        addSection, updateSection, removeSection, moveSection,
        addItem, updateItem, removeItem, toggleItem, moveItem,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useDataContext() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useDataContext must be used within DataProvider');
  return ctx;
}
