import "./App.css";
import React, { useState, useEffect, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import * as faceapi from "face-api.js";
import bg from "./assets/bg-calm.jpg";


// UI Components
const Card = ({ children }) => (
  <div className="card">{children}</div>
);

const Button = ({ children, onClick }) => (
  <button onClick={onClick} style={{ padding: "8px 12px", marginTop: "10px", cursor: "pointer" }}>
    {children}
  </button>
);

// Fake EEG data
const generateWaveData = (stress) => {
  return Array.from({ length: 20 }, (_, i) => ({
    time: i,
    stressWave: Math.sin(i / 2) * (stress / 5) + Math.random() * 2,
    calmWave: Math.cos(i / 2) * ((100 - stress) / 5) + Math.random() * 2
  }));
};

export default function App() {
  const [text, setText] = useState("");
  const [stress, setStress] = useState(30);
  const [mood, setMood] = useState("Calm");
  const [waveData, setWaveData] = useState(generateWaveData(stress));
  const [listening, setListening] = useState(false);
  const [chat, setChat] = useState([]);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);
  const audioRef = useRef(null);
  const videoRef = useRef(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [exerciseText, setExerciseText] = useState("");
  const [breathPhase, setBreathPhase] = useState("");
const [countdown, setCountdown] = useState(0);
const [breathingActive, setBreathingActive] = useState(false);
const pranayamIntervalRef = useRef(null);
const pranayamTimeoutRef = useRef(null);
const [showNotifications, setShowNotifications] = useState(false);
const [showSettings, setShowSettings] = useState(false);
const [showUserMenu, setShowUserMenu] = useState(false);
const [theme, setTheme] = useState("light");
  // Update graph
  useEffect(() => {
    setWaveData(generateWaveData(stress));
  }, [stress]);
   useEffect(() => {
  if (stress > 70) {
    if (!audioRef.current) {
      const audio = new Audio("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
      audio.loop = true; // keep looping
      audio.volume = 0.2;
      audio.play();
      audioRef.current = audio;
    }
  } else {
    // STOP music
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }
}, [stress]);

const stopMusic = () => {
  if (audioRef.current) {
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    audioRef.current = null;
  }
};

  // Auto moving graph
  useEffect(() => {
    const interval = setInterval(() => {
      setWaveData(generateWaveData(stress));
    }, 2000);
    return () => clearInterval(interval);
  }, [stress]);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  // Speech setup
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.lang = "en-US";
      recognitionRef.current = recog;
    }
  }, []);

  // Voice input
  const startListening = () => {
    const recognition = recognitionRef.current;

    if (!recognition) {
      alert("Speech Recognition not supported");
      return;
    }

    setListening(true);
    recognition.start();

    recognition.onresult = (event) => {
      setText(event.results[0][0].transcript);
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
    };
  };

useEffect(() => {
  let stream;

  const startCamera = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: "user"
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Camera error:", error);
      alert("Camera permission denied");
    }
  };

  startCamera();

  return () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };
}, []);

useEffect(() => {
  const loadModels = async () => {
    const MODEL_URL = "/models";

  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);

setModelLoaded(true);  
  };

  loadModels();
}, []);
 
  // Mood analysis
  const analyzeMood = () => {
    const t = text.toLowerCase();

    if (t.includes("panic") || t.includes("anxiety")) {
      setStress(85);
      setMood("Anxious");
    } else if (t.includes("sad") || t.includes("depressed")) {
      setStress(70);
      setMood("Low");
    } else if (t.includes("happy")) {
      setStress(20);
      setMood("Happy");
    } else {
      setStress(50);
      setMood("Neutral");
    }
  };

  // AI Response
  const getAIResponse = () => {
    const t = text.toLowerCase();
    let response = "";
    let extra = "";
    let actions = [];

    if (t.includes("suicide") || t.includes("kill myself") || t.includes("die")) {
      response = "You're not alone 💙 Please talk to someone you trust.";
      extra = "📞 Helpline: 9152987821";
    } 
    else if (t.includes("anxiety") || t.includes("panic")) {
      response = "I understand anxiety 🌿 Let's calm down.";
      extra = "🧘 Breathing | 🎧 Music | 🎮 Game| 🌬️ pranayam ";
      actions = ["breathing", "music", "game", "pranayam"];
    } 
    else if (t.includes("stress")) {
      response = "You're stressed 💆 Let's relax.";
      extra = "🚶 Walk | 🎧 Music | 📵 Break";
      actions = ["walk", "music", "break"];
    } 
    else if (t.includes("tired")) {
      response = "You need rest 😴";
      extra = "🛌 Nap | 🎵 Music";
    } 
    else if (t.includes("sad")) {
      response = "It's okay to feel sad 💙";
      extra = "📞 Talk to someone";
    } 
    else if (t.includes("angry")) {
  response = "I can feel your frustration 😌";
  extra = "🧘 Breathing | 🎵 Calm Music | 🧘 Meditation ";
  actions = ["breathing", "music", "Meditation"];
   }  
    else if (t.includes("happy")) {
      response = "That's great 😊";
    } 
    else {
      response = "Tell me more 🤖";
    }

    setChat(prev => [
      ...prev,
      {
        user: text,
        bot: response + "\n" + extra,
        actions
      }
    ]);

    setText(""); // clear input
  };

  // Brain color
  const getColor = () => {
    if (stress >= 80) return "#ef4444";
    if (stress >= 60) return "#f59e0b";
    if (stress >= 40) return "yellow";
    return "#10b981";
  };

  // Action handler
  const handleAction = (type) => {
    if (type === "walk") alert("🚶 Go for a walk");
    if (type === "music") window.open("https://www.youtube.com/watch?v=2OEL4P1Rz04");
    if (type === "break") alert("📵 Take a break");
    if (type === "breathing") alert("🧘 Inhale 4s, Hold 4s, Exhale 4s");
    if (type === "game") window.open("https://poki.com");
  };
  

const startPranayam = () => {
  setExerciseText(
    "🌬️ Anulom Vilom: Close right nostril, inhale left. Switch and exhale right. Repeat slowly for 2 minutes."
  );

  setStress(20);
  setMood("Balanced");
};
const startMeditation = () => {
  setExerciseText(
    "🧘 Sit comfortably, close your eyes, focus on breath, and gently return attention whenever mind wanders."
  );

  setStress(15);
  setMood("Peaceful");
};

const startGuidedPranayam = () => {
  setBreathingActive(true);
  setStress(20);
  setMood("Relaxed");

  const phases = [
    { name: "🌬️ Inhale", time: 4 },
    { name: "⏸️ Hold", time: 4 },
    { name: "💨 Exhale", time: 4 }
  ];

  let phaseIndex = 0;
  let timeLeft = phases[0].time;

  setBreathPhase(phases[0].name);
  setCountdown(timeLeft);

  pranayamIntervalRef.current = setInterval(() => {
    timeLeft--;

    if (timeLeft > 0) {
      setCountdown(timeLeft);
    } else {
      phaseIndex = (phaseIndex + 1) % phases.length;
      timeLeft = phases[phaseIndex].time;

      setBreathPhase(phases[phaseIndex].name);
      setCountdown(timeLeft);
    }
  }, 1000);

  pranayamTimeoutRef.current = setTimeout(() => {
    stopPranayam();
    setMood("Peaceful");
  }, 60000);
};
const stopPranayam = () => {
  if (pranayamIntervalRef.current) {
    clearInterval(pranayamIntervalRef.current);
    pranayamIntervalRef.current = null;
  }

  if (pranayamTimeoutRef.current) {
    clearTimeout(pranayamTimeoutRef.current);
    pranayamTimeoutRef.current = null;
  }

  setBreathingActive(false);
  setBreathPhase("");
  setCountdown(0);
};
 const detectEmotion = async () => {
  if (!modelLoaded) {
    alert("⏳ Models still loading...");
    return;
  }

  const video = videoRef.current;

  if (!video || video.readyState < 2) {
    alert("📷 Camera still loading...");
    return;
  }

  try {
    const detection = await faceapi
      .detectSingleFace(
        video,
        new faceapi.TinyFaceDetectorOptions({
          inputSize: 416,
          scoreThreshold: 0.3
        })
      )
      .withFaceExpressions();

    if (!detection) {
      alert("😔 No face detected. Sit in front of light.");
      return;
    }

    const expressions = detection.expressions;

    const maxEmotion = Object.keys(expressions).reduce((a, b) =>
      expressions[a] > expressions[b] ? a : b
    );

    setMood(maxEmotion);
    alert("😊 Emotion: " + maxEmotion);

    // Optional stress auto update
    if (maxEmotion === "sad" || maxEmotion === "angry") {
      setStress(80);
    } else if (maxEmotion === "happy") {
      setStress(20);
    } else {
      setStress(40);
    }

  } catch (error) {
    console.error(error);
    alert("Detection failed");
  }
};

  return (
  
  <div 
  className={`app ${theme}`}
  
  style={{
    backgroundImage: `url(${bg})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "100vh"
    
    
   }}
>
  <div className="header">

  <div className="header-left">
    <button className="menu-btn">☰</button>
    <div className="logo"><h2>NeuroSync</h2></div>
  </div>

  <div className="header-right">

    <div className="live-status">
      <span className="status-dot"></span>
      Live<br />Connected
    </div>

    <div className="header-icons">
      <button 
        className="icon-btn"
        onClick={() => setShowNotifications(!showNotifications)}
      >
        🔔
      </button>

      <button 
        className="icon-btn"
        onClick={() => setShowSettings(true)}
      >
        ⚙️
      </button>
    </div>

    <div 
      className="user-profile"
      onClick={() => setShowUserMenu(!showUserMenu)}
    >
      <div className="user-avatar">U</div>
      <span><b>User</b></span>
      <span>▼</span>
    </div>

  </div>
</div>
{/* 🔔 NOTIFICATIONS */}
{showNotifications && (
  <div className="popup">
    <p>No new notifications 🔕</p>
  </div>
)}

{/* ⚙️ SETTINGS PANEL */}
{showSettings && (
  <div className="modal">
    <div className="modal-content">
      <h3>Settings</h3>

      <p>Theme:</p>

      <button onClick={() => setTheme("light")}>
        ☀️ Light Mode
      </button>

      <button onClick={() => setTheme("dark")}>
        🌙 Dark Mode
      </button>

      <br /><br />

      <button onClick={() => alert("Sound settings coming soon")}>
        🔊 Sound
      </button>

      <button onClick={() => setShowSettings(false)}>
        ❌ Close
      </button>
    </div>
  </div>
)}

{/* 👤 USER MENU */}
{showUserMenu && (
  <div className="dropdown">
    <p onClick={() => alert("Profile clicked")}>👤 Profile</p>
    <p onClick={() => alert("Logout clicked")}>🚪 Logout</p>
  </div>
)}

      <Card>
  <h2 style={{ color: "#1e3a8a" }}>Face Emotion Detection 🎥</h2>

  <video
    ref={videoRef}
    autoPlay
    muted
    width="400"
    height="300"
    style={{
      borderRadius: "20px",
      display: "block",
      margin: "auto",
      boxShadow: "0 0 30px rgba(0, 17, 255, 0.3)"
    }}
  />

  <div style={{ textAlign: "center", marginTop: "10px" }}>
    <Button onClick={detectEmotion} disabled={!modelLoaded}>
  <b>📷 Detect Emotion</b>
</Button>
  </div>
</Card>

      {/* Chat UI */}
      <Card>
        <h2 style={{ color: "#1e3a8a" }}>AI Therapist Chat</h2>

        <div style={{ maxHeight: "300px", overflowY: "auto" }}>
          {chat.map((item, index) => (
            <div key={index}>
              
              {/* User */}
              <div style={{ textAlign: "right", margin: "10px" }}>
                <span style={{
                  background: "linear-gradient(135deg, #81d4fa, #64b5f6)",
                  color: "#0d102d",
                  padding: "12px",
                  borderRadius: "16px" }}>
                  {item.user}
                </span>
              </div>

              {/* Bot */}
              <div style={{ textAlign: "left", margin: "10px" }}>
                <div
                style={{background: "rgba(103, 58, 183, 0.25)",
                  border: "1px solid rgba(0,255,255,0.25)",
                  padding: "14px",
                  borderRadius: "18px"
  }}
>
                  <pre style={{ whiteSpace: "pre-wrap" }}>{item.bot}</pre>

                  <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                    {item.actions.map((a, i) => (
                      <button key={i} onClick={() => handleAction(a)}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          ))}
          <div ref={chatEndRef}></div>
        </div>
      </Card>

      {/* Input */}
      <Card>
        <textarea
          placeholder="How are you feeling?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ width: "100%", padding: "10px" }}
        />

        <div
  style={{
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    justifyContent: "center"
  }}
>
          <Button onClick={analyzeMood}><b>Analyze</b></Button>
          <Button onClick={getAIResponse}><b>🤖 Ask AI</b></Button>
          <Button onClick={stopMusic}><b>⏹ Stop Music</b></Button>
          <Button onClick={detectEmotion}><b>📷 Detect Face Mood</b></Button>
           <Button onClick={() => window.open("tel:9152987821")}><b>
          🚨 Emergency Help</b> </Button>
          <Button onClick={startPranayam}><b>🌬️ Pranayam</b></Button>
          <Button onClick={startGuidedPranayam}> <b>🌬️ Guided Pranayam </b></Button>
          <Button onClick={stopPranayam}><b>⏹ Stop</b></Button>
          <Button onClick={startMeditation}><b>🧘 Meditation</b></Button>
          <Button onClick={startListening}>
            {listening ? "Listening..." : <b>"🎤 Speak"</b>}
          </Button>
        </div>
      </Card>

      {/* Brain */}
      <Card>
        <div style={{ textAlign: "center" }}></div>
  <motion.div
   style={{
  width: "160px",
  height: "160px",
  borderRadius: "50%",
  margin: "auto",
  background: "radial-gradient(circle, #c7d2fe, #a5b4fc)",
  boxShadow: "0 0 ${stress * 0.4}px rgba(99,102,241,0.3)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "60px"
}}
    animate={{
      scale: [1, 1.3, 1],
      rotate: [0, 5, -5, 0]
    }}
    transition={{
      repeat: Infinity,
      duration: 4
    }}
  >
    🧠
  </motion.div>

  <p style={{ textAlign: "center"  }}><h3><b>Mood:{mood}</b></h3></p>
  <p style={{ textAlign: "center"  }}><h3><b>Stress:{stress}%</b></h3></p>
</Card>

      {/* Graph */}
      <Card>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={waveData}>
   {/* ✅ GRID (helps visibility) */}
    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />

    {/* ✅ X AXIS */}
    <XAxis
      dataKey="time"
      stroke="#0f172a"  // DARK color
      tick={{ fill: "#0f172a", fontSize: 12 }}
      label={{
        value: "Time (seconds)",
        position: "insideBottom",
        offset: -5,
        fill: "#0f172a"
      }}
    />

    {/* ✅ Y AXIS */}
    <YAxis
      stroke="#0f172a"
      tick={{ fill: "#0f172a", fontSize: 12 }}
      label={{
        value: "Activity",
        angle: -90,
        position: "insideLeft",
        fill: "#05080e"
      }}
    />

    {/* ✅ TOOLTIP */}
    <Tooltip
      contentStyle={{
        background: "#ffffff",
        borderRadius: "8px",
        border: "1px solid #e5e7eb"
      }}
    />

    <Tooltip />
  <Line type="monotone" dataKey="stressWave" stroke="red" />
  <Line type="monotone" dataKey="calmWave" stroke="green" />
</LineChart>
        </ResponsiveContainer>
      </Card>
{exerciseText && (
  <Card>
    <h1><b>🧘 Wellness Exercise</b></h1>
    <p style={{ textAlign: "center", fontSize: "18px" }}>
      {exerciseText}
    </p>

    <motion.div
      style={{
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        background: "cyan",
        margin: "20px auto"
      }}
      animate={{ scale: [1, 1.5, 1] }}
      transition={{ repeat: Infinity, duration: 4 }}
    />
  </Card>
)}
{breathingActive && (
  <Card>
    <h3 style={{ textAlign: "center" }}>🧘 Guided Pranayam</h3>

    <p style={{
      textAlign: "center",
      fontSize: "24px",
      fontWeight: "bold"
    }}>
      {breathPhase}
    </p>

    <p style={{
      textAlign: "center",
      fontSize: "40px",
      marginTop: "10px"
    }}>
      {countdown}
    </p>

    <motion.div
      style={{
        width: "100px",
        height: "100px",
        borderRadius: "50%",
        background: "cyan",
        margin: "20px auto"
      }}
      animate={{
        scale: breathPhase.includes("Inhale")
          ? [1, 1.6]
          : breathPhase.includes("Exhale")
          ? [1.6, 1]
          : [1.3, 1.3]
      }}
      transition={{ duration: 1 }}
    />
  </Card>

)}
      {/* Breathing */}
      {stress >= 70 && (
        <Card>
         <h1> <b>🧘 Breathing Exercise</b></h1>
          <motion.div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              background: "blue",
              margin: "auto"
            }}
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ repeat: Infinity, duration: 4 }}
          />
        </Card>
      )}
      <footer className="footer">

  <div className="social">
    <a href="#"><i className="fa-brands fa-facebook"></i></a>
    <a href="#"><i className="fa-brands fa-linkedin-in"></i></a>
    <a href="#"><i className="fa-brands fa-twitter"></i></a>
    <a href="#"><i className="fa-brands fa-instagram"></i></a>
  </div>

  <ul className="list">
    <li><a href="#">FAQ</a></li>
    <li><a href="#">Services</a></li>
    <li><a href="#">About</a></li>
    <li><a href="#">Contact</a></li>
    <li><a href="#">Privacy</a></li>
  </ul>

  <p className="copyright">
    © 2026 | All Rights Reserved
  </p>

</footer>
    </div>
  );
}










