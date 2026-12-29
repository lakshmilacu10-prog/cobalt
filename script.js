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
  const hintTextEl = document.getElementById("hintText");
  const levelListEl = document.getElementById("levelList");
  const winOverlay = document.getElementById("winOverlay");
  const winTitle = document.getElementById("winTitle");
  const winDesc = document.getElementById("winDesc");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const resetBtn = document.getElementById("resetBtn");
  const soundBtn = document.getElementById("soundBtn");
  const replayBtn = document.getElementById("replayBtn");
  const overlayNextBtn = document.getElementById("overlayNextBtn");

  // State
  let currentLevel = 0;
  let pieces = [];
  let moves = 0;
  let completed = new Set();
  let soundOn = true;
  let hoverCell = null;
  let won = false;
  let simResult = { segments: [], detectors: new Map(), locked: 0, total: 0 };
  let animTime = 0;
  let audioCtx = null;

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
    won = false;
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
    for (const det of detectorMap.values()) {
      if (det.target === 0) {
        det.satisfied = det.hits >= 2 && det.sum === 0;
      } else if (det.target > 0) {
        det.satisfied = det.sum >= det.target;
      } else {
        det.satisfied = det.sum <= det.target;
      }
      if (det.satisfied) locked += 1;
    }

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
      winTitle.textContent = isLast ? "All Levels Complete!" : "Level Complete";
      winDesc.textContent = isLast
        ? `You mastered the Cobalt Interferometer in ${moves} move${moves === 1 ? "" : "s"}.`
        : `All ${detectorMap.size} detector${detectorMap.size === 1 ? "" : "s"} locked in ${moves} move${moves === 1 ? "" : "s"}.`;
      overlayNextBtn.textContent = isLast ? "Play Again" : "Next Level";
      winOverlay.classList.remove("hidden");
    }
  }

  function updateUI() {
    detectorsStatEl.textContent = `${simResult.locked} / ${simResult.total}`;
    movesStatEl.textContent = `${moves}`;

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

  function drawGrid() {
    ctx.fillStyle = "#060e20";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle tile checkerboard
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "rgba(18, 35, 68, 0.35)" : "rgba(10, 22, 46, 0.35)";
        ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
      }
    }

    // Optical bench crosshair dots
    ctx.fillStyle = "rgba(88, 160, 255, 0.16)";
    for (let y = 0; y <= ROWS; y++) {
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.arc(x * CELL, y * CELL, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hover highlight for rotatable pieces
    if (hoverCell) {
      const p = getPiece(hoverCell.x, hoverCell.y);
      if (p && p.rotatable) {
        ctx.strokeStyle = "rgba(56, 242, 255, 0.65)";
        ctx.lineWidth = 2;
        ctx.strokeRect(hoverCell.x * CELL + 5, hoverCell.y * CELL + 5, CELL - 10, CELL - 10);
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
        // Destructive cancellation
        ctx.strokeStyle = "rgba(248, 113, 113, 0.7)";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 8]);
        ctx.lineDashOffset = -animTime * 40;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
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

      if (p.type === "wall") {
        ctx.fillStyle = "#162441";
        ctx.strokeStyle = "rgba(120, 155, 210, 0.35)";
        ctx.lineWidth = 2;
        roundRect(-34, -34, 68, 68, 10);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(120, 155, 210, 0.2)";
        ctx.beginPath();
        ctx.moveTo(-22, -22);
        ctx.lineTo(22, 22);
        ctx.moveTo(22, -22);
        ctx.lineTo(-22, 22);
        ctx.stroke();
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
        const targetColor =
          p.target === 0 ? "#f87171" : p.target > 0 ? "#38f2ff" : "#ffc857";

        ctx.fillStyle = ok ? "rgba(52, 211, 153, 0.22)" : "rgba(10, 20, 42, 0.9)";
        ctx.strokeStyle = ok ? "#34d399" : targetColor;
        ctx.lineWidth = ok ? 4 : 3;
        if (ok) {
          ctx.shadowColor = "#34d399";
          ctx.shadowBlur = 18;
        }
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = ok ? "#d1fae5" : targetColor;
        ctx.font = "bold 18px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = p.target > 0 ? `+${p.target}` : `${p.target}`;
        ctx.fillText(label, 0, 1);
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

  function render(ts) {
    animTime = ts * 0.001;
    drawGrid();
    drawBeams();
    drawPieces();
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

  canvas.addEventListener("mousemove", (e) => {
    hoverCell = getCellFromEvent(e);
  });

  canvas.addEventListener("mouseleave", () => {
    hoverCell = null;
  });

  canvas.addEventListener("click", (e) => {
    if (won) return;
    const cell = getCellFromEvent(e);
    if (!cell) return;
    const p = getPiece(cell.x, cell.y);
    if (!p || !p.rotatable) return;

    p.state = p.state === 0 ? 1 : 0;
    moves += 1;
    playTone(p.type === "splitter" ? 520 : 440, 0.07, "triangle", 0.06);
    simulate();
    updateUI();
  });

  prevBtn.addEventListener("click", () => loadLevel(currentLevel - 1));
  nextBtn.addEventListener("click", () => loadLevel(currentLevel + 1));
  resetBtn.addEventListener("click", () => loadLevel(currentLevel));
  replayBtn.addEventListener("click", () => loadLevel(currentLevel));
  overlayNextBtn.addEventListener("click", () => {
    if (currentLevel === LEVELS.length - 1) loadLevel(0);
    else loadLevel(currentLevel + 1);
  });

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.textContent = `Sound: ${soundOn ? "On" : "Off"}`;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
  });

  loadLevel(0);
  requestAnimationFrame(render);
})();
