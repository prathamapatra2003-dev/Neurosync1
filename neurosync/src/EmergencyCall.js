import React, { useRef, useState } from "react";

export default function EmergencyCall() {

const localVideo = useRef(null);

const remoteVideo = useRef(null);

const peerRef = useRef(null);

const [offer, setOffer] = useState("");

const [answer, setAnswer] = useState("");

const startCamera = async () => {

const stream = await navigator.mediaDevices.getUserMedia({

  video: true,

  audio: true

});



localVideo.current.srcObject = stream;



const peer = new RTCPeerConnection();

stream.getTracks().forEach(track => peer.addTrack(track, stream));



peer.ontrack = event => {

  remoteVideo.current.srcObject = event.streams[0];

};



peerRef.current = peer;

};

const createOffer = async () => {

const offer = await peerRef.current.createOffer();

await peerRef.current.setLocalDescription(offer);

setOffer(JSON.stringify(offer));

};

const createAnswer = async () => {

const remoteOffer = JSON.parse(offer);

await peerRef.current.setRemoteDescription(remoteOffer);



const answer = await peerRef.current.createAnswer();

await peerRef.current.setLocalDescription(answer);



setAnswer(JSON.stringify(answer));

};

const acceptAnswer = async () => {

const remoteAnswer = JSON.parse(answer);

await peerRef.current.setRemoteDescription(remoteAnswer);

};

return (

<div style={{ padding: "20px" }}>

  <h1>🚨 Emergency Video Call</h1>



  <button onClick={startCamera}>Start Camera</button>

  <button onClick={createOffer}>Create Offer</button>

  <button onClick={createAnswer}>Create Answer</button>

  <button onClick={acceptAnswer}>Accept Answer</button>



  <textarea

    rows="6"

    value={offer}

    onChange={(e) => setOffer(e.target.value)}

    placeholder="Offer"

    style={{ width: "100%", marginTop: "10px" }}

  />



  <textarea

    rows="6"

    value={answer}

    onChange={(e) => setAnswer(e.target.value)}

    placeholder="Answer"

    style={{ width: "100%", marginTop: "10px" }}

  />



  <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>

    <video ref={localVideo} autoPlay muted width="300" />

    <video ref={remoteVideo} autoPlay width="300" />

  </div>

</div>

);

}