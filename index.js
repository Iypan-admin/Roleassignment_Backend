const express = require('express');
const adminRoutes = require('./routes/adminRoutes');
const managerRoutes = require('./routes/managerRoutes');
const academicRoutes = require('./routes/academicRoutes');
const cors = require('cors');

require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Admin role assignment routes
app.use('/admin', adminRoutes);

// Manager-specific routes
app.use('/manager', managerRoutes);

// Academic role assignment routes
app.use('/academic', academicRoutes);

app.listen(3002, () => {
    console.log('Role Assignment Service running on port 3002');
});
