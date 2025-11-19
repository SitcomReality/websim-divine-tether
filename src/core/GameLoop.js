export class GameLoop {
  /**
   * @param {{update: (dt:number, elapsed:number)=>void, render: (interp:number)=>void}} handlers
   */
  constructor({ update, render }) {
    this.updateFn = update;
    this.renderFn = render;

    this.accumulator = 0;
    this.lastTime = 0;
    this.running = false;

    this.fixedDelta = 1 / 60;
    this.maxAccumulator = this.fixedDelta * 8;
    this.elapsed = 0;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    const loop = (time) => {
      if (!this.running) return;
      const frameTime = (time - this.lastTime) / 1000;
      this.lastTime = time;

      this.accumulator += frameTime;
      if (this.accumulator > this.maxAccumulator) {
        this.accumulator = this.maxAccumulator;
      }

      while (this.accumulator >= this.fixedDelta) {
        this.elapsed += this.fixedDelta;
        this.updateFn(this.fixedDelta, this.elapsed);
        this.accumulator -= this.fixedDelta;
      }

      const interpolation = this.accumulator / this.fixedDelta;
      this.renderFn(interpolation);

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
  }
}