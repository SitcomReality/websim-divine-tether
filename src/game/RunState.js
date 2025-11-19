export class RunState {
  /**
   * @param {import("../core/Config.js").Config} config
   */
  constructor(config) {
    this.config = config;
    this.reset();
  }

  reset() {
    this.nightIndex = 0;
    this.power = 0;
    this.suspicion = 0;
    this.form = "base"; // base | demideity | celestial
    this.phase = "dream"; // dream | clash | ending
    this.currentDreams = [];
    this.selectedDreamIds = new Set();
    this.scars = [];
    this.clashesSurvived = 0;
    this.safetyBias = 0; // positive = tends toward safety, negative = risk
    this.clashHistory = [];
    this.latentSuspicion = 0;

    // Single-slot relic inventory and passive modifiers
    this.activeRelic = null; // { key, name, description } | null
    this.suspicionMaxBonus = 0;
    this.redirectPowerBonus = 0;
    this.prayerInterceptLevel = 0;
  }

  isRunOver() {
    return this.nightIndex >= this.config.nightsPerRun;
  }

  beginNextNight() {
    if (this.isRunOver()) return;
    this.nightIndex += 1;
    this.phase = "dream";
    this.currentDreams = [];
    this.selectedDreamIds.clear();

    // Suspicion decays slightly between nights plus stored latent
    const decay = this.config.suspicionDecayPerNight;
    this.suspicion = Math.max(0, this.suspicion - decay + this.latentSuspicion);
    this.latentSuspicion = 0;
  }

  setDreamsForNight(dreams) {
    this.currentDreams = dreams || [];
  }

  setSelectedDreams(ids) {
    this.selectedDreamIds = new Set(ids);
  }

  applyDreamSelection(abilitySystem) {
    let totalPower = 0;
    let totalSuspicion = 0;

    const selectedDreams = this.currentDreams.filter((d) =>
      this.selectedDreamIds.has(d.id)
    );

    for (const dream of selectedDreams) {
      let p = dream.power;
      let s = dream.volatility;

      const mod = abilitySystem.modifyDream(dream);
      p += mod.powerDelta;
      s += mod.suspicionDelta;

      // Apply prayer interception bonus: some redirected prayers turn into power
      if (dream.tag === "redirect" && this.prayerInterceptLevel > 0) {
        p += this.prayerInterceptLevel;
      }

      totalPower += p;
      totalSuspicion += s;

      if (dream.tag === "shielding") {
        abilitySystem.applyShieldingTag();
      } else if (dream.tag === "redirect") {
        this.latentSuspicion += Math.round(s * 0.5);
        totalSuspicion -= Math.round(s * 0.5);
      } else if (dream.tag === "chaotic") {
        const swing = Math.random() < 0.5 ? -2 : 2;
        totalPower += swing;
      }

      // Picking up a relic: single-slot inventory, replacing any existing relic
      if (dream.relicKey) {
        this._applyRelic(dream);
      }
    }

    totalPower = Math.max(0, totalPower);
    totalSuspicion = Math.max(0, totalSuspicion);

    totalSuspicion = abilitySystem.applyIncomingSuspicion(totalSuspicion);

    this.power += totalPower;
    this.suspicion = Math.min(
      this.getSuspicionMax(),
      this.suspicion + totalSuspicion
    );

    if (selectedDreams.length === 0) {
      this.safetyBias += 1;
    } else if (totalSuspicion >= this.config.suspicionThresholds.medium) {
      this.safetyBias -= 1;
    }
  }

  _applyRelic(dream) {
    // Reset previous relic effects
    this.suspicionMaxBonus = 0;
    this.redirectPowerBonus = 0;
    this.prayerInterceptLevel = 0;

    this.activeRelic = {
      key: dream.relicKey,
      name: dream.relicName,
      description: dream.relicDescription,
    };

    // Attach simple, readable effects per relic key
    switch (dream.relicKey) {
      case "chalice":
        // The Chalice grants a little more room before panic
        this.suspicionMaxBonus = 8;
        break;
      case "redirect_amulet":
        // The amulet strengthens intercepted prayers (redirect dreams)
        this.redirectPowerBonus = 1;
        break;
      case "prayer_lens":
        // The lens helps siphon a trickle of power from redirected prayers
        this.prayerInterceptLevel = 1;
        break;
      default:
        break;
    }
  }

  getSuspicionMax() {
    return this.config.suspicionMax + (this.suspicionMaxBonus || 0);
  }

  enterClash(clash) {
    this.phase = "clash";
    this.activeClash = clash;
  }

  finishNightNoClash() {
    this.phase = "dream";
    this.activeClash = null;
  }

  finishNightAfterClash() {
    this.phase = "dream";
    this.activeClash = null;
    this.clashesSurvived++;
  }

  addScar(scar) {
    this.scars.push(scar);
  }

  updateForm() {
    const p = this.power;
    const thresholds = this.config.powerPerForm;
    let newForm = "base";
    if (p >= thresholds.demideityToCelestial) {
      newForm = "celestial";
    } else if (p >= thresholds.baseToDemideity) {
      newForm = "demideity";
    }
    this.form = newForm;
  }

  computeEnding() {
    this.phase = "ending";

    const power = this.power;
    const suspicion = this.suspicion;
    const clashes = this.clashesSurvived;
    const scars = this.scars.length;
    const thresholds = this.config.powerPerForm;

    let key = "hidden_pet";
    let title = "Hidden Pet";
    let text =
      "You keep the creature small and quiet. The distant gods never truly notice, and the tether hums in obscurity.";

    const highPower = power >= thresholds.demideityToCelestial;
    const midPower = power >= thresholds.baseToDemideity;
    const highSusp = suspicion >= this.config.suspicionThresholds.medium;

    if (highPower && clashes >= 2 && scars >= 2) {
      key = "scarred_celestial";
      title = "Scarred Celestial";
      text =
        "In defiance of distant eyes, the creature erupts into fractured light. Scars burn across its form, a warning the gods cannot ignore.";
    } else if (midPower && clashes >= 1 && highSusp) {
      key = "hunted_broken";
      title = "Hunted and Broken";
      text =
        "The gods strike, again and again. You cling to the tether, burned and shaken, carrying a creature the heavens now fear.";
    } else if (midPower && clashes <= 1 && suspicion < this.config.suspicionThresholds.medium) {
      key = "quiet_demideity";
      title = "Quiet Demideity";
      text =
        "Power coils gently around the creature. It stands on the threshold of divinity, unnoticed, radiant in the spaces between prayers.";
    }

    return {
      key,
      title,
      text,
      power,
      suspicion,
      clashes,
      scars,
      form: this.form,
      safetyBias: this.safetyBias,
    };
  }
}