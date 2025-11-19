export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;

    this.keys = new Set();
    this.pointer = {
      active: false,
      x: 0,
      y: 0,
      deltaX: 0,
      deltaY: 0,
      justPressed: false,
      justReleased: false,
    };

    this._lastPointerX = 0;
    this._lastPointerY = 0;

    this._setupKeyboard();
    this._setupPointer();
  }

  _setupKeyboard() {
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.key.toLowerCase());
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
  }

  _setupPointer() {
    const start = (x, y) => {
      this.pointer.active = true;
      this.pointer.justPressed = true;
      this._lastPointerX = x;
      this._lastPointerY = y;
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.deltaX = 0;
      this.pointer.deltaY = 0;
    };

    const move = (x, y) => {
      const dx = x - this._lastPointerX;
      const dy = y - this._lastPointerY;
      this._lastPointerX = x;
      this._lastPointerY = y;
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.deltaX += dx;
      this.pointer.deltaY += dy;
    };

    const end = () => {
      this.pointer.active = false;
      this.pointer.justReleased = true;
      this.pointer.deltaX = 0;
      this.pointer.deltaY = 0;
    };

    this.canvas.addEventListener(
      "pointerdown",
      (e) => {
        this.canvas.setPointerCapture(e.pointerId);
        start(e.clientX, e.clientY);
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "pointermove",
      (e) => {
        if (!this.pointer.active) return;
        move(e.clientX, e.clientY);
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "pointerup",
      (e) => {
        this.canvas.releasePointerCapture(e.pointerId);
        end();
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "pointercancel",
      () => {
        end();
      },
      { passive: true }
    );
  }

  update() {
    // Clear one-frame flags
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
    this.pointer.deltaX = 0;
    this.pointer.deltaY = 0;
  }

  isKeyDown(key) {
    return this.keys.has(key.toLowerCase());
  }
}

