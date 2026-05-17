// IdleAnimator - manages idle animations (breathing, sway)
export class IdleAnimator {
  constructor(root, app) {
    this.root = root;
    this.app = app;
    this.time = 0;
    this.enabled = true;
    this.baseY = root.y;
  }

  start() {
    if (this.app && this.app.ticker) {
      this.app.ticker.add(this.update);
    }
    console.log('Idle animations started');
  }

  update = (delta) => {
    if (!this.enabled || !this.root) return;
    
    try {
      this.time += delta * 0.01;

      // Breathing — gentle vertical scale oscillation
      this.root.scale.y = 1.0 + Math.sin(this.time * 0.7) * 0.004;

      // Sway — gentle rotation
      this.root.rotation = Math.sin(this.time * 0.4) * 0.006;
    } catch (error) {
      // Silently ignore errors to prevent infinite error spam
      this.enabled = false;
    }
  };

  stop() {
    this.app.ticker.remove(this.update);
  }
}
