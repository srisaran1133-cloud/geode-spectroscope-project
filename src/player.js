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
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.scanRadius = 0;
    this.isScanning = false;
    this.scanCooldown = 0;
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

    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#4deeea";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Spectroscope lens indicator
    ctx.beginPath();
    ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#b76cfd";
    ctx.fill();
    ctx.restore();
  }
}
