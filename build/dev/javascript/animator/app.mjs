//# sourceMappingURL=app.mjs.map
import * as $dict from "../gleam_stdlib/gleam/dict.mjs";
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import { Library } from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import * as $examples from "./examples.mjs";
import * as $game from "./game.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, drawings, selected, shape_slider, speed, error, paths, game, best) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.drawings = drawings;
    this.selected = selected;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.error = error;
    this.paths = paths;
    this.game = game;
    this.best = best;
  }
}
export const Model$Model = (source, code_open, drawings, selected, shape_slider, speed, error, paths, game, best) =>
  new Model(source,
  code_open,
  drawings,
  selected,
  shape_slider,
  speed,
  error,
  paths,
  game,
  best);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$2 = (value) => value.drawings;
export const Model$Model$selected = (value) => value.selected;
export const Model$Model$3 = (value) => value.selected;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$4 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$5 = (value) => value.speed;
export const Model$Model$error = (value) => value.error;
export const Model$Model$6 = (value) => value.error;
export const Model$Model$paths = (value) => value.paths;
export const Model$Model$7 = (value) => value.paths;
export const Model$Model$game = (value) => value.game;
export const Model$Model$8 = (value) => value.game;
export const Model$Model$best = (value) => value.best;
export const Model$Model$9 = (value) => value.best;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class LibraryLoaded extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$LibraryLoaded = ($0) => new LibraryLoaded($0);
export const Msg$isLibraryLoaded = (value) => value instanceof LibraryLoaded;
export const Msg$LibraryLoaded$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class CreateDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$CreateDrawing = ($0) => new CreateDrawing($0);
export const Msg$isCreateDrawing = (value) => value instanceof CreateDrawing;
export const Msg$CreateDrawing$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class PlayGame extends $CustomType {}
export const Msg$PlayGame$const = new PlayGame();
export const Msg$PlayGame = () => Msg$PlayGame$const;
export const Msg$isPlayGame = (value) => value instanceof PlayGame;

export class StopGame extends $CustomType {}
export const Msg$StopGame$const = new StopGame();
export const Msg$StopGame = () => Msg$StopGame$const;
export const Msg$isStopGame = (value) => value instanceof StopGame;

export class RouteFinished extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$RouteFinished = ($0) => new RouteFinished($0);
export const Msg$isRouteFinished = (value) => value instanceof RouteFinished;
export const Msg$RouteFinished$0 = (value) => value[0];

export class Crashed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$Crashed = ($0) => new Crashed($0);
export const Msg$isCrashed = (value) => value instanceof Crashed;
export const Msg$Crashed$0 = (value) => value[0];

export class ScoreChanged extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$ScoreChanged = ($0) => new ScoreChanged($0);
export const Msg$isScoreChanged = (value) => value instanceof ScoreChanged;
export const Msg$ScoreChanged$0 = (value) => value[0];

export class BestScoresLoaded extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$BestScoresLoaded = ($0) => new BestScoresLoaded($0);
export const Msg$isBestScoresLoaded = (value) =>
  value instanceof BestScoresLoaded;
export const Msg$BestScoresLoaded$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

class Restart extends $CustomType {}
const Clock$Restart$const = new Restart();

class KeepClock extends $CustomType {}
const Clock$KeepClock$const = new KeepClock();

const speed_default = 1.0;

const shape_default = 50;

const speed_max = 4.0;

const speed_min = -4.0;

const shape_max = 100;

const shape_min = 0;

/**
 * The stroke colour given to every path when it's handed to the renderer.
 * 
 * @ignore
 */
const path_color = "#e8d8b0";

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

const new_drawing_value = "";

const speed_step = 0.25;

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let library = $data.new_library($examples.all);
  return [
    new Model(
      "",
      true,
      library.drawings,
      library.selected,
      shape_default,
      speed_default,
      new Ok(undefined),
      $List$Empty$const,
      $game.new$(),
      $dict.new$(),
    ),
    $effect.from(
      (dispatch) => {
        dispatch(new LibraryLoaded($data.load_library($examples.all)));
        return dispatch(new BestScoresLoaded($game.load_best_scores()));
      },
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function parse_number(value) {
  let $ = $float.parse(value);
  if ($ instanceof Ok) {
    return $;
  } else {
    let _pipe = $int.parse(value);
    return $result.map(_pipe, $int.to_float);
  }
}

function animate(paths, clock, speed) {
  return $effect.from(
    (_) => {
      let _pipe = paths;
      let _pipe$1 = $list.map(
        _pipe,
        (_capture) => { return $render.render_path(_capture, path_color); },
      );
      $render.set_drawing(_pipe$1);
      if (clock instanceof Restart) {
        $render.reset_clock();
      } else {
        undefined;
      }
      return $render.set_speed(speed);
    },
  );
}

function stop_game() {
  return $effect.from((_) => { return $game.stop_run(); });
}

function redraw(model, clock) {
  let _block;
  let $1 = $game.is_active(model.game);
  if ($1) {
    _block = [
      new Model(
        model.source,
        model.code_open,
        model.drawings,
        model.selected,
        model.shape_slider,
        model.speed,
        model.error,
        model.paths,
        $game.stop(model.game),
        model.best,
      ),
      stop_game(),
    ];
  } else {
    _block = [model, $effect.none()];
  }
  let $ = _block;
  let model$1 = $[0];
  let game_effect = $[1];
  let _block$1;
  let $3 = run_source(model$1.shape_slider, model$1.source);
  if ($3 instanceof Ok) {
    let paths = $3[0];
    _block$1 = [
      new Model(
        model$1.source,
        model$1.code_open,
        model$1.drawings,
        model$1.selected,
        model$1.shape_slider,
        model$1.speed,
        new Ok(undefined),
        paths,
        model$1.game,
        model$1.best,
      ),
      animate(paths, clock, model$1.speed),
    ];
  } else {
    let msg = $3[0];
    _block$1 = [
      new Model(
        model$1.source,
        model$1.code_open,
        model$1.drawings,
        model$1.selected,
        model$1.shape_slider,
        model$1.speed,
        new Error(msg),
        model$1.paths,
        model$1.game,
        model$1.best,
      ),
      $effect.none(),
    ];
  }
  let $2 = _block$1;
  let model$2 = $2[0];
  let draw_effect = $2[1];
  return [
    model$2,
    $effect.batch(
      listPrepend(game_effect, listPrepend(draw_effect, $List$Empty$const)),
    ),
  ];
}

function save(model) {
  let library = new Library(model.drawings, model.selected);
  return $effect.from((_) => { return $data.save_library(library); });
}

function open_drawing(model, name, source) {
  let $ = redraw(
    new Model(
      source,
      model.code_open,
      model.drawings,
      name,
      model.shape_slider,
      model.speed,
      model.error,
      model.paths,
      model.game,
      model.best,
    ),
    Clock$Restart$const,
  );
  let model$1 = $[0];
  let draw_effect = $[1];
  return [
    model$1,
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(draw_effect, $List$Empty$const),
      ),
    ),
  ];
}

function set_source(drawings, name, source) {
  return $list.map(
    drawings,
    (drawing) => {
      let $ = drawing[0] === name;
      if ($) {
        return [name, source];
      } else {
        return drawing;
      }
    },
  );
}

function record_score(model, score) {
  let $ = $game.is_playing(model.game);
  if ($) {
    let $1 = $game.record_score(model.best, model.selected, score);
    let best = $1[0];
    let new_best = $1[1];
    let _block;
    if (new_best) {
      _block = $effect.from((_) => { return $game.save_best_scores(best); });
    } else {
      _block = $effect.none();
    }
    let save_effect = _block;
    return [
      new Model(
        model.source,
        model.code_open,
        model.drawings,
        model.selected,
        model.shape_slider,
        model.speed,
        model.error,
        model.paths,
        model.game,
        best,
      ),
      new_best,
      save_effect,
    ];
  } else {
    return [model, false, $effect.none()];
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let model$1 = new Model(
      text,
      model.code_open,
      set_source(model.drawings, model.selected, text),
      model.selected,
      model.shape_slider,
      model.speed,
      model.error,
      model.paths,
      model.game,
      model.best,
    );
    let $ = redraw(model$1, Clock$Restart$const);
    let model$2 = $[0];
    let draw_effect = $[1];
    return [
      model$2,
      $effect.batch(
        listPrepend(save(model$2), listPrepend(draw_effect, $List$Empty$const)),
      ),
    ];
  } else if (msg instanceof LibraryLoaded) {
    let drawings = msg[0].drawings;
    let selected = msg[0].selected;
    let model$1 = new Model(
      model.source,
      model.code_open,
      drawings,
      selected,
      model.shape_slider,
      model.speed,
      model.error,
      model.paths,
      model.game,
      model.best,
    );
    let $ = $list.key_find(drawings, selected);
    if ($ instanceof Ok) {
      let source = $[0];
      return open_drawing(model$1, selected, source);
    } else {
      return open_drawing(model$1, "", default_code);
    }
  } else if (msg instanceof SelectDrawing) {
    let name = msg[0];
    if (name === "") {
      return [
        model,
        $effect.from(
          (dispatch) => {
            let $ = $data.prompt_drawing_name();
            if ($ === "") {
              return undefined;
            } else {
              let name$1 = $;
              return dispatch(new CreateDrawing(name$1));
            }
          },
        ),
      ];
    } else {
      let name$1 = msg[0];
      let $ = $list.key_find(model.drawings, name$1);
      if ($ instanceof Ok) {
        let source = $[0];
        let $1 = open_drawing(model, name$1, source);
        let model$1 = $1[0];
        let open_effect = $1[1];
        return [
          model$1,
          $effect.batch(
            listPrepend(
              save(model$1),
              listPrepend(open_effect, $List$Empty$const),
            ),
          ),
        ];
      } else {
        return [model, $effect.none()];
      }
    }
  } else if (msg instanceof CreateDrawing) {
    let name = msg[0];
    let $ = $data.add_drawing(
      new Library(model.drawings, model.selected),
      name,
      default_code,
    );
    if ($ instanceof Ok) {
      let drawings = $[0].drawings;
      let selected = $[0].selected;
      let $1 = open_drawing(
        new Model(
          model.source,
          model.code_open,
          drawings,
          model.selected,
          model.shape_slider,
          model.speed,
          model.error,
          model.paths,
          model.game,
          model.best,
        ),
        selected,
        default_code,
      );
      let model$1 = $1[0];
      let open_effect = $1[1];
      return [
        model$1,
        $effect.batch(
          listPrepend(
            save(model$1),
            listPrepend(open_effect, $List$Empty$const),
          ),
        ),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetShapeSlider) {
    let value = msg[0];
    let $ = $int.parse(value);
    if ($ instanceof Ok) {
      let n = $[0];
      return redraw(
        new Model(
          model.source,
          model.code_open,
          model.drawings,
          model.selected,
          $int.clamp(n, shape_min, shape_max),
          model.speed,
          model.error,
          model.paths,
          model.game,
          model.best,
        ),
        Clock$KeepClock$const,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let value = msg[0];
    let $ = parse_number(value);
    if ($ instanceof Ok) {
      let rate = $[0];
      let rate$1 = $float.clamp(rate, speed_min, speed_max);
      return [
        new Model(
          model.source,
          model.code_open,
          model.drawings,
          model.selected,
          model.shape_slider,
          rate$1,
          model.error,
          model.paths,
          model.game,
          model.best,
        ),
        $effect.from(
          (_) => {
            $render.set_speed(rate$1);
            return $game.set_run_rate($game.run_rate(rate$1));
          },
        ),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof PlayGame) {
    let route = $game.route(model.paths);
    let rate = $game.run_rate(model.speed);
    return [
      new Model(
        model.source,
        model.code_open,
        model.drawings,
        model.selected,
        model.shape_slider,
        model.speed,
        model.error,
        model.paths,
        $game.start(model.game, route),
        model.best,
      ),
      $effect.from(
        (dispatch) => {
          if (route instanceof $Empty) {
            return $game.stop_run();
          } else {
            return $game.start_run(
              route,
              $game.obstacles(route),
              rate,
              (score) => { return dispatch(new ScoreChanged(score)); },
              (score) => { return dispatch(new RouteFinished(score)); },
              (score) => { return dispatch(new Crashed(score)); },
            );
          }
        },
      ),
    ];
  } else if (msg instanceof StopGame) {
    return [
      new Model(
        model.source,
        model.code_open,
        model.drawings,
        model.selected,
        model.shape_slider,
        model.speed,
        model.error,
        model.paths,
        $game.stop(model.game),
        model.best,
      ),
      stop_game(),
    ];
  } else if (msg instanceof RouteFinished) {
    let score = msg[0];
    let $ = record_score(model, score);
    let model$1 = $[0];
    let new_best = $[1];
    let save_effect = $[2];
    return [
      new Model(
        model$1.source,
        model$1.code_open,
        model$1.drawings,
        model$1.selected,
        model$1.shape_slider,
        model$1.speed,
        model$1.error,
        model$1.paths,
        $game.finish(model$1.game, score, new_best),
        model$1.best,
      ),
      save_effect,
    ];
  } else if (msg instanceof Crashed) {
    let score = msg[0];
    let $ = record_score(model, score);
    let model$1 = $[0];
    let new_best = $[1];
    let save_effect = $[2];
    return [
      new Model(
        model$1.source,
        model$1.code_open,
        model$1.drawings,
        model$1.selected,
        model$1.shape_slider,
        model$1.speed,
        model$1.error,
        model$1.paths,
        $game.end(model$1.game, score, new_best),
        model$1.best,
      ),
      save_effect,
    ];
  } else if (msg instanceof ScoreChanged) {
    let score = msg[0];
    return [
      new Model(
        model.source,
        model.code_open,
        model.drawings,
        model.selected,
        model.shape_slider,
        model.speed,
        model.error,
        model.paths,
        $game.set_score(model.game, score),
        model.best,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof BestScoresLoaded) {
    let best = msg[0];
    return [
      new Model(
        model.source,
        model.code_open,
        model.drawings,
        model.selected,
        model.shape_slider,
        model.speed,
        model.error,
        model.paths,
        model.game,
        best,
      ),
      $effect.none(),
    ];
  } else {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.drawings,
        model.selected,
        model.shape_slider,
        model.speed,
        model.error,
        model.paths,
        model.game,
        model.best,
      ),
      $effect.none(),
    ];
  }
}

function view_error(model) {
  let $ = model.error;
  if ($ instanceof Ok) {
    return $element.none();
  } else {
    let msg = $[0];
    return $html.pre(
      listPrepend($attr.class$("error"), $List$Empty$const),
      listPrepend($html.text("Error: " + msg), $List$Empty$const),
    );
  }
}

function view_stat(label, value, value_class) {
  return $html.span(
    listPrepend($attr.class$("score-stat"), $List$Empty$const),
    listPrepend(
      $html.span(
        listPrepend($attr.class$("score-label"), $List$Empty$const),
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        $html.span(
          listPrepend($attr.class$(value_class), $List$Empty$const),
          listPrepend($html.text(value), $List$Empty$const),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_game_over(model) {
  let game = model.game;
  let best = $game.best_for(model.best, model.selected);
  let panel = (title, details) => {
    return $html.div(
      listPrepend($attr.class$("game-over"), $List$Empty$const),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("game-over-title"), $List$Empty$const),
          listPrepend($html.text(title), $List$Empty$const),
        ),
        listPrepend(
          $html.div(
            listPrepend($attr.class$("game-over-score"), $List$Empty$const),
            details,
          ),
          listPrepend(
            $html.div(
              listPrepend($attr.class$("game-over-actions"), $List$Empty$const),
              listPrepend(
                $html.button(
                  listPrepend(
                    $attr.class$("game-btn"),
                    listPrepend(
                      $event.on_click(Msg$PlayGame$const),
                      $List$Empty$const,
                    ),
                  ),
                  listPrepend($html.text("↻ Restart"), $List$Empty$const),
                ),
                listPrepend(
                  $html.button(
                    listPrepend(
                      $attr.class$("game-btn"),
                      listPrepend(
                        $event.on_click(Msg$StopGame$const),
                        $List$Empty$const,
                      ),
                    ),
                    listPrepend($html.text("✕ Close"), $List$Empty$const),
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
            $List$Empty$const,
          ),
        ),
      ),
    );
  };
  let scores = listPrepend(
    view_stat("score", $game.score_text(game), "game-over-value"),
    listPrepend(
      (() => {
        let $ = game.new_best;
        if ($) {
          return $html.span(
            listPrepend($attr.class$("new-best"), $List$Empty$const),
            listPrepend($html.text("New best!"), $List$Empty$const),
          );
        } else {
          return view_stat("best", $int.to_string(best), "score-best");
        }
      })(),
      $List$Empty$const,
    ),
  );
  let $ = game.status;
  if ($ instanceof $game.NotPlaying) {
    return $element.none();
  } else if ($ instanceof $game.Playing) {
    return $element.none();
  } else if ($ instanceof $game.GameOver) {
    return panel("Game over", scores);
  } else {
    let $1 = game.route;
    if ($1 instanceof $Empty) {
      return panel(
        "Nothing to run on",
        listPrepend(
          $html.text("This drawing has no paths yet."),
          $List$Empty$const,
        ),
      );
    } else {
      return panel("Route complete", scores);
    }
  }
}

function view_game_button(model) {
  let _block;
  let $1 = model.game.status;
  if ($1 instanceof $game.NotPlaying) {
    _block = ["▶ Play Shape Run", Msg$PlayGame$const];
  } else if ($1 instanceof $game.Playing) {
    _block = ["■ Stop", Msg$StopGame$const];
  } else if ($1 instanceof $game.GameOver) {
    _block = ["▶ Play Shape Run", Msg$PlayGame$const];
  } else {
    _block = ["▶ Play Shape Run", Msg$PlayGame$const];
  }
  let $ = _block;
  let label = $[0];
  let msg = $[1];
  let best = $game.best_for(model.best, model.selected);
  return $html.div(
    listPrepend($attr.class$("game-control"), $List$Empty$const),
    listPrepend(
      $html.button(
        listPrepend(
          $attr.class$("game-btn"),
          listPrepend($event.on_click(msg), $List$Empty$const),
        ),
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        (() => {
          let $2 = best > 0;
          if ($2) {
            return $html.span(
              listPrepend($attr.class$("game-control-best"), $List$Empty$const),
              listPrepend(
                $html.text("best " + $int.to_string(best)),
                $List$Empty$const,
              ),
            );
          } else {
            return $element.none();
          }
        })(),
        $List$Empty$const,
      ),
    ),
  );
}

function view_slider(label, test_id, min, max, step, value, shown, on_input) {
  return $html.label(
    listPrepend($attr.class$("control"), $List$Empty$const),
    listPrepend(
      $html.span(
        listPrepend($attr.class$("control-label"), $List$Empty$const),
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.type_("range"),
            listPrepend(
              $attr.attribute("data-test-id", test_id),
              listPrepend(
                $attr.min(min),
                listPrepend(
                  $attr.max(max),
                  listPrepend(
                    $attr.step(step),
                    listPrepend(
                      $attr.value(value),
                      listPrepend($event.on_input(on_input), $List$Empty$const),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("control-value"), $List$Empty$const),
            listPrepend($html.text(shown), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    ),
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      view_slider(
        "shape_slider",
        "shape-slider",
        $int.to_string(shape_min),
        $int.to_string(shape_max),
        "1",
        $int.to_string(model.shape_slider),
        $int.to_string(model.shape_slider),
        (var0) => { return new SetShapeSlider(var0); },
      ),
      listPrepend(
        view_slider(
          "speed",
          "speed-slider",
          $float.to_string(speed_min),
          $float.to_string(speed_max),
          $float.to_string(speed_step),
          $float.to_string(model.speed),
          $float.to_string(model.speed) + "×",
          (var0) => { return new SetSpeed(var0); },
        ),
        listPrepend(view_game_button(model), $List$Empty$const),
      ),
    ),
  );
}

function view_score(model) {
  let game = model.game;
  let $ = game.status;
  if ($ instanceof $game.NotPlaying) {
    return $element.none();
  } else if ($ instanceof $game.Playing) {
    return $html.div(
      listPrepend($attr.class$("score"), $List$Empty$const),
      listPrepend(
        view_stat("score", $game.score_text(game), "score-value"),
        listPrepend(
          view_stat(
            "best",
            $int.to_string($game.best_for(model.best, model.selected)),
            "score-best",
          ),
          listPrepend(
            (() => {
              let $1 = game.status;
              if ($1 instanceof $game.Playing) {
                return $html.span(
                  listPrepend($attr.class$("score-hint"), $List$Empty$const),
                  listPrepend(
                    $html.text("space / click to jump"),
                    $List$Empty$const,
                  ),
                );
              } else {
                return $element.none();
              }
            })(),
            $List$Empty$const,
          ),
        ),
      ),
    );
  } else if ($ instanceof $game.GameOver) {
    return $html.div(
      listPrepend($attr.class$("score"), $List$Empty$const),
      listPrepend(
        view_stat("score", $game.score_text(game), "score-value"),
        listPrepend(
          view_stat(
            "best",
            $int.to_string($game.best_for(model.best, model.selected)),
            "score-best",
          ),
          listPrepend(
            (() => {
              let $1 = game.status;
              if ($1 instanceof $game.Playing) {
                return $html.span(
                  listPrepend($attr.class$("score-hint"), $List$Empty$const),
                  listPrepend(
                    $html.text("space / click to jump"),
                    $List$Empty$const,
                  ),
                );
              } else {
                return $element.none();
              }
            })(),
            $List$Empty$const,
          ),
        ),
      ),
    );
  } else {
    return $html.div(
      listPrepend($attr.class$("score"), $List$Empty$const),
      listPrepend(
        view_stat("score", $game.score_text(game), "score-value"),
        listPrepend(
          view_stat(
            "best",
            $int.to_string($game.best_for(model.best, model.selected)),
            "score-best",
          ),
          listPrepend(
            (() => {
              let $1 = game.status;
              if ($1 instanceof $game.Playing) {
                return $html.span(
                  listPrepend($attr.class$("score-hint"), $List$Empty$const),
                  listPrepend(
                    $html.text("space / click to jump"),
                    $List$Empty$const,
                  ),
                );
              } else {
                return $element.none();
              }
            })(),
            $List$Empty$const,
          ),
        ),
      ),
    );
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("hud"), $List$Empty$const),
          listPrepend(
            view_score(model),
            listPrepend(view_controls(model), $List$Empty$const),
          ),
        ),
        listPrepend(
          $html.canvas(
            listPrepend(
              $attr.id("animation-canvas"),
              listPrepend($attr.class$("canvas"), $List$Empty$const),
            ),
          ),
          listPrepend(
            $html.canvas(
              listPrepend(
                $attr.id($game.canvas_id),
                listPrepend(
                  $attr.class$("canvas game-canvas"),
                  listPrepend(
                    $attr.classes(
                      listPrepend(
                        ["playing", $game.is_playing(model.game)],
                        $List$Empty$const,
                      ),
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
            listPrepend(
              view_game_over(model),
              listPrepend(view_error(model), $List$Empty$const),
            ),
          ),
        ),
      ),
    ),
  );
}

function view_library(model) {
  return $html.div(
    listPrepend($attr.class$("library"), $List$Empty$const),
    listPrepend(
      $html.label(
        listPrepend($attr.class$("library-label"), $List$Empty$const),
        listPrepend(
          $html.text("drawing"),
          listPrepend(
            $html.select(
              listPrepend(
                $attr.class$("drawing-select"),
                listPrepend(
                  $attr.attribute("data-test-id", "drawing-select"),
                  listPrepend(
                    $attr.value(model.selected),
                    listPrepend(
                      $event.on_change(
                        (var0) => { return new SelectDrawing(var0); },
                      ),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              $list.append(
                $list.map(
                  model.drawings,
                  (drawing) => {
                    let name = drawing[0];
                    return $html.option(
                      listPrepend(
                        $attr.value(name),
                        listPrepend(
                          $attr.selected(name === model.selected),
                          $List$Empty$const,
                        ),
                      ),
                      name,
                    );
                  },
                ),
                listPrepend(
                  $html.option(
                    listPrepend(
                      $attr.value(new_drawing_value),
                      $List$Empty$const,
                    ),
                    "+ New drawing…",
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
            $List$Empty$const,
          ),
        ),
      ),
      $List$Empty$const,
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend(
          view_library(model),
          listPrepend(
            $editor.view_panel(Msg$ToggleCode$const),
            $List$Empty$const,
          ),
        ),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      678,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 22598,
        end: 22647,
        pattern_start: 22609,
        pattern_end: 22614
      }
    )
  }
  return undefined;
}
