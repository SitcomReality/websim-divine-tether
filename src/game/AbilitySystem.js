export class AbilitySystem {
  /**
   * @param {import("../core/Config.js").Config} config
   * @param {import("./RunState.js").RunState} runState
   */
  constructor(config, runState) {
    this.config = config;
    this.runState = runState;

    this.shieldCharges = 0;
    this.redirectPenalty = 0;
    this.severScars = 0;

    this.shieldActiveThisNight = false;
  }

  onNightStart() {
    this.shieldActiveThisNight = false;
  }

  onDreamsLocked() {
    // no-op for now; hook for later
  }

  // Called per dream to tweak its values
  modifyDream(dream) {
    let powerDelta = 0;
    let suspicionDelta = 0;

    if (this.redirectPenalty !== 0) {
      powerDelta -= this.redirectPenalty;
    }

    // Relic: redirect amulet strengthens prayers meant for another
    if (dream.tag === "redirect" && this.runState.redirectPowerBonus > 0) {
      powerDelta += this.runState.redirectPowerBonus;
    }

    return { powerDelta, suspicionDelta };
  }

  applyIncomingSuspicion(baseSuspicion) {
    let s = baseSuspicion;

    if (this.shieldActiveThisNight && s > 0) {
      s = Math.max(0, Math.round(s * 0.4));
      this.shieldActiveThisNight = false;
    }

    return s;
  }

  applyShieldingTag() {
    this.shieldCharges = Math.min(this.shieldCharges + 1, 3);
  }

  getAbilityView() {
    const power = this.runState.power;
    const thresholds = this.config.powerPerForm;

    const abilities = [
      {
        key: "shield",
        label: "Shield",
        description: "Soften suspicion once.",
        available: power >= thresholds.baseToDemideity,
        uses: this.shieldCharges,
        highlight: this.shieldActiveThisNight,
      },
      {
        key: "redirect",
        label: "Redirect",
        description: "Shift risk forward; dreams yield less.",
        available: power >= thresholds.baseToDemideity,
        uses: this.redirectPenalty !== 0 ? 1 : 0,
        highlight: this.redirectPenalty !== 0,
      },
      {
        key: "sever",
        label: "Sever",
        description: "Cut the tether briefly; may scar.",
        available: power >= thresholds.demideityToCelestial,
        uses: this.severScars,
        highlight: false,
      },
    ];

    return abilities;
  }

  useAbility(key) {
    if (key === "shield") {
      this._useShield();
    } else if (key === "redirect") {
      this._useRedirect();
    } else if (key === "sever") {
      this._useSever();
    }
  }

  _useShield() {
    if (this.runState.power < this.config.powerPerForm.baseToDemideity) return;
    if (this.shieldCharges <= 0) {
      this.shieldCharges = 1;
    }
    this.shieldActiveThisNight = true;
  }

  _useRedirect() {
    if (this.runState.power < this.config.powerPerForm.baseToDemideity) return;
    if (this.redirectPenalty === 0) {
      this.redirectPenalty = 1;
      this.runState.latentSuspicion += 2;
    } else {
      this.redirectPenalty = 0;
    }
  }

  _useSever() {
    if (this.runState.power < this.config.powerPerForm.demideityToCelestial) return;
    // Sever: freeze suspicion this night by pushing most incoming into latent, but risk scar.
    this.runState.latentSuspicion += Math.max(0, Math.round(this.runState.suspicion * 0.3));
    this.runState.suspicion = Math.max(0, Math.round(this.runState.suspicion * 0.3));

    if (Math.random() < 0.5) {
      this.severScars++;
      this.runState.addScar({
        type: "sever",
      });
    }
  }
}