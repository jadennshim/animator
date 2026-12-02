// Shape Run's frame loop. It is separate from canvas.mjs: it draws only on
// `<canvas id="game-canvas">`, which is stacked over the animation canvas, and it
// keeps its own distance travelled rather than reading the animation's clock. The
// route arrives from game.gleam as a Gleam list of Points (objects with x and y)
// in the same 1000-unit world, centred on the origin, that canvas.mjs draws in,
// and the obstacles as a list of distances along that route.

// How far the runner moves per second at a rate of 1, in world units.
const UNITS_PER_SECOND = 150;
// The longest step the runner takes between collision checks, so that a fast run
// can't skip over an obstacle within one frame.
const MAX_STEP = 5;

// The runner: a ball of this radius.
const RUNNER_RADIUS = 14;
const RUNNER_FILL = "#ff8a5c";
const RUNNER_CRASHED_FILL = "#ff4d5e";
const OUTLINE = "#1a1a2e";

// A jump lasts this many units of travel along the route (so it looks the same at
// any speed, and freezes with the run when paused), and rises this high at its top.
const JUMP_DISTANCE = 110;
const JUMP_HEIGHT = 40;

// Obstacles: diamonds with this half-diagonal.
const OBSTACLE_SIZE = 14;
const OBSTACLE_FILL = "#7fd1ff";
// A hit is a runner within this distance (along the route) of an obstacle while
// lower than CLEARANCE. Both are smaller than the shapes look, to be forgiving.
const HIT_DISTANCE = 14;
const CLEARANCE = 12;

// One point per this many units travelled along the route.
const UNITS_PER_POINT = 10;
// The live score is reported to Gleam at most this often, and only when it has
// changed, so the app's view isn't re-rendered every frame.
const SCORE_REPORT_MS = 100;

// The run in progress, or null when there isn't one:
// { xs, ys: Float64Array of the route's points,
//   lengths: Float64Array, lengths[i] = distance along the route to point i,
//   total, distance, obstacles: Float64Array of distances along the route,
//   jumpStart: distance where the current jump began, or null on the ground,
//   finished, crashed, hit: the obstacle that was hit,
//   reportedScore, reportedAt: the last score sent to onScore and when,
//   onScore, onFinish, onCrash }
let run = null;
let rate = 1; // a multiple of the normal pace; 0 pauses
let lastTs = 0;
let frameRequest = 0;
let listening = false;

// Start moving the runner from the start of `route`, replacing any run already
// going, with a fresh position, score, obstacles and jump. `onScore` gets the live
// score when it changes (throttled); `onFinish` is called once if the runner reaches
// the end and `onCrash` once if it hits an obstacle, each with the final score.
export function startRun(route, obstacles, newRate, onScore, onFinish, onCrash) {
  const xs = [];
  const ys = [];
  for (const p of route) {
    xs.push(p.x);
    ys.push(p.y);
  }
  const lengths = new Float64Array(xs.length);
  for (let i = 1; i < xs.length; i++) {
    lengths[i] = lengths[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
  }
  run = {
    xs: Float64Array.from(xs),
    ys: Float64Array.from(ys),
    lengths,
    total: xs.length > 0 ? lengths[xs.length - 1] : 0,
    distance: 0,
    obstacles: Float64Array.from(obstacles),
    jumpStart: null,
    finished: false,
    crashed: false,
    hit: -1,
    reportedScore: 0,
    reportedAt: 0,
    onScore,
    onFinish,
    onCrash,
  };
  rate = newRate;
  listenForJumps();
  if (!frameRequest) {
    lastTs = performance.now();
    frameRequest = requestAnimationFrame(frame);
  }
}

export function setRunRate(newRate) {
  rate = newRate;
}

// Stop the run and clear the game canvas.
export function stopRun() {
  run = null;
  if (frameRequest) {
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
  }
  const canvas = document.getElementById("game-canvas");
  if (canvas) {
    // Clear in pixels: the context may still hold the world transform from draw.
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// ── Jumping ──────────────────────────────────────────────────────────────────

// Jump, if a run is moving and the runner is on the ground.
function jump() {
  if (!run || run.finished || run.crashed || run.jumpStart !== null) return false;
  if (rate <= 0) return false; // a paused run doesn't jump
  run.jumpStart = run.distance;
  return true;
}

// How high the runner is: a smooth arc over the jump, 0 on the ground.
function height() {
  if (run.jumpStart === null) return 0;
  const t = (run.distance - run.jumpStart) / JUMP_DISTANCE;
  return t >= 1 ? 0 : JUMP_HEIGHT * 4 * t * (1 - t);
}

// Whether Space pressed on this element is the game's: not while the user is
// typing in the editor or using a slider or menu. A focused button (such as the
// Play button just clicked) is included, so Space jumps instead of pressing it.
function spaceIsForGame(target) {
  return !(target && target.closest && target.closest(".cm-editor, input, select, textarea"));
}

// Listen (once, for the life of the page) for Space and for clicks on the game
// canvas. Both do nothing unless a run is going.
function listenForJumps() {
  if (listening) return;
  listening = true;
  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || !run || !spaceIsForGame(event.target)) return;
    event.preventDefault(); // don't scroll the page or press a focused button
    if (!event.repeat) jump();
  });
  // A button is pressed by Space on key-up, so hold that back too.
  document.addEventListener("keyup", (event) => {
    if (event.code === "Space" && run && spaceIsForGame(event.target)) event.preventDefault();
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.target && event.target.id === "game-canvas" && run) {
      event.preventDefault();
      jump();
    }
  });
}

// ── The frame loop ───────────────────────────────────────────────────────────

function frame(ts) {
  // Cap dt so a backgrounded tab can't jump the runner far along.
  const dt = Math.min((ts - lastTs) / 1000, 0.1);
  lastTs = ts;
  if (run && !run.finished && !run.crashed) {
    advance(dt * Math.max(rate, 0) * UNITS_PER_SECOND);
    const current = run;
    if (current.crashed) {
      draw();
      current.onCrash(score());
    } else if (current.finished) {
      draw();
      current.onFinish(score());
    } else if (score() !== current.reportedScore && ts - current.reportedAt >= SCORE_REPORT_MS) {
      current.reportedScore = score();
      current.reportedAt = ts;
      current.onScore(current.reportedScore);
    }
  }
  draw();
  frameRequest = requestAnimationFrame(frame);
}

// Move the runner `amount` units along the route in small steps, landing jumps
// and checking for a hit after each, and stopping at the end or at a crash.
function advance(amount) {
  let left = amount;
  while (left > 0 && !run.crashed) {
    const step = Math.min(left, MAX_STEP);
    left -= step;
    run.distance = Math.min(run.total, run.distance + step);
    if (run.jumpStart !== null && run.distance - run.jumpStart >= JUMP_DISTANCE) {
      run.jumpStart = null; // landed
    }
    const hit = obstacleHit();
    if (hit >= 0) {
      run.crashed = true;
      run.hit = hit;
      return;
    }
    if (run.distance >= run.total) {
      run.finished = true;
      return;
    }
  }
  // A route of length zero (a single point) ends straight away.
  if (run.total === 0 && !run.crashed) run.finished = true;
}

// The score so far: whole points for the distance travelled.
function score() {
  return Math.floor(run.distance / UNITS_PER_POINT);
}

// The index of the obstacle the runner is hitting, or -1.
function obstacleHit() {
  if (height() >= CLEARANCE) return -1;
  const obstacles = run.obstacles;
  for (let i = 0; i < obstacles.length; i++) {
    if (Math.abs(obstacles[i] - run.distance) < HIT_DISTANCE) return i;
  }
  return -1;
}

// ── Drawing ──────────────────────────────────────────────────────────────────

// The point `distance` along the route, interpolated within its segment.
function pointAt(distance) {
  const { xs, ys, lengths } = run;
  const last = xs.length - 1;
  if (last <= 0 || distance <= 0) return [xs[0], ys[0]];
  if (distance >= run.total) return [xs[last], ys[last]];
  // Binary search for the segment [i, i + 1] that holds this distance.
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (lengths[mid] <= distance) lo = mid;
    else hi = mid;
  }
  const span = lengths[hi] - lengths[lo];
  const t = span > 0 ? (distance - lengths[lo]) / span : 0;
  return [xs[lo] + (xs[hi] - xs[lo]) * t, ys[lo] + (ys[hi] - ys[lo]) * t];
}

function draw() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) return;
  // Match the backing store to the element's size, as canvas.mjs does, so the two
  // canvases line up pixel for pixel.
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!run || run.xs.length === 0) return;
  // The same world transform as canvas.mjs: 1000 units across, origin centred.
  ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 1000, canvas.width / 2, canvas.height / 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = OUTLINE;

  for (let i = 0; i < run.obstacles.length; i++) {
    const [ox, oy] = pointAt(run.obstacles[i]);
    ctx.beginPath();
    ctx.moveTo(ox, oy - OBSTACLE_SIZE);
    ctx.lineTo(ox + OBSTACLE_SIZE, oy);
    ctx.lineTo(ox, oy + OBSTACLE_SIZE);
    ctx.lineTo(ox - OBSTACLE_SIZE, oy);
    ctx.closePath();
    ctx.fillStyle = i === run.hit ? RUNNER_CRASHED_FILL : OBSTACLE_FILL;
    ctx.fill();
    ctx.stroke();
  }

  const [x, y] = pointAt(run.distance);
  const lift = height();
  if (lift > 0) {
    // A shadow on the path under the airborne runner, shrinking as it rises.
    ctx.beginPath();
    ctx.ellipse(x, y, RUNNER_RADIUS * (1 - lift / (JUMP_HEIGHT * 2)), 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fill();
  }
  // Up the screen is -y in this world.
  ctx.beginPath();
  ctx.arc(x, y - lift, RUNNER_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = run.crashed ? RUNNER_CRASHED_FILL : RUNNER_FILL;
  ctx.fill();
  ctx.stroke();
}
