let DREAM_ID = 1;

export class DreamGenerator {
  /**
   * @param {import("../core/Config.js").Config} config
   */
  constructor(config) {
    this.config = config;

    this.templates = [
      {
        key: "soft_fields",
        basePower: 3,
        baseVolatility: 1,
        tag: null,
        label: "Quiet Meadow",
        hint: "Gentle dreams of grass and distant bells.",
      },
      {
        key: "hidden_fear",
        basePower: 4,
        baseVolatility: 3,
        tag: "chaotic",
        label: "Buried Fear",
        hint: "A spike of panic under calm waters.",
      },
      {
        key: "guardian",
        basePower: 2,
        baseVolatility: 1,
        tag: "shielding",
        label: "Guardian Echo",
        hint: "A dream of protection wraps around the tether.",
      },
      {
        key: "frayed_prayer",
        basePower: 5,
        baseVolatility: 4,
        tag: "redirect",
        label: "Frayed Prayer",
        hint: "Prayer meant for another catches on your thread.",
      },
      {
        key: "storm_sky",
        basePower: 6,
        baseVolatility: 5,
        tag: "chaotic",
        label: "Storm-Sky Surge",
        hint: "Thunder rolls in a god’s forgotten language.",
      },
      {
        key: "ember",
        basePower: 1,
        baseVolatility: 0,
        tag: null,
        label: "Candle Ember",
        hint: "Small warmth, barely noticed by the heavens.",
      },
      // Relic-type dreams: no immediate power, but grant a persistent effect
      {
        key: "chalice_relic",
        basePower: 0,
        baseVolatility: 3,
        tag: "relic",
        label: "Overflowing Chalice",
        hint: "A vessel for stolen prayers, widening the space before the gods strike.",
        relicKey: "chalice",
        relicName: "Overflowing Chalice",
        relicDescription: "+Max suspicion; more room before a clash.",
      },
      {
        key: "redirect_amulet_relic",
        basePower: 0,
        baseVolatility: 2,
        tag: "relic",
        label: "Intercepting Amulet",
        hint: "Threads twist toward you; redirected prayers burn brighter.",
        relicKey: "redirect_amulet",
        relicName: "Intercepting Amulet",
        relicDescription: "+Power from redirect dreams (prayers meant for another).",
      },
      {
        key: "prayer_lens_relic",
        basePower: 0,
        baseVolatility: 2,
        tag: "relic",
        label: "Prayer-Lens Shard",
        hint: "A broken focus that catches stray hymns along the tether.",
        relicKey: "prayer_lens",
        relicName: "Prayer Lens",
        relicDescription: "Siphons a trickle of extra power from redirected prayers.",
      },
    ];
  }

  generateDreams(nightIndex, form) {
    const count = this.config.dreamsPerNight;
    const out = [];
    for (let i = 0; i < count; i++) {
      const t = this._pickTemplate(nightIndex, form, i);
      const id = DREAM_ID++;
      const variance = (n) => n + (Math.random() < 0.5 ? 0 : 1);
      const power = variance(
        t.basePower + Math.floor((nightIndex - 1) * 0.5)
      );
      const volatility = variance(
        t.baseVolatility +
          Math.floor((nightIndex - 1) * 0.4) +
          (form === "celestial" ? 1 : 0)
      );

      out.push({
        id,
        key: t.key,
        label: t.label,
        hint: t.hint,
        power: Math.max(0, power),
        volatility: Math.max(0, volatility),
        tag: t.tag,
        relicKey: t.relicKey || null,
        relicName: t.relicName || null,
        relicDescription: t.relicDescription || null,
      });
    }
    return out;
  }

  _pickTemplate(nightIndex, form, index) {
    // Slight bias: later nights and higher forms more likely to get volatile types
    const pool = [...this.templates];
    const bias = nightIndex + (form === "demideity" ? 1 : 0) + (form === "celestial" ? 2 : 0);

    pool.sort((a, b) => {
      const score = (t) =>
        t.baseVolatility +
        (t.tag === "chaotic" ? 1 : 0) +
        (t.tag === "redirect" ? 1 : 0);
      return score(a) - score(b);
    });

    const roll = Math.random() * (3 + bias);
    if (roll > 3 && pool.length > 3) {
      return pool[pool.length - 1 - (index % 2)];
    }
    if (roll > 1.5 && pool.length > 2) {
      return pool[pool.length - 2];
    }
    return pool[(index + nightIndex) % pool.length];
  }
}