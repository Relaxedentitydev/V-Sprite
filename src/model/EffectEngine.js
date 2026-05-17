// EffectEngine - handles redeem effects (shake, bounce, spin, etc)
export class EffectEngine {
  constructor(layerManager, root, app) {
    this.layerManager = layerManager;
    this.root = root;
    this.app = app;
    this.queue = [];
    this.running = false;
  }

  trigger(effectId, manifest) {
    if (!manifest.redeemEffects || !manifest.redeemEffects[effectId]) {
      console.warn(`Unknown effect: ${effectId}`);
      return;
    }
    const effectConfig = manifest.redeemEffects[effectId];
    this.queue.push(effectConfig);
    if (!this.running) {
      this.processNext();
    }
  }

  processNext() {
    if (this.queue.length === 0) {
      this.running = false;
      return;
    }
    this.running = true;
    const effect = this.queue.shift();
    this.play(effect).then(() => this.processNext());
  }

  play(effect) {
    return new Promise(resolve => {
      switch (effect.type) {
        case 'shake':
          this.playShake(effect.duration).then(resolve);
          break;
        case 'bounce':
          this.playBounce(effect.duration).then(resolve);
          break;
        case 'spin':
          this.playSpin(effect.duration).then(resolve);
          break;
        case 'layerShow':
          this.layerManager.setLayerVisible(effect.layerId, true);
          setTimeout(() => {
            this.layerManager.setLayerVisible(effect.layerId, false);
            resolve();
          }, effect.duration);
          break;
        case 'mouthState':
          this.layerManager.setStateGroup('mouth', effect.state);
          setTimeout(() => {
            this.layerManager.setStateGroup('mouth', 'closed');
            resolve();
          }, effect.duration);
          break;
        default:
          resolve();
      }
    });
  }

  playShake(duration) {
    return new Promise(resolve => {
      const originX = this.root.x;
      const originY = this.root.y;
      const intensity = 8;
      const start = Date.now();

      const shake = () => {
        const elapsed = Date.now() - start;
        if (elapsed >= duration) {
          this.root.x = originX;
          this.root.y = originY;
          return resolve();
        }
        this.root.x = originX + (Math.random() - 0.5) * intensity * 2;
        this.root.y = originY + (Math.random() - 0.5) * intensity * 2;
        requestAnimationFrame(shake);
      };
      shake();
    });
  }

  playBounce(duration) {
    return new Promise(resolve => {
      const originY = this.root.y;
      const peakY = originY - 40;
      const start = Date.now();

      const bounce = () => {
        const elapsed = Date.now() - start;
        const t = elapsed / duration;
        if (t >= 1) {
          this.root.y = originY;
          return resolve();
        }
        // Parabolic arc
        this.root.y = originY + (peakY - originY) * Math.sin(t * Math.PI);
        requestAnimationFrame(bounce);
      };
      bounce();
    });
  }

  playSpin(duration) {
    return new Promise(resolve => {
      const start = Date.now();

      const spin = () => {
        const elapsed = Date.now() - start;
        const t = elapsed / duration;
        if (t >= 1) {
          this.root.rotation = 0;
          return resolve();
        }
        this.root.rotation = t * Math.PI * 2;
        requestAnimationFrame(spin);
      };
      spin();
    });
  }
}
