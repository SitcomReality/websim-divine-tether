export class GameUI {
  /**
   * @param {HTMLElement} root
   * @param {import("../core/Config.js").Config} config
   * @param {{
   *  onDreamSelectionChange: (ids:number[])=>void,
   *  onConfirmDreams: ()=>void,
   *  onAbilityUse: (key:string)=>void,
   *  onClashChoice: (choiceId:string)=>void,
   *  onRestart: ()=>void
   * }} handlers
   */
  constructor(root, config, handlers) {
    this.root = root;
    this.config = config;
    this.handlers = handlers;

    this._container = null;
    this._powerBar = null;
    this._suspBar = null;
    this._formLabel = null;
    this._nightLabel = null;
    this._dreamList = null;
    this._confirmButton = null;
    this._abilitiesContainer = null;
    this._textTitle = null;
    this._textBody = null;
    this._clashChoices = null;
    this._restartButton = null;
    this._buffsLabel = null;

    this._selectedDreamIds = new Set();

    this.attach();
  }

  attach() {
    if (!this.root || this._container) return;

    const container = document.createElement("div");
    container.className = "game-ui";

    const top = document.createElement("div");
    top.className = "game-ui-top";

    const meters = document.createElement("div");
    meters.className = "game-ui-meters";

    const power = document.createElement("div");
    power.className = "meter meter-power";
    const powerLabel = document.createElement("div");
    powerLabel.className = "meter-label";
    powerLabel.textContent = "POWER";
    const powerFill = document.createElement("div");
    powerFill.className = "meter-fill";
    power.appendChild(powerLabel);
    power.appendChild(powerFill);
    this._powerBar = powerFill;

    const susp = document.createElement("div");
    susp.className = "meter meter-suspicion";
    const suspLabel = document.createElement("div");
    suspLabel.className = "meter-label";
    suspLabel.textContent = "SUSPICION";
    const suspFill = document.createElement("div");
    suspFill.className = "meter-fill";
    susp.appendChild(suspLabel);
    susp.appendChild(suspFill);
    this._suspBar = suspFill;

    meters.appendChild(power);
    meters.appendChild(susp);

    const summary = document.createElement("div");
    summary.className = "game-ui-summary";
    const nightLabel = document.createElement("div");
    nightLabel.className = "summary-line";
    const formLabel = document.createElement("div");
    formLabel.className = "summary-line summary-form";
    const buffsLabel = document.createElement("div");
    buffsLabel.className = "summary-line summary-buffs";
    summary.appendChild(nightLabel);
    summary.appendChild(formLabel);
    summary.appendChild(buffsLabel);
    this._nightLabel = nightLabel;
    this._formLabel = formLabel;
    this._buffsLabel = buffsLabel;

    top.appendChild(meters);
    top.appendChild(summary);

    const middle = document.createElement("div");
    middle.className = "game-ui-middle";

    const textBlock = document.createElement("div");
    textBlock.className = "game-text";
    const textTitle = document.createElement("div");
    textTitle.className = "game-text-title";
    const textBody = document.createElement("div");
    textBody.className = "game-text-body";
    textBlock.appendChild(textTitle);
    textBlock.appendChild(textBody);
    this._textTitle = textTitle;
    this._textBody = textBody;

    middle.appendChild(textBlock);

    const bottom = document.createElement("div");
    bottom.className = "game-ui-bottom";

    const dreamsArea = document.createElement("div");
    dreamsArea.className = "dreams-area";
    this._dreamList = dreamsArea;

    const abilitiesRow = document.createElement("div");
    abilitiesRow.className = "abilities-row";
    this._abilitiesContainer = abilitiesRow;

    const bottomBar = document.createElement("div");
    bottomBar.className = "bottom-bar";

    const confirm = document.createElement("button");
    confirm.type = "button";
    confirm.className = "primary-button";
    confirm.textContent = "Siphon dreams";
    confirm.addEventListener("click", () => {
      this.handlers.onConfirmDreams();
    });
    this._confirmButton = confirm;

    const clashChoices = document.createElement("div");
    clashChoices.className = "clash-choices";
    this._clashChoices = clashChoices;

    const restartButton = document.createElement("button");
    restartButton.type = "button";
    restartButton.className = "primary-button restart-button";
    restartButton.textContent = "Begin another run";
    restartButton.style.display = "none";
    restartButton.addEventListener("click", () => {
      this.handlers.onRestart();
    });
    this._restartButton = restartButton;

    bottomBar.appendChild(confirm);
    bottomBar.appendChild(restartButton);

    bottom.appendChild(dreamsArea);
    bottom.appendChild(abilitiesRow);
    bottom.appendChild(clashChoices);
    bottom.appendChild(bottomBar);

    container.appendChild(top);
    container.appendChild(middle);
    container.appendChild(bottom);

    this.root.appendChild(container);
    this._container = container;
  }

  detach() {
    if (this._container && this.root.contains(this._container)) {
      this.root.removeChild(this._container);
    }
    this._container = null;
  }

  showNight(runState, dreams, abilities, suppressText = false) {
    if (!this._container) return;

    this._restartButton.style.display = "none";
    this._clashChoices.innerHTML = "";
    this._confirmButton.style.display = "inline-flex";

    this._selectedDreamIds.clear();
    this._renderDreams(runState, dreams);
    this._renderAbilities(abilities);
    this._updateMeters(runState);
    this._updateSummary(runState);
    this._updateBuffs(runState);

    if (!suppressText) {
      this._textTitle.textContent = `Night ${runState.nightIndex}`;
      this._textBody.textContent =
        "Dreams pool along the tether. Choose which fragments to siphon this night.";
    }
  }

  updateSelectionState(runState) {
    if (!this._dreamList) return;
    const maxSel = runState
      ? runState.config?.maxDreamSelections || this.config.maxDreamSelections
      : this.config.maxDreamSelections;

    let selectedCount = 0;
    const cards = this._dreamList.querySelectorAll(".dream-card");
    cards.forEach((card) => {
      const id = Number(card.dataset.id);
      if (this._selectedDreamIds.has(id)) {
        card.classList.add("selected");
        selectedCount++;
      } else {
        card.classList.remove("selected");
      }
      if (!this._selectedDreamIds.has(id) && selectedCount >= maxSel) {
        card.classList.add("disabled");
      } else {
        card.classList.remove("disabled");
      }
    });

    this._confirmButton.disabled = selectedCount === 0;
    this._confirmButton.textContent =
      selectedCount === 0
        ? "Choose dreams"
        : `Siphon ${selectedCount} fragment${selectedCount > 1 ? "s" : ""}`;
  }

  showClash(clash, runState) {
    this._dreamList.innerHTML = "";
    this._abilitiesContainer.innerHTML = "";
    this._confirmButton.style.display = "none";
    this._restartButton.style.display = "none";

    this._updateMeters(runState);
    this._updateSummary(runState);
    this._updateBuffs(runState);

    this._textTitle.textContent = clash.title;
    this._textBody.textContent = clash.text;

    this._clashChoices.innerHTML = "";
    clash.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-button";
      btn.innerHTML = `<div class="choice-label">${choice.label}</div><div class="choice-desc">${choice.description}</div>`;
      btn.addEventListener("click", () => {
        this.handlers.onClashChoice(choice.id);
      });
      this._clashChoices.appendChild(btn);
    });
  }

  showEnding(ending, runState) {
    this._dreamList.innerHTML = "";
    this._abilitiesContainer.innerHTML = "";
    this._clashChoices.innerHTML = "";
    this._confirmButton.style.display = "none";
    this._restartButton.style.display = "inline-flex";

    this._updateMeters(runState);
    this._updateSummary(runState);
    this._updateBuffs(runState);

    this._textTitle.textContent = ending.title;
    this._textBody.textContent = ending.text;

    const stats = document.createElement("div");
    stats.className = "ending-stats";
    stats.innerHTML = `
      <div>Power: ${ending.power}</div>
      <div>Suspicion: ${ending.suspicion}</div>
      <div>Clashes survived: ${ending.clashes}</div>
      <div>Scars: ${ending.scars}</div>
    `;
    this._clashChoices.appendChild(stats);
  }

  flashFormChange(form) {
    if (!this._container) return;
    const badge = document.createElement("div");
    badge.className = "form-flash";
    badge.textContent =
      form === "celestial"
        ? "Celestial form awakens"
        : "The creature stirs, half-divine";
    this._container.appendChild(badge);
    setTimeout(() => {
      badge.classList.add("fade-out");
      setTimeout(() => {
        if (badge.parentElement) badge.parentElement.removeChild(badge);
      }, 300);
    }, 500);
  }

  _renderDreams(runState, dreams) {
    this._dreamList.innerHTML = "";
    const maxSel = this.config.maxDreamSelections;

    dreams.forEach((dream) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "dream-card";
      card.dataset.id = String(dream.id);

      const tagLabel =
        dream.tag === "shielding"
          ? "Shielding"
          : dream.tag === "redirect"
          ? "Redirect"
          : dream.tag === "chaotic"
          ? "Chaotic"
          : dream.tag === "relic"
          ? "Relic"
          : null;

      const powerText =
        dream.power > 0 ? `+${dream.power} power` : "No immediate power";

      const relicHint =
        dream.tag === "relic" && dream.relicDescription
          ? `<div class="dream-relic-hint">${dream.relicDescription}</div>`
          : "";

      card.innerHTML = `
        <div class="dream-title">${dream.label}</div>
        <div class="dream-row">
          <span class="pill pill-power">${powerText}</span>
          <span class="pill pill-suspicion">+${dream.volatility} suspicion</span>
        </div>
        <div class="dream-hint">${dream.hint}</div>
        ${tagLabel ? `<div class="dream-tag">${tagLabel}</div>` : ""}
        ${relicHint}
      `;

      card.addEventListener("click", () => {
        const id = dream.id;
        if (this._selectedDreamIds.has(id)) {
          this._selectedDreamIds.delete(id);
        } else {
          if (this._selectedDreamIds.size >= maxSel) return;
          this._selectedDreamIds.add(id);
        }
        this.handlers.onDreamSelectionChange(Array.from(this._selectedDreamIds));
      });

      this._dreamList.appendChild(card);
    });

    this.updateSelectionState(runState);
  }

  _renderAbilities(abilities) {
    this._abilitiesContainer.innerHTML = "";

    abilities.forEach((a) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ability-chip";
      if (!a.available) btn.classList.add("ability-disabled");
      if (a.highlight) btn.classList.add("ability-active");

      const uses = a.uses > 0 ? ` • ${a.uses}` : "";
      btn.innerHTML = `<span class="ability-label">${a.label}${uses}</span><span class="ability-desc">${a.description}</span>`;

      btn.addEventListener("click", () => {
        if (!a.available) return;
        this.handlers.onAbilityUse(a.key);
      });

      this._abilitiesContainer.appendChild(btn);
    });
  }

  _updateMeters(runState) {
    const p = runState.power || 0;
    const s = runState.suspicion || 0;

    const pMax = this.config.powerPerForm.demideityToCelestial * 1.4;
    const sMax = runState.getSuspicionMax();

    const pFrac = Math.max(0, Math.min(1, p / pMax));
    const sFrac = Math.max(0, Math.min(1, s / sMax));

    if (this._powerBar) {
      this._powerBar.style.transform = `scaleX(${pFrac})`;
    }
    if (this._suspBar) {
      this._suspBar.style.transform = `scaleX(${sFrac})`;
      this._suspBar.style.background =
        s >= this.config.suspicionThresholds.high
          ? "var(--danger)"
          : "var(--accent-strong)";
    }
  }

  _updateSummary(runState) {
    if (!this._nightLabel || !this._formLabel) return;
    this._nightLabel.textContent = `Night ${runState.nightIndex} of ${this.config.nightsPerRun}`;
    let formLabel = "Base form";
    if (runState.form === "demideity") formLabel = "Quiet demideity";
    if (runState.form === "celestial") formLabel = "Scarred celestial";
    this._formLabel.textContent = formLabel;
  }

  _updateBuffs(runState) {
    if (!this._buffsLabel) return;

    const parts = [];

    if (runState.activeRelic) {
      parts.push(runState.activeRelic.name);
    }

    if (runState.suspicionMaxBonus > 0) {
      parts.push(`+${runState.suspicionMaxBonus} max suspicion`);
    }

    if (runState.redirectPowerBonus > 0) {
      parts.push(`+${runState.redirectPowerBonus} redirect power`);
    }

    if (runState.prayerInterceptLevel > 0) {
      parts.push("Intercepting prayers");
    }

    this._buffsLabel.textContent =
      parts.length > 0 ? parts.join(" • ") : "";
  }
}