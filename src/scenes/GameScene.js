import { RunState } from "../game/RunState.js";
import { DreamGenerator } from "../game/DreamGenerator.js";
import { AbilitySystem } from "../game/AbilitySystem.js";
import { ClashManager } from "../game/ClashManager.js";
import { GameUI } from "../ui/GameUI.js";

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

    this.runState = null;
    this.dreamGenerator = null;
    this.abilitySystem = null;
    this.clashManager = null;
    this.ui = null;

    this._time = 0;
  }

  onEnter() {
    this.entities.clear();
    this._time = 0;

    this.runState = new RunState(this.config);
    this.dreamGenerator = new DreamGenerator(this.config);
    this.abilitySystem = new AbilitySystem(this.config, this.runState);
    this.clashManager = new ClashManager(this.config, this.runState);

    if (!this.ui) {
      this.ui = new GameUI(
        this.hud.root,
        this.config,
        {
          onDreamSelectionChange: (selectedIds) =>
            this._handleDreamSelectionChange(selectedIds),
          onConfirmDreams: () => this._confirmDreams(),
          onAbilityUse: (abilityKey) => this._useAbility(abilityKey),
          onClashChoice: (choiceId) => this._resolveClash(choiceId),
          onRestart: () => this._restartRun(),
        }
      );
    }

    this._startRun();
  }

  onExit() {
    this.entities.clear();
    if (this.ui) {
      this.ui.detach();
      this.ui = null;
    }
  }

  _startRun() {
    this.runState.reset();
    this._startNight();
  }

  _startNight() {
    this.runState.beginNextNight();
    if (this.runState.isRunOver()) {
      this._finishRun();
      return;
    }

    const dreams = this.dreamGenerator.generateDreams(
      this.runState.nightIndex,
      this.runState.form
    );
    this.runState.setDreamsForNight(dreams);

    this.abilitySystem.onNightStart();

    if (this.ui) {
      this.ui.showNight(this.runState, dreams, this.abilitySystem.getAbilityView());
    }

    this._updateHud();
  }

  _finishRun() {
    const ending = this.runState.computeEnding();
    if (this.ui) {
      this.ui.showEnding(ending, this.runState);
    }
    this._updateHud();
  }

  _restartRun() {
    this._startRun();
  }

  _handleDreamSelectionChange(selectedIds) {
    if (!this.runState || this.runState.phase !== "dream") return;
    this.runState.setSelectedDreams(selectedIds);
    if (this.ui) {
      this.ui.updateSelectionState(this.runState);
    }
  }

  _confirmDreams() {
    if (!this.runState || this.runState.phase !== "dream") return;

    this.abilitySystem.onDreamsLocked();
    this.runState.applyDreamSelection(this.abilitySystem);

    const clashTriggered = this.clashManager.shouldTriggerClash();
    if (clashTriggered) {
      const clash = this.clashManager.createClash();
      this.runState.enterClash(clash);
      if (this.ui) {
        this.ui.showClash(clash, this.runState);
      }
    } else {
      this.runState.finishNightNoClash();
      this._maybeTransformForm();
      this._startNight();
    }

    this._updateHud();
  }

  _useAbility(abilityKey) {
    if (!this.runState) return;
    this.abilitySystem.useAbility(abilityKey);
    if (this.ui) {
      this.ui.showNight(this.runState, this.runState.currentDreams, this.abilitySystem.getAbilityView(), true);
    }
    this._updateHud();
  }

  _resolveClash(choiceId) {
    if (!this.runState || this.runState.phase !== "clash") return;
    this.clashManager.resolveChoice(choiceId);
    this.runState.finishNightAfterClash();
    this._maybeTransformForm();
    this._startNight();
    this._updateHud();
  }

  _maybeTransformForm() {
    const prevForm = this.runState.form;
    this.runState.updateForm();
    const newForm = this.runState.form;
    if (newForm !== prevForm && this.ui) {
      this.ui.flashFormChange(newForm);
    }
  }

  _updateHud() {
    if (!this.hud || !this.runState) return;
    const iconByForm = {
      base: "●",
      demideity: "⬤",
      celestial: "✶",
    };
    const icon = iconByForm[this.runState.form] || "●";
    this.hud.setPrimaryChipValue(
      icon,
      `Night ${this.runState.nightIndex}/${this.config.nightsPerRun}`
    );
    this.hud.setSecondaryChipValue(
      `Power ${this.runState.power} • Suspicion ${this.runState.suspicion}`
    );
  }

  update(dt) {
    this._time += dt;
    this.entities.update(dt);
  }

  render(interp, ctx) {
    this._renderBackground(ctx);
    this._renderCreature(ctx);
  }

  _renderBackground(ctx) {
    const { logicalWidth: w, logicalHeight: h } = this.config;
    const t = this._time;
    const suspicion = this.runState ? this.runState.suspicion : 0;
    const maxSusp = this.config.suspicionMax;
    const intensity = Math.min(1, suspicion / maxSusp);

    ctx.save();

    // Radial glow centered vertically slightly above middle
    const cx = w / 2;
    const cy = h * 0.35;
    const radius = Math.max(w, h) * 0.8;

    const gradient = ctx.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      radius
    );
    const baseInner = "rgba(242, 169, 59, 0.22)";
    const baseOuter = "rgba(0, 0, 0, 0.88)";
    const angryInner = "rgba(255, 92, 92, 0.45)";
    const angryOuter = "rgba(0, 0, 0, 0.9)";

    const mix = (a, b, f) => a + (b - a) * f;
    const parseRGBA = (str) =>
      str
        .replace(/[rgba() ]/g, "")
        .split(",")
        .map(Number);
    const toRGBA = (arr) => `rgba(${arr[0]},${arr[1]},${arr[2]},${arr[3]})`;

    const iInner = parseRGBA(baseInner);
    const aInner = parseRGBA(angryInner);
    const iOuter = parseRGBA(baseOuter);
    const aOuter = parseRGBA(angryOuter);
    const blendedInner = [
      mix(iInner[0], aInner[0], intensity),
      mix(iInner[1], aInner[1], intensity),
      mix(iInner[2], aInner[2], intensity),
      mix(iInner[3], aInner[3], intensity),
    ];
    const blendedOuter = [
      mix(iOuter[0], aOuter[0], intensity),
      mix(iOuter[1], aOuter[1], intensity),
      mix(iOuter[2], aOuter[2], intensity),
      mix(iOuter[3], aOuter[3], intensity),
    ];

    gradient.addColorStop(0, toRGBA(blendedInner));
    gradient.addColorStop(1, toRGBA(blendedOuter));

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Subtle distant "god" ring at top
    ctx.beginPath();
    const pulse = 1 + Math.sin(t * 1.3) * 0.04 * (0.3 + intensity * 0.7);
    const ringRadius = (w * 0.6) * pulse;
    ctx.lineWidth = 1.2 + intensity * 2;
    ctx.strokeStyle = `rgba(245, 243, 232, ${0.1 + intensity * 0.35})`;
    ctx.arc(cx, h * 0.08, ringRadius, 0, Math.PI, true);
    ctx.stroke();

    ctx.restore();
  }

  _renderCreature(ctx) {
    if (!this.runState) return;
    const { logicalWidth: w, logicalHeight: h } = this.config;
    const t = this._time;
    const form = this.runState.form;
    const power = this.runState.power;
    const suspicion = this.runState.suspicion;
    const intensity = Math.min(1, suspicion / this.config.suspicionMax);

    ctx.save();

    const cx = w / 2;
    const cy = h * 0.46;

    // Tether line to "god" above
    ctx.beginPath();
    ctx.lineWidth = 2.2 + power * 0.03;
    const baseAlpha = 0.3 + intensity * 0.4;
    ctx.strokeStyle = `rgba(242, 169, 59, ${baseAlpha})`;
    ctx.moveTo(cx, cy - 40);
    ctx.lineTo(cx, h * 0.08);
    ctx.stroke();

    // Creature body
    let radius = 26;
    if (form === "demideity") radius = 34;
    if (form === "celestial") radius = 38;

    const bob = Math.sin(t * 2.1) * 3 * (0.4 + intensity * 0.6);
    const baseColor = form === "base"
      ? "rgba(245, 243, 232, 0.95)"
      : form === "demideity"
      ? "rgba(242, 220, 180, 0.98)"
      : "rgba(255, 245, 214, 0.98)";

    ctx.translate(0, bob);

    // Outer soft halo
    const haloRadius = radius + 14;
    const haloGrad = ctx.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      haloRadius
    );
    haloGrad.addColorStop(0, "rgba(242, 169, 59, 0.35)");
    haloGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
    ctx.fill();

    // Main body
    ctx.beginPath();
    ctx.fillStyle = baseColor;
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Outline / fractures
    ctx.lineWidth = 2.4;
    ctx.strokeStyle =
      form === "celestial"
        ? `rgba(0, 0, 0, ${0.6 + intensity * 0.25})`
        : "rgba(0, 0, 0, 0.55)";
    ctx.stroke();

    if (form === "demideity" || form === "celestial") {
      const shards = form === "demideity" ? 3 : 5;
      ctx.lineWidth = form === "celestial" ? 1.4 : 1;
      ctx.strokeStyle =
        form === "celestial"
          ? `rgba(255, 255, 255, ${0.45 + intensity * 0.25})`
          : "rgba(255, 255, 255, 0.25)";
      for (let i = 0; i < shards; i++) {
        const angle = (i / shards) * Math.PI * 2 + t * 0.6 * (i % 2 ? 1 : -1);
        const innerR = radius * 0.2;
        const outerR = radius * (0.5 + 0.25 * (i % 2));
        const x1 = cx + Math.cos(angle) * innerR;
        const y1 = cy + Math.sin(angle) * innerR;
        const x2 = cx + Math.cos(angle) * outerR;
        const y2 = cy + Math.sin(angle) * outerR;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    // Simple "face" hint
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    const eyeOffset = radius * 0.35;
    const eyeSize = 3;
    ctx.beginPath();
    ctx.arc(cx - eyeOffset, cy - 4, eyeSize, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffset, cy - 4, eyeSize, 0, Math.PI * 2);
    ctx.fill();

    // Scar marker if any
    if (this.runState.scars.length > 0) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(255, 92, 92, 0.9)";
      ctx.arc(cx, cy + radius * 0.35, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}