export class Hud {
  /**
   * @param {HTMLElement} root
   * @param {import("../core/Config.js").Config} config
   */
  constructor(root, config) {
    this.root = root;
    this.config = config;
    this._container = null;
    this._primaryChip = null;
    this._secondaryChip = null;
  }

  attach() {
    if (!this.root) return;
    if (this._container) return;

    const container = document.createElement("div");
    container.className = "hud-root";

    const top = document.createElement("div");
    top.className = "hud-top";

    const bottom = document.createElement("div");
    bottom.className = "hud-bottom";

    const primaryChip = this._createChip();
    const secondaryChip = this._createChip(true);

    top.appendChild(primaryChip);
    top.appendChild(secondaryChip);

    container.appendChild(top);
    container.appendChild(bottom);

    this.root.appendChild(container);

    this._container = container;
    this._primaryChip = primaryChip;
    this._secondaryChip = secondaryChip;
  }

  _createChip(muted = false) {
    const chip = document.createElement("div");
    chip.className = "hud-chip";
    if (muted) chip.classList.add("hud-chip-muted");

    const dot = document.createElement("div");
    dot.className = "hud-chip-dot";

    const label = document.createElement("span");
    label.textContent = "";

    chip.appendChild(dot);
    chip.appendChild(label);

    return chip;
  }

  setPrimaryChipValue(prefix, text) {
    if (!this._primaryChip) return;
    const span = this._primaryChip.querySelector("span");
    if (!span) return;
    span.textContent = prefix ? `${prefix} ${text}` : text;
  }

  setSecondaryChipValue(text) {
    if (!this._secondaryChip) return;
    const span = this._secondaryChip.querySelector("span");
    if (!span) return;
    span.textContent = text;
  }
}

