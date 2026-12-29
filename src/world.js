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
    this.locks = [];
    this.barriers = [];
    this.shards = [];
    this.crystals = [];
    this.cycleTimer = 0;
    this.activePhase = "Red";
    this.motes = this.generateMotes(42);
    this.portal = { x: width - 60, y: height / 2, radius: 22, active: false };
    this.loadLevel(1);
  }

  loadLevel(level) {
    this.level = level;
    this.walls = this.generateWalls(level);
    this.crystals = this.generateQuartzClusters(level);
    this.geodes = this.generateGeodes(level);
    this.locks = this.generateLocks(level);
    this.barriers = this.generateBarriers(level);
    this.shards = this.generateMovingShards(level);
    this.portal = {
      x: this.width - 55,
      y: this.height / 2,
      radius: 22,
      active: false,
    };
  }

  generateLocks(level) {
    if (level >= 3) {
      return [
        { element: "Red", color: "#ff3b5c", x: 245, y: 115, radius: 18, absorption: 0, requiredTime: 2.0, unlocked: false },
        { element: "Amber", color: "#ffb830", x: 560, y: 270, radius: 18, absorption: 0, requiredTime: 2.0, unlocked: false },
        { element: "Cyan", color: "#4deeea", x: 590, y: 445, radius: 18, absorption: 0, requiredTime: 2.0, unlocked: false },
      ];
    }
    if (level >= 2) {
      return [
        {
          element: "Amber",
          color: "#ffb830",
          x: 245,
          y: 115,
          radius: 18,
          absorption: 0,
          requiredTime: 1.8,
          unlocked: false,
        },
        {
          element: "Cyan",
          color: "#4deeea",
          x: 590,
          y: 445,
          radius: 18,
          absorption: 0,
          requiredTime: 1.8,
          unlocked: false,
        },
      ];
    }
    return [
      {
        element: "Red",
        color: "#ff3b5c",
        x: 310,
        y: 130,
        radius: 18,
        absorption: 0,
        requiredTime: 1.5,
        unlocked: false,
      },
      {
        element: "Amber",
        color: "#ffb830",
        x: 560,
        y: 340,
        radius: 18,
        absorption: 0,
        requiredTime: 1.5,
        unlocked: false,
      },
      {
        element: "Cyan",
        color: "#4deeea",
        x: 750,
        y: 220,
        radius: 18,
        absorption: 0,
        requiredTime: 1.5,
        unlocked: false,
      },
    ];
  }

  generateBarriers(level) {
    if (level >= 2) {
      return [
        { element: "Amber", color: "#ffb830", x: 356, y: 190, w: 16, h: 90, open: false, isFinal: false },
        { element: "Cyan", color: "#4deeea", x: 706, y: 230, w: 16, h: 100, open: false, isFinal: true },
      ];
    }
    return [
      { element: "Red", color: "#ff3b5c", x: 206, y: 290, w: 16, h: 170, open: false },
      { element: "Amber", color: "#ffb830", x: 446, y: 70, w: 16, h: 190, open: false },
      { element: "Cyan", color: "#4deeea", x: 666, y: 280, w: 16, h: 190, open: false },
    ];
  }

  getSolidObstacles() {
    return this.walls.concat(this.barriers.filter((b) => !b.open));
  }

  generateMovingShards(level) {
    const speed = 110 + level * 20;
    const shards = [
      // Horizontal patrolling shard
      { x: 220, y: 230, vx: speed, vy: 0, radius: 13, color: "#ff5577", phase: 0 },
      // Vertical patrolling shard
      { x: 560, y: 120, vx: 0, vy: speed, radius: 13, color: "#b76cfd", phase: 1.5 },
      // Second vertical patrolling shard
      { x: 780, y: 420, vx: 0, vy: -speed, radius: 13, color: "#4deeea", phase: 3.0 },
    ];
    if (level >= 3) {
      shards.push({
        x: 420,
        y: 410,
        vx: -speed * 1.1,
        vy: 0,
        radius: 14,
        color: "#ffb830",
        phase: 2.2,
      });
    }
    return shards;
  }

  updateShards(dt) {
    const margin = 28;
    for (const s of this.shards) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.phase += dt * 4;

      if (s.x < margin || s.x > this.width - margin) {
        s.vx *= -1;
        s.x = Math.max(margin, Math.min(this.width - margin, s.x));
      }
      if (s.y < margin || s.y > this.height - margin) {
        s.vy *= -1;
        s.y = Math.max(margin, Math.min(this.height - margin, s.y));
      }
    }
  }

  checkShardCollision(player) {
    return this.shards.some(
      (s) => Math.hypot(player.x - s.x, player.y - s.y) < player.radius + s.radius - 2
    );
  }

  generateMotes(count) {
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.8 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 8,
        vy: -4 - Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? "#b76cfd" : i % 3 === 1 ? "#4deeea" : "#ffd6ff",
      });
    }
    return motes;
  }

  generateQuartzClusters(level = 1) {
    const palette = [
      { base: "#9be7ff", tip: "#ffffff", glow: "rgba(155, 231, 255, 0.35)" },
      { base: "#d6a4ff", tip: "#fff0ff", glow: "rgba(214, 164, 255, 0.35)" },
      { base: "#ffb3d9", tip: "#fff5fa", glow: "rgba(255, 179, 217, 0.3)" },
    ];
    const anchors = [
      { x: 45, y: 40, angle: 0.6 },
      { x: 140, y: 26, angle: 1.5 },
      { x: 420, y: 22, angle: 1.57 },
      { x: 760, y: 28, angle: 1.7 },
      { x: 865, y: 55, angle: 2.4 },
      { x: 38, y: 515, angle: -0.7 },
      { x: 260, y: 536, angle: -1.55 },
      { x: 610, y: 536, angle: -1.6 },
      { x: 858, y: 510, angle: -2.4 },
      { x: 214, y: 112, angle: -1.57 },
      { x: 454, y: 460, angle: 1.57 },
      { x: 674, y: 92, angle: -1.57 },
    ];

    if (level >= 2) {
      anchors.push(
        { x: 165, y: 210, angle: 0 },
        { x: 364, y: 150, angle: -1.57 },
        { x: 520, y: 280, angle: 3.14 },
        { x: 714, y: 370, angle: 1.57 }
      );
    }

    return anchors.map((a, idx) => {
      const style = palette[idx % palette.length];
      const shards = [];
      const shardCount = 3 + (idx % 3);
      for (let i = 0; i < shardCount; i++) {
        const spread = (i - (shardCount - 1) / 2) * 0.32;
        shards.push({
          angle: a.angle + spread,
          length: 18 + ((idx * 7 + i * 11) % 22),
          width: 6 + (i % 3) * 2,
        });
      }
      return {
        x: a.x,
        y: a.y,
        style,
        shards,
        phase: idx * 0.7,
      };
    });
  }

  generateWalls(level) {
    if (level >= 2) {
      return [
        // Narrow entrance corridor & crystal formations
        { x: 140, y: 40, w: 28, h: 190 },
        { x: 140, y: 310, w: 28, h: 210 },
        { x: 260, y: 170, w: 120, h: 26 },
        { x: 350, y: 40, w: 28, h: 150 },
        { x: 350, y: 280, w: 28, h: 200 },
        // Mid-cavern narrow S-bend
        { x: 480, y: 110, w: 28, h: 260 },
        { x: 508, y: 110, w: 120, h: 26 },
        { x: 508, y: 344, w: 120, h: 26 },
        // Final gate approach
        { x: 700, y: 40, w: 28, h: 190 },
        { x: 700, y: 330, w: 28, h: 190 },
      ];
    }

    return [
      { x: 200, y: 110, w: 28, h: 180 },
      { x: 440, y: 260, w: 28, h: 200 },
      { x: 660, y: 90, w: 28, h: 190 },
    ];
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
    for (const c of this.crystals) {
      c.phase += dt * 2;
    }
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.phase += dt * 2.5;
      if (m.y < -10) {
        m.y = this.height + 10;
        m.x = Math.random() * this.width;
      }
      if (m.x < -10) m.x = this.width + 10;
      if (m.x > this.width + 10) m.x = -10;
    }
    this.updateShards(dt);

    const phases = ["Red", "Amber", "Cyan"];
    this.cycleTimer += dt;
    this.activePhase = phases[Math.floor(this.cycleTimer / 2.5) % phases.length];

    const allLocksUnlocked = this.locks.every((l) => l.unlocked);

    for (const barrier of this.barriers) {
      const matchingLock = this.locks.find((l) => l.element === barrier.element);
      const lockReady = barrier.isFinal
        ? allLocksUnlocked
        : matchingLock
        ? matchingLock.unlocked
        : true;
      barrier.open = lockReady && barrier.element === this.activePhase;
    }

    this.portal.active =
      this.geodes.every((g) => g.collected) && allLocksUnlocked;
  }

  updateLocks(dt, player) {
    const bands = player.getSpectroscopeBands();
    let unlockedNow = 0;

    for (const lock of this.locks) {
      if (lock.unlocked) continue;
      const matchingBand = bands.find((b) => b.name === lock.element);
      const hit =
        matchingBand &&
        this.pointToSegmentDist(
          lock.x,
          lock.y,
          matchingBand.x1,
          matchingBand.y1,
          matchingBand.x2,
          matchingBand.y2
        ) <= lock.radius + 6;

      if (hit) {
        lock.absorption = Math.min(lock.requiredTime, lock.absorption + dt);
        if (lock.absorption >= lock.requiredTime) {
          lock.unlocked = true;
          unlockedNow++;
        }
      } else {
        lock.absorption = Math.max(0, lock.absorption - dt * 0.4);
      }
    }
    return unlockedNow;
  }

  pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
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
    this.drawBackground(ctx);
    this.drawMotes(ctx);
    this.drawCaveWalls(ctx);
    this.drawBarriers(ctx);
    this.drawQuartzClusters(ctx);
    this.drawShards(ctx);
    this.drawLocks(ctx);
    if (this.level === 1 && this.locks.some((l) => !l.unlocked)) {
      this.drawIntroHint(ctx);
    }
    this.drawPhaseIndicator(ctx);

    // Geodes
    for (const g of this.geodes) {
      if (g.collected) continue;
      const glow = 4 + Math.sin(g.pulse) * 2.5;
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

  drawBackground(ctx) {
    const bgGrad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.45,
      40,
      this.width * 0.5,
      this.height * 0.5,
      this.width * 0.72
    );
    bgGrad.addColorStop(0, "#1c193d");
    bgGrad.addColorStop(0.55, "#111329");
    bgGrad.addColorStop(1, "#070812");

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Soft ambient crystal mist glows
    const mists = [
      { x: 180, y: 150, r: 170, color: "rgba(183, 108, 253, 0.08)" },
      { x: 700, y: 400, r: 200, color: "rgba(77, 238, 234, 0.07)" },
      { x: 460, y: 260, r: 180, color: "rgba(255, 179, 217, 0.05)" },
    ];
    for (const mist of mists) {
      const g = ctx.createRadialGradient(mist.x, mist.y, 10, mist.x, mist.y, mist.r);
      g.addColorStop(0, mist.color);
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  drawMotes(ctx) {
    for (const m of this.motes) {
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(m.phase));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawCaveWalls(ctx) {
    // Outer cavern rock border
    ctx.save();
    ctx.strokeStyle = "#1a1f3c";
    ctx.lineWidth = 22;
    ctx.strokeRect(0, 0, this.width, this.height);
    ctx.strokeStyle = "#2d3561";
    ctx.lineWidth = 3;
    ctx.strokeRect(11, 11, this.width - 22, this.height - 22);

    // Interior rock pillars with faceted shading
    for (const w of this.walls) {
      const grad = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y + w.h);
      grad.addColorStop(0, "#2b325c");
      grad.addColorStop(0.5, "#1d2240");
      grad.addColorStop(1, "#12152a");

      ctx.fillStyle = grad;
      ctx.fillRect(w.x, w.y, w.w, w.h);

      ctx.strokeStyle = "#485494";
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);

      // Subtle rock highlight edge
      ctx.strokeStyle = "rgba(155, 231, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w.x + 2, w.y + w.h - 2);
      ctx.lineTo(w.x + 2, w.y + 2);
      ctx.lineTo(w.x + w.w - 2, w.y + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawQuartzClusters(ctx) {
    for (const cluster of this.crystals) {
      const pulse = 0.75 + 0.25 * Math.sin(cluster.phase);

      // Ambient glow behind cluster
      ctx.save();
      const glowGrad = ctx.createRadialGradient(
        cluster.x,
        cluster.y,
        2,
        cluster.x,
        cluster.y,
        36 * pulse
      );
      glowGrad.addColorStop(0, cluster.style.glow);
      glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cluster.x, cluster.y, 36 * pulse, 0, Math.PI * 2);
      ctx.fill();

      for (const shard of cluster.shards) {
        ctx.save();
        ctx.translate(cluster.x, cluster.y);
        ctx.rotate(shard.angle);

        const len = shard.length;
        const hw = shard.width / 2;

        const shardGrad = ctx.createLinearGradient(0, 0, len, 0);
        shardGrad.addColorStop(0, cluster.style.base);
        shardGrad.addColorStop(1, cluster.style.tip);

        ctx.beginPath();
        ctx.moveTo(0, -hw);
        ctx.lineTo(len * 0.75, -hw * 0.75);
        ctx.lineTo(len, 0);
        ctx.lineTo(len * 0.75, hw * 0.75);
        ctx.lineTo(0, hw);
        ctx.closePath();

        ctx.fillStyle = shardGrad;
        ctx.globalAlpha = 0.78 * pulse;
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  drawLocks(ctx) {
    for (const lock of this.locks) {
      const progress = lock.absorption / lock.requiredTime;
      ctx.save();

      // Outer ring
      ctx.beginPath();
      ctx.arc(lock.x, lock.y, lock.radius, 0, Math.PI * 2);
      ctx.fillStyle = lock.unlocked ? `${lock.color}44` : "rgba(11, 13, 23, 0.8)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = lock.unlocked ? lock.color : "rgba(147, 161, 209, 0.45)";
      ctx.stroke();

      // Absorption progress arc
      if (!lock.unlocked && progress > 0) {
        ctx.beginPath();
        ctx.arc(
          lock.x,
          lock.y,
          lock.radius + 4,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * progress
        );
        ctx.strokeStyle = lock.color;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }

      // Inner elemental core
      ctx.beginPath();
      ctx.arc(lock.x, lock.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = lock.color;
      ctx.globalAlpha = lock.unlocked ? 1 : 0.65;
      ctx.fill();
      ctx.restore();
    }
  }

  drawBarriers(ctx) {
    for (const b of this.barriers) {
      ctx.save();
      if (b.open) {
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = 0.25;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
      } else {
        ctx.fillStyle = `${b.color}44`;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
      }
      ctx.restore();
    }
  }

  drawIntroHint(ctx) {
    ctx.save();
    ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(230, 236, 255, 0.85)";
    ctx.fillText(
      "Intro Puzzle: Align the two spectroscope nodes (Mouse or Q/E) to match Red, Amber & Cyan locks",
      this.width / 2,
      this.height - 22
    );
    ctx.restore();
  }

  drawShards(ctx) {
    for (const s of this.shards) {
      const pulse = 1 + 0.15 * Math.sin(s.phase);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.phase * 0.5);

      const r = s.radius * pulse;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.3);
      ctx.lineTo(r * 0.85, 0);
      ctx.lineTo(0, r * 1.3);
      ctx.lineTo(-r * 0.85, 0);
      ctx.closePath();

      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.restore();
    }
  }

  drawPhaseIndicator(ctx) {
    const colors = { Red: "#ff3b5c", Amber: "#ffb830", Cyan: "#4deeea" };
    ctx.save();
    ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillStyle = colors[this.activePhase] || "#ffffff";
    ctx.fillText(`Barrier Phase: ${this.activePhase}`, this.width - 24, 34);
    ctx.restore();
  }
}
