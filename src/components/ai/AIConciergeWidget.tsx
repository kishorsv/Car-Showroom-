import React, { useState, useRef, useEffect, useCallback } from "react";
import { VehicleModel } from "../../types";

interface Message {
  role: "user" | "assistant";
  content: string;
  time: string;
  isVoiceCommand?: boolean;
}

interface AIConciergeWidgetProps {
  currentVehicle?: VehicleModel;
  allVehicles?: VehicleModel[];
  onNavigateTab?: (tab: string) => void;
  onSelectVehicle?: (vehicle: VehicleModel) => void;
}

export const AIConciergeWidget: React.FC<AIConciergeWidgetProps> = ({
  currentVehicle,
  allVehicles = [],
  onNavigateTab,
  onSelectVehicle,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Greetings. I am Aqenix AI Concierge with Web Speech Voice Control. Speak a command like 'Show 3D Studio', 'Select M3 Sedan', 'Set paint to Isle of Man Green', or 'Start Engine'. How may I assist your journey?",
      time: "Just now",
    },
  ]);
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Web Speech API States
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isContinuousVoice, setIsContinuousVoice] = useState<boolean>(false);
  const [enableSpeechAudio, setEnableSpeechAudio] = useState<boolean>(true);
  const [interimTranscript, setInterimTranscript] = useState<string>("");
  const [speechStatus, setSpeechStatus] = useState<"idle" | "listening" | "processing" | "speaking">("idle");
  const [showVoiceGuide, setShowVoiceGuide] = useState<boolean>(false);
  const [isSupported, setIsSupported] = useState<boolean>(true);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const isContinuousRef = useRef<boolean>(isContinuousVoice);
  const isSpeakingRef = useRef<boolean>(false);

  useEffect(() => {
    isContinuousRef.current = isContinuousVoice;
  }, [isContinuousVoice]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, interimTranscript]);

  // Check Web Speech API availability on mount
  useEffect(() => {
    const hasSpeech = "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
    setIsSupported(hasSpeech);
  }, []);

  // Speech Synthesis (Text-to-Speech)
  const speakResponse = useCallback(
    (text: string, onComplete?: () => void) => {
      if (!enableSpeechAudio) {
        if (onComplete) onComplete();
        return;
      }

      try {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          // Clean markdown/emojis for smoother voice synthesis
          const cleanText = text.replace(/[*_~`#]/g, "").replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "");
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.rate = 1.0;
          utterance.pitch = 1.0;

          // Prefer natural English voices if available
          const voices = window.speechSynthesis.getVoices();
          const preferredVoice = voices.find(
            (v) => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
          );
          if (preferredVoice) utterance.voice = preferredVoice;

          setSpeechStatus("speaking");
          isSpeakingRef.current = true;

          utterance.onend = () => {
            setSpeechStatus("idle");
            isSpeakingRef.current = false;
            if (onComplete) onComplete();
          };

          utterance.onerror = () => {
            setSpeechStatus("idle");
            isSpeakingRef.current = false;
            if (onComplete) onComplete();
          };

          window.speechSynthesis.speak(utterance);
        } else {
          if (onComplete) onComplete();
        }
      } catch (e) {
        console.warn("Speech synthesis error", e);
        setSpeechStatus("idle");
        isSpeakingRef.current = false;
        if (onComplete) onComplete();
      }
    },
    [enableSpeechAudio]
  );

  // Natural Language Intent Processor for Hands-Free Showroom Navigation & Vehicle Configuration
  const processVoiceIntent = useCallback(
    (transcript: string): { handled: boolean; replyText: string } => {
      const lower = transcript.toLowerCase().trim();

      // 1. Navigation Commands
      const navMap: { keywords: string[]; tab: string; name: string }[] = [
        { keywords: ["3d pavilion", "pavilion", "showroom", "home view", "go home"], tab: "showroom", name: "3D Pavilion" },
        { keywords: ["bmw models", "models", "catalogue", "catalog", "show cars", "vehicles", "all models"], tab: "catalogue", name: "BMW Models" },
        { keywords: ["3d studio", "studio", "configurator", "configure", "customize", "build my car", "3d builder"], tab: "configurator", name: "3D Studio Configurator" },
        { keywords: ["accessories", "genuine parts", "parts", "store accessories"], tab: "accessories", name: "Genuine Accessories Store" },
        { keywords: ["lifestyle", "merchandise", "apparel", "chronograph", "bmw shop"], tab: "lifestyle", name: "BMW Lifestyle Store" },
        { keywords: ["finance", "calculator", "emi", "lease", "loan estimator", "payment"], tab: "finance", name: "Finance & EMI Estimator" },
        { keywords: ["dealer", "test drive", "locator", "dealer locator", "showroom location"], tab: "dealer-locator", name: "Dealer Locator & Test Drive" },
        { keywords: ["ai advisor", "recommendation", "advisor", "lifestyle matcher"], tab: "recommendation", name: "AI Lifestyle Advisor" },
        { keywords: ["community", "m club", "owners club", "community hub", "feed"], tab: "community", name: "M Club Community" },
        { keywords: ["profile", "my garage", "saved builds", "my account"], tab: "profile", name: "User Executive Profile" },
        { keywords: ["admin", "dashboard", "operations"], tab: "admin", name: "Operations Center" },
      ];

      for (const item of navMap) {
        if (item.keywords.some((kw) => lower.includes(kw))) {
          if (onNavigateTab) {
            onNavigateTab(item.tab);
          }
          return {
            handled: true,
            replyText: `🧭 Navigating directly to ${item.name}.`,
          };
        }
      }

      // 2. Vehicle Selection Commands
      if (
        lower.includes("select") ||
        lower.includes("show me") ||
        lower.includes("open") ||
        lower.includes("view") ||
        lower.includes("choose") ||
        lower.includes("switch to")
      ) {
        if (allVehicles.length > 0) {
          const matchedVehicle = allVehicles.find((v) => {
            const vName = v.name.toLowerCase();
            const vSeries = v.series.toLowerCase();
            return lower.includes(vName) || lower.includes(vSeries) || (vName.includes("m3") && lower.includes("m3")) || (vName.includes("m5") && lower.includes("m5"));
          });

          if (matchedVehicle) {
            if (onSelectVehicle) {
              onSelectVehicle(matchedVehicle);
            } else if (onNavigateTab) {
              onNavigateTab("configurator");
            }
            return {
              handled: true,
              replyText: `🏎️ Selected ${matchedVehicle.name} for 3D customization.`,
            };
          }
        }
      }

      // 3. Vehicle Option Configuration Commands
      // Color & Paint
      const colorMap: { keywords: string[]; hex: string; name: string; finish?: "gloss" | "matte" }[] = [
        { keywords: ["isle of man green", "green paint", "green color", "emerald"], hex: "#15803d", name: "Isle of Man Green" },
        { keywords: ["marina bay blue", "blue paint", "blue color", "sky blue"], hex: "#0284c7", name: "Marina Bay Blue" },
        { keywords: ["toronto red", "red paint", "red color", "crimson"], hex: "#e11d48", name: "Toronto Red" },
        { keywords: ["matte black", "stealth black", "dark matte", "black paint"], hex: "#0f172a", name: "Stealth Matte Black", finish: "matte" },
        { keywords: ["frozen white", "white paint", "white color", "alpine white"], hex: "#f8fafc", name: "Frozen Alpine White" },
        { keywords: ["são paulo yellow", "yellow paint", "yellow color", "gold yellow"], hex: "#eab308", name: "São Paulo Yellow" },
        { keywords: ["dravit grey", "grey paint", "gray paint", "silver"], hex: "#334155", name: "Dravit Metallic Grey" },
        { keywords: ["aventurine red", "deep red", "burgundy"], hex: "#881337", name: "Aventurine Red" },
        { keywords: ["gold", "bronze"], hex: "#d97706", name: "Champagne Gold" },
        { keywords: ["cyan", "electric blue", "turquoise"], hex: "#06b6d4", name: "Electric Cyan" },
        { keywords: ["purple", "violet"], hex: "#7e22ce", name: "Twilight Purple" },
      ];

      for (const col of colorMap) {
        if (col.keywords.some((kw) => lower.includes(kw))) {
          window.dispatchEvent(
            new CustomEvent("aqenix-voice-config-update", {
              detail: {
                paintColor: col.hex,
                paintFinish: col.finish || "gloss",
              },
            })
          );
          if (onNavigateTab) onNavigateTab("configurator");
          return {
            handled: true,
            replyText: `🎨 Applied ${col.name} paint specification to your 3D vehicle build.`,
          };
        }
      }

      // Carbon Package & Aerodynamics
      if (lower.includes("carbon package") || lower.includes("carbon fiber") || lower.includes("aero kit")) {
        const enable = !lower.includes("remove") && !lower.includes("disable") && !lower.includes("off");
        window.dispatchEvent(
          new CustomEvent("aqenix-voice-config-update", {
            detail: {
              carbonPackage: enable,
              frontSplitter: enable,
              rearDiffuser: enable,
            },
          })
        );
        if (onNavigateTab) onNavigateTab("configurator");
        return {
          handled: true,
          replyText: enable ? "🚀 Carbon fiber aerodynamic package enabled." : "Carbon fiber package disabled.",
        };
      }

      // Wheel Options
      if (lower.includes("wheel") || lower.includes("rim")) {
        let size = 21;
        if (lower.includes("20")) size = 20;
        if (lower.includes("22")) size = 22;
        if (lower.includes("23")) size = 23;

        window.dispatchEvent(
          new CustomEvent("aqenix-voice-config-update", {
            detail: {
              wheelSize: size,
              wheelDesign: lower.includes("turbine") ? "Forged Aero-Turbine" : "Multi-Spoke Platinum",
            },
          })
        );
        if (onNavigateTab) onNavigateTab("configurator");
        return {
          handled: true,
          replyText: `⚙️ Updated wheel specification to ${size}-inch alloy wheels.`,
        };
      }

      // Suspension Height
      if (lower.includes("suspension") || lower.includes("lowered") || lower.includes("comfort") || lower.includes("track mode")) {
        const height = lower.includes("comfort") ? "comfort" : lower.includes("sport") ? "sport" : "lowered";
        window.dispatchEvent(
          new CustomEvent("aqenix-voice-config-update", {
            detail: { suspensionHeight: height },
          })
        );
        if (onNavigateTab) onNavigateTab("configurator");
        return {
          handled: true,
          replyText: `🏎️ Adjustable air suspension set to ${height.toUpperCase()} ride height.`,
        };
      }

      // 4. Interactive 3D Action Commands (Doors, Headlights, Hood, Engine)
      if (lower.includes("door")) {
        const open = lower.includes("open");
        window.dispatchEvent(new CustomEvent("aqenix-voice-3d-action", { detail: { action: open ? "open-doors" : "close-doors" } }));
        if (onNavigateTab) onNavigateTab("configurator");
        return {
          handled: true,
          replyText: open ? "🚪 Opening butterfly doors on 3D canvas." : "🚪 Closing doors.",
        };
      }

      if (lower.includes("headlight") || lower.includes("light")) {
        const on = !lower.includes("off");
        window.dispatchEvent(new CustomEvent("aqenix-voice-3d-action", { detail: { action: on ? "headlights-on" : "headlights-off" } }));
        if (onNavigateTab) onNavigateTab("configurator");
        return {
          handled: true,
          replyText: on ? "💡 BMW Crystal Laser Headlights illuminated." : "💡 Headlights toggled off.",
        };
      }

      if (lower.includes("hood") || lower.includes("bonnet") || lower.includes("engine bay")) {
        const open = lower.includes("open");
        window.dispatchEvent(new CustomEvent("aqenix-voice-3d-action", { detail: { action: open ? "open-hood" : "close-hood" } }));
        if (onNavigateTab) onNavigateTab("configurator");
        return {
          handled: true,
          replyText: open ? "🔧 Opening carbon fiber hood to reveal powertrain." : "🔧 Closing hood.",
        };
      }

      if (lower.includes("start engine") || lower.includes("rev engine") || lower.includes("engine sound")) {
        window.dispatchEvent(new CustomEvent("aqenix-voice-3d-action", { detail: { action: "start-engine" } }));
        return {
          handled: true,
          replyText: "🔊 Igniting TwinPower V8 Twin-Turbo engine acoustic soundscape!",
        };
      }

      return { handled: false, replyText: "" };
    },
    [allVehicles, onNavigateTab, onSelectVehicle]
  );

  // Send message or handle processed voice command
  const handleSendMessage = useCallback(
    async (textToSend?: string, isVoice = false) => {
      const text = textToSend || inputValue;
      if (!text.trim() || isLoading) return;

      const userMsg: Message = {
        role: "user",
        content: text,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isVoiceCommand: isVoice,
      };

      setMessages((prev) => [...prev, userMsg]);
      setInputValue("");
      setInterimTranscript("");
      setIsLoading(true);
      setSpeechStatus("processing");

      // First check local voice intent parsing
      const intentResult = processVoiceIntent(text);

      if (intentResult.handled) {
        const assistantMsg: Message = {
          role: "assistant",
          content: intentResult.replyText,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setIsLoading(false);

        speakResponse(intentResult.replyText, () => {
          if (isContinuousRef.current) {
            startVoiceListening();
          }
        });
        return;
      }

      // If not handled locally, consult Gemini AI Concierge Endpoint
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

        speakResponse(replyText, () => {
          if (isContinuousRef.current) {
            startVoiceListening();
          }
        });
      } catch (e) {
        console.error(e);
        const errorReply = "I apologize for the momentary connection delay. Please allow me to assist with your query.";
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: errorReply,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        speakResponse(errorReply);
      } finally {
        setIsLoading(false);
      }
    },
    [inputValue, isLoading, messages, currentVehicle, processVoiceIntent, speakResponse]
  );

  // Start Speech Recognition
  const startVoiceListening = useCallback(() => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Web Speech API recognition is not supported in this browser.");
      return;
    }

    if (isSpeakingRef.current) return;

    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechStatus("listening");
      };

      recognition.onresult = (event: any) => {
        let currentInterim = "";
        let finalResult = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalResult += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentInterim) {
          setInterimTranscript(currentInterim);
        }

        if (finalResult) {
          setInterimTranscript("");
          setIsListening(false);
          handleSendMessage(finalResult, true);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        setSpeechStatus("idle");
        setInterimTranscript("");
      };

      recognition.onend = () => {
        setIsListening(false);
        if (speechStatus === "listening") {
          setSpeechStatus("idle");
        }
      };

      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition", err);
      setIsListening(false);
      setSpeechStatus("idle");
    }
  }, [handleSendMessage, speechStatus]);

  // Stop Speech Recognition
  const stopVoiceListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setSpeechStatus("idle");
    setInterimTranscript("");
  }, []);

  // Toggle voice input
  const toggleVoiceInput = () => {
    if (isListening) {
      stopVoiceListening();
    } else {
      startVoiceListening();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Concierge Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center space-x-3 bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 px-5 py-3.5 rounded-full shadow-2xl border border-cyan-300/40 transition transform hover:scale-105 active:scale-95 group"
        >
          <div className="relative flex items-center justify-center">
            {speechStatus === "listening" ? (
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping absolute" />
            ) : (
              <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-ping absolute -top-0.5 -right-0.5" />
            )}
            <svg className="w-5 h-5 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-black uppercase tracking-wider">AQENIX VOICE CONCIERGE</span>
            <span className="text-[9px] font-mono font-bold text-slate-900/80">
              {isListening ? "● Listening..." : "Hands-Free Voice Active"}
            </span>
          </div>
        </button>
      )}

      {/* Concierge Chat Drawer */}
      {isOpen && (
        <div className="w-[360px] sm:w-[440px] h-[580px] bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in text-slate-100">
          {/* Header */}
          <div className="bg-black/50 p-4 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-xs transition border ${
                  speechStatus === "listening"
                    ? "bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse"
                    : speechStatus === "speaking"
                    ? "bg-amber-500/20 border-amber-400 text-amber-300"
                    : "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                }`}
              >
                {speechStatus === "listening" ? "🎙️" : speechStatus === "speaking" ? "🔊" : "AI"}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-bold text-white">Aqenix Voice Concierge</h4>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
                    Web Speech API
                  </span>
                </div>
                <p className="text-[10px] text-cyan-300 font-mono">
                  {speechStatus === "listening"
                    ? "● Listening for voice commands..."
                    : speechStatus === "speaking"
                    ? "● Concierge Speaking Response..."
                    : isContinuousVoice
                    ? "● Hands-Free Mode Enabled"
                    : "● Voice Commands Ready"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* Hands-Free Continuous Voice Toggle */}
              <button
                onClick={() => setIsContinuousVoice(!isContinuousVoice)}
                title={isContinuousVoice ? "Hands-Free Continuous Mode Active" : "Enable Hands-Free Continuous Mode"}
                className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition flex items-center space-x-1 border ${
                  isContinuousVoice
                    ? "bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20"
                    : "bg-white/5 border-white/10 text-white/50 hover:text-white"
                }`}
              >
                <span>🎙️</span>
                <span>{isContinuousVoice ? "Hands-Free" : "Tap-Mic"}</span>
              </button>

              {/* Speech Synthesis Audio Readout Toggle */}
              <button
                onClick={() => setEnableSpeechAudio(!enableSpeechAudio)}
                title="Toggle Voice Readout"
                className={`p-1.5 rounded-lg text-xs transition ${enableSpeechAudio ? "text-amber-300 bg-amber-500/10" : "text-white/40 bg-white/5"}`}
              >
                {enableSpeechAudio ? "🔊" : "🔇"}
              </button>

              {/* Close Drawer */}
              <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white p-1 transition">
                ✕
              </button>
            </div>
          </div>

          {/* Active Audio Waveform Indicator */}
          {(speechStatus === "listening" || speechStatus === "speaking") && (
            <div className="bg-cyan-950/40 border-b border-cyan-500/20 px-4 py-2 flex items-center justify-between text-[11px] font-mono">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-cyan-300 font-bold">
                  {speechStatus === "listening" ? "Listening to user voice..." : "Voice synthesis output active"}
                </span>
              </div>
              <div className="flex items-center space-x-1 h-3">
                <span className="w-1 h-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1 h-2/3 bg-cyan-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1 h-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                <span className="w-1 h-1/2 bg-cyan-400 animate-bounce" style={{ animationDelay: "450ms" }} />
              </div>
            </div>
          )}

          {/* Messages Thread */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl ${
                    m.role === "user"
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-semibold rounded-tr-none shadow-md shadow-cyan-500/10"
                      : "bg-black/50 backdrop-blur-md border border-white/10 text-white/90 rounded-tl-none leading-relaxed"
                  }`}
                >
                  {m.isVoiceCommand && <span className="text-[10px] font-mono text-slate-900/80 mr-1.5 font-bold">🎙️ [VOICE]</span>}
                  {m.content}
                </div>
                <span className="text-[9px] text-white/40 mt-1 px-1 font-mono">{m.time}</span>
              </div>
            ))}

            {/* Live Interim Recognized Speech Feedback */}
            {interimTranscript && (
              <div className="flex justify-end">
                <div className="max-w-[85%] p-3 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 italic font-mono text-[11px] animate-pulse">
                  🎙️ Hearing: "{interimTranscript}..."
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex items-center space-x-2 text-cyan-300/80 text-xs italic font-mono">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Processing voice command & executing action...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Voice Commands Cheat Sheet Toggle */}
          <div className="px-3 py-1.5 bg-black/40 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/60">
            <button
              onClick={() => setShowVoiceGuide(!showVoiceGuide)}
              className="hover:text-cyan-300 transition flex items-center space-x-1"
            >
              <span>🎙️ Quick Voice Commands</span>
              <span>{showVoiceGuide ? "▲" : "▼"}</span>
            </button>
            <span className="text-cyan-400/80">{isSupported ? "Web Speech Active" : "Text Fallback"}</span>
          </div>

          {/* Quick Voice Command Chips Sheet */}
          {showVoiceGuide && (
            <div className="p-3 bg-slate-900/90 border-t border-white/10 max-h-36 overflow-y-auto space-y-1.5 text-[10px] animate-fade-in">
              <p className="text-white/50 uppercase font-mono font-bold tracking-wider">Try Speaking or Clicking:</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Show 3D Studio",
                  "Select M3 Sedan",
                  "Set paint to Isle of Man Green",
                  "Enable Carbon Package",
                  "Open Doors",
                  "Start Engine",
                  "Calculate Finance",
                  "Find Dealer",
                ].map((cmd) => (
                  <button
                    key={cmd}
                    onClick={() => handleSendMessage(cmd, true)}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-cyan-500/20 hover:text-cyan-300 border border-white/10 transition text-white/80 font-mono text-left"
                  >
                    🎙️ "{cmd}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 bg-black/60 border-t border-white/10 flex items-center space-x-2">
            <button
              onClick={toggleVoiceInput}
              title={isListening ? "Stop Listening" : "Start Voice Input"}
              className={`p-3 rounded-xl border transition flex items-center justify-center ${
                isListening
                  ? "bg-rose-500 border-rose-400 text-white animate-pulse shadow-lg shadow-rose-500/30"
                  : "bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400/40 text-cyan-300"
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </button>

            <input
              type="text"
              placeholder={isListening ? "Listening... speak command" : "Ask about specs, test drives, or speak a command..."}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-cyan-400 font-sans"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputValue.trim()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-slate-950 font-extrabold text-xs uppercase shadow-md shadow-cyan-500/20 transition"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
