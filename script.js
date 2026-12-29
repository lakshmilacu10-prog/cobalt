(() => {
  const COLS = 7;
  const ROWS = 5;
  const CELL = 120;

  // Direction vectors: 0=N, 1=E, 2=S, 3=W
  const DIRS = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];

  // Reflection maps
  // state 0 = '/'  : E->N, N->E, W->S, S->W
  // state 1 = '\'  : E->S, S->E, W->N, N->W
  const REFLECT_SLASH = [1, 0, 3, 2];
  const REFLECT_BACK = [3, 2, 1, 0];

  const LEVELS = [
    {
      name: "Intro: Cancel Ripples",
      budget: 6,
      hint: "Tutorial: Drag SPLIT up to (2, 2) (or press Shift+↑ / I) to split the beam through N1 & N2 and cancel the destructive ripples at END (0)!",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1, label: "START" },
        { x: 2, y: 3, type: "splitter", state: 0, rotatable: true, label: "SPLIT" },
        { x: 2, y: 0, type: "mirror", state: 0, rotatable: true, label: "N1" },
        { x: 3, y: 0, type: "shifter" },
        { x: 4, y: 0, type: "mirror", state: 1, rotatable: true },
        { x: 4, y: 2, type: "splitter", state: 1, rotatable: true, label: "N2" },
        { x: 4, y: 4, type: "wall" },
        { x: 6, y: 2, type: "detector", target: 0, label: "END" },
      ],
    },
    {
      name: "Dual-Channel Cavity",
      budget: 8,
      hint: "Align SPLIT and all three interferometer nodes (N1, N2, N3) through the narrow rock channels to cancel destructive ripples at BOTH detectors (0)!",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1, label: "START" },
        { x: 1, y: 1, type: "wall" },
        { x: 1, y: 3, type: "wall" },
        { x: 2, y: 2, type: "splitter", state: 1, rotatable: true, label: "SPLIT" },
        { x: 2, y: 0, type: "mirror", state: 1, rotatable: true, label: "N1" },
        { x: 3, y: 0, type: "shifter" },
        { x: 3, y: 1, type: "wall" },
        { x: 3, y: 3, type: "wall" },
        { x: 4, y: 0, type: "mirror", state: 0, rotatable: true, label: "N3" },
        { x: 4, y: 2, type: "splitter", state: 0, rotatable: true, label: "N2" },
        { x: 5, y: 1, type: "wall" },
        { x: 5, y: 3, type: "wall" },
        { x: 6, y: 2, type: "detector", target: 0, label: "END" },
        { x: 4, y: 4, type: "detector", target: 0, label: "END" },
      ],
    },
    {
      name: "Narrow Channel",
      budget: 8,
      hint: "Guide the beam from START through the narrow rock channel, split it at the wave-splitter, and align both interferometer nodes (N1, N2) to hit END at +2.",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1, label: "START" },
        { x: 1, y: 1, type: "wall" },
        { x: 1, y: 3, type: "wall" },
        { x: 2, y: 2, type: "splitter", state: 1, rotatable: true, label: "SPLIT" },
        { x: 2, y: 0, type: "mirror", state: 1, rotatable: true, label: "N1" },
        { x: 3, y: 1, type: "wall" },
        { x: 5, y: 1, type: "wall" },
        { x: 4, y: 0, type: "mirror", state: 0, rotatable: true },
        { x: 3, y: 3, type: "wall" },
        { x: 5, y: 3, type: "wall" },
        { x: 4, y: 2, type: "splitter", state: 0, rotatable: true, label: "N2" },
        { x: 4, y: 4, type: "wall" },
        { x: 6, y: 2, type: "detector", target: 2, label: "END" },
      ],
    },
    {
      name: "First Reflection",
      hint: "Click the two mirrors to route the cobalt beam into the detector on the upper right.",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1 },
        { x: 3, y: 2, type: "mirror", state: 1, rotatable: true },
        { x: 3, y: 0, type: "mirror", state: 1, rotatable: true },
        { x: 6, y: 0, type: "detector", target: 1 },
      ],
    },
    {
      name: "Beam Split",
      hint: "A beam splitter sends light both straight ahead and at a 90° angle. Light up both detectors.",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1 },
        { x: 3, y: 2, type: "splitter", state: 1, rotatable: true },
        { x: 3, y: 0, type: "mirror", state: 1, rotatable: true },
        { x: 3, y: 4, type: "wall" },
        { x: 6, y: 2, type: "detector", target: 1 },
        { x: 6, y: 0, type: "detector", target: 1 },
      ],
    },
    {
      name: "Phase Shift",
      hint: "The phase plate (Φ) flips a Cobalt (+1) beam into an Amber (−1) beam. Match each detector's color.",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1 },
        { x: 2, y: 2, type: "splitter", state: 1, rotatable: true },
        { x: 4, y: 2, type: "shifter" },
        { x: 2, y: 0, type: "mirror", state: 1, rotatable: true },
        { x: 6, y: 2, type: "detector", target: -1 },
        { x: 6, y: 0, type: "detector", target: 1 },
      ],
    },
    {
      name: "Constructive Pair",
      hint: "Split the beam and recombine both Cobalt (+1) arms at the same detector to reach +2 intensity.",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1 },
        { x: 2, y: 2, type: "splitter", state: 1, rotatable: true },
        { x: 2, y: 0, type: "mirror", state: 1, rotatable: true },
        { x: 5, y: 0, type: "mirror", state: 0, rotatable: true },
        { x: 5, y: 2, type: "splitter", state: 0, rotatable: true },
        { x: 5, y: 4, type: "wall" },
        { x: 6, y: 2, type: "detector", target: 2 },
      ],
    },
    {
      name: "Mach-Zehnder",
      hint: "Classic interferometer! Combine a Cobalt (+1) beam and a shifted Amber (−1) beam so they cancel to 0 at both detectors.",
      pieces: [
        { x: 0, y: 2, type: "emitter", dir: 1, phase: 1 },
        { x: 1, y: 2, type: "splitter", state: 1, rotatable: true },
        { x: 1, y: 0, type: "mirror", state: 1, rotatable: true },
        { x: 3, y: 0, type: "shifter" },
        { x: 5, y: 0, type: "mirror", state: 0, rotatable: true },
        { x: 5, y: 2, type: "splitter", state: 0, rotatable: true },
        { x: 6, y: 2, type: "detector", target: 0 },
        { x: 5, y: 4, type: "detector", target: 0 },
      ],
    },
  ];

  // DOM references
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const levelNumEl = document.getElementById("levelNum");
  const levelNameEl = document.getElementById("levelName");
  const detectorsStatEl = document.getElementById("detectorsStat");
  const movesStatEl = document.getElementById("movesStat");
  const progressStatEl = document.getElementById("progressStat");
  const progressBarEl = document.getElementById("progressBar");
  const hintTextEl = document.getElementById("hintText");
  const levelListEl = document.getElementById("levelList");
  const winOverlay = document.getElementById("winOverlay");
  const winCard = document.getElementById("winCard");
  const winTag = document.getElementById("winTag");
  const winTitle = document.getElementById("winTitle");
  const winDesc = document.getElementById("winDesc");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const resetBtn = document.getElementById("resetBtn");
  const soundBtn = document.getElementById("soundBtn");
  const replayBtn = document.getElementById("replayBtn");
  const overlayNextBtn = document.getElementById("overlayNextBtn");
  const menuBtn = document.getElementById("menuBtn");
  const startScreen = document.getElementById("startScreen");
  const playBtn = document.getElementById("playBtn");
  const instructionsBtn = document.getElementById("instructionsBtn");
  const exitBtn = document.getElementById("exitBtn");
  const instructionsModal = document.getElementById("instructionsModal");
  const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
  const exitModal = document.getElementById("exitModal");
  const returnTitleBtn = document.getElementById("returnTitleBtn");

  // State
  let currentLevel = 0;
  let pieces = [];
  let moves = 0;
  let moveBudget = 8;
  let movesLeft = 8;
  let prevExactLocked = new Set();
  let outOfMoves = false;
  let completed = new Set();
  let soundOn = true;
  let hoverCell = null;
  let selectedSplitter = null;
  let draggingSplitter = null;
  let didDragMove = false;
  let won = false;
  let simResult = { segments: [], detectors: new Map(), locked: 0, total: 0 };
  let animTime = 0;
  let lastTs = 0;
  let audioCtx = null;
  let musicGain = null;
  let musicInterval = null;
  let stepCooldown = 0;

  function ensureAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  // Phase 17: Ambient deep-crust cobalt mine background music (Web Audio)
  function startMiningMusic() {
    if (!soundOn || musicInterval) return;
    try {
      ensureAudio();
      musicGain = audioCtx.createGain();
      musicGain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      musicGain.connect(audioCtx.destination);

      // Low subterranean drone
      const drone = audioCtx.createOscillator();
      drone.type = "sine";
      drone.frequency.setValueAtTime(55, audioCtx.currentTime); // A1
      const droneGain = audioCtx.createGain();
      droneGain.gain.setValueAtTime(0.55, audioCtx.currentTime);
      drone.connect(droneGain);
      droneGain.connect(musicGain);
      drone.start();

      // Gentle echoing crystal notes
      const notes = [220, 261.63, 329.63, 392, 329.63, 293.66];
      let noteIdx = 0;
      musicInterval = setInterval(() => {
        if (!soundOn || !audioCtx || !musicGain) return;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(notes[noteIdx % notes.length], audioCtx.currentTime);
        noteIdx += 1;
        g.gain.setValueAtTime(0.001, audioCtx.currentTime);
        g.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.4);
        osc.connect(g);
        g.connect(musicGain);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.45);
      }, 1500);
    } catch {
      // Ignore autoplay restrictions
    }
  }

  function stopMiningMusic() {
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
    if (musicGain && audioCtx) {
      try {
        musicGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
      } catch {
        // Ignore
      }
      musicGain = null;
    }
  }

  // Phase 14: Active magnetic ore tremors in Level 2 (Dual-Channel Cavity)
  const TREMOR_CYCLE = 7.7; // 4.5s calm + 1.8s warning + 1.4s active tremor
  let tremorPhase = "calm"; // "calm" | "warning" | "active"
  let tremorShakeX = 0;
  let tremorShakeY = 0;
  let splitterJitterX = 0;
  let splitterJitterY = 0;
  let lastTremorActive = false;

  function updateTremor() {
    const isLevel2 = LEVELS[currentLevel] && LEVELS[currentLevel].name === "Dual-Channel Cavity";
    if (!isLevel2 || !startScreen.classList.contains("hidden") || won || outOfMoves) {
      tremorPhase = "calm";
      tremorShakeX = 0;
      tremorShakeY = 0;
      splitterJitterX = 0;
      splitterJitterY = 0;
      lastTremorActive = false;
      return;
    }

    const phaseTime = animTime % TREMOR_CYCLE;
    if (phaseTime < 4.5) {
      tremorPhase = "calm";
      tremorShakeX = 0;
      tremorShakeY = 0;
      splitterJitterX = 0;
      splitterJitterY = 0;
      lastTremorActive = false;
    } else if (phaseTime < 6.3) {
      tremorPhase = "warning";
      tremorShakeX = Math.sin(animTime * 42) * 1.2;
      tremorShakeY = Math.cos(animTime * 38) * 0.8;
      splitterJitterX = 0;
      splitterJitterY = 0;
      lastTremorActive = false;
    } else {
      tremorPhase = "active";
      if (!lastTremorActive) {
        lastTremorActive = true;
        playTone(95, 0.38, "sawtooth", 0.05);
      }
      tremorShakeX = Math.sin(animTime * 58) * 4.5;
      tremorShakeY = Math.cos(animTime * 64) * 3.5;
      // Temporarily jitter wave-splitters during the magnetic tremor
      splitterJitterX = Math.sin(animTime * 32) * 9;
      splitterJitterY = Math.cos(animTime * 28) * 7;
    }
  }

  function drawTremorWarning() {
    const isLevel2 = LEVELS[currentLevel] && LEVELS[currentLevel].name === "Dual-Channel Cavity";
    if (!isLevel2 || !startScreen.classList.contains("hidden") || won || outOfMoves) return;

    // Compact magnetic tremor cycle bar (top-left) for timing rapid repositioning
    const phaseTime = animTime % TREMOR_CYCLE;
    const pct = phaseTime / TREMOR_CYCLE;
    ctx.save();
    ctx.fillStyle = "rgba(6, 14, 30, 0.85)";
    ctx.strokeStyle =
      tremorPhase === "active"
        ? "#38f2ff"
        : tremorPhase === "warning"
          ? "#ffc857"
          : "rgba(82, 152, 255, 0.45)";
    ctx.lineWidth = 1.5;
    roundRect(18, 16, 166, 26, 7);
    ctx.fill();
    ctx.stroke();

    const barColor =
      tremorPhase === "active" ? "#38f2ff" : tremorPhase === "warning" ? "#ffc857" : "#3b82f6";
    ctx.fillStyle = barColor;
    roundRect(24, 29, 154 * pct, 7, 3);
    ctx.fill();

    ctx.fillStyle = "#cfe3ff";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      tremorPhase === "active"
        ? "TREMOR: LOCKED"
        : tremorPhase === "warning"
          ? "TREMOR: IMMINENT"
          : "WINDOW: REPOSITION",
      25,
      23
    );
    ctx.restore();

    if (tremorPhase === "calm") return;

    ctx.save();
    if (tremorPhase === "warning") {
      const pulse = 0.55 + 0.45 * Math.sin(animTime * 14);
      ctx.fillStyle = `rgba(255, 196, 60, ${0.14 * pulse})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(18, 12, 4, 0.88)";
      ctx.strokeStyle = `rgba(255, 200, 87, ${0.65 + 0.35 * pulse})`;
      ctx.lineWidth = 2;
      roundRect(canvas.width / 2 - 190, 14, 380, 34, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffe08a";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚠ MAGNETIC ORE TREMOR INCOMING", canvas.width / 2, 31);
    } else if (tremorPhase === "active") {
      ctx.fillStyle = "rgba(56, 180, 255, 0.09)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(8, 22, 48, 0.9)";
      ctx.strokeStyle = "#38f2ff";
      ctx.lineWidth = 2;
      roundRect(canvas.width / 2 - 180, 14, 360, 34, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#9ef5ff";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚡ TREMOR ACTIVE — SPLITTERS SHIFTING", canvas.width / 2, 31);
    }
    ctx.restore();
  }

  // Phase 4: Mining Explorer character state
  const keys = new Set();
  const explorer = {
    x: 90,
    y: 515,
    vx: 0,
    vy: 0,
    dirX: 1,
    dirY: 0,
    radius: 15,
    walkPhase: 0,
  };

  function updateExplorer(dt) {
    if (!startScreen.classList.contains("hidden")) return;

    let ix = 0;
    let iy = 0;
    if (keys.has("ArrowLeft") || keys.has("a") || keys.has("A")) ix -= 1;
    if (keys.has("ArrowRight") || keys.has("d") || keys.has("D")) ix += 1;
    if (keys.has("ArrowUp") || keys.has("w") || keys.has("W")) iy -= 1;
    if (keys.has("ArrowDown") || keys.has("s") || keys.has("S")) iy += 1;

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
      explorer.dirX = ix;
      explorer.dirY = iy;
    }

    const maxSpeed = 210;
    const accel = 12;
    const targetVx = ix * maxSpeed;
    const targetVy = iy * maxSpeed;
    explorer.vx += (targetVx - explorer.vx) * Math.min(1, accel * dt);
    explorer.vy += (targetVy - explorer.vy) * Math.min(1, accel * dt);

    explorer.x += explorer.vx * dt;
    explorer.y += explorer.vy * dt;

    // Keep inside tunnel bounds
    const pad = 28;
    explorer.x = Math.max(pad, Math.min(canvas.width - pad, explorer.x));
    explorer.y = Math.max(pad, Math.min(canvas.height - pad, explorer.y));

    // Gently slide around cobalt ore boulders (wall pieces)
    for (const p of pieces) {
      if (p.type !== "wall") continue;
      const c = cellCenter(p.x, p.y);
      const dx = explorer.x - c.x;
      const dy = explorer.y - c.y;
      const dist = Math.hypot(dx, dy);
      const minDist = explorer.radius + 36;
      if (dist > 0 && dist < minDist) {
        const push = minDist - dist;
        explorer.x += (dx / dist) * push;
        explorer.y += (dy / dist) * push;
      }
    }

    const speed = Math.hypot(explorer.vx, explorer.vy);
    if (speed > 10) {
      explorer.walkPhase += dt * (speed / 22);
      stepCooldown -= dt;
      if (stepCooldown <= 0) {
        stepCooldown = 0.28;
        playTone(130, 0.045, "sine", 0.025);
      }
    } else {
      stepCooldown = 0.05;
    }
  }

  function drawExplorer() {
    const speed = Math.hypot(explorer.vx, explorer.vy);
    const bob = speed > 10 ? Math.sin(explorer.walkPhase * 2) * 2.2 : Math.sin(animTime * 2.6) * 1.1;
    const stride = speed > 10 ? Math.sin(explorer.walkPhase * 2) * 4.5 : 0;
    const facingLeft = explorer.dirX < -0.15;

    ctx.save();
    ctx.translate(explorer.x, explorer.y);

    // Headlamp directional light cone
    const angle = Math.atan2(explorer.dirY, explorer.dirX);
    ctx.save();
    ctx.rotate(angle);
    const cone = ctx.createRadialGradient(8, 0, 2, 18, 0, 74);
    cone.addColorStop(0, "rgba(120, 240, 255, 0.34)");
    cone.addColorStop(0.6, "rgba(56, 180, 255, 0.1)");
    cone.addColorStop(1, "rgba(20, 80, 180, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(6, -3);
    ctx.arc(6, 0, 74, -0.48, 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Grounded shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated boots
    ctx.fillStyle = "#1f2e4a";
    ctx.fillRect(-7 + stride, 8, 6, 7);
    ctx.fillRect(1 - stride, 8, 6, 7);

    ctx.translate(0, bob);

    // Backpack
    ctx.fillStyle = "#2b426b";
    ctx.strokeStyle = "rgba(110, 175, 255, 0.45)";
    ctx.lineWidth = 1.2;
    roundRect(facingLeft ? 6 : -14, -7, 8, 16, 3);
    ctx.fill();
    ctx.stroke();

    // Mining jumpsuit torso
    ctx.fillStyle = "#1a3c78";
    ctx.strokeStyle = "#5ba8ff";
    ctx.lineWidth = 1.5;
    roundRect(-9, -6, 18, 16, 6);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = "#f2d0b6";
    ctx.beginPath();
    ctx.arc(0, -11, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Cobalt hard hat
    ctx.fillStyle = "#2563eb";
    ctx.strokeStyle = "#38f2ff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -13, 9, Math.PI, 0);
    ctx.lineTo(11, -12);
    ctx.lineTo(-11, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing headlamp bulb
    const lampX = facingLeft ? -7 : 7;
    ctx.fillStyle = "#d9fcff";
    ctx.shadowColor = "#38f2ff";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(lampX, -15, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function playTone(freq, duration = 0.09, type = "sine", gainVal = 0.07) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore audio errors when autoplay is blocked
    }
  }

  function playWinChord() {
    playTone(392, 0.35, "sine", 0.07);
    setTimeout(() => playTone(493.88, 0.4, "sine", 0.06), 90);
    setTimeout(() => playTone(587.33, 0.5, "triangle", 0.06), 180);
  }

  function loadLevel(idx) {
    currentLevel = (idx + LEVELS.length) % LEVELS.length;
    const def = LEVELS[currentLevel];
    pieces = def.pieces.map((p) => ({ ...p }));
    moves = 0;
    moveBudget = def.budget || 8;
    movesLeft = moveBudget;
    prevExactLocked = new Set();
    outOfMoves = false;
    won = false;
    selectedSplitter = pieces.find((p) => p.type === "splitter") || null;
    draggingSplitter = null;
    didDragMove = false;
    winOverlay.classList.add("hidden");
    levelNumEl.textContent = `${currentLevel + 1} / ${LEVELS.length}`;
    levelNameEl.textContent = def.name;
    hintTextEl.textContent = def.hint;
    simulate();
    updateUI();
  }

  function getPiece(x, y) {
    return pieces.find((p) => p.x === x && p.y === y) || null;
  }

  function simulate() {
    const segMap = new Map();
    const detectorMap = new Map();
    const queue = [];

    for (const p of pieces) {
      if (p.type === "emitter") {
        queue.push({ x: p.x, y: p.y, dir: p.dir, phase: p.phase, steps: 0 });
      }
      if (p.type === "detector") {
        detectorMap.set(`${p.x},${p.y}`, { sum: 0, hits: 0, target: p.target, satisfied: false });
      }
    }

    const MAX_STEPS = 40;
    while (queue.length > 0) {
      const ray = queue.shift();
      if (ray.steps >= MAX_STEPS) continue;

      const d = DIRS[ray.dir];
      const nx = ray.x + d.dx;
      const ny = ray.y + d.dy;

      // Record directed segment from cell center to next cell center (or board edge)
      const inBounds = nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS;
      const segKey = `${ray.x},${ray.y}->${nx},${ny}`;
      const existing = segMap.get(segKey);
      if (existing) {
        existing.amp += ray.phase;
        existing.hits += 1;
      } else {
        segMap.set(segKey, {
          x1: ray.x,
          y1: ray.y,
          x2: nx,
          y2: ny,
          amp: ray.phase,
          hits: 1,
          dir: ray.dir,
        });
      }

      if (!inBounds) continue;

      const hit = getPiece(nx, ny);
      if (!hit) {
        queue.push({ x: nx, y: ny, dir: ray.dir, phase: ray.phase, steps: ray.steps + 1 });
      } else if (hit.type === "wall" || hit.type === "emitter") {
        // Absorbed
      } else if (hit.type === "detector") {
        const det = detectorMap.get(`${nx},${ny}`);
        det.sum += ray.phase;
        det.hits += 1;
      } else if (hit.type === "shifter") {
        queue.push({ x: nx, y: ny, dir: ray.dir, phase: -ray.phase, steps: ray.steps + 1 });
      } else if (hit.type === "mirror") {
        const newDir = hit.state === 0 ? REFLECT_SLASH[ray.dir] : REFLECT_BACK[ray.dir];
        queue.push({ x: nx, y: ny, dir: newDir, phase: ray.phase, steps: ray.steps + 1 });
      } else if (hit.type === "splitter") {
        const reflDir = hit.state === 0 ? REFLECT_SLASH[ray.dir] : REFLECT_BACK[ray.dir];
        queue.push({ x: nx, y: ny, dir: ray.dir, phase: ray.phase, steps: ray.steps + 1 });
        queue.push({ x: nx, y: ny, dir: reflDir, phase: ray.phase, steps: ray.steps + 1 });
      }
    }

    let locked = 0;
    const currentExactLocked = new Set();
    for (const [key, det] of detectorMap.entries()) {
      if (det.target === 0) {
        det.satisfied = det.hits >= 2 && det.sum === 0;
      } else if (det.target > 0) {
        det.satisfied = det.sum >= det.target;
      } else {
        det.satisfied = det.sum <= det.target;
      }
      if (det.satisfied) locked += 1;

      // Exact matching configuration check for move refund
      const isExact = det.target === 0 ? det.hits >= 2 && det.sum === 0 : det.sum === det.target;
      if (isExact) currentExactLocked.add(key);
    }

    // Refund +1 move for each newly achieved exact match (only after at least 1 move)
    if (moves > 0) {
      let refunded = 0;
      for (const key of currentExactLocked) {
        if (!prevExactLocked.has(key)) refunded += 1;
      }
      if (refunded > 0) {
        movesLeft = Math.min(moveBudget, movesLeft + refunded);
        const canceledNow = Array.from(currentExactLocked).some((k) => {
          const d = detectorMap.get(k);
          return d && d.target === 0 && !prevExactLocked.has(k);
        });
        if (canceledNow) {
          // Wave cancellation chime
          playTone(659.25, 0.16, "sine", 0.07);
          setTimeout(() => playTone(987.77, 0.22, "triangle", 0.06), 70);
        } else {
          playTone(784, 0.14, "sine", 0.08);
        }
      }
    }
    prevExactLocked = currentExactLocked;

    simResult = {
      segments: Array.from(segMap.values()),
      detectors: detectorMap,
      locked,
      total: detectorMap.size,
    };

    if (locked === detectorMap.size && detectorMap.size > 0 && !won) {
      won = true;
      completed.add(currentLevel);
      playWinChord();
      const isLast = currentLevel === LEVELS.length - 1;
      const hasCancel = Array.from(detectorMap.values()).some((d) => d.target === 0);
      winCard.classList.remove("overlay-card-lose");
      winTag.textContent = "VICTORY — WIN";
      winTitle.textContent = isLast ? "All Levels Completed!" : "You Win!";
      winDesc.textContent = isLast
        ? `You canceled all destructive ripples and mastered the Cobalt Interferometer in ${moves} move${moves === 1 ? "" : "s"}.`
        : hasCancel
          ? `All destructive ripples canceled! Blue energy stabilized with ${movesLeft} move${movesLeft === 1 ? "" : "s"} left.`
          : `All ${detectorMap.size} detector${detectorMap.size === 1 ? "" : "s"} locked with ${movesLeft} move${movesLeft === 1 ? "" : "s"} left.`;
      overlayNextBtn.textContent = isLast ? "Play Again" : "Next Level";
      winOverlay.classList.remove("hidden");
    } else if (movesLeft <= 0 && !won && !outOfMoves) {
      outOfMoves = true;
      playTone(196, 0.28, "sawtooth", 0.06);
      winCard.classList.add("overlay-card-lose");
      winTag.textContent = "OUT OF MOVES — LOSE";
      winTitle.textContent = "Game Over";
      winDesc.textContent = "You ran out of available moves before completing the puzzle.";
      overlayNextBtn.textContent = "Retry Level";
      winOverlay.classList.remove("hidden");
    }
  }

  function updateUI() {
    detectorsStatEl.textContent = `${simResult.locked} / ${simResult.total}`;
    movesStatEl.textContent = `${movesLeft} / ${moveBudget}`;
    const pct = Math.round((completed.size / LEVELS.length) * 100);
    progressStatEl.textContent = `${completed.size} / ${LEVELS.length}`;
    progressBarEl.style.width = `${pct}%`;

    levelListEl.innerHTML = "";
    LEVELS.forEach((lvl, i) => {
      const btn = document.createElement("button");
      btn.className = "level-item";
      if (i === currentLevel) btn.classList.add("active");
      if (completed.has(i)) btn.classList.add("done");
      btn.innerHTML = `<span>${i + 1}. ${lvl.name}</span><span class="done-dot"></span>`;
      btn.addEventListener("click", () => loadLevel(i));
      levelListEl.appendChild(btn);
    });
  }

  function cellCenter(cx, cy) {
    return { x: cx * CELL + CELL / 2, y: cy * CELL + CELL / 2 };
  }

  // Seeded decorative environment data for the deep-crust cobalt mine
  const ORE_CLUSTERS = [
    { x: 46, y: 42, s: 1.0, a: -0.3 },
    { x: 145, y: 18, s: 0.75, a: 0.4 },
    { x: 410, y: 14, s: 0.85, a: -0.15 },
    { x: 700, y: 20, s: 0.9, a: 0.2 },
    { x: 805, y: 65, s: 1.05, a: 0.5 },
    { x: 24, y: 310, s: 0.9, a: -0.6 },
    { x: 816, y: 290, s: 0.95, a: 0.55 },
    { x: 60, y: 562, s: 1.1, a: -0.2 },
    { x: 260, y: 582, s: 0.75, a: 0.1 },
    { x: 565, y: 580, s: 0.85, a: -0.15 },
    { x: 785, y: 558, s: 1.15, a: 0.3 },
  ];

  const ROCK_SHARDS = [
    { x: 0, y: 0, r: 42 }, { x: 95, y: 0, r: 28 }, { x: 250, y: 0, r: 24 },
    { x: 520, y: 0, r: 26 }, { x: 640, y: 0, r: 22 }, { x: 840, y: 0, r: 46 },
    { x: 0, y: 600, r: 48 }, { x: 170, y: 600, r: 28 }, { x: 420, y: 600, r: 24 },
    { x: 680, y: 600, r: 30 }, { x: 840, y: 600, r: 50 },
    { x: 0, y: 180, r: 22 }, { x: 0, y: 420, r: 24 },
    { x: 840, y: 190, r: 24 }, { x: 840, y: 430, r: 26 },
  ];

  const LANTERNS = [
    { x: 135, y: 26, phase: 0.0 },
    { x: 420, y: 22, phase: 1.9 },
    { x: 705, y: 26, phase: 3.7 },
  ];

  const DUST_MOTES = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 197) % 840),
    y: ((i * 131) % 600),
    r: 1 + (i % 3) * 0.7,
    speed: 6 + (i % 5) * 3.5,
    drift: ((i * 53) % 100) / 100 * Math.PI * 2,
  }));

  function drawCobaltCrystal(x, y, scale, angle, pulse) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Outer bioluminescent glow
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    grad.addColorStop(0, `rgba(56, 200, 255, ${0.32 + pulse * 0.14})`);
    grad.addColorStop(1, "rgba(20, 80, 180, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    // Three crystal shards
    const shards = [
      { ox: -7, oy: 4, w: 7, h: 20, rot: -0.35 },
      { ox: 0, oy: 0, w: 9, h: 27, rot: 0.05 },
      { ox: 8, oy: 5, w: 6, h: 17, rot: 0.42 },
    ];
    for (const s of shards) {
      ctx.save();
      ctx.translate(s.ox, s.oy);
      ctx.rotate(s.rot);
      ctx.beginPath();
      ctx.moveTo(0, -s.h);
      ctx.lineTo(s.w, -s.h * 0.35);
      ctx.lineTo(s.w * 0.7, 6);
      ctx.lineTo(-s.w * 0.7, 6);
      ctx.lineTo(-s.w, -s.h * 0.35);
      ctx.closePath();
      ctx.fillStyle = "#1d63c9";
      ctx.fill();
      ctx.strokeStyle = "#5ee7ff";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawMineEnvironment() {
    const pulse = 0.5 + 0.5 * Math.sin(animTime * 1.8);

    // Deep cavern base gradient
    const bg = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      80,
      canvas.width / 2,
      canvas.height / 2,
      540
    );
    bg.addColorStop(0, "#0b1a36");
    bg.addColorStop(0.55, "#061024");
    bg.addColorStop(1, "#02060f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle stratified rock bands across the tunnel wall
    ctx.save();
    ctx.strokeStyle = "rgba(46, 86, 152, 0.14)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = 60 + i * 95;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= canvas.width; x += 120) {
        ctx.lineTo(x, y + Math.sin(x * 0.015 + i * 1.7) * 14);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Underground tunnel timber/steel support arches along the edges
    ctx.save();
    ctx.fillStyle = "rgba(18, 28, 48, 0.85)";
    ctx.strokeStyle = "rgba(86, 132, 200, 0.28)";
    ctx.lineWidth = 2;
    // Top and bottom beams
    ctx.fillRect(0, 0, canvas.width, 10);
    ctx.strokeRect(0, 0, canvas.width, 10);
    ctx.fillRect(0, canvas.height - 10, canvas.width, 10);
    ctx.strokeRect(0, canvas.height - 10, canvas.width, 10);
    // Side support pillars
    ctx.fillRect(0, 0, 10, canvas.height);
    ctx.fillRect(canvas.width - 10, 0, 10, canvas.height);
    ctx.restore();

    // Subtle minecart rail tracks near the bottom edge
    ctx.save();
    ctx.strokeStyle = "rgba(92, 145, 225, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 20);
    ctx.lineTo(canvas.width, canvas.height - 20);
    ctx.moveTo(0, canvas.height - 14);
    ctx.lineTo(canvas.width, canvas.height - 14);
    ctx.stroke();
    ctx.restore();

    // Carved-stone grid plates for the playable area
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillStyle =
          (x + y) % 2 === 0 ? "rgba(16, 33, 66, 0.42)" : "rgba(10, 22, 46, 0.42)";
        ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
        ctx.strokeStyle = "rgba(70, 130, 220, 0.14)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
      }
    }

    // Tunnel rim rock boulders
    for (const rk of ROCK_SHARDS) {
      ctx.save();
      ctx.fillStyle = "#081226";
      ctx.strokeStyle = "rgba(62, 110, 185, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rk.x, rk.y, rk.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Glowing cobalt ore crystal clusters embedded in tunnel walls
    for (const oc of ORE_CLUSTERS) {
      drawCobaltCrystal(oc.x, oc.y, oc.s, oc.a, pulse);
    }

    // Hanging glowing blue mining lanterns
    for (const l of LANTERNS) {
      const sway = Math.sin(animTime * 1.1 + l.phase) * 3;
      const lx = l.x + sway;
      const ly = l.y;

      ctx.save();
      // Cable
      ctx.strokeStyle = "rgba(120, 160, 220, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(l.x, 0);
      ctx.lineTo(lx, ly - 5);
      ctx.stroke();

      // Volumetric light pool
      const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly + 28, 95);
      halo.addColorStop(0, "rgba(56, 232, 255, 0.28)");
      halo.addColorStop(0.5, "rgba(38, 128, 255, 0.08)");
      halo.addColorStop(1, "rgba(10, 40, 100, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly + 18, 95, 0, Math.PI * 2);
      ctx.fill();

      // Lantern bulb
      ctx.fillStyle = "#9ef5ff";
      ctx.shadowColor = "#38f2ff";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Drifting glowing subterranean dust motes
    ctx.save();
    for (const m of DUST_MOTES) {
      const mx = (m.x + Math.sin(animTime * 0.6 + m.drift) * 18 + canvas.width) % canvas.width;
      const my = (m.y - animTime * m.speed + canvas.height * 10) % canvas.height;
      ctx.fillStyle = `rgba(110, 225, 255, ${0.22 + 0.18 * Math.sin(animTime * 2 + m.drift)})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGrid() {
    drawMineEnvironment();

    // Optical bench crosshair bolts
    ctx.fillStyle = "rgba(88, 160, 255, 0.24)";
    for (let y = 0; y <= ROWS; y++) {
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.arc(x * CELL, y * CELL, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Selected wave-splitter highlight
    if (selectedSplitter) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 242, 255, 0.9)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -animTime * 24;
      ctx.strokeRect(
        selectedSplitter.x * CELL + 8,
        selectedSplitter.y * CELL + 8,
        CELL - 16,
        CELL - 16
      );
      ctx.restore();
    }

    // Drag target preview
    if (draggingSplitter && hoverCell) {
      const occupied = getPiece(hoverCell.x, hoverCell.y);
      const valid = !occupied || occupied === draggingSplitter;
      ctx.save();
      ctx.fillStyle = valid ? "rgba(52, 211, 153, 0.18)" : "rgba(248, 113, 113, 0.2)";
      ctx.strokeStyle = valid ? "rgba(52, 211, 153, 0.85)" : "rgba(248, 113, 113, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.fillRect(hoverCell.x * CELL + 6, hoverCell.y * CELL + 6, CELL - 12, CELL - 12);
      ctx.strokeRect(hoverCell.x * CELL + 6, hoverCell.y * CELL + 6, CELL - 12, CELL - 12);
      ctx.restore();
    }

    // Hover highlight for rotatable pieces
    if (hoverCell && !draggingSplitter) {
      const p = getPiece(hoverCell.x, hoverCell.y);
      if (p && p.rotatable) {
        ctx.strokeStyle = "rgba(56, 242, 255, 0.72)";
        ctx.lineWidth = 2.2;
        ctx.strokeRect(hoverCell.x * CELL + 6, hoverCell.y * CELL + 6, CELL - 12, CELL - 12);
      }
    }
  }

  function drawBeams() {
    for (const seg of simResult.segments) {
      const a = cellCenter(seg.x1, seg.y1);
      const b = cellCenter(seg.x2, seg.y2);

      // Clamp out-of-bounds end cleanly to board edge
      const ex = Math.max(0, Math.min(canvas.width, b.x));
      const ey = Math.max(0, Math.min(canvas.height, b.y));

      ctx.save();
      ctx.lineCap = "round";

      if (seg.amp === 0 && seg.hits >= 2) {
        // Phase 9: Destructive wave cancellation -> stabilized blue energy effect
        ctx.strokeStyle = "rgba(56, 210, 255, 0.85)";
        ctx.lineWidth = 3.2;
        ctx.shadowColor = "#38f2ff";
        ctx.shadowBlur = 14;
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -animTime * 44;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);

        // Expanding blue cancellation shockwave rings at midpoint
        const mx = (a.x + ex) * 0.5;
        const my = (a.y + ey) * 0.5;
        for (let i = 0; i < 2; i++) {
          const p = (animTime * 1.1 + i * 0.5) % 1;
          const r = 8 + p * 34;
          ctx.strokeStyle = `rgba(56, 232, 255, ${(1 - p) * 0.78})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(mx, my, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Stabilized glowing blue core orb
        ctx.fillStyle = "#c8f8ff";
        ctx.beginPath();
        ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const isCobalt = seg.amp > 0;
        const mag = Math.min(3, Math.abs(seg.amp));
        const baseColor = isCobalt ? "#38f2ff" : "#ffc857";
        const glowColor = isCobalt ? "rgba(56, 242, 255, 0.45)" : "rgba(255, 200, 87, 0.45)";

        // Outer glow
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = 10 + mag * 4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // Inner core
        ctx.strokeStyle = mag >= 2 ? "#e2fdff" : baseColor;
        ctx.lineWidth = 3 + mag * 1.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // Animated phase wave pulses
        const dx = ex - a.x;
        const dy = ey - a.y;
        const len = Math.hypot(dx, dy);
        if (len > 4) {
          const ux = dx / len;
          const uy = dy / len;
          const px = -uy;
          const py = ux;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          const steps = 20;
          const phaseShift = isCobalt ? 0 : Math.PI;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const wave = Math.sin(t * Math.PI * 3 - animTime * 7 + phaseShift) * (4 + mag * 2);
            const wx = a.x + dx * t + px * wave;
            const wy = a.y + dy * t + py * wave;
            if (i === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();

          // Phase 8: Traveling directional wave packets along the active beam
          const packetCount = 2;
          for (let i = 0; i < packetCount; i++) {
            const t = (animTime * 0.95 + i / packetCount) % 1;
            const pxPacket = a.x + dx * t;
            const pyPacket = a.y + dy * t;

            ctx.fillStyle = "#ffffff";
            ctx.shadowColor = baseColor;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(pxPacket, pyPacket, 2.8 + mag * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }

          // Subtle directional arrow chevron at midpoint
          const mx = (a.x + ex) * 0.5;
          const my = (a.y + ey) * 0.5;
          const chevSize = 6;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(mx - ux * chevSize + px * chevSize * 0.7, my - uy * chevSize + py * chevSize * 0.7);
          ctx.lineTo(mx + ux * chevSize * 0.6, my + uy * chevSize * 0.6);
          ctx.lineTo(mx - ux * chevSize - px * chevSize * 0.7, my - uy * chevSize - py * chevSize * 0.7);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawPieces() {
    for (const p of pieces) {
      const c = cellCenter(p.x, p.y);
      ctx.save();
      ctx.translate(c.x, c.y);

      if (p.type === "splitter") {
        ctx.translate(splitterJitterX, splitterJitterY);
      }

      if (p.type === "wall") {
        // Rugged cobalt ore rock boulder
        ctx.fillStyle = "#0e1b35";
        ctx.strokeStyle = "rgba(86, 138, 215, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-34, -8);
        ctx.lineTo(-22, -32);
        ctx.lineTo(14, -36);
        ctx.lineTo(36, -14);
        ctx.lineTo(32, 22);
        ctx.lineTo(6, 36);
        ctx.lineTo(-26, 28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Embedded glowing cobalt ore veins
        drawCobaltCrystal(-6, 4, 0.72, -0.3, 0.5 + 0.5 * Math.sin(animTime * 2 + p.x));
        drawCobaltCrystal(14, -6, 0.55, 0.45, 0.5 + 0.5 * Math.cos(animTime * 2 + p.y));
      } else if (p.type === "emitter") {
        const d = DIRS[p.dir];
        const angle = Math.atan2(d.dy, d.dx);
        ctx.rotate(angle);
        ctx.fillStyle = "#102247";
        ctx.strokeStyle = "#38f2ff";
        ctx.lineWidth = 3;
        roundRect(-32, -24, 52, 48, 10);
        ctx.fill();
        ctx.stroke();
        // Nozzle
        ctx.fillStyle = "#38f2ff";
        ctx.fillRect(18, -8, 12, 16);
        // Core
        ctx.beginPath();
        ctx.arc(-6, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "mirror") {
        // Housing ring
        ctx.strokeStyle = "rgba(82, 152, 255, 0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.stroke();

        // Mirror bar
        ctx.rotate(p.state === 0 ? -Math.PI / 4 : Math.PI / 4);
        ctx.fillStyle = "#d9ecff";
        ctx.shadowColor = "#38f2ff";
        ctx.shadowBlur = 10;
        roundRect(-34, -5, 68, 10, 4);
        ctx.fill();
      } else if (p.type === "splitter") {
        ctx.strokeStyle = "rgba(56, 242, 255, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.rotate(p.state === 0 ? -Math.PI / 4 : Math.PI / 4);
        ctx.fillStyle = "rgba(56, 242, 255, 0.28)";
        ctx.strokeStyle = "#38f2ff";
        ctx.lineWidth = 2.5;
        roundRect(-36, -6, 72, 12, 5);
        ctx.fill();
        ctx.stroke();
      } else if (p.type === "shifter") {
        ctx.fillStyle = "rgba(255, 200, 87, 0.14)";
        ctx.strokeStyle = "#ffc857";
        ctx.lineWidth = 2.5;
        roundRect(-14, -36, 28, 72, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffc857";
        ctx.font = "bold 20px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Φ", 0, 1);
      } else if (p.type === "detector") {
        const det = simResult.detectors.get(`${p.x},${p.y}`);
        const ok = det && det.satisfied;
        const isCancelLocked = ok && p.target === 0;
        const targetColor =
          p.target === 0 ? "#f87171" : p.target > 0 ? "#38f2ff" : "#ffc857";

        // Phase 9: Successful blue energy rings on wave cancellation detector
        if (isCancelLocked) {
          for (let i = 0; i < 2; i++) {
            const rp = (animTime * 0.9 + i * 0.5) % 1;
            ctx.strokeStyle = `rgba(56, 242, 255, ${(1 - rp) * 0.85})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 32 + rp * 28, 0, Math.PI * 2);
            ctx.stroke();
          }
          for (let i = 0; i < 6; i++) {
            const ang = animTime * 2.1 + (i * Math.PI) / 3;
            ctx.fillStyle = "#baf7ff";
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * 40, Math.sin(ang) * 40, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.fillStyle = isCancelLocked
          ? "rgba(56, 200, 255, 0.28)"
          : ok
            ? "rgba(52, 211, 153, 0.22)"
            : "rgba(10, 20, 42, 0.9)";
        ctx.strokeStyle = isCancelLocked ? "#38f2ff" : ok ? "#34d399" : targetColor;
        ctx.lineWidth = ok ? 4 : 3;
        if (ok) {
          ctx.shadowColor = isCancelLocked ? "#38f2ff" : "#34d399";
          ctx.shadowBlur = 20;
        }
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = isCancelLocked ? "#e0fcff" : ok ? "#d1fae5" : targetColor;
        ctx.font = "bold 18px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = p.target > 0 ? `+${p.target}` : `${p.target}`;
        ctx.fillText(label, 0, 1);
      }

      if (p.label) {
        ctx.fillStyle = "rgba(5, 11, 24, 0.85)";
        ctx.strokeStyle =
          p.label === "END"
            ? "rgba(52, 211, 153, 0.7)"
            : p.label === "START"
              ? "rgba(56, 242, 255, 0.7)"
              : "rgba(96, 165, 250, 0.5)";
        ctx.lineWidth = 1;
        roundRect(-24, 34, 48, 16, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle =
          p.label === "END"
            ? "#6ee7b7"
            : p.label === "START"
              ? "#7ef4ff"
              : "#cfe3ff";
        ctx.font = "bold 9px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.label, 0, 42.5);
      }

      ctx.restore();
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Phase 6: Cobalt-alloy interferometer energy wave link between N1 and N2
  function drawInterferometerNodeLink() {
    const n1 = pieces.find((p) => p.label === "N1");
    const n2 = pieces.find((p) => p.label === "N2");
    if (!n1 || !n2) return;

    const a = cellCenter(n1.x, n1.y);
    const b = cellCenter(n2.x, n2.y);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return;

    const nx = -dy / dist;
    const ny = dx / dist;

    ctx.save();

    // Cobalt-alloy resonant rings around both nodes
    for (const node of [a, b]) {
      ctx.save();
      ctx.translate(node.x, node.y);
      ctx.rotate(animTime * 0.9);
      ctx.strokeStyle = "rgba(56, 200, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Dual counter-propagating glowing blue energy waves between N1 and N2
    const waves = [
      { freq: 4.5, amp: 12, speed: 5.5, color: "rgba(56, 242, 255, 0.72)", width: 2.6, dir: 1 },
      { freq: 4.5, amp: 10, speed: 4.8, color: "rgba(59, 130, 246, 0.78)", width: 2.2, dir: -1 },
    ];

    for (const w of waves) {
      ctx.save();
      ctx.strokeStyle = w.color;
      ctx.lineWidth = w.width;
      ctx.shadowColor = "#38f2ff";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const envelope = Math.sin(t * Math.PI); // taper neatly into both nodes
        const offset =
          Math.sin(t * Math.PI * w.freq - animTime * w.speed * w.dir) * w.amp * envelope;
        const wx = a.x + dx * t + nx * offset;
        const wy = a.y + dy * t + ny * offset;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Traveling glowing blue energy packets (N1 -> N2 and N2 -> N1)
    for (let i = 0; i < 3; i++) {
      const t1 = (animTime * 0.42 + i / 3) % 1;
      const t2 = 1 - ((animTime * 0.36 + i / 3 + 0.5) % 1);
      for (const t of [t1, t2]) {
        const env = Math.sin(t * Math.PI);
        const off = Math.sin(t * Math.PI * 4.5 - animTime * 5.5) * 10 * env;
        const px = a.x + dx * t + nx * off;
        const py = a.y + dy * t + ny * off;

        ctx.fillStyle = "#c8f8ff";
        ctx.shadowColor = "#38f2ff";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function render(ts) {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) * 0.001) : 0.016;
    lastTs = ts;
    animTime = ts * 0.001;
    updateTremor();
    updateExplorer(dt);
    ctx.save();
    ctx.translate(tremorShakeX, tremorShakeY);
    drawGrid();
    drawInterferometerNodeLink();
    drawBeams();
    drawPieces();
    drawExplorer();
    ctx.restore();
    drawTremorWarning();
    requestAnimationFrame(render);
  }

  function getCellFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const x = Math.floor(((e.clientX - rect.left) * sx) / CELL);
    const y = Math.floor(((e.clientY - rect.top) * sy) / CELL);
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return null;
    return { x, y };
  }

  function moveSplitter(splitter, nx, ny) {
    if (outOfMoves || won) return false;
    if (tremorPhase === "active") {
      // Magnetic ore tremor temporarily locks splitter repositioning
      playTone(150, 0.1, "square", 0.04);
      return false;
    }
    if (!splitter || splitter.type !== "splitter") return false;
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return false;
    if (getPiece(nx, ny)) return false;
    splitter.x = nx;
    splitter.y = ny;
    moves += 1;
    movesLeft = Math.max(0, movesLeft - 1);
    playTone(580, 0.08, "sine", 0.06);
    simulate();
    updateUI();
    return true;
  }

  canvas.addEventListener("mousemove", (e) => {
    const cell = getCellFromEvent(e);
    hoverCell = cell;
    if (draggingSplitter && cell) {
      if (cell.x !== draggingSplitter.x || cell.y !== draggingSplitter.y) {
        didDragMove = true;
      }
    }
  });

  canvas.addEventListener("mouseleave", () => {
    hoverCell = null;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (won) return;
    const cell = getCellFromEvent(e);
    if (!cell) return;
    const p = getPiece(cell.x, cell.y);
    if (p && p.type === "splitter") {
      selectedSplitter = p;
      draggingSplitter = p;
      didDragMove = false;
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (!draggingSplitter) return;
    const cell = getCellFromEvent(e);
    if (didDragMove && cell) {
      moveSplitter(draggingSplitter, cell.x, cell.y);
    }
    draggingSplitter = null;
  });

  canvas.addEventListener("click", (e) => {
    if (won || outOfMoves) return;
    if (didDragMove) {
      didDragMove = false;
      return;
    }
    const cell = getCellFromEvent(e);
    if (!cell) return;
    const p = getPiece(cell.x, cell.y);
    if (!p || !p.rotatable) return;

    if (p.type === "splitter") selectedSplitter = p;
    p.state = p.state === 0 ? 1 : 0;
    moves += 1;
    movesLeft = Math.max(0, movesLeft - 1);
    playTone(p.type === "splitter" ? 520 : 440, 0.07, "triangle", 0.06);
    simulate();
    updateUI();
  });

  prevBtn.addEventListener("click", () => loadLevel(currentLevel - 1));
  nextBtn.addEventListener("click", () => loadLevel(currentLevel + 1));
  resetBtn.addEventListener("click", () => loadLevel(currentLevel));
  replayBtn.addEventListener("click", () => loadLevel(currentLevel));
  overlayNextBtn.addEventListener("click", () => {
    if (outOfMoves) loadLevel(currentLevel);
    else if (currentLevel === LEVELS.length - 1) loadLevel(0);
    else loadLevel(currentLevel + 1);
  });

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "Mute" : "Unmute";
    soundBtn.setAttribute("aria-pressed", String(!soundOn));
    if (soundOn) {
      startMiningMusic();
    } else {
      stopMiningMusic();
    }
  });

  // Phase 3: Start screen controls
  playBtn.addEventListener("click", () => {
    playTone(523.25, 0.12, "sine", 0.07);
    startMiningMusic();
    startScreen.classList.add("hidden");
  });

  instructionsBtn.addEventListener("click", () => {
    playTone(440, 0.07, "triangle", 0.05);
    instructionsModal.classList.remove("hidden");
  });

  closeInstructionsBtn.addEventListener("click", () => {
    instructionsModal.classList.add("hidden");
  });

  exitBtn.addEventListener("click", () => {
    playTone(260, 0.12, "sine", 0.06);
    exitModal.classList.remove("hidden");
  });

  returnTitleBtn.addEventListener("click", () => {
    exitModal.classList.add("hidden");
  });

  menuBtn.addEventListener("click", () => {
    startScreen.classList.remove("hidden");
  });

  // Keyboard shortcuts & explorer movement controls
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
    }
    keys.add(e.key);

    if (e.key === "Escape") {
      if (!instructionsModal.classList.contains("hidden")) {
        instructionsModal.classList.add("hidden");
      } else if (!exitModal.classList.contains("hidden")) {
        exitModal.classList.add("hidden");
      } else if (startScreen.classList.contains("hidden")) {
        startScreen.classList.remove("hidden");
      }
      return;
    }
    if (!startScreen.classList.contains("hidden")) return;

    // Phase 7: Tab cycles selected wave-splitter; Shift+Arrows or I/J/K/L moves it
    if (e.key === "Tab") {
      e.preventDefault();
      const splitters = pieces.filter((p) => p.type === "splitter");
      if (splitters.length > 0) {
        const idx = splitters.indexOf(selectedSplitter);
        selectedSplitter = splitters[(idx + 1) % splitters.length];
        playTone(480, 0.05, "sine", 0.04);
      }
      return;
    }

    if (selectedSplitter && !won) {
      if (e.shiftKey && e.key === "ArrowUp") {
        moveSplitter(selectedSplitter, selectedSplitter.x, selectedSplitter.y - 1);
        return;
      }
      if (e.shiftKey && e.key === "ArrowDown") {
        moveSplitter(selectedSplitter, selectedSplitter.x, selectedSplitter.y + 1);
        return;
      }
      if (e.shiftKey && e.key === "ArrowLeft") {
        moveSplitter(selectedSplitter, selectedSplitter.x - 1, selectedSplitter.y);
        return;
      }
      if (e.shiftKey && e.key === "ArrowRight") {
        moveSplitter(selectedSplitter, selectedSplitter.x + 1, selectedSplitter.y);
        return;
      }
      if (e.key === "i" || e.key === "I") {
        moveSplitter(selectedSplitter, selectedSplitter.x, selectedSplitter.y - 1);
        return;
      }
      if (e.key === "k" || e.key === "K") {
        moveSplitter(selectedSplitter, selectedSplitter.x, selectedSplitter.y + 1);
        return;
      }
      if (e.key === "j" || e.key === "J") {
        moveSplitter(selectedSplitter, selectedSplitter.x - 1, selectedSplitter.y);
        return;
      }
      if (e.key === "l" || e.key === "L") {
        moveSplitter(selectedSplitter, selectedSplitter.x + 1, selectedSplitter.y);
        return;
      }
    }

    if (e.key === "r" || e.key === "R") loadLevel(currentLevel);
    else if (e.key === "[") loadLevel(currentLevel - 1);
    else if (e.key === "]") loadLevel(currentLevel + 1);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key);
  });

  window.addEventListener("blur", () => {
    keys.clear();
  });

  loadLevel(0);
  requestAnimationFrame(render);
})();
