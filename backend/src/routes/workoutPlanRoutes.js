const express = require('express');
const { protect } = require('../middleware/auth');
const {
  createPlan,
  myPlans,
  getPlan,
  updatePlan,
  deletePlan,
  sharePlan,
} = require('../controllers/workoutPlanController');

const router = express.Router();
router.use(protect);

router.post('/', createPlan);
router.get('/', myPlans);
router.get('/:id', getPlan);
router.put('/:id', updatePlan);
router.delete('/:id', deletePlan);
router.post('/:id/share', sharePlan);

module.exports = router;
