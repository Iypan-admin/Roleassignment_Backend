const express = require('express');
const {assignManager, assignFinancialPartner, assignAcademicCoordinator } = require('../controllers/adminController');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/assign-manager', verifyToken, assignManager);
router.post('/assign-financial-partner', verifyToken, assignFinancialPartner);
router.post('/assign-academic-coordinator', verifyToken, assignAcademicCoordinator);

module.exports = router;