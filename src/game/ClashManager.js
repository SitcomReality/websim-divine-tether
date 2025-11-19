export class ClashManager {
  /**
   * @param {import("../core/Config.js").Config} config
   * @param {import("./RunState.js").RunState} runState
   */
  constructor(config, runState) {
    this.config = config;
    this.runState = runState;
  }

  shouldTriggerClash() {
    const susp = this.runState.suspicion;
    const thresholds = this.config.suspicionThresholds;

    if (susp >= thresholds.high) return true;
    if (susp >= thresholds.medium) {
      const chance = 0.25 + 0.1 * this.runState.clashesSurvived;
      return Math.random() < chance;
    }
    return false;
  }

  createClash() {
    const templates = this._getTemplates();
    const t = templates[Math.floor(Math.random() * templates.length)];

    const choices = t.choices.map((c, idx) => ({
      id: `${t.key}_${idx}`,
      label: c.label,
      description: c.description,
      apply: c.apply,
    }));

    return {
      key: t.key,
      title: t.title,
      text: t.text,
      choices,
    };
  }

  resolveChoice(choiceId) {
    const clash = this.runState.activeClash;
    if (!clash) return;

    const choice = clash.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    choice.apply(this.runState);

    this.runState.clashHistory.push({
      clashKey: clash.key,
      choiceId,
    });
  }

  _getTemplates() {
    return [
      {
        key: "burn_power",
        title: "A God’s Glance",
        text: "A distant eye opens along the tether. The creature’s light flares in its gaze.",
        choices: [
          {
            label: "Burn Power",
            description: "Sacrifice much of your stored power to dim the tether.",
            apply: (state) => {
              const loss = Math.round(state.power * 0.4);
              state.power = Math.max(0, state.power - loss);
              state.suspicion = Math.max(
                0,
                state.suspicion - this.config.suspicionThresholds.medium
              );
              state.safetyBias += 1;
            },
          },
          {
            label: "Take the Scar",
            description: "Let divine fire mark the creature, drawing both fear and strength.",
            apply: (state) => {
              state.addScar({ type: "burn" });
              state.power += 4;
              state.suspicion = Math.min(
                this.config.suspicionMax,
                state.suspicion + 2
              );
            },
          },
        ],
      },
      {
        key: "lose_ability",
        title: "Tangled Threads",
        text: "The tether catches on another’s prayer. The gods tug, confused and angry.",
        choices: [
          {
            label: "Mute the Tether",
            description: "Lose some future strength but slip away.",
            apply: (state) => {
              state.latentSuspicion = 0;
              state.safetyBias += 1;
            },
          },
          {
            label: "Offer a Scar",
            description: "Let the creature’s form twist, trading safety for power.",
            apply: (state) => {
              state.addScar({ type: "twist" });
              state.power += 3;
              state.suspicion = Math.min(
                this.config.suspicionMax,
                state.suspicion + 3
              );
            },
          },
        ],
      },
      {
        key: "shatter_choice",
        title: "Shattering Hymn",
        text: "A hymn meant for a god fractures against your tether, shards of worship embedding in the creature.",
        choices: [
          {
            label: "Deflect",
            description: "Let the hymn tear at the tether, weakening it.",
            apply: (state) => {
              state.power = Math.max(0, state.power - 3);
              state.suspicion = Math.max(
                0,
                state.suspicion - this.config.suspicionThresholds.low
              );
            },
          },
          {
            label: "Absorb",
            description: "Take the shards into the creature. Brilliant, and dangerous.",
            apply: (state) => {
              state.addScar({ type: "hymn" });
              state.power += 6;
              state.suspicion = Math.min(
                this.config.suspicionMax,
                state.suspicion + this.config.suspicionThresholds.medium
              );
            },
          },
        ],
      },
    ];
  }
}