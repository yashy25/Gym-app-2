const express = require('express');
const { protect } = require('../middleware/auth');
const { addEntry, myEntries, deleteEntry, foodSearch } = require('../controllers/calorieController');

const router = express.Router();
router.use(protect);

router.post('/', addEntry);
router.get('/', myEntries);
router.get('/food-search', foodSearch);
router.delete('/:id', deleteEntry);

module.exports = router;
