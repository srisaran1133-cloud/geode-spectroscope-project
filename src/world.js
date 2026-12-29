const GEODE_TYPES = [
  { name: "Amethyst", color: "#b76cfd", points: 100 },
  { name: "Sapphire", color: "#4deeea", points: 120 },
  { name: "Emerald", color: "#50fa7b", points: 150 },
  { name: "Ruby", color: "#ff5577", points: 200 },
];

export class World {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.level = 1;
    this.walls = [];
    this.geodes = [];
    this.portal = { x: width - 60, y: height / 2, radius: 22, active: false };
    this.loadLevel(1);
  }

  loadLevel(level) {
    this.level = level;
    this.walls = this.generateWalls(level);
    this.geodes = this.generateGeodes(level);
    this.portal = {
      x: this.width - 55,
      y: this.height / 2,
      radius: 22,
      active: false,
    };
  }

  generateWalls(level) {
    const walls = [
      { x: 200, y: 110, w: 28, h: 180 },
      { x: 440, y: 260, w: 28, h: 200 },
      { x: 660, y: 90, w: 28, h: 190 },
    ];
    if (level > 1) {
      walls.push({ x: 320, y: 360, w: 120, h: 26 });
    }
    if (level > 2) {
      walls.push({ x: 540, y: 140, w: 120, h: 26 });
    }
    return walls;
  }

  generateGeodes(level) {
    const count = Math.min(4 + level, 9);
    const geodes = [];
    let attempts = 0;

    while (geodes.length < count && attempts < 200) {
      attempts++;
      const x = 110 + Math.random() * (this.width - 220);
      const y = 60 + Math.random() * (this.height - 120);
      const radius = 12;

      if (this.overlapsWall(x, y, radius + 10)) continue;

      const type = GEODE_TYPES[geodes.length % GEODE_TYPES.length];
      geodes.push({
        x,
        y,
        radius,
        name: type.name,
        color: type.color,
        points: type.points,
        collected: false,
        pulse: Math.random() * Math.PI * 2,
      });
    }
    return geodes;
  }

  overlapsWall(x, y, radius) {
    return this.walls.some(
      (w) =>
        x + radius > w.x &&
        x - radius < w.x + w.w &&
        y + radius > w.y &&
        y - radius < w.y + w.h
    );
  }

  update(dt) {
    for (const g of this.geodes) {
      if (!g.collected) {
        g.pulse += dt * 3;
      }
    }
    this.portal.active = this.geodes.every((g) => g.collected);
  }

  scanGeodes(player) {
    if (!player.isScanning) return 0;

    let pointsEarned = 0;
    for (const g of this.geodes) {
      if (g.collected) continue;
      const dx = g.x - player.x;
      const dy = g.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= player.scanRadius + g.radius) {
        g.collected = true;
        pointsEarned += g.points;
      }
    }
    return pointsEarned;
  }

  isPlayerAtPortal(player) {
    if (!this.portal.active) return false;
    const dist = Math.hypot(player.x - this.portal.x, player.y - this.portal.y);
    return dist <= player.radius + this.portal.radius;
  }

  draw(ctx) {
    // Subtle cavern grid
    ctx.save();
    ctx.strokeStyle = "rgba(147, 161, 209, 0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x < this.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }
    ctx.restore();

    // Cavern walls
    ctx.save();
    ctx.fillStyle = "#232a4a";
    ctx.strokeStyle = "#3b4b8a";
    ctx.lineWidth = 2;
    for (const w of this.walls) {
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }
    ctx.restore();

    // Geodes
    for (const g of this.geodes) {
      if (g.collected) continue;
      const glow = 3 + Math.sin(g.pulse) * 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.radius + glow, 0, Math.PI * 2);
      ctx.fillStyle = `${g.color}33`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
      ctx.fillStyle = g.color;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Portal
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.portal.x, this.portal.y, this.portal.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.portal.active
      ? "rgba(80, 250, 123, 0.25)"
      : "rgba(147, 161, 209, 0.12)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = this.portal.active ? "#50fa7b" : "#55608a";
    ctx.stroke();
    ctx.restore();
  }
}
