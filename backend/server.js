const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const globalError = require('./utils/globalError');
const connectDB = require('./config/config');
require('dotenv').config();

const app = express();

connectDB();

app.use(express.json());
app.use(cors());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api', require('./routes/tracking'));

app.get('/', (req, res) => {
    res.send('BLearner API is running...');
});

app.use(globalError);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
