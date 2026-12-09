const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

io.on("connection", function(socket) {

    socket.on("controller-input", function(input) {

        input = input || {};

        const safeInput = {
            x: Math.max(-1, Math.min(1, Number(input.x) || 0)),
            jump: Boolean(input.jump),
            action: Boolean(input.action)
        };

        socket.broadcast.emit("controller-input", safeInput);
    });

});

const PORT = 3000;

server.listen(PORT, "0.0.0.0", function() {
    console.log("Game server running on http://localhost:3000");
    console.log("Open your phone controller using your laptop IP.");
});