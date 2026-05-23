const db = require('../config/db');

/**
 * POST /api/sections
 * Body: { categoryId, title }
 */
async function create(req, res, next) {
  try {
    const { categoryId, title } = req.body;
    if (!categoryId || !title) return res.status(400).json({ error: 'categoryId and title are required' });

    const orderRes = await db.query(
      'SELECT COALESCE(MAX(order_index), -1) + 1 AS next FROM sections WHERE category_id = $1',
      [categoryId]
    );
    const orderIndex = orderRes.rows[0].next;

    const result = await db.query(
      'INSERT INTO sections (category_id, title, order_index) VALUES ($1,$2,$3) RETURNING id, category_id, title, order_index',
      [categoryId, title, orderIndex]
    );
    const s = result.rows[0];
    res.status(201).json({ id: s.id, categoryId: s.category_id, title: s.title, orderIndex: s.order_index, items: [] });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/sections/:id
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const result = await db.query(
      'UPDATE sections SET title = $1 WHERE id = $2 RETURNING id, category_id, title, order_index',
      [title, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Section not found' });
    const s = result.rows[0];
    res.json({ id: s.id, categoryId: s.category_id, title: s.title, orderIndex: s.order_index });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/sections/:id
 */
async function remove(req, res, next) {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM sections WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Section not found' });
    res.json({ message: 'Section deleted' });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/sections/reorder
 * Body: { categoryId, orderedIds: [id, id, ...] }
 */
async function reorder(req, res, next) {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) return res.status(400).json({ error: 'orderedIds array required' });

    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < orderedIds.length; i++) {
        await client.query('UPDATE sections SET order_index = $1 WHERE id = $2', [i, orderedIds[i]]);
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

module.exports = { create, update, remove, reorder };
