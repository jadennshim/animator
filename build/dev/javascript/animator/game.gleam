//// Shape Run: a game in which a round runner travels along the paths of the
//// current drawing, jumping over diamond-shaped obstacles.
////
//// The game is drawn on its own transparent `<canvas id="game-canvas">`, layered
//// over the animation canvas, so the drawing keeps animating underneath and the
//// game never calls render.set_drawing or touches the animation clock.
////
//// This module holds the game's state as the app's Model sees it, builds the
//// route the runner follows, and binds the frame loop in game_ffi.mjs, which moves and
//// draws the runner. It also keeps each drawing's best score in localStorage.

import data
import gleam/dict.{type Dict}
import gleam/dynamic/decode
import gleam/float
import gleam/int
import gleam/json
import gleam/list
import gleam/order
import gleam/result
import render
import shape.{type Path, type Point}

/// The id of the game's canvas element.
pub const canvas_id = "game-canvas"

/// Where a game is in its life.
pub type Status {
  /// No game is running; the drawing shows on its own.
  NotPlaying
  /// A run is in progress.
  Playing
  /// The runner hit an obstacle; the run's score is shown until a restart.
  GameOver
  /// The runner reached the end of the route (or there was no route to run).
  Finished
}

/// The game as the app's Model holds it.
pub type Game {
  Game(
    status: Status,
    // One point per 10 units travelled along the route.
    score: Int,
    route: List(Point),
    // Whether the run just ended beat the drawing's best score.
    new_best: Bool,
  )
}

/// A game that hasn't started.
pub fn new() -> Game {
  Game(status: NotPlaying, score: 0, route: [], new_best: False)
}

/// Start a run from the beginning of the given route, with a score of zero. Used
/// for both the first play and restarts. A route with nothing to run along is
/// finished as soon as it starts.
pub fn start(_game: Game, route: List(Point)) -> Game {
  case route {
    [] -> Game(status: Finished, score: 0, route: route, new_best: False)
    _ -> Game(status: Playing, score: 0, route: route, new_best: False)
  }
}

/// Stop the game and go back to showing only the drawing.
pub fn stop(_game: Game) -> Game {
  new()
}

/// The score of the run in progress has changed. Ignored once the run is over, so
/// a late update can't change a final score.
pub fn set_score(game: Game, score: Int) -> Game {
  case game.status {
    Playing -> Game(..game, score: score)
    _ -> game
  }
}

/// The runner crashed with the given final score.
pub fn end(game: Game, score: Int, new_best: Bool) -> Game {
  case game.status {
    Playing -> Game(..game, status: GameOver, score: score, new_best: new_best)
    _ -> game
  }
}

/// The runner reached the end of its route with the given final score.
pub fn finish(game: Game, score: Int, new_best: Bool) -> Game {
  case game.status {
    Playing -> Game(..game, status: Finished, score: score, new_best: new_best)
    _ -> game
  }
}

/// Whether a game is showing: in progress, or over and waiting for a restart.
pub fn is_active(game: Game) -> Bool {
  game.status != NotPlaying
}

/// Whether a run is in progress.
pub fn is_playing(game: Game) -> Bool {
  game.status == Playing
}

/// The score as the display shows it.
pub fn score_text(game: Game) -> String {
  int.to_string(game.score)
}

// ── Best scores (localStorage) ────────────────────────────────────────────────
//
// Each drawing's best score is kept under its own localStorage key, separate from
// the drawing library, as a JSON object from drawing name to score:
//
//     { "fan": 412, "tree": 96 }

/// The localStorage key the best scores are saved under.
pub const best_key = "shape-run-best"

/// Every drawing's best score, by drawing name.
pub type BestScores =
  Dict(String, Int)

/// The saved best scores. Anything missing or unreadable counts as no best scores,
/// and entries that aren't whole numbers of zero or more are left out.
pub fn load_best_scores() -> BestScores {
  data.storage_get(best_key)
  |> result.try(decode_best_scores)
  |> result.unwrap(dict.new())
}

/// Read best scores from their JSON text, or Error if it isn't a JSON object.
pub fn decode_best_scores(text: String) -> Result(BestScores, Nil) {
  // Any value is accepted here, and only non-negative ints are kept below, so one
  // bad entry doesn't throw away the rest.
  let entry =
    decode.one_of(decode.int |> decode.map(Ok), [decode.success(Error(Nil))])
  json.parse(text, decode.dict(decode.string, entry))
  |> result.replace_error(Nil)
  |> result.map(fn(entries) {
    dict.fold(entries, dict.new(), fn(kept, name, score) {
      case score {
        Ok(n) if n >= 0 -> dict.insert(kept, name, n)
        _ -> kept
      }
    })
  })
}

/// Save every drawing's best score.
pub fn save_best_scores(best: BestScores) -> Nil {
  best
  |> dict.to_list
  |> list.map(fn(entry) { #(entry.0, json.int(entry.1)) })
  |> json.object
  |> json.to_string
  |> data.storage_set(best_key, _)
}

/// The best score for a drawing, 0 if it has none.
pub fn best_for(best: BestScores, drawing: String) -> Int {
  dict.get(best, drawing) |> result.unwrap(0)
}

/// Record a finished run's score for a drawing. Returns the best scores and
/// whether this run set a new best; only that drawing's entry can change.
pub fn record_score(
  best: BestScores,
  drawing: String,
  score: Int,
) -> #(BestScores, Bool) {
  case score > best_for(best, drawing) {
    True -> #(dict.insert(best, drawing, score), True)
    False -> #(best, False)
  }
}

// ── The route ─────────────────────────────────────────────────────────────────

/// The route the runner follows: every path's points, with the paths in order of
/// their start time (paths that start together keep the drawing's order). Each
/// path is turned into points by the renderer's render_path, so the runner follows
/// exactly what the canvas draws. Consecutive paths are joined by a straight hop
/// from one's end to the next one's start, and repeated points are dropped, so a
/// path of length zero adds at most one point.
pub fn route(paths: List(Path)) -> List(Point) {
  paths
  |> list.sort(fn(a, b) { float.compare(a.start, b.start) })
  |> list.flat_map(fn(path) { render.render_path(path, "").points })
  |> drop_repeats
}

fn drop_repeats(points: List(Point)) -> List(Point) {
  let #(kept, _) =
    list.fold(points, #([], Error(Nil)), fn(acc, point) {
      let #(kept, previous) = acc
      case previous == Ok(point) {
        True -> acc
        False -> #([point, ..kept], Ok(point))
      }
    })
  list.reverse(kept)
}

// ── Obstacles ─────────────────────────────────────────────────────────────────

// How far along the route (in world units) the first obstacle is.
const first_obstacle = 150.0

// How close to the end of the route an obstacle may be.
const end_margin = 60.0

// The shortest and longest gaps between obstacles. A jump lasts 110 units of
// travel (game_ffi.mjs), so even the shortest gap leaves room to land and jump
// again.
const min_gap = 190

const gap_spread = 120

/// Where the obstacles are, as distances along the route, in order. They start a
/// little way in, stop short of the end, and are spaced by gaps that vary but are
/// always long enough to clear one at a time. The gaps come from a pseudo-random
/// sequence seeded by the route itself, so the same drawing always gives the same
/// level. A route too short to hold any gets none.
pub fn obstacles(route: List(Point)) -> List(Float) {
  let last = route_length(route) -. end_margin
  place_obstacles(first_obstacle, last, seed(route), [])
}

fn place_obstacles(
  at: Float,
  last: Float,
  seed: Int,
  placed: List(Float),
) -> List(Float) {
  case at >. last {
    True -> list.reverse(placed)
    False -> {
      let seed = next_random(seed)
      let gap = int.to_float(min_gap + seed % gap_spread)
      place_obstacles(at +. gap, last, seed, [at, ..placed])
    }
  }
}

/// The total length of the route, in world units.
pub fn route_length(route: List(Point)) -> Float {
  case route {
    [] -> 0.0
    [first, ..rest] -> {
      let #(total, _) =
        list.fold(rest, #(0.0, first), fn(acc, point) {
          let #(total, previous) = acc
          #(total +. distance(previous, point), point)
        })
      total
    }
  }
}

fn distance(a: Point, b: Point) -> Float {
  let dx = b.x -. a.x
  let dy = b.y -. a.y
  case float.square_root(dx *. dx +. dy *. dy) {
    Ok(d) -> d
    Error(Nil) -> 0.0
  }
}

// A number in [0, 65537) that depends on every point of the route.
fn seed(route: List(Point)) -> Int {
  list.fold(route, 7, fn(seed, point) {
    { seed * 31 + float.round(point.x) * 7 + float.round(point.y) * 13 }
    |> int.modulo(65_537)
    |> result_or(0)
  })
}

// The next number in a small linear congruential sequence, in [0, 65537).
fn next_random(seed: Int) -> Int {
  { seed * 75 + 74 } |> int.modulo(65_537) |> result_or(0)
}

fn result_or(result: Result(Int, Nil), default: Int) -> Int {
  case result {
    Ok(n) -> n
    Error(Nil) -> default
  }
}

/// How fast the runner moves along the route: the speed slider's rate, with zero
/// and negative rates pausing the run.
pub fn run_rate(speed: Float) -> Float {
  case float.compare(speed, 0.0) {
    order.Gt -> speed
    _ -> 0.0
  }
}

// ── The frame loop (game_ffi.mjs) ─────────────────────────────────────────────────

/// Start moving the runner from the beginning of route at the given rate (a
/// multiple of its normal pace), with obstacles at the given distances along it,
/// drawing it all on the game canvas. Space or a click on the canvas makes the
/// runner jump. While it runs, on_score is called with the score when it changes,
/// at most about ten times a second. Calls on_finish once if the runner reaches the
/// end, or on_crash once if it hits an obstacle (which freezes the run), each with
/// the exact final score. Replaces any run already going.
@external(javascript, "./game_ffi.mjs", "startRun")
pub fn start_run(
  route: List(Point),
  obstacles: List(Float),
  rate: Float,
  on_score: fn(Int) -> Nil,
  on_finish: fn(Int) -> Nil,
  on_crash: fn(Int) -> Nil,
) -> Nil

/// Change the pace of the run in progress; 0.0 pauses it.
@external(javascript, "./game_ffi.mjs", "setRunRate")
pub fn set_run_rate(rate: Float) -> Nil

/// Stop the run and clear the game canvas.
@external(javascript, "./game_ffi.mjs", "stopRun")
pub fn stop_run() -> Nil
