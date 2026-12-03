export class GameAudio {
  private context: AudioContext | null = null;
  private pulseTimer: ReturnType<typeof setInterval> | null = null;
  private pulseStep = 0;
  private bossPulse = false;
  private pulseActive = false;
  private pulsePaused = false;
  muted = false;
  unlock() {
    if (!this.context) this.context = new AudioContext();
    if (!this.muted) void this.context.resume();
    if (this.pulseActive && !this.pulseTimer) {
      this.schedulePulseInterval();
    }
  }
  suspend() {
    if (this.context && this.context.state === "running") {
      void this.context.suspend();
    }
  }
  resume() {
    if (this.context && !this.muted && this.context.state === "suspended") {
      void this.context.resume();
    }
  }
  startPulse() {
    this.pulseActive = true;
    this.pulsePaused = false;
    this.pulseStep = 0;
    this.schedulePulseInterval();
  }
  setPulsePaused(paused: boolean) {
    this.pulsePaused = paused;
  }
  stopPulse() {
    this.pulseActive = false;
    this.pulsePaused = false;
    this.bossPulse = false;
    if (this.pulseTimer) {
      clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
  }
  setBossPulse(active: boolean) {
    if (this.bossPulse === active) return;
    this.bossPulse = active;
    if (this.pulseActive) {
      this.schedulePulseInterval();
    }
  }
  private schedulePulseInterval() {
    if (this.pulseTimer) {
      clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (!this.pulseActive || typeof window === "undefined") return;
    const intervalMs = this.bossPulse ? 290 : 520;
    this.pulseTimer = setInterval(() => this.tickPulse(), intervalMs);
  }
  private tickPulse() {
    if (
      !this.pulseActive ||
      this.pulsePaused ||
      this.muted ||
      !this.context ||
      this.context.state !== "running"
    ) {
      return;
    }
    const c = this.context;
    const now = c.currentTime;
    const notes = this.bossPulse ? [55, 82.41, 65.41, 98.0] : [55, 55, 65.41, 73.42];
    const freq = notes[this.pulseStep % notes.length] ?? 55;
    this.pulseStep += 1;

    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();
    const duration = this.bossPulse ? 0.16 : 0.24;
    const peakGain = this.bossPulse ? 0.018 : 0.013;

    osc.type = this.bossPulse ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(freq, now);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(this.bossPulse ? 240 : 170, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }
  play(
    kind:
      "shot" | "hit" | "boom" | "level" | "coin" | "crit" | "nova" | "siren" | "supply" | "dash",
    pitchMult = 1,
  ) {
    if (this.muted || !this.context || this.context.state === "suspended") return;
    const c = this.context;
    const now = c.currentTime;

    if (kind === "siren") {
      for (let i = 0; i < 2; i++) {
        const o = c.createOscillator();
        const g = c.createGain();
        const t0 = now + i * 0.22;
        o.type = "sawtooth";
        o.frequency.setValueAtTime(340, t0);
        o.frequency.linearRampToValueAtTime(620, t0 + 0.11);
        o.frequency.linearRampToValueAtTime(320, t0 + 0.21);
        g.gain.setValueAtTime(0.045, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.21);
        o.connect(g);
        g.connect(c.destination);
        o.start(t0);
        o.stop(t0 + 0.21);
      }
      return;
    }

    if (kind === "nova") {
      const sub = c.createOscillator();
      const subGain = c.createGain();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.36);
      subGain.gain.setValueAtTime(0.09, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      sub.connect(subGain);
      subGain.connect(c.destination);
      sub.start(now);
      sub.stop(now + 0.36);

      const shimmer = c.createOscillator();
      const shGain = c.createGain();
      shimmer.type = "triangle";
      shimmer.frequency.setValueAtTime(1200, now);
      shimmer.frequency.exponentialRampToValueAtTime(320, now + 0.28);
      shGain.gain.setValueAtTime(0.03, now);
      shGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      shimmer.connect(shGain);
      shGain.connect(c.destination);
      shimmer.start(now);
      shimmer.stop(now + 0.28);
      return;
    }

    const o = c.createOscillator();
    const g = c.createGain();
    const tones: Record<
      "shot" | "hit" | "boom" | "level" | "coin" | "crit" | "supply" | "dash",
      [number, number, number, number]
    > = {
      shot: [700, 150, 0.06, 0.015],
      hit: [160, 50, 0.08, 0.03],
      boom: [90, 20, 0.25, 0.08],
      level: [400, 1200, 0.4, 0.08],
      coin: [1000, 1600, 0.08, 0.025],
      crit: [1350, 2100, 0.09, 0.032],
      supply: [520, 1180, 0.28, 0.055],
      dash: [920, 240, 0.16, 0.05],
    };
    const [start, end, length, volume] = tones[kind];
    o.type = kind === "boom" ? "sawtooth" : kind === "crit" ? "triangle" : "sine";
    o.frequency.setValueAtTime(start * pitchMult, now);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, end * pitchMult), now + length);
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + length);
    o.connect(g);
    g.connect(c.destination);
    o.start(now);
    o.stop(now + length);
  }
  dispose() {
    this.stopPulse();
    void this.context?.close();
  }
}
