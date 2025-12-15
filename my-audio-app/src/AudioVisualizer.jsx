import React, { useEffect, useRef, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Mic, MicOff } from "lucide-react";
import { VoicePoweredOrb } from "@/components/ui/voice-powered-orb";
import InitiateButton from './InitiateButton';

const AudioVisualizer = () => {
  // Speech & WebSocket Refs
  const recognitionRef = useRef(null);
  const socketRef = useRef(null);
  const isListeningRef = useRef(false); // Track listening state for callbacks
  const mediaRecorderRef = useRef(null);
  const audioStreamRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState('IDLE'); // IDLE, CONNECTING, LIVE, ERROR

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const initializeWebSocket = () => {
    if (socketRef.current?.readyState === WebSocket.OPEN) return;

    console.log("Attempting WebSocket Connection...");
    setStatus('CONNECTING_SERVER');
    socketRef.current = new WebSocket('ws://localhost:8080/transcription');

    socketRef.current.onopen = () => {
      console.log('✅ Connected to WebSocket');
      setStatus('LIVE');
    };

    socketRef.current.onmessage = (event) => {
      console.log("📩 Received from server:", event.data);
      setMessages(prev => [...prev, { role: 'system', content: event.data, timestamp: new Date().toLocaleTimeString() }]);
    };

    socketRef.current.onerror = (error) => {
      console.error("❌ WebSocket Error:", error);
      setStatus('ERROR_CONNECTION');
    };

    socketRef.current.onclose = (event) => {
      console.log("⚠️ WebSocket Closed:", event.reason);
      if (isListeningRef.current) setStatus('DISCONNECTED');
    };
  };

  const initializeMediaRecorder = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      audioStreamRef.current = stream;

      // Use efficient codec if supported
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      console.log("🎙️ Initializing MediaRecorder with mimeType:", mimeType);

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.onstart = () => {
        console.log("🎙️ MediaRecorder Started");
      };

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && socketRef.current?.readyState === WebSocket.OPEN) {
          socketRef.current.send(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        console.log("mic stopped");
      };

      // Send chunks every 100ms for lower latency
      mediaRecorder.start(100);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or error occurred.");
      stopAudio();
    }
  };

  const startAudio = async () => {
    if (isListening) return;

    try {
      setIsListening(true);
      isListeningRef.current = true;

      // 1. Initialize WebSocket
      initializeWebSocket();

      // 2. Initialize Audio Stream and Recorder
      await initializeMediaRecorder();

    } catch (err) {
      console.error('Error in startAudio:', err);
      setStatus('ERROR_INIT');
      stopAudio();
    }
  };

  const stopAudio = () => {
    console.log("🛑 Stopping System");
    setIsListening(false);
    isListeningRef.current = false;
    setStatus('IDLE');

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    // Stop all audio tracks to release microphone
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
    }

    if (socketRef.current) {
      socketRef.current.close();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-4 md:p-8">
      <div className="absolute top-4 right-4 z-50 transform scale-[0.6] origin-top-right opacity-80 hover:opacity-100 transition-opacity">
        <InitiateButton
          isListening={false}
          isConnected={status === 'LIVE'}
          label="OFFLINE"
          subLabel="ONLINE"
          onClick={() => { }} // Read-only
        />
      </div>

      {/* Main Card Wrapper */}
      <div className="relative flex flex-col lg:flex-row items-start gap-12 p-8 bg-[#0a0a0a]/80 border border-white/10 rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] w-full max-w-7xl backdrop-blur-xl">

        {/* Left Column: Orb & Controls */}
        <div className="flex flex-col items-center gap-8 w-full lg:w-1/2">
          <div className="w-full aspect-square max-w-[500px] relative rounded-full overflow-hidden shadow-[0_0_50px_rgba(100,0,255,0.2)] bg-black/50 border border-white/10">
            <VoicePoweredOrb
              enableVoiceControl={isListening}
              voiceSensitivity={1.8}
              hue={0}
              className="w-full h-full"
            />
          </div>

          <div className="flex flex-col items-center gap-4 z-10 w-full max-w-md">
            <Button
              onClick={isListening ? stopAudio : startAudio}
              className={`w-full py-6 font-bold text-lg transition-all duration-300 border-2 rounded-xl flex items-center justify-center gap-3 ${isListening
                ? 'bg-transparent border-red-500 text-red-500 hover:bg-red-500/10 shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:text-red-400'
                : 'bg-transparent border-white text-white hover:bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.15)]'
                }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-6 h-6 text-red-500" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="w-6 h-6 text-white" />
                  Start Recording
                </>
              )}
            </Button>

            <p className="text-gray-400 text-center text-sm font-light tracking-wide">
              Click above to initialize voice command sequence.
            </p>
          </div>
        </div>

        {/* Right Column: Terminal Output */}
        <div className="flex-1 w-full lg:h-[700px] h-[500px] bg-black/60 border border-white/10 rounded-2xl p-6 flex flex-col shadow-inner relative overflow-hidden">
          {/* Decorative Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
              <h2 className="text-lg font-mono text-cyan-400 tracking-[0.2em]">SPEACH TO TEXT-OUTPUT</h2>
            </div>
            <div className="font-mono text-xs text-white/30">V.2.0.4</div>
          </div>

          {/* Content: Conversation Log */}
          <div className="flex-1 overflow-y-auto space-y-4 font-mono text-sm custom-scrollbar pr-2 scroll-smooth">
            {messages.length === 0 ? (
              <div className="text-white/20 italic text-center mt-20">
                System Ready. Awaiting Audio Input...
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`flex items-center gap-2 mb-1 opacity-50 text-[10px] uppercase tracking-wider ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <span className={msg.role === 'user' ? 'text-cyan-400' : 'text-green-400'}>
                      {msg.role === 'user' ? 'USER_INPUT' : 'SYSTEM_RESPONSE'}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <div className={`max-w-[80%] p-3 rounded-lg border ${msg.role === 'user'
                    ? 'bg-cyan-950/30 border-cyan-500/20 text-cyan-100 rounded-tr-none'
                    : 'bg-green-950/30 border-green-500/20 text-green-100 rounded-tl-none'
                    }`}>
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {msg.role === 'user' ? '> ' : ''}{msg.content}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div id="messages-end" />
          </div>

          {/* Footer */}
          <div className="border-t border-white/5 pt-4 mt-auto flex justify-between items-center text-[10px] uppercase tracking-widest text-white/20 font-mono">
            <div>Stream Latency: &lt;50ms</div>
            <div>Secure Channel</div>
          </div>
        </div>

      </div>
    </div>
  );
};


export default AudioVisualizer;
