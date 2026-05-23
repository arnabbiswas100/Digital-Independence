const express = require('express');
const router = express.Router();
const { verifyAccessToken } = require('../middleware/auth');
const ctrl = require('../controllers/categoryController');

router.use(verifyAccessToken);

router.get('/', ctrl.getAll);
router.post('/', ctrl.create);
router.patch('/reorder', ctrl.reorder);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
