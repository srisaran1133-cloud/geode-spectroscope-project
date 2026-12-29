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
    const node2 = {
      x: this.x + Math.cos(this.aimAngle) * this.nodeDistance,
      y: this.y + Math.sin(this.aimAngle) * this.nodeDistance,
    };
    return { node1, node2 };
  }

  getSpectroscopeBands() {
    const { node2 } = this.getNodes();
    const bands = [
      { name: "Red", color: "#ff3b5c" },
      { name: "Amber", color: "#ffb830" },
      { name: "Cyan", color: "#4deeea" },
    ];
    const rayLength = this.isScanning ? 160 : 105;
    return bands.map((band, i) => {
      const offset = (i / (bands.length - 1) - 0.5) * this.dispersionAngle;
      const angle = this.aimAngle + offset;
      return {
        name: band.name,
        color: band.color,
        x1: node2.x,
        y1: node2.y,
        x2: node2.x + Math.cos(angle) * rayLength,
        y2: node2.y + Math.sin(angle) * rayLength,
      };
    });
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

    // Two-node quartz facet spectroscope
    const { node1, node2 } = this.getNodes();
    this.drawSpectroscope(ctx, node1, node2);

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

  drawSpectroscope(ctx, node1, node2) {
    const bands = [
      { name: "Red", color: "#ff3b5c" },
      { name: "Amber", color: "#ffb830" },
      { name: "Cyan", color: "#4deeea" },
    ];
    const rayLength = this.isScanning ? 160 : 105;
    const alpha = this.isScanning ? 0.65 : 0.3;

    ctx.save();
    // White light beam from Node 1 into Node 2
    ctx.beginPath();
    ctx.moveTo(node1.x, node1.y);
    ctx.lineTo(node2.x, node2.y);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dispersed Red, Amber, and Cyan color bands from Node 2
    const count = bands.length;
    for (let i = 0; i < count; i++) {
      const offset = (i / (count - 1) - 0.5) * this.dispersionAngle;
      const angle = this.aimAngle + offset;
      const endX = node2.x + Math.cos(angle) * rayLength;
      const endY = node2.y + Math.sin(angle) * rayLength;

      // Soft outer band glow
      ctx.beginPath();
      ctx.moveTo(node2.x, node2.y);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = bands[i].color;
      ctx.globalAlpha = alpha * 0.45;
      ctx.lineWidth = this.isScanning ? 10 : 6;
      ctx.stroke();

      // Bright core band
      ctx.beginPath();
      ctx.moveTo(node2.x, node2.y);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = bands[i].color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = this.isScanning ? 3.5 : 2.2;
      ctx.stroke();
    }

    // Secondary quartz facet node (Node 2)
    ctx.globalAlpha = 1;
    this.drawCrystalNode(ctx, node2.x, node2.y, 8, "#9be7ff");
    ctx.restore();
  }
}
