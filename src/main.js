import { Config } from "./core/Config.js";
import { GameLoop } from "./core/GameLoop.js";
import { InputManager } from "./core/InputManager.js";
import { SceneManager } from "./core/SceneManager.js";
import { Renderer2D } from "./rendering/Renderer2D.js";
import { EntitySystem } from "./core/EntitySystem.js";
import { BootScene } from "./scenes/BootScene.js";
import { GameScene } from "./scenes/GameScene.js";
import { Hud } from "./ui/Hud.js";

function init() {
  const canvas = /** @type {HTMLCanvasElement} */ (
    document.getElementById("game-canvas")
  );
  const uiRoot = document.getElementById("ui-layer");

  const config = new Config();
  const renderer = new Renderer2D(canvas, config);
  const input = new InputManager(canvas);
  const entities = new EntitySystem();
  const sceneManager = new SceneManager();

  const hud = new Hud(uiRoot, config);
  hud.attach(); // non-intrusive HUD shell

  // Register scenes
  sceneManager.register("boot", new BootScene(sceneManager, config));
  sceneManager.register(
    "game",
    new GameScene(sceneManager, config, entities, input, renderer, hud)
  );

  sceneManager.setInitial("boot");

  const loop = new GameLoop({
    update: (dt, elapsed) => {
      input.update();
      sceneManager.update(dt, elapsed);
    },
    render: (interp) => {
      renderer.clear();
      sceneManager.render(interp, renderer.context);
    },
  });

  loop.start();
  window.__GAME_LOOP__ = loop; // for debugging
}

window.addEventListener("load", init);