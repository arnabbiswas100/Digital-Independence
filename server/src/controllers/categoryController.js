const db = require('../config/db');

/**
 * GET /api/categories
 * Returns all categories with nested sections and items for the authenticated user.
 */
async function getAll(req, res, next) {
  try {
    const userId = req.user.sub;

    const catsRes = await db.query(
      'SELECT id, icon, title, color, order_index FROM categories WHERE user_id = $1 ORDER BY order_index ASC',
      [userId]
    );

    if (catsRes.rows.length === 0) {
      return res.json([]);
    }

    const catIds = catsRes.rows.map((c) => c.id);

    const secsRes = await db.query(
      'SELECT id, category_id, title, order_index FROM sections WHERE category_id = ANY($1) ORDER BY order_index ASC',
      [catIds]
    );

    const secIds = secsRes.rows.map((s) => s.id);
    let itemsRows = [];
    if (secIds.length > 0) {
      const itemsRes = await db.query(
        'SELECT id, section_id, label, is_checked, order_index FROM items WHERE section_id = ANY($1) ORDER BY order_index ASC',
        [secIds]
      );
      itemsRows = itemsRes.rows;
    }

    // Nest sections into categories, items into sections
    const itemsBySection = {};
    for (const item of itemsRows) {
      if (!itemsBySection[item.section_id]) itemsBySection[item.section_id] = [];
      itemsBySection[item.section_id].push({
        id: item.id,
        label: item.label,
        isChecked: item.is_checked,
        orderIndex: item.order_index,
      });
    }

    const sectionsByCategory = {};
    for (const sec of secsRes.rows) {
      if (!sectionsByCategory[sec.category_id]) sectionsByCategory[sec.category_id] = [];
      sectionsByCategory[sec.category_id].push({
        id: sec.id,
        title: sec.title,
        orderIndex: sec.order_index,
        items: itemsBySection[sec.id] || [],
      });
    }

    const categories = catsRes.rows.map((cat) => ({
      id: cat.id,
      icon: cat.icon,
      title: cat.title,
      color: cat.color,
      orderIndex: cat.order_index,
      sections: sectionsByCategory[cat.id] || [],
    }));

    res.json(categories);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/categories
 */
async function create(req, res, next) {
  try {
    const userId = req.user.sub;
    const { icon = '🔧', title, color = 'cyan' } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const orderRes = await db.query(
      'SELECT COALESCE(MAX(order_index), -1) + 1 AS next FROM categories WHERE user_id = $1',
      [userId]
    );
    const orderIndex = orderRes.rows[0].next;

    const result = await db.query(
      'INSERT INTO categories (user_id, icon, title, color, order_index) VALUES ($1,$2,$3,$4,$5) RETURNING id, icon, title, color, order_index',
      [userId, icon, title, color, orderIndex]
    );

    const cat = result.rows[0];
    // Create default General section
    const secRes = await db.query(
      'INSERT INTO sections (category_id, title, order_index) VALUES ($1, $2, 0) RETURNING id, title, order_index',
      [cat.id, 'General']
    );

    res.status(201).json({
      id: cat.id,
      icon: cat.icon,
      title: cat.title,
      color: cat.color,
      orderIndex: cat.order_index,
      sections: [{ id: secRes.rows[0].id, title: secRes.rows[0].title, orderIndex: 0, items: [] }],
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/categories/:id
 */
async function update(req, res, next) {
  try {
    const userId = req.user.sub;
    const { id } = req.params;
    const { icon, title, color } = req.body;

    const result = await db.query(
      `UPDATE categories SET
        icon  = COALESCE($1, icon),
        title = COALESCE($2, title),
        color = COALESCE($3, color)
       WHERE id = $4 AND user_id = $5
       RETURNING id, icon, title, color, order_index`,
      [icon, title, color, id, userId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Category not found' });
    const cat = result.rows[0];
    res.json({ id: cat.id, icon: cat.icon, title: cat.title, color: cat.color, orderIndex: cat.order_index });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/categories/:id
 */
async function remove(req, res, next) {
  try {
    const userId = req.user.sub;
    const { id } = req.params;
    const result = await db.query('DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/categories/reorder
 * Body: { orderedIds: [1, 3, 2, ...] }
 */
async function reorder(req, res, next) {
  try {
    const userId = req.user.sub;
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) return res.status(400).json({ error: 'orderedIds array required' });

    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < orderedIds.length; i++) {
        await client.query(
          'UPDATE categories SET order_index = $1 WHERE id = $2 AND user_id = $3',
          [i, orderedIds[i], userId]
        );
      }
      await client.query('COMMIT');
      res.json({ message: 'Reordered' });
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, create, update, remove, reorder };
