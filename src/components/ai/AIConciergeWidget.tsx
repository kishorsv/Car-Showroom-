import React, { useState, useRef, useEffect } from "react";
import { VehicleModel } from "../../types";

interface Message {
  role: "user" | "assistant";
  content: string;
  time: string;
}

interface AIConciergeWidgetProps {
  currentVehicle?: VehicleModel;
  onNavigateTab?: (tab: string) => void;
}

export const AIConciergeWidget: React.FC<AIConciergeWidgetProps> = ({
  currentVehicle,
  onNavigateTab,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Greetings. I am Aqenix AI Concierge, your 24/7 personal luxury automotive advisor. How may I assist your journey today?",
      time: "Just now",
    },
  ]);
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [enableSpeechAudio, setEnableSpeechAudio] = useState<boolean>(true);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Voice speech synthesis
  const speakResponse = (text: string) => {
    if (!enableSpeechAudio) return;
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn("Speech synthesis error", e);
    }
  };

  // Handle send message
  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMsg: Message = {
      role: "user",
      content: inputValue,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          currentVehicle: currentVehicle ? currentVehicle.name : "Aqenix Motors Flagships",
        }),
      });

      const data = await res.json();
      const replyText = data.reply || "I am at your service to discuss specifications, test drives, or bespoke customization.";

      const assistantMsg: Message = {
        role: "assistant",
        content: replyText,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      speakResponse(replyText);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I apologize for the momentary connection delay. Please allow me to assist with your query.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle voice recognition
  const toggleVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    if (!isListening) {
      setIsListening(true);
      recognition.start();
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    } else {
      setIsListening(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Concierge Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center space-x-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 px-5 py-3.5 rounded-full shadow-2xl border border-cyan-300/40 transition transform hover:scale-105 active:scale-95"
        >
          <div className="relative">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-ping absolute -top-0.5 -right-0.5" />
            <svg className="w-5 h-5 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <span className="text-xs font-black uppercase tracking-wider">AQENIX AI CONCIERGE</span>
        </button>
      )}

      {/* Concierge Chat Drawer */}
      {isOpen && (
        <div className="w-[360px] md:w-[420px] h-[540px] bg-slate-950/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in text-slate-100">
          {/* Header */}
          <div className="bg-black/40 p-4 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 font-extrabold text-xs">
                AI
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Aqenix AI Concierge</h4>
                <p className="text-[10px] text-cyan-300 font-mono">● 24/7 Active Assistant</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setEnableSpeechAudio(!enableSpeechAudio)}
                title="Toggle Voice Readout"
                className={`p-1.5 rounded-lg text-xs ${enableSpeechAudio ? "text-amber-300" : "text-white/40"}`}
              >
                🔊
              </button>
              <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white p-1">
                ✕
              </button>
            </div>
          </div>

          {/* Messages Thread */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl ${
                    m.role === "user"
                      ? "bg-cyan-500 text-slate-950 font-semibold rounded-tr-none shadow-md shadow-cyan-500/10"
                      : "bg-black/40 backdrop-blur-md border border-white/10 text-white/90 rounded-tl-none leading-relaxed"
                  }`}
                >
                  {m.content}
                </div>
                <span className="text-[9px] text-white/40 mt-1 px-1 font-mono">{m.time}</span>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center space-x-2 text-white/60 text-xs italic">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Concierge is formulating response...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-3 bg-black/40 border-t border-white/10 flex items-center space-x-2">
            <button
              onClick={toggleVoiceInput}
              className={`p-2.5 rounded-xl border transition ${
                isListening ? "bg-cyan-500 border-cyan-400 text-slate-950 animate-pulse" : "bg-white/5 border-white/10 text-white/60"
              }`}
            >
              🎤
            </button>

            <input
              type="text"
              placeholder="Ask about specs, test drives, finance..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="flex-1 px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-cyan-400"
            />

            <button
              onClick={handleSend}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase shadow-md shadow-cyan-500/20 transition"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
