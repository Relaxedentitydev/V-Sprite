// BlinkTimer - manages automatic blinking
export class BlinkTimer {
  constructor(layerManager) {
    this.layerManager = layerManager;
    this.running = false;
    this.timeoutId = null;
  }

  start() {
    this.running = true;
    this.scheduleNext();
    console.log('Blink timer started');
  }

  scheduleNext() {
    if (!this.running) return;
    // Random interval between 3 and 7 seconds
    const delay = 3000 + Math.random() * 4000;
    this.timeoutId = setTimeout(() => {
      try {
        this.layerManager.setStateGroup('eyes', 'blink');
        // Hold blink for 120ms then reopen
        setTimeout(() => {
          try {
            this.layerManager.setStateGroup('eyes', 'open');
            this.scheduleNext();
          } catch (error) {
            this.running = false;
          }
        }, 120);
      } catch (error) {
        this.running = false;
      }
    }, delay);
  }

  stop() {
    this.running = false;
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }
}
