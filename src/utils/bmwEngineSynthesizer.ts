import { EngineAudioProfile, DriveModeKey } from "./engineAudioProfiles";

export interface SynthesizerConfig {
  profile: EngineAudioProfile;
  driveMode: DriveModeKey;
  isTitaniumExhaust?: boolean;
  isCarbonPackage?: boolean;
  masterVolume?: number; // 0.0 to 1.0
}

export class BMWEngineSynthesizer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private subBassGain: GainNode | null = null;
  private subBassOsc: OscillatorNode | null = null;

  private oscillators: OscillatorNode[] = [];
  private oscGains: GainNode[] = [];

  private turboOsc: OscillatorNode | null = null;
  private turboGain: GainNode | null = null;
  private turboFilter: BiquadFilterNode | null = null;

  private popBuffer: AudioBuffer | null = null;

  private isRunning: boolean = false;
  private currentRpm: number = 800;
  private targetRpm: number = 800;
  private rpmAnimFrame: number | null = null;

  private config: SynthesizerConfig;

  constructor(config: SynthesizerConfig) {
    this.config = {
      masterVolume: 0.35,
      isTitaniumExhaust: false,
      isCarbonPackage: false,
      ...config,
    };
    this.currentRpm = config.profile.idleRpm || 800;
    this.targetRpm = this.currentRpm;
  }

  // Initialize Web Audio Context and Node Graph
  public async init(): Promise<void> {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    const now = this.ctx.currentTime;

    // Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.config.masterVolume || 0.35, now);
    this.masterGain.connect(this.ctx.destination);

    // Engine Primary Resonant Biquad Filter
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = "lowpass";

    const modeSetting = this.config.profile.driveModes[this.config.driveMode];
    let cutoff = 240 * (modeSetting?.filterCutoffMultiplier || 1.0);
    let q = 2.5;

    if (this.config.isTitaniumExhaust) {
      cutoff *= 1.35;
      q = 4.2; // Sharper resonance peak for titanium
    }

    this.engineFilter.frequency.setValueAtTime(cutoff, now);
    this.engineFilter.Q.setValueAtTime(q, now);
    this.engineFilter.connect(this.masterGain);

    // Create Exhaust Crackle Noise Buffer
    this.createPopNoiseBuffer();

    // Setup Turbo Whistle Synthesizer
    if (this.config.profile.hasTurboWhistle) {
      this.setupTurboSynthesizer();
    }
  }

  // Create random white noise buffer for exhaust pops/crackles
  private createPopNoiseBuffer() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 0.08; // 80ms transient
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    this.popBuffer = buffer;
  }

  // Setup High-Frequency Turbocharger Whistle
  private setupTurboSynthesizer() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    this.turboOsc = this.ctx.createOscillator();
    this.turboOsc.type = "sine";
    this.turboOsc.frequency.setValueAtTime(1800, now);

    this.turboFilter = this.ctx.createBiquadFilter();
    this.turboFilter.type = "bandpass";
    this.turboFilter.frequency.setValueAtTime(2400, now);
    this.turboFilter.Q.setValueAtTime(6.0, now);

    this.turboGain = this.ctx.createGain();
    this.turboGain.gain.setValueAtTime(0.001, now);

    this.turboOsc.connect(this.turboFilter);
    this.turboFilter.connect(this.turboGain);
    this.turboGain.connect(this.masterGain);

    this.turboOsc.start(now);
  }

  // Start Engine Ignition and Idle
  public async startEngine(): Promise<void> {
    await this.init();
    if (!this.ctx || !this.masterGain || !this.engineFilter) return;

    this.stopEngineNodes();
    const now = this.ctx.currentTime;
    const profile = this.config.profile;
    const modeSetting = profile.driveModes[this.config.driveMode];

    // Build Stack of Harmonic Oscillators matching engine cylinder firing order
    profile.harmonics.forEach((h) => {
      if (!this.ctx || !this.engineFilter) return;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      osc.type = h.type;
      const baseFreq = profile.fundamentalBaseFreq * h.multiplier;
      osc.frequency.setValueAtTime(baseFreq, now);

      let gainVal = h.gain * (modeSetting?.gainMultiplier || 1.0);
      if (this.config.isTitaniumExhaust) gainVal *= 1.25;

      oscGain.gain.setValueAtTime(gainVal, now);

      osc.connect(oscGain);
      oscGain.connect(this.engineFilter);

      osc.start(now);

      this.oscillators.push(osc);
      this.oscGains.push(oscGain);
    });

    // Sub-bass rumble node
    if (profile.subBassFreq > 0) {
      this.subBassOsc = this.ctx.createOscillator();
      this.subBassGain = this.ctx.createGain();

      this.subBassOsc.type = "sine";
      this.subBassOsc.frequency.setValueAtTime(profile.subBassFreq, now);

      let subGain = 0.3 * (modeSetting?.gainMultiplier || 1.0);
      if (this.config.isTitaniumExhaust) subGain *= 1.3;

      this.subBassGain.gain.setValueAtTime(subGain, now);

      this.subBassOsc.connect(this.subBassGain);
      this.subBassGain.connect(this.masterGain);

      this.subBassOsc.start(now);
    }

    this.isRunning = true;
    this.currentRpm = profile.idleRpm;
    this.targetRpm = profile.idleRpm;

    // Start Smooth RPM Animation Loop
    this.startRpmLoop();

    // Trigger Ignition Crank Burst
    this.playIgnitionCrankSound();
  }

  // Stop Engine and clear nodes
  public stopEngine(): void {
    if (this.rpmAnimFrame) {
      cancelAnimationFrame(this.rpmAnimFrame);
      this.rpmAnimFrame = null;
    }
    this.stopEngineNodes();
    this.isRunning = false;
  }

  private stopEngineNodes(): void {
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {}
    });
    this.oscGains.forEach((g) => {
      try {
        g.disconnect();
      } catch (e) {}
    });
    this.oscillators = [];
    this.oscGains = [];

    if (this.subBassOsc) {
      try {
        this.subBassOsc.stop();
        this.subBassOsc.disconnect();
      } catch (e) {}
      this.subBassOsc = null;
    }
    if (this.subBassGain) {
      try {
        this.subBassGain.disconnect();
      } catch (e) {}
      this.subBassGain = null;
    }
  }

  // Smooth RPM Interpolation Loop
  private startRpmLoop() {
    const updateRpm = () => {
      if (!this.isRunning) return;

      // Smooth lerp towards target RPM
      const diff = this.targetRpm - this.currentRpm;
      this.currentRpm += diff * 0.12;

      // Update Audio Node Frequencies & Filters to match current RPM
      this.applyRpmToAudio(this.currentRpm);

      this.rpmAnimFrame = requestAnimationFrame(updateRpm);
    };
    updateRpm();
  }

  // Map RPM value to Audio Frequency & Filter Parameters
  private applyRpmToAudio(rpm: number) {
    if (!this.ctx || !this.isRunning) return;

    const now = this.ctx.currentTime;
    const profile = this.config.profile;
    const modeSetting = profile.driveModes[this.config.driveMode];

    // Compute RPM Ratio (0.0 at idle, 1.0 at max redline)
    const rpmRatio = Math.max(0, Math.min(1, (rpm - profile.idleRpm) / (profile.maxRpm - profile.idleRpm)));

    // 1. Update Engine Harmonics Frequencies
    const rpmScaleFactor = 1 + rpmRatio * 4.5;
    this.oscillators.forEach((osc, i) => {
      const h = profile.harmonics[i];
      if (h) {
        const targetFreq = profile.fundamentalBaseFreq * h.multiplier * rpmScaleFactor;
        osc.frequency.setTargetAtTime(targetFreq, now, 0.04);
      }
    });

    // 2. Update Sub-bass frequency & intensity
    if (this.subBassOsc && profile.subBassFreq > 0) {
      const targetSubFreq = profile.subBassFreq + rpmRatio * 50;
      this.subBassOsc.frequency.setTargetAtTime(targetSubFreq, now, 0.05);
    }

    // 3. Update Engine Resonant Filter Cutoff
    if (this.engineFilter) {
      let baseCutoff = 220 + rpmRatio * 1800;
      baseCutoff *= modeSetting?.filterCutoffMultiplier || 1.0;
      if (this.config.isTitaniumExhaust) baseCutoff *= 1.3;

      this.engineFilter.frequency.setTargetAtTime(baseCutoff, now, 0.04);
    }

    // 4. Update Turbo Spool Whistle
    if (this.turboOsc && this.turboGain && this.turboFilter && profile.hasTurboWhistle) {
      const turboFreq = 1600 + rpmRatio * 4200;
      const turboGainVal = rpmRatio > 0.15 ? (rpmRatio - 0.15) * 0.08 : 0.001;

      this.turboOsc.frequency.setTargetAtTime(turboFreq, now, 0.05);
      this.turboFilter.frequency.setTargetAtTime(turboFreq + 400, now, 0.05);
      this.turboGain.gain.setTargetAtTime(turboGainVal, now, 0.05);
    }
  }

  // Set target throttle RPM
  public setTargetRpm(rpm: number) {
    const profile = this.config.profile;
    this.targetRpm = Math.max(profile.idleRpm, Math.min(profile.maxRpm, rpm));
  }

  // Trigger a full throttle REV surge with overruns
  public triggerThrottleRev() {
    if (!this.isRunning) return;

    const profile = this.config.profile;
    const peakRpm = profile.maxRpm * 0.88;

    // Rev up rapidly
    this.targetRpm = peakRpm;

    // Trigger overrun pops upon dropping RPM back down
    setTimeout(() => {
      this.targetRpm = profile.idleRpm;
      if (profile.hasExhaustPops) {
        this.triggerExhaustCrackleBurst();
      }
    }, 650);
  }

  // Trigger realistic overrun crackles & pops
  public triggerExhaustCrackleBurst() {
    if (!this.ctx || !this.masterGain || !this.popBuffer) return;

    const modeSetting = this.config.profile.driveModes[this.config.driveMode];
    const popProb = (modeSetting?.popProbability || 0.3) * (this.config.isTitaniumExhaust ? 1.5 : 1.0);

    // Number of pops in burst
    const numPops = Math.floor(2 + Math.random() * 5);

    for (let i = 0; i < numPops; i++) {
      if (Math.random() < popProb) {
        const delay = 0.1 + i * (0.08 + Math.random() * 0.12);
        setTimeout(() => {
          this.playSingleExhaustPop();
        }, delay * 1000);
      }
    }
  }

  private playSingleExhaustPop() {
    if (!this.ctx || !this.masterGain || !this.popBuffer) return;

    try {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      src.buffer = this.popBuffer;

      // Filter pops
      filter.type = "bandpass";
      const [minF, maxF] = this.config.profile.popFrequencyRange || [150, 300];
      const popFreq = minF + Math.random() * (maxF - minF);
      filter.frequency.setValueAtTime(popFreq, now);
      filter.Q.setValueAtTime(3.5, now);

      const popGainVal = (0.12 + Math.random() * 0.18) * (this.config.isTitaniumExhaust ? 1.4 : 1.0);
      gain.gain.setValueAtTime(popGainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      src.start(now);
    } catch (e) {
      console.error("Exhaust pop error", e);
    }
  }

  private playIgnitionCrankSound() {
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(25, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.25);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  // Update Settings dynamically
  public updateConfig(newConfig: Partial<SynthesizerConfig>) {
    this.config = { ...this.config, ...newConfig };
    if (this.masterGain && this.ctx && newConfig.masterVolume !== undefined) {
      this.masterGain.gain.setTargetAtTime(newConfig.masterVolume, this.ctx.currentTime, 0.05);
    }
  }

  public getCurrentRpm(): number {
    return Math.round(this.currentRpm);
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }

  public destroy() {
    this.stopEngine();
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (e) {}
      this.ctx = null;
    }
  }
}
