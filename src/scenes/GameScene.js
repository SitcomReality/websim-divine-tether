export class GameScene {
  /**
   * @param {import("../core/SceneManager.js").SceneManager} sceneManager
   * @param {import("../core/Config.js").Config} config
   * @param {import("../core/EntitySystem.js").EntitySystem} entities
   * @param {import("../core/InputManager.js").InputManager} input
   * @param {import("../rendering/Renderer2D.js").Renderer2D} renderer
   * @param {import("../ui/Hud.js").Hud} hud
   */
  constructor(sceneManager, config, entities, input, renderer, hud) {
    this.sceneManager = sceneManager;
    this.config = config;
    this.entities = entities;
    this.input = input;
    this.renderer = renderer;
    this.hud = hud;

    this.player = null;
  }

  onEnter() {
    this.entities.clear();
    const { logicalWidth, logicalHeight } = this.config;

    this.player = this.entities.create({
      x: logicalWidth / 2,
      y: logicalHeight / 2,
      radius: 14,
      color: "#f2a93b",
    });

    this.hud.setPrimaryChipValue("●", "READY");
  }

  onExit() {
    this.entities.clear();
  }

  _updatePlayerMovement(dt) {
    if (!this.player) return;

    const p = this.player;
    const speed = this.config.playerSpeed;

    let moveX = 0;
    let moveY = 0;

    // Keyboard (desktop)
    if (this.input.isKeyDown("arrowleft") || this.input.isKeyDown("a")) {
      moveX -= 1;
    }
    if (this.input.isKeyDown("arrowright") || this.input.isKeyDown("d")) {
      moveX += 1;
    }
    if (this.input.isKeyDown("arrowup") || this.input.isKeyDown("w")) {
      moveY -= 1;
    }
    if (this.input.isKeyDown("arrowdown") || this.input.isKeyDown("s")) {
      moveY += 1;
    }

    // Simple pointer steering (mobile & desktop)
    if (this.input.pointer.active) {
      const targetX = this.input.pointer.x / window.devicePixelRatio;
      const targetY = this.input.pointer.y / window.devicePixelRatio;
      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const len = Math.hypot(dx, dy);
      if (len > 4) {
        moveX = dx / len;
        moveY = dy / len;
      }
    }

    // Normalize
    const len = Math.hypot(moveX, moveY);
    if (len > 0) {
      moveX /= len;
      moveY /= len;
    }

    p.vx = moveX * speed;
    p.vy = moveY * speed;

    // Stay in bounds
    p.x = Math.max(p.radius, Math.min(this.config.logicalWidth - p.radius, p.x));
    p.y = Math.max(
      p.radius,
      Math.min(this.config.logicalHeight - p.radius, p.y)
    );
  }

  update(dt) {
    this._updatePlayerMovement(dt);
    this.entities.update(dt);
  }

  render(interp, ctx) {
    // Background grid for spatial reference
    this._renderGrid(ctx);

    // Entities
    this.entities.forEach((entity) => {
      this._renderEntity(ctx, entity);
    });
  }

  _renderGrid(ctx) {
    const { logicalWidth: w, logicalHeight: h } = this.config;
    ctx.save();
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = "rgba(255,255,255,0.04)";

    const step = 32;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  _renderEntity(ctx, e) {
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = e.color || "#f5f3e8";
    ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    ctx.fill();

    // Soft outline
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(0,0,0,0.6)";
    ctx.stroke();

    ctx.restore();
  }
}