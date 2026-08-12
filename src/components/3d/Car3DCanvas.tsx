import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ConfiguratorState } from "../../types";
import {
  trigger3DHoverHaptic,
  trigger3DSelectHaptic,
  triggerHaptic,
  getHapticEnabled,
  setHapticEnabled,
  onHapticTrigger,
  isHapticSupported,
} from "../../utils/haptics";

interface Car3DCanvasProps {
  config: ConfiguratorState;
  environmentMode?: "Studio" | "Night" | "Golden Hour" | "Snow" | "Morning";
  cameraView?: "Front 3/4" | "Rear 3/4" | "Side" | "Cockpit" | "Top" | "Orbit";
  doorsOpen?: boolean;
  hoodOpen?: boolean;
  trunkOpen?: boolean;
  headlightsOn?: boolean;
  isEngineRunning?: boolean;
  onEngineRev?: () => void;
  onToggleDoors?: () => void;
  onToggleHood?: () => void;
  onToggleTrunk?: () => void;
  onSelectPart?: (partName: string) => void;
}

export const Car3DCanvas: React.FC<Car3DCanvasProps> = ({
  config,
  environmentMode = "Studio",
  cameraView = "Front 3/4",
  doorsOpen = false,
  hoodOpen = false,
  trunkOpen = false,
  headlightsOn = true,
  isEngineRunning = false,
  onEngineRev,
  onToggleDoors,
  onToggleHood,
  onToggleTrunk,
  onSelectPart,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // References for animatable car parts
  const bodyMeshRef = useRef<THREE.Mesh | null>(null);
  const wingMeshRef = useRef<THREE.Group | null>(null);
  const leftDoorRef = useRef<THREE.Group | null>(null);
  const rightDoorRef = useRef<THREE.Group | null>(null);
  const hoodRef = useRef<THREE.Group | null>(null);
  const trunkRef = useRef<THREE.Group | null>(null);
  const frontWheelsRef = useRef<THREE.Group[]>([]);
  const rearWheelsRef = useRef<THREE.Group[]>([]);
  const headlightsRef = useRef<THREE.SpotLight[]>([]);
  const ambientLightMeshRef = useRef<THREE.PointLight | null>(null);
  const rainParticlesRef = useRef<THREE.Points | null>(null);

  const [fps, setFps] = useState<number>(60);
  const [hoveredPartInfo, setHoveredPartInfo] = useState<{ name: string; description: string } | null>(null);
  const [isHapticActive, setIsHapticActive] = useState<boolean>(getHapticEnabled());
  const [hapticPulse, setHapticPulse] = useState<boolean>(false);

  // Web Audio Synthesizer for Engine Sound
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Listen to global haptic triggers for visual indicator pulse
  useEffect(() => {
    const unsubscribe = onHapticTrigger((_pattern, _didVibrate) => {
      setHapticPulse(true);
      const timer = setTimeout(() => setHapticPulse(false), 220);
      return () => clearTimeout(timer);
    });
    return unsubscribe;
  }, []);

  const toggleHaptics = () => {
    const next = !isHapticActive;
    setHapticEnabled(next);
    setIsHapticActive(next);
    if (next) {
      triggerHaptic("medium");
    }
  };

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color("#090a0f");

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4.5, 1.8, 5.5);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;

    mountRef.current.innerHTML = "";
    mountRef.current.appendChild(renderer.domElement);

    // 4. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const mainSpot = new THREE.SpotLight(0xffffff, 3.5);
    mainSpot.position.set(8, 12, 8);
    mainSpot.castShadow = true;
    mainSpot.shadow.mapSize.width = 2048;
    mainSpot.shadow.mapSize.height = 2048;
    scene.add(mainSpot);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    fillLight.position.set(-6, 8, -6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf43f5e, 1.5);
    rimLight.position.set(0, 4, -8);
    scene.add(rimLight);

    // Floor setup
    const floorGeo = new THREE.PlaneGeometry(30, 30);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0a0c12,
      roughness: 0.1,
      metalness: 0.8,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // Floor Grid Line Helper
    const grid = new THREE.GridHelper(30, 30, 0x38bdf8, 0x1e293b);
    grid.position.y = 0.001;
    scene.add(grid);

    // 5. Construct Procedural 3D Luxury Hypercar
    const carGroup = new THREE.Group();
    carGroup.name = "AqenixHypercar";

    // Car Body Base
    const bodyLength = 4.4;
    const bodyWidth = 1.9;
    const bodyHeight = 0.8;

    // Body Geometry
    const bodyGeo = new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyLength);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.paintColor || "#0c192e"),
      roughness: config.paintFinish === "matte" ? 0.6 : 0.1,
      metalness: 0.85,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 0.55;
    bodyMesh.castShadow = true;
    bodyMesh.userData = {
      partName: "Paint & Bodywork",
      description: "Click to select custom exterior paint and surface finish",
    };
    bodyMeshRef.current = bodyMesh;
    carGroup.add(bodyMesh);

    // Cockpit Roof / Canopy
    const roofGeo = new THREE.ConeGeometry(1.2, 0.7, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.05,
      metalness: 0.9,
    });
    const roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.position.set(0, 1.1, -0.2);
    roofMesh.rotation.x = -0.15;
    roofMesh.castShadow = true;
    roofMesh.userData = {
      partName: "Cockpit Canopy & Roof",
      description: "Lightweight carbon fiber canopy with laser panoramic glass",
    };
    carGroup.add(roofMesh);

    // Glass Windshield
    const glassGeo = new THREE.BoxGeometry(1.4, 0.5, 1.2);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x111827,
      transparent: true,
      opacity: 0.7,
      roughness: 0.0,
      metalness: 0.9,
      transmission: 0.6,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.set(0, 1.05, 0.2);
    glassMesh.userData = {
      partName: "Cockpit Windshield",
      description: "Acoustic thermal windshield with HUD display glass",
    };
    carGroup.add(glassMesh);

    // Carbon Aero Front Splitter
    const splitterGeo = new THREE.BoxGeometry(2.1, 0.08, 0.6);
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.3,
      metalness: 0.7,
    });
    const splitter = new THREE.Mesh(splitterGeo, carbonMat);
    splitter.position.set(0, 0.18, 2.15);
    splitter.castShadow = true;
    splitter.userData = {
      partName: "Carbon Aero Splitter",
      description: "High-downforce carbon front splitter for track performance",
    };
    carGroup.add(splitter);

    // Rear Active GT Wing Group
    const wingGroup = new THREE.Group();
    wingGroup.position.set(0, 1.0, -2.1);
    const wingBladeGeo = new THREE.BoxGeometry(2.0, 0.05, 0.4);
    const wingBlade = new THREE.Mesh(wingBladeGeo, carbonMat);
    wingBlade.castShadow = true;
    wingBlade.userData = {
      partName: "Active Rear GT Wing",
      description: "Adjustable carbon fiber rear wing with active DRS flap",
    };
    wingGroup.add(wingBlade);

    // Wing Support Pillars
    const pillar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4), carbonMat);
    pillar1.position.set(-0.6, -0.2, 0);
    const pillar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4), carbonMat);
    pillar2.position.set(0.6, -0.2, 0);
    wingGroup.add(pillar1);
    wingGroup.add(pillar2);
    wingMeshRef.current = wingGroup;
    carGroup.add(wingGroup);

    // Left Butterfly Door Group
    const leftDoorGroup = new THREE.Group();
    leftDoorGroup.position.set(0.95, 0.7, 0.2);
    const doorPanelGeo = new THREE.BoxGeometry(0.1, 0.6, 1.2);
    const leftDoorPanel = new THREE.Mesh(doorPanelGeo, bodyMat);
    leftDoorPanel.userData = {
      partName: "Left Butterfly Door",
      description: "Click to toggle butterfly door open or closed",
    };
    leftDoorGroup.add(leftDoorPanel);
    leftDoorRef.current = leftDoorGroup;
    carGroup.add(leftDoorGroup);

    // Right Butterfly Door Group
    const rightDoorGroup = new THREE.Group();
    rightDoorGroup.position.set(-0.95, 0.7, 0.2);
    const rightDoorPanel = new THREE.Mesh(doorPanelGeo, bodyMat);
    rightDoorPanel.userData = {
      partName: "Right Butterfly Door",
      description: "Click to toggle butterfly door open or closed",
    };
    rightDoorGroup.add(rightDoorPanel);
    rightDoorRef.current = rightDoorGroup;
    carGroup.add(rightDoorGroup);

    // Hood Group
    const hoodGroup = new THREE.Group();
    hoodGroup.position.set(0, 0.75, 1.2);
    const hoodMeshGeo = new THREE.BoxGeometry(1.6, 0.08, 1.2);
    const hoodMesh = new THREE.Mesh(hoodMeshGeo, bodyMat);
    hoodMesh.userData = {
      partName: "Carbon Fiber Hood",
      description: "Click to toggle front hood open or closed",
    };
    hoodGroup.add(hoodMesh);
    hoodRef.current = hoodGroup;
    carGroup.add(hoodGroup);

    // Engine Bay / Rear Trunk Group
    const trunkGroup = new THREE.Group();
    trunkGroup.position.set(0, 0.8, -1.2);
    const trunkMeshGeo = new THREE.BoxGeometry(1.7, 0.08, 1.2);
    const trunkMesh = new THREE.Mesh(trunkMeshGeo, bodyMat);
    trunkMesh.userData = {
      partName: "V12 Engine Bay Cover",
      description: "Click to reveal twin-turbo V12 engine block",
    };
    trunkGroup.add(trunkMesh);

    // Detailed Engine Block inside Trunk
    const engineBlockGeo = new THREE.BoxGeometry(0.8, 0.4, 0.8);
    const engineBlockMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });
    const engineBlock = new THREE.Mesh(engineBlockGeo, engineBlockMat);
    engineBlock.position.set(0, -0.25, 0);
    engineBlock.userData = {
      partName: "800HP V12 Engine",
      description: "Click to rev twin-turbo V12 engine audio synthesizer",
    };
    trunkGroup.add(engineBlock);

    trunkRef.current = trunkGroup;
    carGroup.add(trunkGroup);

    // Headlights (Spotlights)
    const hl1 = new THREE.SpotLight(0x38bdf8, 5, 12, Math.PI / 6, 0.5);
    hl1.position.set(0.7, 0.55, 2.1);
    hl1.target.position.set(0.7, 0.0, 10);
    scene.add(hl1);
    scene.add(hl1.target);

    const hl2 = new THREE.SpotLight(0x38bdf8, 5, 12, Math.PI / 6, 0.5);
    hl2.position.set(-0.7, 0.55, 2.1);
    hl2.target.position.set(-0.7, 0.0, 10);
    scene.add(hl2);
    scene.add(hl2.target);
    headlightsRef.current = [hl1, hl2];

    // Ambient Interior Light
    const ambientPt = new THREE.PointLight(new THREE.Color(config.ambientLighting || "#38bdf8"), 3, 3);
    ambientPt.position.set(0, 0.9, 0);
    carGroup.add(ambientPt);
    ambientLightMeshRef.current = ambientPt;

    // Wheels Construction (Front & Rear)
    const wheelRadius = 0.38;
    const wheelWidth = 0.28;
    const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 24);
    wheelGeo.rotateZ(Math.PI / 2);

    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2, metalness: 0.8 });
    const caliperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.caliperColor || "#e11d48"),
      metalness: 0.8,
      roughness: 0.2,
    });

    const createWheel = (x: number, y: number, z: number, wheelName: string) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(x, y, z);
      const tire = new THREE.Mesh(wheelGeo, wheelMat);
      tire.castShadow = true;
      tire.userData = {
        partName: wheelName,
        description: "Click to customize rim design & brake caliper colors",
      };
      wGroup.add(tire);

      // Caliper
      const caliperGeo = new THREE.BoxGeometry(0.08, 0.2, 0.15);
      const caliper = new THREE.Mesh(caliperGeo, caliperMat);
      caliper.position.set(0, 0.1, 0);
      caliper.userData = {
        partName: `${wheelName} Brake Caliper`,
        description: "High-performance ceramic brake caliper",
      };
      wGroup.add(caliper);

      return wGroup;
    };

    const fw1 = createWheel(0.95, 0.38, 1.4, "Front Right Wheel & Caliper");
    const fw2 = createWheel(-0.95, 0.38, 1.4, "Front Left Wheel & Caliper");
    const rw1 = createWheel(0.98, 0.38, -1.4, "Rear Right Wheel & Caliper");
    const rw2 = createWheel(-0.98, 0.38, -1.4, "Rear Left Wheel & Caliper");

    carGroup.add(fw1);
    carGroup.add(fw2);
    carGroup.add(rw1);
    carGroup.add(rw2);

    frontWheelsRef.current = [fw1, fw2];
    rearWheelsRef.current = [rw1, rw2];

    scene.add(carGroup);

    // Weather Particles (Rain / Snow)
    const particleCount = 400;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePos[i] = (Math.random() - 0.5) * 15;
      particlePos[i + 1] = Math.random() * 10;
      particlePos[i + 2] = (Math.random() - 0.5) * 15;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);
    rainParticlesRef.current = particleSystem;

    // 6. Raycaster Setup for 3D Component Hover & Haptics
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let currentHoveredName: string | null = null;

    const domElement = renderer.domElement;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(carGroup.children, true);

      let foundPart: { name: string; description: string } | null = null;
      for (const hit of intersects) {
        if (hit.object.userData && hit.object.userData.partName) {
          foundPart = {
            name: hit.object.userData.partName,
            description: hit.object.userData.description || "",
          };
          break;
        }
      }

      if (foundPart?.name !== currentHoveredName) {
        currentHoveredName = foundPart?.name || null;
        if (foundPart) {
          // Trigger subtle Vibration API haptic feedback on hovering 3D component
          trigger3DHoverHaptic();
          setHoveredPartInfo(foundPart);
          domElement.style.cursor = "pointer";
        } else {
          setHoveredPartInfo(null);
          domElement.style.cursor = "grab";
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(carGroup.children, true);

      for (const hit of intersects) {
        if (hit.object.userData && hit.object.userData.partName) {
          const partName = hit.object.userData.partName as string;
          // Trigger medium haptic vibration on selecting/clicking 3D component
          trigger3DSelectHaptic();

          if (partName.includes("Door")) {
            if (onToggleDoors) onToggleDoors();
          } else if (partName.includes("Hood")) {
            if (onToggleHood) onToggleHood();
          } else if (partName.includes("Engine") || partName.includes("V12")) {
            if (onToggleTrunk) onToggleTrunk();
            if (onEngineRev) onEngineRev();
            playEngineRevSound();
          } else if (partName.includes("Wheel") || partName.includes("Rim")) {
            if (onSelectPart) onSelectPart("wheels");
          } else if (partName.includes("Paint") || partName.includes("Bodywork")) {
            if (onSelectPart) onSelectPart("paint");
          }
          break;
        }
      }
    };

    domElement.addEventListener("pointermove", handlePointerMove);
    domElement.addEventListener("pointerdown", handlePointerDown);

    // 7. Animation Loop & Control Loop
    let animationFrameId: number;
    let lastTime = performance.now();
    let frameCount = 0;
    let angle = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // FPS Counter
      const now = performance.now();
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(frameCount);
        frameCount = 0;
        lastTime = now;
      }

      // Smooth Door Animation
      if (leftDoorRef.current && rightDoorRef.current) {
        const targetRotZ = doorsOpen ? 0.9 : 0;
        leftDoorRef.current.rotation.z += (targetRotZ - leftDoorRef.current.rotation.z) * 0.08;
        rightDoorRef.current.rotation.z += (-targetRotZ - rightDoorRef.current.rotation.z) * 0.08;
      }

      // Smooth Hood Animation
      if (hoodRef.current) {
        const targetRotX = hoodOpen ? -0.8 : 0;
        hoodRef.current.rotation.x += (targetRotX - hoodRef.current.rotation.x) * 0.08;
      }

      // Smooth Trunk Animation
      if (trunkRef.current) {
        const targetRotX = trunkOpen ? 0.8 : 0;
        trunkRef.current.rotation.x += (targetRotX - trunkRef.current.rotation.x) * 0.08;
      }

      // Particle Fall Animation
      if (rainParticlesRef.current) {
        const positions = rainParticlesRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 1; i < particleCount * 3; i += 3) {
          positions[i] -= 0.12;
          if (positions[i] < 0) positions[i] = 10;
        }
        rainParticlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      // Engine Vibration Idle Effect
      if (isEngineRunning) {
        carGroup.position.y = Math.sin(now * 0.05) * 0.005;
      } else {
        carGroup.position.y = 0;
      }

      // Camera Angle Animations
      if (cameraRef.current) {
        if (cameraView === "Orbit") {
          angle += 0.008;
          cameraRef.current.position.x = Math.sin(angle) * 6.5;
          cameraRef.current.position.z = Math.cos(angle) * 6.5;
          cameraRef.current.position.y = 2.0;
        } else if (cameraView === "Front 3/4") {
          cameraRef.current.position.lerp(new THREE.Vector3(4.5, 1.8, 5.2), 0.05);
        } else if (cameraView === "Rear 3/4") {
          cameraRef.current.position.lerp(new THREE.Vector3(-4.5, 1.8, -5.2), 0.05);
        } else if (cameraView === "Side") {
          cameraRef.current.position.lerp(new THREE.Vector3(6.5, 1.2, 0), 0.05);
        } else if (cameraView === "Cockpit") {
          cameraRef.current.position.lerp(new THREE.Vector3(0.3, 1.05, 0.1), 0.05);
        } else if (cameraView === "Top") {
          cameraRef.current.position.lerp(new THREE.Vector3(0, 8.5, 0.1), 0.05);
        }
        cameraRef.current.lookAt(0, 0.6, 0);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Responsive Resize Handler
    const handleResize = () => {
      if (!mountRef.current || !renderer || !camera) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      domElement.removeEventListener("pointermove", handlePointerMove);
      domElement.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Effect: Dynamic Color Updates from Configurator State
  useEffect(() => {
    if (bodyMeshRef.current) {
      const mat = bodyMeshRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(config.paintColor || "#0c192e");
      mat.roughness = config.paintFinish === "matte" ? 0.65 : 0.1;
      mat.metalness = 0.85;
    }

    if (ambientLightMeshRef.current) {
      ambientLightMeshRef.current.color.set(config.ambientLighting || "#38bdf8");
    }

    headlightsRef.current.forEach((hl) => {
      hl.intensity = headlightsOn ? 5 : 0;
    });
  }, [config, headlightsOn]);

  // Effect: Environment Mode Lighting
  useEffect(() => {
    if (!sceneRef.current) return;
    if (environmentMode === "Night") {
      sceneRef.current.background = new THREE.Color("#030712");
      if (rainParticlesRef.current) rainParticlesRef.current.visible = true;
    } else if (environmentMode === "Golden Hour") {
      sceneRef.current.background = new THREE.Color("#451a03");
      if (rainParticlesRef.current) rainParticlesRef.current.visible = false;
    } else if (environmentMode === "Snow") {
      sceneRef.current.background = new THREE.Color("#1e293b");
      if (rainParticlesRef.current) rainParticlesRef.current.visible = true;
    } else {
      sceneRef.current.background = new THREE.Color("#090a0f");
      if (rainParticlesRef.current) rainParticlesRef.current.visible = false;
    }
  }, [environmentMode]);

  // Sound Synth Generator for Engine Start / Rev
  const playEngineRevSound = () => {
    triggerHaptic("heavy");
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(90, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(480, ctx.currentTime + 0.4);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.3);
    } catch (e) {
      console.warn("Audio synthesis not supported or blocked", e);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[460px] bg-slate-950 overflow-hidden rounded-2xl border border-slate-800 shadow-2xl group">
      {/* 3D WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating HUD Performance Stats & Haptics Control */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <div className="flex items-center space-x-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/60 text-xs font-mono text-slate-300">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>3D WEBGL: {fps} FPS</span>
          <span className="text-slate-600">|</span>
          <span className="text-sky-400 font-semibold">{environmentMode.toUpperCase()}</span>
        </div>

        {/* Vibration API Haptic Feedback HUD Toggle & Indicator */}
        <button
          onClick={toggleHaptics}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition shadow-lg ${
            isHapticActive
              ? hapticPulse
                ? "bg-purple-500/80 text-white border-purple-300 scale-105 ring-2 ring-purple-400/50"
                : "bg-purple-900/60 text-purple-200 border-purple-500/40 hover:bg-purple-800/80"
              : "bg-slate-900/80 text-slate-400 border-slate-700/60 hover:text-slate-200"
          }`}
          title="Toggle Vibration API Haptic Feedback for 3D component hover"
        >
          <span className={`text-sm ${hapticPulse ? "animate-bounce" : ""}`}>📳</span>
          <span>Haptics: {isHapticActive ? "ON" : "OFF"}</span>
          {isHapticActive && isHapticSupported() && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          )}
        </button>
      </div>

      {/* Hovered 3D Component Active Haptic Tooltip Overlay */}
      {hoveredPartInfo && (
        <div className="absolute top-16 left-4 z-10 bg-slate-900/95 border border-cyan-500/50 p-3 rounded-2xl shadow-2xl backdrop-blur-md max-w-xs animate-fade-in pointer-events-none">
          <div className="flex items-center space-x-2 text-cyan-400 font-mono font-bold text-xs uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>3D Component Hovered</span>
          </div>
          <h4 className="text-sm font-black text-white mt-0.5">{hoveredPartInfo.name}</h4>
          <p className="text-[11px] text-slate-300 font-sans mt-0.5">{hoveredPartInfo.description}</p>
          <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-purple-300">
            <span>📳 Haptic Pulse Triggered</span>
            <span className="text-emerald-400 font-bold">Vibration API Active</span>
          </div>
        </div>
      )}

      {/* Audio Engine Rev Button */}
      <button
        onClick={playEngineRevSound}
        className="absolute bottom-4 right-4 z-10 flex items-center space-x-2 bg-rose-600/90 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-rose-500/20 transition-all transform active:scale-95"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 0112.728 0" />
        </svg>
        <span>START V12 ENGINE</span>
      </button>
    </div>
  );
};
