const express = require('express');
const http = require('http');
const dotenv = require('dotenv');
const cors = require('cors');
const socketHandler = require('./socket/socketHandler');

// Load env vars
dotenv.config();

const app = express();
const server = http.createServer(app);

// Init socket.io
socketHandler.init(server);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/alerts', require('./routes/alertRoutes'));

// Basic health check
app.get('/', (req, res) => {
    res.send('SOS API is running purely in memory...');
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
