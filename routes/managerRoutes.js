const express = require('express');
const { 
    createState,
    createCenter,
    assignStateAdmin,
    assignCenterAdmin,
    editStateName,
    editCenterName
} = require('../controllers/managerController');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

// State management routes
router.post('/state/create', verifyToken, createState);
router.put('/state/assign-admin', verifyToken, assignStateAdmin);
router.put('/edit-state-name', verifyToken, editStateName);

// Center management routes
router.post('/center/create', verifyToken, createCenter);
router.put('/center/assign-admin', verifyToken, assignCenterAdmin);
router.put('/edit-center-name', verifyToken, editCenterName);

module.exports = router;