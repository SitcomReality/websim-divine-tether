export class SceneManager {
  constructor() {
    this.scenes = new Map();
    this.currentKey = null;
    this.currentScene = null;
    this._pendingChange = null;
  }

  register(key, scene) {
    this.scenes.set(key, scene);
  }

  setInitial(key) {
    this._queueChange(key);
  }

  switchTo(key, data) {
    this._queueChange(key, data);
  }

  _queueChange(key, data) {
    this._pendingChange = { key, data };
  }

  _applyPendingChange() {
    if (!this._pendingChange) return;

    const { key, data } = this._pendingChange;
    this._pendingChange = null;

    if (this.currentScene && typeof this.currentScene.onExit === "function") {
      this.currentScene.onExit();
    }

    this.currentKey = key;
    this.currentScene = this.scenes.get(key) || null;

    if (this.currentScene && typeof this.currentScene.onEnter === "function") {
      this.currentScene.onEnter(data);
    }
  }

  update(dt, elapsed) {
    if (this._pendingChange) {
      this._applyPendingChange();
    }

    if (!this.currentScene) return;
    if (typeof this.currentScene.update === "function") {
      this.currentScene.update(dt, elapsed);
    }
  }

  render(interp, ctx) {
    if (!this.currentScene) return;
    if (typeof this.currentScene.render === "function") {
      this.currentScene.render(interp, ctx);
    }
  }
}

