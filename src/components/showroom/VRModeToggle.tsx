import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { VehicleModel } from "../../types";

interface VRModeToggleProps {
  vehicle?: VehicleModel;
  allVehicles?: VehicleModel[];
  onSelectVehicle?: (vehicle: VehicleModel) => void;
  className?: string;
  compact?: boolean;
}

export const VRModeToggle: React.FC<VRModeToggleProps> = ({
  vehicle,
  allVehicles = [],
  onSelectVehicle,
  className = "",
  compact = false,
}) => {
  const [isVrModalOpen, setIsVrModalOpen] = useState<boolean>(false);
  const [hasGyroPermission, setHasGyroPermission] = useState<boolean>(false);
  const [isDeviceMotionSupported, setIsDeviceMotionSupported] = useState<boolean>(false);
  const [isGyroActive, setIsGyroActive] = useState<boolean>(false);

  // Orientation State
  const [orientation, setOrientation] = useState<{ alpha: number; beta: number; gamma: number }>({
    alpha: 0,
    beta: 0,
    gamma: 0,
  });

  // Motion G-Force State
  const [motionData, setMotionData] = useState<{ gForce: number; accelX: number; accelY: number; accelZ: number }>({
    gForce: 1.0,
    accelX: 0,
    accelY: 0,
    accelZ: 9.81,
  });

  // Calibration Offsets
  const [offset, setOffset] = useState<{ alpha: number; beta: number }>({ alpha: 0, beta: 0 });
  const [sensitivity, setSensitivity] = useState<number>(1.0);
  const [vrDisplayMode, setVrDisplayMode] = useState<"mono" | "stereo">("mono");
  const [selectedZoneIndex, setSelectedZoneIndex] = useState<number>(0);
  const [viewpoint, setViewpoint] = useState<"cockpit" | "exterior">("exterior");
  const [hudMessage, setHudMessage] = useState<string>("Move mobile device or drag screen to explore in 360° VR");

  // Showroom Zones inside VR
  const SHOWROOM_ZONES = [
    { name: "BMW M Pavilion", color: "#38bdf8", floorColor: 0x071126 },
    { name: "BMW i Electric Zone", color: "#06b6d4", floorColor: 0x031828 },
    { name: "Luxury Sedan Lounge", color: "#818cf8", floorColor: 0x0c0a20 },
    { name: "X Series SUV Pavilion", color: "#3b82f6", floorColor: 0x081524 },
    { name: "Bespoke Individual Studio", color: "#a855f7", floorColor: 0x170b24 },
  ];

  // Canvas and Three.js Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraLeftRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cameraRightRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Touch / Drag Manual Rotation Refs
  const isDraggingRef = useRef<boolean>(false);
  const prevMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const manualRotRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });

  // Detect Device Orientation & Motion capabilities
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasOrientation = "DeviceOrientationEvent" in window;
      const hasMotion = "DeviceMotionEvent" in window;
      setIsDeviceMotionSupported(hasOrientation || hasMotion);
    }
  }, []);

  // Request Permission for iOS 13+ Device Orientation & Motion APIs
  const requestSensorPermissions = async () => {
    let granted = true;

    // DeviceOrientation permission
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (DeviceOrientationEvent as any).requestPermission === "function"
    ) {
      try {
        const response = await (DeviceOrientationEvent as any).requestPermission();
        if (response !== "granted") granted = false;
      } catch (err) {
        console.warn("DeviceOrientation permission error:", err);
      }
    }

    // DeviceMotion permission
    if (
      typeof DeviceMotionEvent !== "undefined" &&
      typeof (DeviceMotionEvent as any).requestPermission === "function"
    ) {
      try {
        const resMotion = await (DeviceMotionEvent as any).requestPermission();
        if (resMotion !== "granted") granted = false;
      } catch (err) {
        console.warn("DeviceMotion permission error:", err);
      }
    }

    if (granted) {
      setHasGyroPermission(true);
      setIsGyroActive(true);
      setHudMessage("Device Orientation & Motion Sensors Active");
    } else {
      setHudMessage("Motion permission denied: Touch & drag fallback active");
    }
  };

  // Open VR Modal
  const handleOpenVR = () => {
    setIsVrModalOpen(true);
    requestSensorPermissions();
  };

  // Listen to Device Orientation API (alpha, beta, gamma)
  useEffect(() => {
    if (!isVrModalOpen) return;

    let offsetAlpha = offset.alpha;
    let offsetBeta = offset.beta;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null && e.beta !== null && e.gamma !== null) {
        setIsGyroActive(true);
        setOrientation({
          alpha: (e.alpha || 0) - offsetAlpha,
          beta: (e.beta || 0) - offsetBeta,
          gamma: e.gamma || 0,
        });
      }
    };

    // Listen to Device Motion API (acceleration, rotationRate)
    const handleMotion = (e: DeviceMotionEvent) => {
      if (e.accelerationIncludingGravity) {
        const ax = e.accelerationIncludingGravity.x || 0;
        const ay = e.accelerationIncludingGravity.y || 0;
        const az = e.accelerationIncludingGravity.z || 9.81;
        const totalAccel = Math.sqrt(ax * ax + ay * ay + az * az);
        const gForce = Math.min(4.0, Math.max(0.2, totalAccel / 9.81));

        setMotionData({
          gForce: Number(gForce.toFixed(2)),
          accelX: Number(ax.toFixed(2)),
          accelY: Number(ay.toFixed(2)),
          accelZ: Number(az.toFixed(2)),
        });
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
    if (window.DeviceMotionEvent) {
      window.addEventListener("devicemotion", handleMotion, true);
    }

    return () => {
      if (window.DeviceOrientationEvent) {
        window.removeEventListener("deviceorientation", handleOrientation, true);
      }
      if (window.DeviceMotionEvent) {
        window.removeEventListener("devicemotion", handleMotion, true);
      }
    };
  }, [isVrModalOpen, offset]);

  // Calibrate Zero-Center
  const calibrateGyroCenter = () => {
    setOffset({
      alpha: orientation.alpha + offset.alpha,
      beta: orientation.beta + offset.beta,
    });
    setHudMessage("🎯 Gyroscope Horizon Recalibrated to Center");
    setTimeout(() => setHudMessage("360° Motion Tracking Active"), 2200);
  };

  // Drag / Touch Controls
  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    isDraggingRef.current = true;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    prevMouseRef.current = { x: clientX, y: clientY };
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDraggingRef.current) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const dx = clientX - prevMouseRef.current.x;
    const dy = clientY - prevMouseRef.current.y;

    manualRotRef.current.yaw += dx * 0.005 * sensitivity;
    manualRotRef.current.pitch = Math.max(
      -Math.PI / 2.2,
      Math.min(Math.PI / 2.2, manualRotRef.current.pitch + dy * 0.005 * sensitivity)
    );

    prevMouseRef.current = { x: clientX, y: clientY };
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  // Three.js 3D Virtual Showroom Canvas
  useEffect(() => {
    if (!isVrModalOpen || !containerRef.current || !canvasRef.current) return;

    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const activeZone = SHOWROOM_ZONES[selectedZoneIndex];
    scene.background = new THREE.Color(activeZone.floorColor);
    scene.fog = new THREE.FogExp2(activeZone.floorColor, 0.035);

    // 2. Dual Perspective Cameras (Left & Right Eyes for VR Stereo)
    const aspect = vrDisplayMode === "stereo" ? (width / 2) / height : width / height;
    const cameraLeft = new THREE.PerspectiveCamera(70, aspect, 0.1, 100);
    const cameraRight = new THREE.PerspectiveCamera(70, aspect, 0.1, 100);
    cameraLeftRef.current = cameraLeft;
    cameraRightRef.current = cameraRight;

    // 3. WebGL Renderer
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

    // 4. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const zoneSpot = new THREE.SpotLight(new THREE.Color(activeZone.color), 4, 30, Math.PI / 4);
    zoneSpot.position.set(0, 12, 0);
    zoneSpot.castShadow = true;
    scene.add(zoneSpot);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2);
    rimLight.position.set(-8, 10, -8);
    scene.add(rimLight);

    // 5. Floor & Architectural Pavilion Grid
    const floorGeo = new THREE.PlaneGeometry(60, 60);
    const floorMat = new THREE.MeshStandardMaterial({
      color: activeZone.floorColor,
      roughness: 0.15,
      metalness: 0.85,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(60, 30, new THREE.Color(activeZone.color), 0x1e293b);
    grid.position.y = 0.01;
    scene.add(grid);

    // Illuminated Pavilion Columns
    for (let i = -2; i <= 2; i += 2) {
      if (i === 0) continue;
      const colGeo = new THREE.CylinderGeometry(0.2, 0.2, 8, 16);
      const colMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.2,
        metalness: 0.9,
      });
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(i * 4, 4, -8);
      scene.add(col);

      // Light Ring Accent
      const ringGeo = new THREE.TorusGeometry(0.25, 0.03, 16, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(activeZone.color) });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(i * 4, 4, -8);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);
    }

    // 6. Detailed 3D BMW Vehicle Mesh Group
    const carGroup = new THREE.Group();
    const primaryVehicle = vehicle || allVehicles[0];
    const carColorHex = primaryVehicle?.colors[0]?.hex || "#0284c7";

    const bodyGeo = new THREE.BoxGeometry(2.1, 0.85, 4.6);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(carColorHex),
      roughness: 0.12,
      metalness: 0.88,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 0.6;
    bodyMesh.castShadow = true;
    carGroup.add(bodyMesh);

    // Curved Cabin Glass
    const cabinGeo = new THREE.ConeGeometry(1.25, 0.8, 4);
    cabinGeo.rotateY(Math.PI / 4);
    const cabinMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.5,
      roughness: 0,
      metalness: 0.9,
      transmission: 0.7,
    });
    const cabin = new THREE.Mesh(cabinGeo, cabinMat);
    cabin.position.set(0, 1.15, 0.1);
    cabin.rotation.x = -0.15;
    carGroup.add(cabin);

    // BMW Kidney Grille
    const grilleGeo = new THREE.BoxGeometry(0.85, 0.38, 0.1);
    const grilleMat = new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.95, roughness: 0.05 });
    const grille = new THREE.Mesh(grilleGeo, grilleMat);
    grille.position.set(0, 0.55, 2.31);
    carGroup.add(grille);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 24);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.7 });
    [
      [0.98, 0.42, 1.4],
      [-0.98, 0.42, 1.4],
      [1.0, 0.42, -1.4],
      [-1.0, 0.42, -1.4],
    ].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(x, y, z);
      w.castShadow = true;
      carGroup.add(w);
    });

    scene.add(carGroup);

    // Floating Dust Particle Stars
    const pCount = 250;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 22;
      pPos[i + 1] = Math.random() * 9;
      pPos[i + 2] = (Math.random() - 0.5) * 22;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color(activeZone.color),
      size: 0.06,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // 7. Animation & Render Loop bound to Device Orientation & Motion APIs
    let animFrameId: number;
    let autoYaw = 0;

    const renderLoop = () => {
      animFrameId = requestAnimationFrame(renderLoop);

      // Compute total Euler Yaw & Pitch
      let yaw = manualRotRef.current.yaw;
      let pitch = manualRotRef.current.pitch;

      if (isGyroActive && (orientation.alpha || orientation.beta || orientation.gamma)) {
        const alphaRad = (orientation.alpha * Math.PI) / 180;
        const betaRad = (orientation.beta * Math.PI) / 180;

        // Apply orientation + manual offset + sensitivity
        yaw = -alphaRad * sensitivity + manualRotRef.current.yaw;
        pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, (betaRad - Math.PI / 4) * sensitivity));
      } else {
        autoYaw += 0.0012; // slow ambient rotation if static
      }

      const totalYaw = yaw + autoYaw;

      // Camera positions
      const headPos = new THREE.Vector3();
      if (viewpoint === "cockpit") {
        headPos.set(0.35, 1.18, 0.15); // driver seat
      } else {
        const dist = 6.0;
        headPos.set(Math.sin(totalYaw) * dist, 1.8 + pitch * 1.5, Math.cos(totalYaw) * dist);
      }

      const ipd = 0.06; // Eye distance for stereo split
      if (viewpoint === "cockpit") {
        const lookTarget = new THREE.Vector3(
          headPos.x + Math.sin(totalYaw) * Math.cos(pitch),
          headPos.y + Math.sin(pitch),
          headPos.z + Math.cos(totalYaw) * Math.cos(pitch)
        );

        cameraLeft.position.set(headPos.x - ipd / 2, headPos.y, headPos.z);
        cameraLeft.lookAt(lookTarget);

        cameraRight.position.set(headPos.x + ipd / 2, headPos.y, headPos.z);
        cameraRight.lookAt(lookTarget);
      } else {
        cameraLeft.position.copy(headPos).add(new THREE.Vector3(-ipd / 2, 0, 0));
        cameraLeft.lookAt(0, 0.8, 0);

        cameraRight.position.copy(headPos).add(new THREE.Vector3(ipd / 2, 0, 0));
        cameraRight.lookAt(0, 0.8, 0);
      }

      // Render stereo or monocular
      if (vrDisplayMode === "stereo") {
        renderer.setViewport(0, 0, width / 2, height);
        renderer.setScissor(0, 0, width / 2, height);
        renderer.setScissorTest(true);
        renderer.render(scene, cameraLeft);

        renderer.setViewport(width / 2, 0, width / 2, height);
        renderer.setScissor(width / 2, 0, width / 2, height);
        renderer.setScissorTest(true);
        renderer.render(scene, cameraRight);
      } else {
        renderer.setViewport(0, 0, width, height);
        renderer.setScissorTest(false);
        renderer.render(scene, cameraLeft);
      }
    };

    renderLoop();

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
      cancelAnimationFrame(animFrameId);
      renderer.dispose();
    };
  }, [isVrModalOpen, selectedZoneIndex, vrDisplayMode, viewpoint, sensitivity, vehicle, isGyroActive, orientation]);

  const activeVehicle = vehicle || allVehicles[0];

  return (
    <>
      {/* VR Mode Toggle Button */}
      <button
        onClick={handleOpenVR}
        className={`relative group overflow-hidden transition-all duration-300 flex items-center justify-center space-x-2 font-mono font-bold tracking-wider uppercase border rounded-2xl shadow-lg backdrop-blur-xl ${
          compact
            ? "px-3 py-2 text-xs bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border-purple-400/40 shadow-purple-900/30"
            : "px-5 py-3 text-xs bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white border-purple-400/50 shadow-purple-600/30"
        } ${className}`}
      >
        <span className="text-base group-hover:scale-125 transition-transform duration-300">🥽</span>
        <div className="text-left">
          <div className="flex items-center space-x-1.5">
            <span>VR Showroom</span>
            <span
              className={`w-2 h-2 rounded-full ${
                isGyroActive ? "bg-emerald-400 animate-pulse" : "bg-cyan-400"
              }`}
            />
          </div>
          {!compact && (
            <span className="text-[9px] text-purple-200/80 font-mono block leading-none">
              {isDeviceMotionSupported ? "Device Gyro & Motion" : "Touch / Drag 360°"}
            </span>
          )}
        </div>
      </button>

      {/* VR Immersive Viewport Modal */}
      {isVrModalOpen && (
        <div
          ref={containerRef}
          className="fixed inset-0 z-50 bg-black text-white overflow-hidden select-none touch-none"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
        >
          {/* 3D WebGL Canvas */}
          <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

          {/* Center Crosshair Reticle */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
            {vrDisplayMode === "stereo" ? (
              <div className="w-full flex justify-around">
                <div className="w-3 h-3 rounded-full border border-cyan-400 bg-cyan-400/30 animate-pulse" />
                <div className="w-3 h-3 rounded-full border border-cyan-400 bg-cyan-400/30 animate-pulse" />
              </div>
            ) : (
              <div className="relative w-8 h-8 flex items-center justify-center opacity-80">
                <div className="absolute w-full h-[1px] bg-cyan-400/60" />
                <div className="absolute h-full w-[1px] bg-cyan-400/60" />
                <div className="w-2 h-2 rounded-full border border-cyan-300 bg-cyan-400/40" />
              </div>
            )}
          </div>

          {/* Top Control Bar HUD */}
          <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
            {/* Title & Active Zone Indicator */}
            <div className="flex items-center space-x-3 bg-slate-950/90 border border-white/20 px-4 py-2 rounded-2xl backdrop-blur-2xl shadow-2xl">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-xs font-black font-mono uppercase text-white tracking-wider">
                    🥽 BMW VR Showroom
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-400/30 text-[9px] font-mono">
                    {SHOWROOM_ZONES[selectedZoneIndex].name}
                  </span>
                </div>
                {activeVehicle && (
                  <p className="text-[10px] text-cyan-300 font-mono">
                    {activeVehicle.name} ({viewpoint.toUpperCase()} VIEW)
                  </p>
                )}
              </div>
            </div>

            {/* Quick Action Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Gyro Request Button */}
              <button
                onClick={requestSensorPermissions}
                className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition flex items-center space-x-1.5 backdrop-blur-md ${
                  isGyroActive
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                    : "bg-blue-600/30 text-blue-300 border-blue-400/40 hover:bg-blue-600/50"
                }`}
              >
                <span>{isGyroActive ? "📲 Gyro Active" : "📱 Enable Motion"}</span>
              </button>

              {/* Zero Calibration */}
              <button
                onClick={calibrateGyroCenter}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-mono font-bold transition backdrop-blur-md"
                title="Recalibrate camera center to current orientation"
              >
                🎯 Center Horizon
              </button>

              {/* Viewpoint Toggle */}
              <button
                onClick={() => setViewpoint(viewpoint === "cockpit" ? "exterior" : "cockpit")}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold transition shadow-lg shadow-blue-600/30 backdrop-blur-md"
              >
                {viewpoint === "cockpit" ? "🏎️ Exterior View" : "💺 Cockpit View"}
              </button>

              {/* Stereo Split Headset Mode */}
              <button
                onClick={() => setVrDisplayMode(vrDisplayMode === "stereo" ? "mono" : "stereo")}
                className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition backdrop-blur-md ${
                  vrDisplayMode === "stereo"
                    ? "bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-500/30"
                    : "bg-slate-900/90 text-purple-300 border-purple-400/40 hover:bg-purple-900/40"
                }`}
              >
                {vrDisplayMode === "stereo" ? "👓 Stereo View (ON)" : "👓 Cardboard VR"}
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsVrModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-600 border border-white/20 text-white font-bold text-xs transition"
              >
                ✕ Exit VR
              </button>
            </div>
          </div>

          {/* Left Side Pavilion Zone Selector in VR */}
          <div className="absolute left-4 top-24 z-20 hidden md:flex flex-col space-y-2 pointer-events-auto">
            <span className="text-[10px] text-white/50 font-mono uppercase px-1">Pavilion Zone</span>
            {SHOWROOM_ZONES.map((zone, idx) => (
              <button
                key={zone.name}
                onClick={() => setSelectedZoneIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold text-left transition border backdrop-blur-xl ${
                  selectedZoneIndex === idx
                    ? "bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-600/30"
                    : "bg-slate-950/80 text-white/70 border-white/10 hover:text-white hover:bg-white/10"
                }`}
              >
                {zone.name}
              </button>
            ))}
          </div>

          {/* Right Side Telemetry & Motion API Radar HUD */}
          <div className="absolute right-4 top-24 z-20 bg-slate-950/85 border border-white/15 p-3 rounded-2xl backdrop-blur-xl space-y-2 pointer-events-auto w-48 text-[11px] font-mono text-white/80">
            <div className="flex justify-between items-center border-b border-white/10 pb-1 text-cyan-300 font-bold text-[10px]">
              <span>MOTION TELEMETRY</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-white/50">Heading (Yaw):</span>
                <span className="text-white font-bold">{Math.round(orientation.alpha)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Pitch:</span>
                <span className="text-white font-bold">{Math.round(orientation.beta)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Roll:</span>
                <span className="text-white font-bold">{Math.round(orientation.gamma)}°</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-1">
                <span className="text-white/50">G-Force:</span>
                <span className="text-emerald-400 font-bold">{motionData.gForce} G</span>
              </div>
            </div>

            {/* Motion Sensitivity Slider */}
            <div className="pt-2 border-t border-white/10 space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-white/50">Gyro Speed:</span>
                <span className="text-purple-300 font-bold">{sensitivity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={sensitivity}
                onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                className="w-full accent-purple-500 bg-slate-800 rounded-lg cursor-pointer h-1"
              />
            </div>
          </div>

          {/* Bottom Guidance HUD Banner */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 pointer-events-none text-center space-y-1">
            <div className="bg-slate-950/90 border border-purple-500/30 px-5 py-2 rounded-full text-xs font-mono text-purple-200 shadow-2xl backdrop-blur-2xl">
              {hudMessage}
            </div>
            <div className="text-[10px] text-white/50 font-mono">
              Tilt & rotate mobile device or drag screen to inspect BMW vehicles in 360° VR
            </div>
          </div>
        </div>
      )}
    </>
  );
};
