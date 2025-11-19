export class BootScene {
  /**
   * @param {import("../core/SceneManager.js").SceneManager} sceneManager
   * @param {import("../core/Config.js").Config} config
   */
  constructor(sceneManager, config) {
    this.sceneManager = sceneManager;
    this.config = config;
    this._timer = 0;
  }

  onEnter() {
    this._timer = 0;
  }

  update(dt) {
    this._timer += dt;

    // Placeholder boot; immediately switch to main game
    if (this._timer > 0.05) {
      this.sceneManager.switchTo("game");
    }
  }

  render() {
    // Intentionally empty: minimal boot scene
  }

  onExit() {}
}