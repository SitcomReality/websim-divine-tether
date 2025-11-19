export class Config {
  constructor() {
    this.targetFps = 60;
    this.fixedDelta = 1 / this.targetFps;
    this.backgroundColor = "#11110f";

    // Logical game space; renderer will scale to fit
    this.logicalWidth = 360;
    this.logicalHeight = 640;

    // Tuning placeholders
    this.playerSpeed = 140; // units per second
  }
}