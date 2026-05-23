const db = require('../config/db');

/**
 * POST /api/items
 * Body: { sectionId, label }
 */
async function create(req, res, next) {
  try {
    const { sectionId, label } = req.body;
    if (!sectionId || !label) return res.status(400).json({ error: 'sectionId and label are required' });

    const orderRes = await db.query(
      'SELECT COALESCE(MAX(order_index), -1) + 1 AS next FROM items WHERE section_id = $1',
      [sectionId]
    );
    const orderIndex = orderRes.rows[0].next;

    const result = await db.query(
      'INSERT INTO items (section_id, label, order_index) VALUES ($1,$2,$3) RETURNING id, section_id, label, is_checked, order_index',
      [sectionId, label, orderIndex]
    );
    const item = result.rows[0];
    res.status(201).json({
      id: item.id,
      sectionId: item.section_id,
      label: item.label,
      isChecked: item.is_checked,
      orderIndex: item.order_index,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/items/:id
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { label } = req.body;
    if (!label) return res.status(400).json({ error: 'Label is required' });

    const result = await db.query(
      'UPDATE items SET label = $1 WHERE id = $2 RETURNING id, section_id, label, is_checked, order_index',
      [label, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Item not found' });
    const item = result.rows[0];
    res.json({ id: item.id, sectionId: item.section_id, label: item.label, isChecked: item.is_checked, orderIndex: item.order_index });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/items/:id
 */
async function remove(req, res, next) {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM items WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Item not found' });
    res.json({ message: 'Item deleted' });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/items/:id/toggle
 */
async function toggle(req, res, next) {
  try {
    const { id } = req.params;
    const result = await db.query(
      'UPDATE items SET is_checked = NOT is_checked WHERE id = $1 RETURNING id, is_checked',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Item not found' });
    res.json({ id: result.rows[0].id, isChecked: result.rows[0].is_checked });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/items/reorder
 * Body: { orderedIds: [id, id, ...] }
 */
async function reorder(req, res, next) {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) return res.status(400).json({ error: 'orderedIds array required' });

    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < orderedIds.length; i++) {
        await client.query('UPDATE items SET order_index = $1 WHERE id = $2', [i, orderedIds[i]]);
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

module.exports = { create, update, remove, toggle, reorder };
