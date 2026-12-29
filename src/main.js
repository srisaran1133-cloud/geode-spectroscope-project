import { Player } from "./player.js";
import { World } from "./world.js";
import { playScan, playCollect, playPortal, playDamage, playGameOver } from "./audio.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudEnergy = document.getElementById("hud-energy");
const hudPhase = document.getElementById("hud-phase");
const hudLocks = document.getElementById("hud-locks");
const hudScore = document.getElementById("hud-score");
const hudHealth = document.getElementById("hud-health");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const startBtn = document.getElementById("start-btn");

const world = new World(canvas.width, canvas.height);
const player = new Player(60, canvas.height / 2);
const keys = new Set();

let state = "menu"; // "menu" | "playing" | "paused" | "victory"
let score = 0;
let lastTime = 0;

function updateHud() {
  const collected = world.geodes.filter((g) => g.collected).length;
  const unlockedLocks = world.locks.filter((l) => l.unlocked).length;
  const phaseColors = { Red: "#ff3b5c", Amber: "#ffb830", Cyan: "#4deeea" };

  hudHealth.textContent = player.health;
  hudLevel.textContent = world.level;
  hudEnergy.textContent = `${collected} / ${world.geodes.length}`;
  hudPhase.textContent = world.activePhase;
  hudPhase.style.color = phaseColors[world.activePhase] || "#4deeea";
  hudLocks.textContent = `${unlockedLocks} / ${world.locks.length}`;
  hudScore.textContent = score;
}

function setOverlay(visible, title = "", subtitle = "", btnText = "Resume") {
  overlay.classList.toggle("hidden", !visible);
  if (visible) {
    overlayTitle.textContent = title;
    overlaySubtitle.textContent = subtitle;
    startBtn.textContent = btnText;
  }
}

function startGame() {
  state = "playing";
  setOverlay(false);
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    setOverlay(true, "Paused", "Take a breather in the cavern.", "Resume");
  } else if (state === "paused") {
    startGame();
  }
}

startBtn.addEventListener("click", () => {
  if (state === "victory") {
    if (world.level >= 3) {
      score = 0;
      player.health = player.maxHealth;
      world.loadLevel(1);
    } else {
      world.loadLevel(world.level + 1);
    }
    player.reset(60, canvas.height / 2);
  } else if (state === "gameover") {
    player.health = player.maxHealth;
    world.loadLevel(world.level);
    player.reset(60, canvas.height / 2);
  }
  startGame();
});

window.addEventListener("keydown", (e) => {
  keys.add(e.code);

  if (e.code === "Space" && state === "playing") {
    e.preventDefault();
    if (player.triggerScan()) playScan();
  } else if (e.code === "Digit1") {
    player.selectNode(0);
  } else if (e.code === "Digit2") {
    player.selectNode(1);
  } else if (e.code === "Digit3") {
    player.selectNode(2);
  } else if (e.code === "Tab" && state === "playing") {
    e.preventDefault();
    player.cycleNode();
  } else if (e.code === "KeyP" || e.code === "Escape") {
    togglePause();
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  player.setAim(mouseX, mouseY);
});

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  player.adjustDispersion(e.deltaY > 0 ? 0.06 : -0.06);
});

canvas.addEventListener("mousedown", () => {
  if (state === "playing" && player.triggerScan()) {
    playScan();
  }
});

function loop(timestamp) {
  if (state !== "playing") return;

  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  player.update(
    dt,
    keys,
    { width: canvas.width, height: canvas.height },
    world.getSolidObstacles()
  );
  world.update(dt);

  if (world.checkShardCollision(player) && player.takeDamage(25)) {
    playDamage();
    if (player.health <= 0) {
      playGameOver();
      state = "gameover";
      setOverlay(
        true,
        "Shattered!",
        "The resonant crystal shards depleted your health.",
        "Retry Cavern"
      );
      updateHud();
      return;
    }
  }

  const unlockedLocks = world.updateLocks(dt, player);
  if (unlockedLocks > 0) {
    score += unlockedLocks * 250;
    playCollect();
  }

  const earned = world.scanGeodes(player);
  if (earned > 0) {
    score += earned;
    playCollect();
  }

  if (world.isPlayerAtPortal(player)) {
    playPortal();
    state = "victory";
    if (world.level >= 3) {
      setOverlay(
        true,
        "Grand Victory!",
        `You mastered the Geode Spectroscope and conquered the final cavern with ${player.health} HP remaining!`,
        "Play Again"
      );
    } else {
      const nextLevel = world.level + 1;
      setOverlay(
        true,
        `Cavern ${world.level} Cleared!`,
        `Elemental gates unlocked and all geodes resonated. Ready for Cavern ${nextLevel}?`,
        `Next: Cavern ${nextLevel}`
      );
    }
    updateHud();
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  world.draw(ctx);
  player.draw(ctx);
  updateHud();

  requestAnimationFrame(loop);
}

updateHud();
