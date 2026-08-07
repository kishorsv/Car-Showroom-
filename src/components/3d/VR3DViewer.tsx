import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { VehicleModel } from "../../types";

interface VR3DViewerProps {
  vehicle: VehicleModel;
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "cockpit" | "exterior";
}

export const VR3DViewer: React.FC<VR3DViewerProps> = ({
  vehicle,
  isOpen,
  onClose,
  initialMode = "exterior",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraLeftRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cameraRightRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const carGroupRef = useRef<THREE.Group | null>(null);

  // States
  const [vrDisplayMode, setVrDisplayMode] = useState<"stereo" | "mono">("mono");
  const [viewpoint, setViewpoint] = useState<"cockpit" | "exterior">(initialMode);
  const [isGyroActive, setIsGyroActive] = useState<boolean>(false);
  const [permissionGranted, setPermissionGranted] = useState<boolean>(false);
  const [deviceAngles, setDeviceAngles] = useState<{ alpha: number; beta: number; gamma: number }>({
    alpha: 0,
    beta: 0,
    gamma: 0,
  });
  const [calibrationOffset, setCalibrationOffset] = useState<{ alpha: number; beta: number }>({
    alpha: 0,
    beta: 0,
  });
  const [hudMessage, setHudMessage] = useState<string>("Move device or drag screen to look around in 360° VR");

  // Synthetic Audio State
  const [isEngineAudioPlaying, setIsEngineAudioPlaying] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Device Orientation Handler
  useEffect(() => {
    let alphaOffset = calibrationOffset.alpha;
    let betaOffset = calibrationOffset.beta;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null && e.beta !== null && e.gamma !== null) {
        setIsGyroActive(true);
        const rawAlpha = e.alpha || 0;
        const rawBeta = e.beta || 0;
        const rawGamma = e.gamma || 0;

        setDeviceAngles({
          alpha: rawAlpha - alphaOffset,
          beta: rawBeta - betaOffset,
          gamma: rawGamma,
        });
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }

    return () => {
      if (window.DeviceOrientationEvent) {
        window.removeEventListener("deviceorientation", handleOrientation, true);
      }
    };
  }, [calibrationOffset]);

  // Request Device Orientation Permission on iOS 13+
  const requestGyroPermission = async () => {
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (DeviceOrientationEvent as any).requestPermission === "function"
    ) {
      try {
        const res = await (DeviceOrientationEvent as any).requestPermission();
        if (res === "granted") {
          setPermissionGranted(true);
          setIsGyroActive(true);
          setHudMessage("Gyroscope Tracking Active");
        } else {
          setHudMessage("Permission Denied: Touch/Mouse drag fallback enabled");
        }
      } catch (err) {
        console.warn("DeviceOrientation permission error", err);
        setHudMessage("Touch / Mouse drag VR active");
      }
    } else {
      // Non iOS or standard device
      setPermissionGranted(true);
      setIsGyroActive(true);
      setHudMessage("Device Motion Enabled");
    }
  };

  // Calibrate Gyro Center
  const calibrateCenter = () => {
    setCalibrationOffset({
      alpha: deviceAngles.alpha,
      beta: deviceAngles.beta,
    });
    setHudMessage("VR Viewport Calibrated to Center");
    setTimeout(() => setHudMessage("360° Motion Tracking Active"), 2000);
  };

  // Mouse / Touch Drag Fallback logic
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const manualRotationRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    isDraggingRef.current = true;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    previousMousePositionRef.current = { x: clientX, y: clientY };
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDraggingRef.current) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - previousMousePositionRef.current.x;
    const deltaY = clientY - previousMousePositionRef.current.y;

    manualRotationRef.current.yaw += deltaX * 0.005;
    manualRotationRef.current.pitch = Math.max(
      -Math.PI / 2.5,
      Math.min(Math.PI / 2.5, manualRotationRef.current.pitch + deltaY * 0.005)
    );

    previousMousePositionRef.current = { x: clientX, y: clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Three.js VR 3D Scene Initialization
  useEffect(() => {
    if (!isOpen || !containerRef.current || !canvasRef.current) return;

    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    // 1. Create Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color("#050811");
    scene.fog = new THREE.FogExp2("#050811", 0.03);

    // 2. Dual Stereo Cameras (Left Eye & Right Eye for VR Headset)
    const aspect = vrDisplayMode === "stereo" ? (width / 2) / height : width / height;
    const cameraLeft = new THREE.PerspectiveCamera(70, aspect, 0.1, 100);
    const cameraRight = new THREE.PerspectiveCamera(70, aspect, 0.1, 100);

    cameraLeftRef.current = cameraLeft;
    cameraRightRef.current = cameraRight;

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    rendererRef.current = renderer;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0x38bdf8, 2.5);
    sunLight.position.set(10, 20, 10);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.8);
    rimLight.position.set(-10, 10, -10);
    scene.add(rimLight);

    // Floor Grid Environment
    const floorGeo = new THREE.PlaneGeometry(60, 60);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.2,
      metalness: 0.8,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(60, 40, 0x0284c7, 0x1e293b);
    grid.position.y = 0.005;
    scene.add(grid);

    // 5. Construct High-Detail 3D Vehicle Model Group
    const carGroup = new THREE.Group();
    carGroupRef.current = carGroup;

    // Car Body Mesh
    const bodyGeo = new THREE.BoxGeometry(2.1, 0.85, 4.6);
    const primaryColorHex = vehicle.colors[0]?.hex || "#0d1b2a";
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(primaryColorHex),
      roughness: 0.15,
      metalness: 0.85,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 0.6;
    bodyMesh.castShadow = true;
    carGroup.add(bodyMesh);

    // Curved Glass Canopy
    const glassGeo = new THREE.ConeGeometry(1.3, 0.8, 4);
    glassGeo.rotateY(Math.PI / 4);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.5,
      roughness: 0.0,
      metalness: 0.9,
      transmission: 0.7,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.set(0, 1.15, 0.1);
    glassMesh.rotation.x = -0.15;
    carGroup.add(glassMesh);

    // BMW Kidney Grille
    const grilleGeo = new THREE.BoxGeometry(0.8, 0.35, 0.1);
    const grilleMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.9, roughness: 0.1 });
    const grille = new THREE.Mesh(grilleGeo, grilleMat);
    grille.position.set(0, 0.55, 2.31);
    carGroup.add(grille);

    // Headlights Laser Spots
    const hl1 = new THREE.SpotLight(0x38bdf8, 6, 15, Math.PI / 6);
    hl1.position.set(0.7, 0.6, 2.3);
    hl1.target.position.set(0.7, 0, 12);
    scene.add(hl1);
    scene.add(hl1.target);

    const hl2 = new THREE.SpotLight(0x38bdf8, 6, 15, Math.PI / 6);
    hl2.position.set(-0.7, 0.6, 2.3);
    hl2.target.position.set(-0.7, 0, 12);
    scene.add(hl2);
    scene.add(hl2.target);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 24);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.7 });

    [
      [0.95, 0.4, 1.4],
      [-0.95, 0.4, 1.4],
      [0.98, 0.4, -1.4],
      [-0.98, 0.4, -1.4],
    ].forEach(([x, y, z]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(x, y, z);
      wheel.castShadow = true;
      carGroup.add(wheel);
    });

    // Cockpit Interior Detailed Mesh (Steering Wheel, Curved Display)
    const cockpitGroup = new THREE.Group();
    cockpitGroup.position.set(0, 0.85, 0.2);

    // Curved Dashboard
    const dashGeo = new THREE.BoxGeometry(1.6, 0.25, 0.5);
    const dashMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.position.set(0, 0.1, 0.2);
    cockpitGroup.add(dash);

    // BMW Curved Display
    const displayGeo = new THREE.BoxGeometry(1.1, 0.2, 0.05);
    const displayMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    const display = new THREE.Mesh(displayGeo, displayMat);
    display.position.set(-0.1, 0.25, 0.18);
    display.rotation.y = -0.15;
    cockpitGroup.add(display);

    // M Sport Steering Wheel
    const wheelRingGeo = new THREE.TorusGeometry(0.18, 0.025, 12, 24);
    const wheelRingMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.2 });
    const steeringWheel = new THREE.Mesh(wheelRingGeo, wheelRingMat);
    steeringWheel.position.set(0.35, 0.25, -0.05);
    steeringWheel.rotation.x = -0.3;
    cockpitGroup.add(steeringWheel);

    carGroup.add(cockpitGroup);
    scene.add(carGroup);

    // Ambient Floating Dust Particles for Depth
    const pCount = 300;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 20;
      pPos[i + 1] = Math.random() * 8;
      pPos[i + 2] = (Math.random() - 0.5) * 20;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.05, transparent: true, opacity: 0.5 });
    const particlePoints = new THREE.Points(pGeo, pMat);
    scene.add(particlePoints);

    // 6. Animation & Render Loop with Orientation Motion Integration
    let animationFrameId: number;
    let baseYaw = 0;

    const renderVR = () => {
      animationFrameId = requestAnimationFrame(renderVR);

      // Compute Camera Orientation based on Gyro OR Mouse Drag
      let yaw = manualRotationRef.current.yaw;
      let pitch = manualRotationRef.current.pitch;

      if (isGyroActive && (deviceAngles.alpha || deviceAngles.beta || deviceAngles.gamma)) {
        // Map Euler device orientation angles to radians
        const alphaRad = (deviceAngles.alpha * Math.PI) / 180;
        const betaRad = (deviceAngles.beta * Math.PI) / 180;
        const gammaRad = (deviceAngles.gamma * Math.PI) / 180;

        yaw = -alphaRad + manualRotationRef.current.yaw;
        pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, betaRad - Math.PI / 4));
      }

      // Base Camera Position based on Viewpoint (Cockpit vs Exterior)
      let headPos = new THREE.Vector3();
      if (viewpoint === "cockpit") {
        // Driver's Seat Position inside car
        headPos.set(0.35, 1.15, 0.15);
      } else {
        // Exterior Walkaround Orbit
        baseYaw += 0.001; // gentle default rotation if idle
        const totalYaw = yaw + baseYaw;
        const dist = 5.8;
        headPos.set(Math.sin(totalYaw) * dist, 1.7 + pitch * 1.5, Math.cos(totalYaw) * dist);
      }

      // IPD Offset for Stereo Split Screen (Left / Right Eye)
      const ipd = 0.06; // 6cm eye distance

      if (viewpoint === "cockpit") {
        // Cockpit looking direction
        const lookTarget = new THREE.Vector3(
          headPos.x + Math.sin(yaw) * Math.cos(pitch),
          headPos.y + Math.sin(pitch),
          headPos.z + Math.cos(yaw) * Math.cos(pitch)
        );

        cameraLeft.position.set(headPos.x - ipd / 2, headPos.y, headPos.z);
        cameraLeft.lookAt(lookTarget);

        cameraRight.position.set(headPos.x + ipd / 2, headPos.y, headPos.z);
        cameraRight.lookAt(lookTarget);
      } else {
        // Exterior looking at car center
        cameraLeft.position.copy(headPos).add(new THREE.Vector3(-ipd / 2, 0, 0));
        cameraLeft.lookAt(0, 0.8, 0);

        cameraRight.position.copy(headPos).add(new THREE.Vector3(ipd / 2, 0, 0));
        cameraRight.lookAt(0, 0.8, 0);
      }

      // Render Viewports
      if (vrDisplayMode === "stereo") {
        // Left Eye Viewport
        renderer.setViewport(0, 0, width / 2, height);
        renderer.setScissor(0, 0, width / 2, height);
        renderer.setScissorTest(true);
        renderer.render(scene, cameraLeft);

        // Right Eye Viewport
        renderer.setViewport(width / 2, 0, width / 2, height);
        renderer.setScissor(width / 2, 0, width / 2, height);
        renderer.setScissorTest(true);
        renderer.render(scene, cameraRight);
      } else {
        // Monocular Fullscreen
        renderer.setViewport(0, 0, width, height);
        renderer.setScissorTest(false);
        renderer.render(scene, cameraLeft);
      }
    };

    renderVR();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !renderer) return;
      const w = containerRef.current.clientWidth || window.innerWidth;
      const h = containerRef.current.clientHeight || window.innerHeight;

      const newAspect = vrDisplayMode === "stereo" ? (w / 2) / h : w / h;
      cameraLeft.aspect = newAspect;
      cameraLeft.updateProjectionMatrix();

      cameraRight.aspect = newAspect;
      cameraRight.updateProjectionMatrix();

      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, [isOpen, vrDisplayMode, viewpoint, vehicle, isGyroActive, deviceAngles]);

  // Audio Engine Sound Simulator
  const toggleEngineRev = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(100, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.5);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 1.4);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.5);
      setIsEngineAudioPlaying(true);
      setTimeout(() => setIsEngineAudioPlaying(false), 1500);
    } catch (e) {
      console.warn("Audio unavailable", e);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black text-white overflow-hidden select-none touch-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
    >
      {/* 3D WebGL Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

      {/* Center Crosshair / Reticle for VR Gaze Interaction */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        {vrDisplayMode === "stereo" ? (
          <div className="w-full flex justify-around">
            <div className="w-3 h-3 rounded-full border border-cyan-400/80 bg-cyan-400/20 animate-pulse" />
            <div className="w-3 h-3 rounded-full border border-cyan-400/80 bg-cyan-400/20 animate-pulse" />
          </div>
        ) : (
          <div className="w-4 h-4 rounded-full border-2 border-cyan-400/70 bg-cyan-400/10 flex items-center justify-center">
            <div className="w-1 h-1 bg-cyan-300 rounded-full" />
          </div>
        )}
      </div>

      {/* Floating HUD Controls Bar (Top) */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
        <div className="flex items-center space-x-3 bg-slate-900/90 border border-white/20 px-4 py-2 rounded-2xl backdrop-blur-xl shadow-2xl">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <div>
            <h3 className="text-xs font-black font-mono uppercase text-white tracking-wider">
              🥽 BMW VR Showroom Studio
            </h3>
            <p className="text-[10px] text-cyan-300 font-mono">{vehicle.name} ({viewpoint.toUpperCase()} MODE)</p>
          </div>
        </div>

        {/* Action Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Gyro Permission / Motion Request */}
          <button
            onClick={requestGyroPermission}
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition flex items-center space-x-1.5 backdrop-blur-md ${
              isGyroActive
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                : "bg-blue-600/30 text-blue-300 border-blue-400/40 hover:bg-blue-600/50"
            }`}
          >
            <span>{isGyroActive ? "📲 Gyro Motion Active" : "📱 Enable Gyro Tracking"}</span>
          </button>

          {/* Recalibrate Center */}
          <button
            onClick={calibrateCenter}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-mono font-bold transition backdrop-blur-md"
            title="Recalibrate view center to current device heading"
          >
            🎯 Center View
          </button>

          {/* Viewpoint Switcher */}
          <button
            onClick={() => setViewpoint(viewpoint === "cockpit" ? "exterior" : "cockpit")}
            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold transition shadow-lg shadow-blue-600/30 backdrop-blur-md"
          >
            {viewpoint === "cockpit" ? "🏎️ Exit to Exterior" : "💺 Sit in Cockpit"}
          </button>

          {/* Stereo Split Screen Mode Toggle (Google Cardboard / Headset Mode) */}
          <button
            onClick={() => setVrDisplayMode(vrDisplayMode === "stereo" ? "mono" : "stereo")}
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition backdrop-blur-md ${
              vrDisplayMode === "stereo"
                ? "bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-500/30"
                : "bg-slate-800/90 text-purple-300 border-purple-400/40 hover:bg-purple-900/40"
            }`}
          >
            {vrDisplayMode === "stereo" ? "👓 Stereo Headset View (ON)" : "👓 Headset Stereo Mode"}
          </button>

          {/* Sound Rev */}
          <button
            onClick={toggleEngineRev}
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition backdrop-blur-md ${
              isEngineAudioPlaying
                ? "bg-rose-600 text-white border-rose-400 animate-pulse"
                : "bg-slate-800/90 text-rose-300 border-rose-400/40 hover:bg-rose-900/40"
            }`}
          >
            🔊 Rev Engine
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900/90 hover:bg-rose-600 border border-white/20 text-white font-bold text-sm transition"
          >
            ✕ Exit VR
          </button>
        </div>
      </div>

      {/* Floating Status / Guidance Banner (Bottom) */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 pointer-events-none text-center space-y-1">
        <div className="bg-slate-950/85 border border-cyan-500/30 px-5 py-2 rounded-full text-xs font-mono text-cyan-200 shadow-2xl backdrop-blur-xl">
          {hudMessage}
        </div>
        <div className="text-[10px] text-white/50 font-mono">
          Tip: Move mobile device around or drag finger/mouse to rotate 360° camera
        </div>
      </div>
    </div>
  );
};
