export class Renderer2D {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import("../core/Config.js").Config} config
   */
  constructor(canvas, config) {
    this.canvas = canvas;
    this.config = config;
    this.context = canvas.getContext("2d", { alpha: false });

    // Device pixel ratio handling
    this.pixelRatio = window.devicePixelRatio || 1;

    this._updateSize();
    window.addEventListener("resize", () => this._updateSize());
  }

  _updateSize() {
    const { logicalWidth, logicalHeight } = this.config;

    const parent = this.canvas.parentElement || document.body;
    const rect = parent.getBoundingClientRect();

    // Fit logical size entirely inside viewport while preserving aspect
    const scaleX = rect.width / logicalWidth;
    const scaleY = rect.height / logicalHeight;
    const scale = Math.min(scaleX, scaleY);

    const displayWidth = Math.round(logicalWidth * scale);
    const displayHeight = Math.round(logicalHeight * scale);

    this.canvas.style.width = `${displayWidth}px`;
    this.canvas.style.height = `${displayHeight}px`;

    this.canvas.width = Math.floor(displayWidth * this.pixelRatio);
    this.canvas.height = Math.floor(displayHeight * this.pixelRatio);

    this.context.setTransform(
      this.pixelRatio * scale,
      0,
      0,
      this.pixelRatio * scale,
      0,
      0
    );
  }

  clear() {
    const { context: ctx, config } = this;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();
  }
}