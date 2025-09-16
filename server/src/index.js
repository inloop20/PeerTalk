const { WebSocketServer } = require("ws");

const wss = new WebSocketServer({ port: 8080 });

let senderSocket = null;
let recieverSocket = null;

wss.on("connection", (ws) => {
  ws.on("error", console.error);
  ws.on("message", (data) => {
    const message = JSON.parse(data);

    if (message.type === "sender") {
      senderSocket = ws;
    } else if (message.type === "reciever") {
      recieverSocket = ws;
    } else if (message.type === "create-offer") {
      recieverSocket?.send(JSON.stringify({ type: "offer", sdp: message.sdp }));
    } else if (message.type === "create-answer") {
      senderSocket?.send(JSON.stringify({ type: "answer", sdp: message.sdp }));
    } else if (message.type === "ice-candidate") {
      if (ws === recieverSocket) {
        senderSocket?.send(
          JSON.stringify({ type: "candidate", candidate: message.candidate })
        );
      } else if (ws === senderSocket) {
        recieverSocket?.send(
          JSON.stringify({ type: "candidate", candidate: message.candidate })
        );
      }
    }
  });
});
