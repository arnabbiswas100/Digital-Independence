const express = require('express');
const router = express.Router();
const { verifyAccessToken } = require('../middleware/auth');
const ctrl = require('../controllers/itemController');

router.use(verifyAccessToken);

router.post('/', ctrl.create);
router.patch('/reorder', ctrl.reorder);
router.patch('/:id/toggle', ctrl.toggle);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
