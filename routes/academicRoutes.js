const express = require('express');
const { assignTeacher } = require('../controllers/academicController');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

// Route for assigning a teacher to a center
router.post('/assign-teacher', verifyToken, assignTeacher);

module.exports = router;
