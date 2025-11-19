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

    // Run / gameplay tuning
    this.nightsPerRun = 6;

    this.powerPerForm = {
      baseToDemideity: 24,
      demideityToCelestial: 48,
    };

    this.suspicionThresholds = {
      low: 10,
      medium: 20,
      high: 30,
    };

    this.suspicionMax = 40;

    this.dreamsPerNight = 4;
    this.maxDreamSelections = 3;

    this.suspicionDecayPerNight = 3;
  }
}