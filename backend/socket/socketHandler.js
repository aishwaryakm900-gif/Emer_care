const { Server } = require('socket.io');

let io;

module.exports = {
    init: (httpServer) => {
        io = new Server(httpServer, {
            cors: {
                origin: '*', // For development
                methods: ['GET', 'POST']
            }
        });
        
        io.on('connection', (socket) => {
            console.log(`Client connected: ${socket.id}`);
            
            socket.on('disconnect', () => {
                console.log(`Client disconnected: ${socket.id}`);
            });

            // A user can join a room based on their precise location block,
            // or we could store socket ID -> user ID mappings in Redis/Memory 
            // for targeted emit. For now, it handles connections and disconnections.
        });
        
        return io;
    },
    getIo: () => {
        if (!io) {
            throw new Error("Socket.io not initialized!");
        }
        return io;
    }
};
