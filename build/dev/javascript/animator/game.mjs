//# sourceMappingURL=game.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $dict from "../gleam_stdlib/gleam/dict.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $order from "../gleam_stdlib/gleam/order.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $data from "./data.mjs";
import { startRun as start_run, setRunRate as set_run_rate, stopRun as stop_run } from "./game_ffi.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  remainderInt,
  isEqual,
} from "./gleam.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

export { set_run_rate, start_run, stop_run };

/**
 * No game is running; the drawing shows on its own.
 */
export class NotPlaying extends $CustomType {}
export const Status$NotPlaying$const = new NotPlaying();
export const Status$NotPlaying = () => Status$NotPlaying$const;
export const Status$isNotPlaying = (value) => value instanceof NotPlaying;

/**
 * A run is in progress.
 */
export class Playing extends $CustomType {}
export const Status$Playing$const = new Playing();
export const Status$Playing = () => Status$Playing$const;
export const Status$isPlaying = (value) => value instanceof Playing;

/**
 * The runner hit an obstacle; the run's score is shown until a restart.
 */
export class GameOver extends $CustomType {}
export const Status$GameOver$const = new GameOver();
export const Status$GameOver = () => Status$GameOver$const;
export const Status$isGameOver = (value) => value instanceof GameOver;

/**
 * The runner reached the end of the route (or there was no route to run).
 */
export class Finished extends $CustomType {}
export const Status$Finished$const = new Finished();
export const Status$Finished = () => Status$Finished$const;
export const Status$isFinished = (value) => value instanceof Finished;

export class Game extends $CustomType {
  constructor(status, score, route, new_best) {
    super();
    this.status = status;
    this.score = score;
    this.route = route;
    this.new_best = new_best;
  }
}
export const Game$Game = (status, score, route, new_best) =>
  new Game(status, score, route, new_best);
export const Game$isGame = (value) => value instanceof Game;
export const Game$Game$status = (value) => value.status;
export const Game$Game$0 = (value) => value.status;
export const Game$Game$score = (value) => value.score;
export const Game$Game$1 = (value) => value.score;
export const Game$Game$route = (value) => value.route;
export const Game$Game$2 = (value) => value.route;
export const Game$Game$new_best = (value) => value.new_best;
export const Game$Game$3 = (value) => value.new_best;

/**
 * The localStorage key the best scores are saved under.
 */
export const best_key = "shape-run-best";

const first_obstacle = 150.0;

const gap_spread = 120;

const min_gap = 190;

const end_margin = 60.0;

/**
 * The id of the game's canvas element.
 */
export const canvas_id = "game-canvas";

/**
 * A game that hasn't started.
 */
export function new$() {
  return new Game(Status$NotPlaying$const, 0, $List$Empty$const, false);
}

/**
 * Start a run from the beginning of the given route, with a score of zero. Used
 * for both the first play and restarts. A route with nothing to run along is
 * finished as soon as it starts.
 */
export function start(_, route) {
  if (route instanceof $Empty) {
    return new Game(Status$Finished$const, 0, route, false);
  } else {
    return new Game(Status$Playing$const, 0, route, false);
  }
}

/**
 * Stop the game and go back to showing only the drawing.
 */
export function stop(_) {
  return new$();
}

/**
 * The score of the run in progress has changed. Ignored once the run is over, so
 * a late update can't change a final score.
 */
export function set_score(game, score) {
  let $ = game.status;
  if ($ instanceof Playing) {
    return new Game(game.status, score, game.route, game.new_best);
  } else {
    return game;
  }
}

/**
 * The runner crashed with the given final score.
 */
export function end(game, score, new_best) {
  let $ = game.status;
  if ($ instanceof Playing) {
    return new Game(Status$GameOver$const, score, game.route, new_best);
  } else {
    return game;
  }
}

/**
 * The runner reached the end of its route with the given final score.
 */
export function finish(game, score, new_best) {
  let $ = game.status;
  if ($ instanceof Playing) {
    return new Game(Status$Finished$const, score, game.route, new_best);
  } else {
    return game;
  }
}

/**
 * Whether a game is showing: in progress, or over and waiting for a restart.
 */
export function is_active(game) {
  return !(game.status instanceof NotPlaying);
}

/**
 * Whether a run is in progress.
 */
export function is_playing(game) {
  return game.status instanceof Playing;
}

/**
 * The score as the display shows it.
 */
export function score_text(game) {
  return $int.to_string(game.score);
}

/**
 * Read best scores from their JSON text, or Error if it isn't a JSON object.
 */
export function decode_best_scores(text) {
  let entry = $decode.one_of(
    (() => {
      let _pipe = $decode.int;
      return $decode.map(_pipe, (var0) => { return new Ok(var0); });
    })(),
    listPrepend($decode.success(new Error(undefined)), $List$Empty$const),
  );
  let _pipe = $json.parse(text, $decode.dict($decode.string, entry));
  let _pipe$1 = $result.replace_error(_pipe, undefined);
  return $result.map(
    _pipe$1,
    (entries) => {
      return $dict.fold(
        entries,
        $dict.new$(),
        (kept, name, score) => {
          if (score instanceof Ok) {
            let n = score[0];
            if (n >= 0) {
              return $dict.insert(kept, name, n);
            } else {
              return kept;
            }
          } else {
            return kept;
          }
        },
      );
    },
  );
}

/**
 * The saved best scores. Anything missing or unreadable counts as no best scores,
 * and entries that aren't whole numbers of zero or more are left out.
 */
export function load_best_scores() {
  let _pipe = $data.storage_get(best_key);
  let _pipe$1 = $result.try$(_pipe, decode_best_scores);
  return $result.unwrap(_pipe$1, $dict.new$());
}

/**
 * Save every drawing's best score.
 */
export function save_best_scores(best) {
  let _pipe = best;
  let _pipe$1 = $dict.to_list(_pipe);
  let _pipe$2 = $list.map(
    _pipe$1,
    (entry) => { return [entry[0], $json.int(entry[1])]; },
  );
  let _pipe$3 = $json.object(_pipe$2);
  let _pipe$4 = $json.to_string(_pipe$3);
  return ((_capture) => { return $data.storage_set(best_key, _capture); })(
    _pipe$4,
  );
}

/**
 * The best score for a drawing, 0 if it has none.
 */
export function best_for(best, drawing) {
  let _pipe = $dict.get(best, drawing);
  return $result.unwrap(_pipe, 0);
}

/**
 * Record a finished run's score for a drawing. Returns the best scores and
 * whether this run set a new best; only that drawing's entry can change.
 */
export function record_score(best, drawing, score) {
  let $ = score > best_for(best, drawing);
  if ($) {
    return [$dict.insert(best, drawing, score), true];
  } else {
    return [best, false];
  }
}

function drop_repeats(points) {
  let $ = $list.fold(
    points,
    [$List$Empty$const, new Error(undefined)],
    (acc, point) => {
      let kept = acc[0];
      let previous = acc[1];
      let $1 = isEqual(previous, new Ok(point));
      if ($1) {
        return acc;
      } else {
        return [listPrepend(point, kept), new Ok(point)];
      }
    },
  );
  let kept = $[0];
  return $list.reverse(kept);
}

/**
 * The route the runner follows: every path's points, with the paths in order of
 * their start time (paths that start together keep the drawing's order). Each
 * path is turned into points by the renderer's render_path, so the runner follows
 * exactly what the canvas draws. Consecutive paths are joined by a straight hop
 * from one's end to the next one's start, and repeated points are dropped, so a
 * path of length zero adds at most one point.
 */
export function route(paths) {
  let _pipe = paths;
  let _pipe$1 = $list.sort(
    _pipe,
    (a, b) => { return $float.compare(a.start, b.start); },
  );
  let _pipe$2 = $list.flat_map(
    _pipe$1,
    (path) => { return $render.render_path(path, "").points; },
  );
  return drop_repeats(_pipe$2);
}

function result_or(result, default$) {
  if (result instanceof Ok) {
    let n = result[0];
    return n;
  } else {
    return default$;
  }
}

function seed(route) {
  return $list.fold(
    route,
    7,
    (seed, point) => {
      let _pipe = ((seed * 31 + $float.round(point.x) * 7) + $float.round(
        point.y,
      ) * 13);
      let _pipe$1 = $int.modulo(_pipe, 65_537);
      return result_or(_pipe$1, 0);
    },
  );
}

function next_random(seed) {
  let _pipe = (seed * 75 + 74);
  let _pipe$1 = $int.modulo(_pipe, 65_537);
  return result_or(_pipe$1, 0);
}

function place_obstacles(loop$at, loop$last, loop$seed, loop$placed) {
  while (true) {
    let at = loop$at;
    let last = loop$last;
    let seed = loop$seed;
    let placed = loop$placed;
    let $ = at > last;
    if ($) {
      return $list.reverse(placed);
    } else {
      let seed$1 = next_random(seed);
      let gap = $int.to_float(min_gap + (remainderInt(seed$1, gap_spread)));
      loop$at = at + gap;
      loop$last = last;
      loop$seed = seed$1;
      loop$placed = listPrepend(at, placed);
    }
  }
}

function distance(a, b) {
  let dx = b.x - a.x;
  let dy = b.y - a.y;
  let $ = $float.square_root((dx * dx) + (dy * dy));
  if ($ instanceof Ok) {
    let d = $[0];
    return d;
  } else {
    return 0.0;
  }
}

/**
 * The total length of the route, in world units.
 */
export function route_length(route) {
  if (route instanceof $Empty) {
    return 0.0;
  } else {
    let first = route.head;
    let rest = route.tail;
    let $ = $list.fold(
      rest,
      [0.0, first],
      (acc, point) => {
        let total = acc[0];
        let previous = acc[1];
        return [total + distance(previous, point), point];
      },
    );
    let total = $[0];
    return total;
  }
}

/**
 * Where the obstacles are, as distances along the route, in order. They start a
 * little way in, stop short of the end, and are spaced by gaps that vary but are
 * always long enough to clear one at a time. The gaps come from a pseudo-random
 * sequence seeded by the route itself, so the same drawing always gives the same
 * level. A route too short to hold any gets none.
 */
export function obstacles(route) {
  let last = route_length(route) - end_margin;
  return place_obstacles(first_obstacle, last, seed(route), $List$Empty$const);
}

/**
 * How fast the runner moves along the route: the speed slider's rate, with zero
 * and negative rates pausing the run.
 */
export function run_rate(speed) {
  let $ = $float.compare(speed, 0.0);
  if ($ instanceof $order.Gt) {
    return speed;
  } else {
    return 0.0;
  }
}
