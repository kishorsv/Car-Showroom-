import React, { useState, useRef } from "react";
import { UserProfile } from "../../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onLoginSuccess: (updatedUser: Partial<UserProfile>) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, user, onLoginSuccess }) => {
  const [mode, setMode] = useState<
    "splash" | "login" | "register" | "otp" | "verify" | "forgot" | "2fa" | "faceid"
  >("splash");

  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("••••••••••••");
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [phone, setPhone] = useState("+1 (310) 882-9011");
  const [faceScanning, setFaceScanning] = useState(false);
  const [faceScanSuccess, setFaceScanSuccess] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  if (!isOpen) return null;

  // Handle OTP digit changes
  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) return;
    const newOtp = [...otpCode];
    newOtp[index] = val;
    setOtpCode(newOtp);
  };

  // Start Face ID camera scanner simulation
  const startFaceScan = async () => {
    setFaceScanning(true);
    setFaceScanSuccess(false);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }
    } catch (e) {
      console.warn("Camera access denied or unavailable for Face ID simulation");
    }

    setTimeout(() => {
      setFaceScanSuccess(true);
      setFaceScanning(false);
      setTimeout(() => {
        onLoginSuccess({ name: "Alexander Vance", membershipLevel: "Aqenix Black Diamond" });
        onClose();
      }, 1200);
    }, 2800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xl p-4 transition-all">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 md:p-8 text-slate-100">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 p-2 rounded-full transition"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-2 text-rose-500 font-extrabold tracking-widest text-lg uppercase mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span>AQENIX MOTORS AI</span>
          </div>
          <p className="text-xs text-slate-400">Authenticating Luxury Executive Portal</p>
        </div>

        {/* MODE: SPLASH & INTRO */}
        {mode === "splash" && (
          <div className="text-center space-y-6 py-4 animate-fade-in">
            <div className="relative w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-rose-600 to-amber-500 p-1 shadow-2xl shadow-rose-500/30">
              <img src={user.avatar} alt="Profile" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Welcome Back, {user.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{user.membershipLevel} Member</p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={() => setMode("login")}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm shadow-lg shadow-rose-900/30 transition transform active:scale-95"
              >
                Sign In with Email
              </button>

              <button
                onClick={() => setMode("faceid")}
                className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center justify-center space-x-2 border border-slate-700/80 transition"
              >
                <svg className="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457-.315-2.84-.873-4.088" />
                </svg>
                <span>Biometric Face ID Access</span>
              </button>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    onLoginSuccess({ name: "Alexander Vance (Google)" });
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-medium text-slate-300 flex items-center justify-center space-x-2 border border-slate-700"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z" />
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z" />
                    <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.30 0-.8.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12 0 12s.7 2.3 1.9 4.7l3.7-1.9z" />
                    <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z" />
                  </svg>
                  <span>Google SSO</span>
                </button>

                <button
                  onClick={() => {
                    onLoginSuccess({ name: "Alexander Vance (Apple)" });
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-medium text-slate-300 flex items-center justify-center space-x-2 border border-slate-700"
                >
                  <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.01c.64-.78 1.08-1.85.96-2.93-.93.04-2.07.62-2.74 1.4-.59.68-1.1 1.77-.96 2.83 1.04.08 2.1-.52 2.74-1.3" />
                  </svg>
                  <span>Apple ID</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODE: EMAIL LOGIN */}
        {mode === "login" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setMode("2fa");
            }}
            className="space-y-4 animate-fade-in"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Aqenix Executive ID / Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-300">Encrypted Password</label>
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-xs text-rose-400 hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-lg shadow-rose-900/30 transition"
            >
              Authenticate & Request 2FA
            </button>

            <div className="text-center pt-2">
              <button type="button" onClick={() => setMode("otp")} className="text-xs text-slate-400 hover:text-white">
                Log in via Phone OTP instead
              </button>
            </div>
          </form>
        )}

        {/* MODE: PHONE OTP */}
        {mode === "otp" && (
          <div className="space-y-4 animate-fade-in">
            <p className="text-xs text-slate-300 text-center">
              We will send a 6-digit one-time passcode to your mobile phone.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <button
              onClick={() => setMode("verify")}
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition"
            >
              Send OTP Code
            </button>
          </div>
        )}

        {/* MODE: VERIFY OTP / 2FA */}
        {(mode === "verify" || mode === "2fa") && (
          <div className="space-y-5 text-center animate-fade-in">
            <div className="p-3 bg-rose-950/40 border border-rose-800/40 rounded-2xl">
              <p className="text-xs text-rose-300 font-medium">
                Security Passcode requested for {email || phone}
              </p>
            </div>

            <div className="flex justify-center space-x-2">
              {otpCode.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  className="w-11 h-13 text-center bg-slate-950 border border-slate-800 rounded-xl text-lg font-bold text-white focus:outline-none focus:border-rose-500"
                />
              ))}
            </div>

            <button
              onClick={() => {
                onLoginSuccess({ name: "Alexander Vance", membershipLevel: "Aqenix Black Diamond" });
                onClose();
              }}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition shadow-lg shadow-emerald-900/30"
            >
              Verify & Complete Auth
            </button>
          </div>
        )}

        {/* MODE: FACE ID SCANNER */}
        {mode === "faceid" && (
          <div className="text-center space-y-4 animate-fade-in">
            <p className="text-xs text-slate-300">Align your face inside the biometric frame</p>

            <div className="relative w-48 h-48 mx-auto rounded-full overflow-hidden border-2 border-dashed border-sky-400 flex items-center justify-center bg-slate-950">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              {faceScanning && (
                <div className="absolute inset-0 bg-sky-500/20 backdrop-blur-xs flex items-center justify-center">
                  <span className="w-full h-1 bg-sky-400 animate-ping" />
                </div>
              )}
              {faceScanSuccess && (
                <div className="absolute inset-0 bg-emerald-950/90 flex flex-col items-center justify-center text-emerald-400 font-bold text-sm">
                  <svg className="w-12 h-12 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Face Match Confirmed</span>
                </div>
              )}
            </div>

            {!faceScanning && !faceScanSuccess && (
              <button
                onClick={startFaceScan}
                className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition"
              >
                Start Camera Scan
              </button>
            )}
          </div>
        )}

        {/* Back Link */}
        {mode !== "splash" && (
          <button
            onClick={() => setMode("splash")}
            className="w-full mt-4 text-center text-xs text-slate-500 hover:text-slate-300"
          >
            ← Back to Auth Methods
          </button>
        )}
      </div>
    </div>
  );
};
