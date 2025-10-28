// server.js
const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;

// create HTTP server (required by ws)
const server = http.createServer();

// create WebSocket server attached to HTTP server
const wss = new WebSocket.Server({ server });

function broadcast(data, except = null) {
  const payload = typeof data === "string" ? data : JSON.stringify(data);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN && client !== except) {
      client.send(payload);
    }
  }
}

wss.on("connection", (ws) => {
  console.log("Client connected. Total:", wss.clients.size);

  // send welcome notice
  ws.send(JSON.stringify({ type: "notice", text: "Welcome!" }));

  // broadcast join notice
  broadcast({ type: "notice", text: "A user joined the chat." }, ws);

  ws.on("message", (raw) => {
    let text;
    try {
      const parsed = JSON.parse(raw);
      text = parsed.text || JSON.stringify(parsed);
    } catch {
      text = String(raw);
    }
    broadcast({ type: "msg", text });
  });

  ws.on("close", () => {
    console.log("Client disconnected. Total:", wss.clients.size);
    broadcast({ type: "notice", text: "A user left the chat." });
  });

  ws.on("error", (err) => console.error("WebSocket error:", err));
});

// start server
server.listen(PORT, () => {
  console.log(`WebSocket server running on port ${PORT}`);
});
