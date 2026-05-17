// VoiceDetector - uses Web Audio API for voice activity detection
export class VoiceDetector {
  constructor(layerManager) {
    this.layerManager = layerManager;
    this.threshold = 0.015;
    this.releaseDelay = 120;
    this.releaseTimer = null;
    this.isTalking = false;
    this.stream = null;
    this.analyser = null;
    this.audioContext = null;
    this.running = false;
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = this.audioContext.createMediaStreamSource(this.stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 512;
      source.connect(this.analyser);
      this.running = true;
      this.tick();
      console.log('Voice detection started');
    } catch (error) {
      console.error('Microphone access denied or unavailable:', error);
    }
  }

  tick = () => {
    if (!this.running) return;

    try {
      const data = new Float32Array(this.analyser.fftSize);
      this.analyser.getFloatTimeDomainData(data);

      // Calculate RMS volume
      const rms = Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);

      if (rms > this.threshold) {
        if (!this.isTalking) {
          this.isTalking = true;
          this.layerManager.setStateGroup('mouth', 'talking');
        }
        clearTimeout(this.releaseTimer);
        this.releaseTimer = setTimeout(() => {
          this.isTalking = false;
          this.layerManager.setStateGroup('mouth', 'closed');
        }, this.releaseDelay);
      }
    } catch (error) {
      // Silently ignore errors to prevent infinite error spam
      // Just stop running instead of crashing repeatedly
      this.running = false;
    }

    requestAnimationFrame(this.tick);
  };

  setThreshold(value) {
    this.threshold = value;
  }

  setReleaseDelay(ms) {
    this.releaseDelay = ms;
  }

  stop() {
    this.running = false;
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}
