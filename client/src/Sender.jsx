import { useEffect, useState } from "react"

function Sender() {
    const [socket,setSocket] = useState(null);
    useEffect(()=>{
        const socket = new WebSocket('ws://localhost:8080');
        socket.onopen = () => {
            socket.send(JSON.stringify({type:'sender'}))
        }
        setSocket(socket);
    },[])

    const sendVideo = async()=> {
        if(!socket) return;
        const pc = new RTCPeerConnection();

        pc.onnegotiationneeded = async()=>{

            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket?.send(JSON.stringify({type:'create-offer', sdp:pc.localDescription}))
        }

        pc.onicecandidate = (event) => {
            if(event.candidate) {
                socket?.send(JSON.stringify({type:'ice-candidate', candidate:event.candidate}))
            }
        }


        socket.onmessage = async(event) => {
            const data = JSON.parse(event.data);
            if(data.type === 'answer'){
                pc.setRemoteDescription(data.sdp);
            }else if(data.type === 'candidate'){
                pc.addIceCandidate(data.candidate)
            }
        }
        const stream = await navigator.mediaDevices.getUserMedia({video:true,audio:false});
        pc.addTrack(stream.getVideoTracks()[0],stream) 
        
    }
  return (
    <div className='h-screen bg-slate-900 flex justify-center items-center'>
        <button 
        onClick={sendVideo}
        className='text-white p-4 bg-black rounded-md px-6 hover:bg-slate-700'>
    Send video
        </button>
    </div>
  )
}

export default Sender