import React, { useRef, useEffect } from 'react';

function Receiver() {
  const videoRef = useRef(null);

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8080');
    const pc = new RTCPeerConnection();

    socket.onopen = () => {
      socket.send(JSON.stringify({ type: 'reciever' }));
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.send(JSON.stringify({ type: 'ice-candidate', candidate: event.candidate }));
      }
    };

    pc.ontrack = (event) => {
      if (videoRef.current) {
        videoRef.current.srcObject = event.streams[0];
      }
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);

      if (message.type === 'offer') {
        await pc.setRemoteDescription(message.sdp);

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.send(JSON.stringify({ type: 'create-answer', sdp: pc.localDescription }));
      } else if (message.type === 'candidate') {
        await pc.addIceCandidate(message.candidate);
      }
    };
  }, []);

  return (
    <>
      <div>Receiver</div>
      <video ref={videoRef} autoPlay playsInline muted></video>
    </>
  );
}

export default Receiver;
