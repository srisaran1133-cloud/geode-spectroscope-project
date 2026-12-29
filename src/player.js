export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 14;
    this.speed = 230;
    this.scanRadius = 0;
    this.maxScanRadius = 95;
    this.isScanning = false;
    this.scanCooldown = 0;

    // Two-node quartz facet spectroscope
    this.aimAngle = 0;
    this.nodeDistance = 42;
    this.dispersionAngle = 0.45; // radians (~26 deg)
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.scanRadius = 0;
    this.isScanning = false;
    this.scanCooldown = 0;
  }

  setAim(targetX, targetY) {
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    this.aimAngle = Math.atan2(dy, dx);
    const dist = Math.hypot(dx, dy);
    // Closer cursor = wider light dispersion; farther = tighter beam
    this.dispersionAngle = Math.max(0.15, Math.min(0.95, 65 / Math.max(dist, 50)));
  }

  rotateAim(dir, dt) {
    const rotateSpeed = 2.4; // radians per second
    this.aimAngle += dir * rotateSpeed * dt;
  }

  adjustDispersion(delta) {
    this.dispersionAngle = Math.max(0.15, Math.min(0.95, this.dispersionAngle + delta));
  }

  getNodes() {
    const node1 = { x: this.x, y: this.y };
    const spread = 0.28;
    const node2A = {
      x: this.x + Math.cos(this.aimAngle - spread) * this.nodeDistance,
      y: this.y + Math.sin(this.aimAngle - spread) * this.nodeDistance,
      angle: this.aimAngle - spread,
    };
    const node2B = {
      x: this.x + Math.cos(this.aimAngle + spread) * this.nodeDistance,
      y: this.y + Math.sin(this.aimAngle + spread) * this.nodeDistance,
      angle: this.aimAngle + spread,
    };
    return { node1, node2A, node2B };
  }

  getSpectroscopeBands() {
    const { node2A, node2B } = this.getNodes();
    const rayLength = this.isScanning ? 160 : 105;

    const patternA = [
      { name: "Red", color: "#ff3b5c" },
      { name: "Amber", color: "#ffb830" },
      { name: "Gold", color: "#ffe66d" },
    ];
    const patternB = [
      { name: "Cyan", color: "#4deeea" },
      { name: "Violet", color: "#b76cfd" },
      { name: "Emerald", color: "#50fa7b" },
    ];

    const buildRays = (origin, baseAngle, pattern) =>
      pattern.map((band, i) => {
        const offset = (i / (pattern.length - 1) - 0.5) * this.dispersionAngle;
        const angle = baseAngle + offset;
        return {
          name: band.name,
          color: band.color,
          x1: origin.x,
          y1: origin.y,
          x2: origin.x + Math.cos(angle) * rayLength,
          y2: origin.y + Math.sin(angle) * rayLength,
        };
      });

    return [
      ...buildRays(node2A, node2A.angle, patternA),
      ...buildRays(node2B, node2B.angle, patternB),
    ];
  }

  triggerScan() {
    if (this.scanCooldown <= 0 && !this.isScanning) {
      this.isScanning = true;
      this.scanRadius = this.radius;
      this.scanCooldown = 0.45;
      return true;
    }
    return false;
  }

  update(dt, keys, bounds, walls) {
    let dx = 0;
    let dy = 0;

    if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    const nextX = this.x + dx * this.speed * dt;
    const nextY = this.y + dy * this.speed * dt;

    if (!this.collidesWithWalls(nextX, this.y, walls, bounds)) {
      this.x = nextX;
    }
    if (!this.collidesWithWalls(this.x, nextY, walls, bounds)) {
      this.y = nextY;
    }

    if (keys.has("KeyQ")) this.rotateAim(-1, dt);
    if (keys.has("KeyE")) this.rotateAim(1, dt);
    if (keys.has("KeyZ")) this.adjustDispersion(-0.8 * dt);
    if (keys.has("KeyX")) this.adjustDispersion(0.8 * dt);

    if (this.scanCooldown > 0) {
      this.scanCooldown = Math.max(0, this.scanCooldown - dt);
    }

    if (this.isScanning) {
      this.scanRadius += 280 * dt;
      if (this.scanRadius >= this.maxScanRadius) {
        this.isScanning = false;
        this.scanRadius = 0;
      }
    }
  }

  collidesWithWalls(cx, cy, walls, bounds) {
    if (
      cx - this.radius < 0 ||
      cx + this.radius > bounds.width ||
      cy - this.radius < 0 ||
      cy + this.radius > bounds.height
    ) {
      return true;
    }

    for (const w of walls) {
      const closestX = Math.max(w.x, Math.min(cx, w.x + w.w));
      const closestY = Math.max(w.y, Math.min(cy, w.y + w.h));
      const distX = cx - closestX;
      const distY = cy - closestY;
      if (distX * distX + distY * distY < this.radius * this.radius) {
        return true;
      }
    }
    return false;
  }

  draw(ctx) {
    if (this.isScanning) {
      const alpha = Math.max(0, 1 - this.scanRadius / this.maxScanRadius);
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.scanRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(77, 238, 234, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Multi-node quartz facet spectroscope
    const { node1, node2A, node2B } = this.getNodes();
    this.drawSpectroscope(ctx, node1, node2A, node2B);

    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#4deeea";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Primary quartz facet node (Node 1)
    this.drawCrystalNode(ctx, node1.x, node1.y, 7, "#b76cfd");
    ctx.restore();
  }

  drawCrystalNode(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.aimAngle);
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(0, size * 0.7);
    ctx.lineTo(-size, 0);
    ctx.lineTo(0, -size * 0.7);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  drawSpectroscope(ctx, node1, node2A, node2B) {
    const alpha = this.isScanning ? 0.65 : 0.3;
    const bands = this.getSpectroscopeBands();

    ctx.save();
    // White light beams from Node 1 into Node 2A and Node 2B
    for (const target of [node2A, node2B]) {
      ctx.beginPath();
      ctx.moveTo(node1.x, node1.y);
      ctx.lineTo(target.x, target.y);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Dispersed color patterns from both quartz facet nodes
    for (const ray of bands) {
      ctx.beginPath();
      ctx.moveTo(ray.x1, ray.y1);
      ctx.lineTo(ray.x2, ray.y2);
      ctx.strokeStyle = ray.color;
      ctx.globalAlpha = alpha * 0.45;
      ctx.lineWidth = this.isScanning ? 9 : 5.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(ray.x1, ray.y1);
      ctx.lineTo(ray.x2, ray.y2);
      ctx.strokeStyle = ray.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = this.isScanning ? 3.2 : 2;
      ctx.stroke();
    }

    // Secondary quartz facet nodes (Node 2A & Node 2B)
    ctx.globalAlpha = 1;
    this.drawCrystalNode(ctx, node2A.x, node2A.y, 8, "#ffb830");
    this.drawCrystalNode(ctx, node2B.x, node2B.y, 8, "#4deeea");
    ctx.restore();
  }
}
