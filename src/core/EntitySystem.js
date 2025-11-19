let NEXT_ID = 1;

export class EntitySystem {
  constructor() {
    this.entities = new Map();
  }

  create(initialState = {}) {
    const id = NEXT_ID++;
    const entity = {
      id,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 12,
      ...initialState,
    };
    this.entities.set(id, entity);
    return entity;
  }

  remove(id) {
    this.entities.delete(id);
  }

  clear() {
    this.entities.clear();
  }

  update(dt) {
    for (const e of this.entities.values()) {
      if (e.frozen) continue;
      e.x += (e.vx || 0) * dt;
      e.y += (e.vy || 0) * dt;
    }
  }

  forEach(callback) {
    this.entities.forEach(callback);
  }
}

