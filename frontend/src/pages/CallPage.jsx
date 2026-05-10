import { useRef, useState, useEffect } from "react";
import { useSocket } from "../context/SocketContext";
import useAuthUser from "../hooks/useAuthUser";

function CallPage() {
  const { socket } = useSocket();
  const { authUser } = useAuthUser();
  const localVideoEl = useRef(null);
  const remoteVideoEl = useRef(null);
  const [OFFERS, setOFFERS] = useState([]);

  // Use refs to persist these across re-renders
  const pc = useRef(null);
  const localStream = useRef(null);
  const remoteStream = useRef(null);
  const didIOffer = useRef(false);

  const peerConfiguration = {
    iceServers: [
      {
        urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"],
      },
    ],
  };

  const fetchUserMedia = async () => {
    try {
      console.log("[CallPage] requesting user media...");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      console.log("[CallPage] user media obtained");
      localVideoEl.current.srcObject = stream;
      localStream.current = stream;
    } catch (err) {
      console.error("[CallPage] Media Error:", err);
    }
  };

  const createPeerConnection = async (offerObj) => {
    console.log("[CallPage] creating RTCPeerConnection...");
    pc.current = new RTCPeerConnection(peerConfiguration);
    remoteStream.current = new MediaStream();
    remoteVideoEl.current.srcObject = remoteStream.current;

    localStream.current.getTracks().forEach((track) => {
      pc.current.addTrack(track, localStream.current);
      console.log(`[CallPage] added local track kind=${track.kind}`);
    });

    pc.current.addEventListener("icecandidate", (e) => {
      if (e.candidate) {
        console.log("[CallPage] ICE candidate generated", e.candidate);
        socket.emit("sendIceCandidateToSignalingServer", {
          iceCandidate: e.candidate,
          iceUserId: authUser._id,
          didIOffer: didIOffer.current,
        });
      }
    });

    pc.current.addEventListener("track", (e) => {
      console.log("[CallPage] received remote track", e.streams[0]);
      e.streams[0].getTracks().forEach((track) => {
        remoteStream.current.addTrack(track, remoteStream.current);
      });
    });

    if (offerObj) {
      console.log("[CallPage] setting remote description from remote offer");
      await pc.current.setRemoteDescription(offerObj.offer);
    }
  };

  const call = async () => {
    console.log("[CallPage] starting a new call...");
    await fetchUserMedia();
    await createPeerConnection();
    const offer = await pc.current.createOffer();
    console.log("[CallPage] created SDP offer");
    await pc.current.setLocalDescription(offer);
    didIOffer.current = true;
    socket.emit("newOffer", offer);
    console.log("[CallPage] emitted newOffer to signaling server");
  };

  const answerOffer = async (offerObj) => {
    console.log(`[CallPage] answering offer from ${offerObj.offererUserId}`);
    await fetchUserMedia();
    await createPeerConnection(offerObj);
    const answer = await pc.current.createAnswer();
    console.log("[CallPage] created SDP answer");
    await pc.current.setLocalDescription(answer);
    offerObj.answer = answer;
    const offerIceCandidates = await socket.emitWithAck("newAnswer", offerObj);
    console.log("[CallPage] received existing ICE candidates from server", offerIceCandidates.length);
    offerIceCandidates.forEach((c) => {
      console.log("[CallPage] adding remote ICE candidate", c);
      pc.current.addIceCandidate(c);
    });
  };

  // Socket Listeners
  useEffect(() => {
    socket.on("availableOffers", (offers) => {
      console.log("[CallPage] availableOffers received", offers);
      setOFFERS(offers);
    });
    socket.on("newOfferAwaiting", (offers) => {
      console.log("[CallPage] newOfferAwaiting received", offers);
      setOFFERS(offers);
    });
    socket.on("answerResponse", (offerObj) => {
      console.log("[CallPage] answerResponse received", offerObj);
      pc.current.setRemoteDescription(offerObj.answer);
    });
    socket.on("receivedIceCandidateFromServer", (iceCandidate) => {
      console.log("[CallPage] received ICE candidate from server", iceCandidate);
      pc.current?.addIceCandidate(iceCandidate);
    });

    return () => {
      socket.off("availableOffers");
      socket.off("newOfferAwaiting");
      socket.off("answerResponse");
      socket.off("receivedIceCandidateFromServer");
    };
  }, [socket]);

  return (
    <div className="min-h-screen bg-base-200 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center bg-base-100 p-6 rounded-2xl shadow-lg">
          <div>
            <h1 className="text-3xl font-bold text-primary">Streamify Call</h1>
            <p className="text-base-content/60">Logged in as: {authUser?.username}</p>
          </div>
          <button onClick={call} className="btn btn-primary btn-lg shadow-md">
            Start New Call
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Local Video */}
          <div className="card bg-black shadow-xl overflow-hidden relative border-2 border-primary/20">
            <video ref={localVideoEl} autoPlay playsInline muted className="w-full h-[400px] object-cover" />
            <div className="absolute bottom-4 left-4 badge badge-primary gap-2 p-3">
              You (Local)
            </div>
          </div>

          {/* Remote Video */}
          <div className="card bg-black shadow-xl overflow-hidden relative border-2 border-secondary/20">
            <video ref={remoteVideoEl} autoPlay playsInline className="w-full h-[400px] object-cover" />
            <div className="absolute bottom-4 left-4 badge badge-secondary gap-2 p-3">
              Remote Peer
            </div>
          </div>
        </div>

        {/* Incoming Calls Section */}
        {OFFERS.length > 0 && (
          <div className="bg-base-100 p-6 rounded-2xl shadow-inner border border-base-300">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-error"></span>
              </span>
              Incoming Offers
            </h2>
            <div className="flex flex-wrap gap-4">
              {OFFERS.map((offer, idx) => (
                <div key={idx} className="stats shadow bg-base-200 border border-base-300">
                  <div className="stat flex items-center gap-4">
                    <div className="stat-title">From: {offer.offererUserId}</div>
                    <button
                      onClick={() => answerOffer(offer)}
                      className="btn btn-success btn-sm"
                    >
                      Answer Call
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CallPage;