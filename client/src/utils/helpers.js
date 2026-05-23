// utils/helpers.js

export const COLORS = {
  cyan: '#00f5ff',
  green: '#00ff88',
  pink: '#ff0090',
  purple: '#bf00ff',
  orange: '#ff6600',
  yellow: '#ffe600',
  red: '#ff3355',
  blue: '#0088ff',
};

export const COLOR_KEYS = Object.keys(COLORS);

export const EMOJIS = [
  '🔐','☁️','📱','🖥️','🌐','💬','🎬','⚙️','🏗️','🛡️','💀','🤖',
  '🔑','📡','🗄️','🔒','🌍','📊','🎵','📰','🗂️','💡','🔧','🚀',
  '⚡','🧠','📦','🏠','🔬','🎯','🌱','🔭',
];

/**
 * Calculate progress for a single category.
 */
export function calcCategoryProgress(category) {
  let total = 0;
  let done = 0;
  category.sections?.forEach((s) => {
    s.items?.forEach((item) => {
      total++;
      if (item.isChecked) done++;
    });
  });
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

/**
 * Calculate global progress across all categories.
 */
export function calcGlobalProgress(categories) {
  let total = 0;
  let done = 0;
  categories.forEach((c) => {
    const p = calcCategoryProgress(c);
    total += p.total;
    done += p.done;
  });
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

/**
 * Get the hex color value for a color name.
 */
export function getColor(name) {
  return COLORS[name] || COLORS.cyan;
}
