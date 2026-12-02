//// Animator -- an application for program-generated drawings.

import builtins
import data.{type Library, Library}
import drawing
import editor
import errors
import examples
import game.{type Game}
import gleam/dict
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://jadennshim.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

/// The stroke colour given to every path when it's handed to the renderer.
const path_color = "#e8d8b0"

// The code shown if there are no drawings to open, and the starting code of a
// new drawing.
const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // The drawing library: each drawing's name and source, in menu order. The
    // selected drawing's source follows the editor, and the library is saved to
    // localStorage after every change, so edits survive reloads.
    drawings: List(#(String, String)),
    // The name of the drawing open in the editor.
    selected: String,
    // The value passed to draw, set by the shape slider (0 to 100).
    shape_slider: Int,
    // The animation's speed as a multiple of normal, set by the speed slider.
    // Negative values play the drawing backward.
    speed: Float,
    // The message for the current code's parse or evaluation error, if any.
    error: Result(Nil, String),
    // The paths of the last drawing that evaluated successfully: what the canvas
    // shows, and what Shape Run builds its route from.
    paths: List(Path),
    // The Shape Run game played over the drawing.
    game: Game,
    // Each drawing's best Shape Run score, saved in localStorage.
    best: game.BestScores,
  )
}

pub type Msg {
  SetCode(String)

  // Drawing library
  LibraryLoaded(Library)
  SelectDrawing(String)
  CreateDrawing(String)

  // Control panel
  SetShapeSlider(String)
  SetSpeed(String)

  // Shape Run: start (or restart) a run, or stop playing.
  PlayGame
  StopGame
  // The runner reached the end of the route.
  RouteFinished(Int)
  // The runner hit an obstacle.
  Crashed(Int)
  // The live score, sent a few times a second during a run.
  ScoreChanged(Int)
  // The saved best scores have been read.
  BestScoresLoaded(game.BestScores)

  // Layout controls
  ToggleCode
}

// The range and starting point of each slider.
const shape_min = 0

const shape_max = 100

const shape_default = 50

const speed_min = -4.0

const speed_max = 4.0

const speed_step = 0.25

const speed_default = 1.0

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  // Until the saved library is read, the menu shows the examples.
  let library = data.new_library(examples.all)
  #(
    Model(
      source: "",
      code_open: True,
      drawings: library.drawings,
      selected: library.selected,
      shape_slider: shape_default,
      speed: speed_default,
      error: Ok(Nil),
      paths: [],
      game: game.new(),
      best: dict.new(),
    ),
    // Effects that happen automatically at the start go here: read the saved
    // library (or start one from the examples) and open its selected drawing.
    effect.from(fn(dispatch) {
      dispatch(LibraryLoaded(data.load_library(examples.all)))
      dispatch(BestScoresLoaded(game.load_best_scores()))
    }),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // The game is drawn on its own canvas, so starting or stopping it leaves the
    // drawing's animation alone.
    // Shape Run follows the drawing's paths on its own canvas, with its own
    // clock, so starting or stopping it leaves the drawing's animation alone.
    PlayGame -> {
      let route = game.route(model.paths)
      let rate = game.run_rate(model.speed)
      #(
        Model(..model, game: game.start(model.game, route)),
        effect.from(fn(dispatch) {
          case route {
            [] -> game.stop_run()
            _ ->
              game.start_run(
                route,
                game.obstacles(route),
                rate,
                fn(score) { dispatch(ScoreChanged(score)) },
                fn(score) { dispatch(RouteFinished(score)) },
                fn(score) { dispatch(Crashed(score)) },
              )
          }
        }),
      )
    }
    StopGame -> #(Model(..model, game: game.stop(model.game)), stop_game())
    ScoreChanged(score) -> #(
      Model(..model, game: game.set_score(model.game, score)),
      effect.none(),
    )
    // The run is frozen where the runner crashed until a restart or close.
    Crashed(score) -> {
      let #(model, new_best, save_effect) = record_score(model, score)
      #(
        Model(..model, game: game.end(model.game, score, new_best)),
        save_effect,
      )
    }
    RouteFinished(score) -> {
      let #(model, new_best, save_effect) = record_score(model, score)
      #(
        Model(..model, game: game.finish(model.game, score, new_best)),
        save_effect,
      )
    }
    BestScoresLoaded(best) -> #(Model(..model, best: best), effect.none())

    // After each keystroke in the editor, evaluate user code and report errors.
    // Every edit that evaluates sends its drawing to the canvas and replays it
    // from the start, even if the drawing is the same as before.
    SetCode(text) -> {
      let model =
        Model(
          ..model,
          source: text,
          drawings: set_source(model.drawings, model.selected, text),
        )
      let #(model, draw_effect) = redraw(model, Restart)
      #(model, effect.batch([save(model), draw_effect]))
    }

    // The library has been read: show it and open its selected drawing.
    LibraryLoaded(Library(drawings, selected)) -> {
      let model = Model(..model, drawings: drawings, selected: selected)
      case list.key_find(drawings, selected) {
        Ok(source) -> open_drawing(model, selected, source)
        // An empty library: open the default code, unsaved.
        Error(Nil) -> open_drawing(model, "", default_code)
      }
    }

    // Choosing "New drawing…" asks for a name. Cancelling (or leaving it blank)
    // changes nothing; the menu goes back to showing the open drawing.
    SelectDrawing(name) if name == new_drawing_value -> #(
      model,
      effect.from(fn(dispatch) {
        case data.prompt_drawing_name() {
          "" -> Nil
          name -> dispatch(CreateDrawing(name))
        }
      }),
    )

    // Add a drawing with the starting code, open it, and save the library.
    CreateDrawing(name) ->
      case
        data.add_drawing(
          Library(model.drawings, model.selected),
          name,
          default_code,
        )
      {
        Ok(Library(drawings, selected)) -> {
          let #(model, open_effect) =
            open_drawing(
              Model(..model, drawings: drawings),
              selected,
              default_code,
            )
          #(model, effect.batch([save(model), open_effect]))
        }
        Error(Nil) -> #(model, effect.none())
      }

    // Choosing a drawing from the menu opens it and saves the new selection.
    SelectDrawing(name) ->
      case list.key_find(model.drawings, name) {
        Ok(source) -> {
          let #(model, open_effect) = open_drawing(model, name, source)
          #(model, effect.batch([save(model), open_effect]))
        }
        Error(Nil) -> #(model, effect.none())
      }

    // Moving the shape slider re-evaluates draw with the new value. The clock
    // keeps running, so a finished drawing shows its new shape complete rather
    // than replaying.
    SetShapeSlider(value) ->
      case int.parse(value) {
        Ok(n) ->
          redraw(
            Model(..model, shape_slider: int.clamp(n, shape_min, shape_max)),
            KeepClock,
          )
        Error(Nil) -> #(model, effect.none())
      }

    // Moving the speed slider changes the rate of the running animation.
    SetSpeed(value) ->
      case parse_number(value) {
        Ok(rate) -> {
          let rate = float.clamp(rate, speed_min, speed_max)
          #(
            Model(..model, speed: rate),
            effect.from(fn(_) {
              render.set_speed(rate)
              game.set_run_rate(game.run_rate(rate))
            }),
          )
        }
        Error(Nil) -> #(model, effect.none())
      }
  }
}

// Load a drawing's source into a fresh editor and draw it from the start.
// Mounting doesn't report the editor's starting text, so the source is evaluated
// here directly.
fn open_drawing(
  model: Model,
  name: String,
  source: String,
) -> #(Model, Effect(Msg)) {
  let #(model, draw_effect) =
    redraw(Model(..model, selected: name, source: source), Restart)
  #(model, effect.batch([editor.mount(source, SetCode), draw_effect]))
}

// Save the drawing library and the selected drawing's name to localStorage.
fn save(model: Model) -> Effect(Msg) {
  let library = Library(model.drawings, model.selected)
  effect.from(fn(_dispatch) { data.save_library(library) })
}

// Replace the source of the drawing called name.
fn set_source(
  drawings: List(#(String, String)),
  name: String,
  source: String,
) -> List(#(String, String)) {
  list.map(drawings, fn(drawing) {
    case drawing.0 == name {
      True -> #(name, source)
      False -> drawing
    }
  })
}

// What a new drawing does to the animation clock.
type Clock {
  // Play the new drawing from the start.
  Restart
  // Swap the drawing in at the current time.
  KeepClock
}

// Evaluate the model's code at its shape-slider value. On success, always hand
// the new paths to the canvas with render.set_drawing. On failure, keep animating
// the last good drawing and show the error.
fn redraw(model: Model, clock: Clock) -> #(Model, Effect(Msg)) {
  // A new drawing means a new route, so a game in progress stops.
  let #(model, game_effect) = case game.is_active(model.game) {
    True -> #(Model(..model, game: game.stop(model.game)), stop_game())
    False -> #(model, effect.none())
  }
  let #(model, draw_effect) = case
    run_source(model.shape_slider, model.source)
  {
    Ok(paths) -> #(
      Model(..model, paths: paths, error: Ok(Nil)),
      animate(paths, clock, model.speed),
    )
    Error(msg) -> #(Model(..model, error: Error(msg)), effect.none())
  }
  #(model, effect.batch([game_effect, draw_effect]))
}

// Record a run's final score against the open drawing. Returns the model with the
// updated best scores, whether the run set a new best, and the effect that saves
// them (only when they changed).
fn record_score(model: Model, score: Int) -> #(Model, Bool, Effect(Msg)) {
  case game.is_playing(model.game) {
    False -> #(model, False, effect.none())
    True -> {
      let #(best, new_best) =
        game.record_score(model.best, model.selected, score)
      let save_effect = case new_best {
        True -> effect.from(fn(_dispatch) { game.save_best_scores(best) })
        False -> effect.none()
      }
      #(Model(..model, best: best), new_best, save_effect)
    }
  }
}

// Stop Shape Run's frame loop and clear its canvas.
fn stop_game() -> Effect(Msg) {
  effect.from(fn(_dispatch) { game.stop_run() })
}

// Send a drawing to the canvas, restarting the clock if asked, at the speed
// slider's rate (normal speed when the app opens). The renderer's clock stops by
// itself once the last path has finished drawing.
fn animate(paths: List(Path), clock: Clock, speed: Float) -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    paths
    |> list.map(render.render_path(_, path_color))
    |> render.set_drawing
    case clock {
      Restart -> render.reset_clock()
      KeepClock -> Nil
    }
    render.set_speed(speed)
  })
}

// Parse a slider's value, which the browser may report as "2" or "-0.75".
fn parse_number(value: String) -> Result(Float, Nil) {
  case float.parse(value) {
    Ok(x) -> Ok(x)
    Error(Nil) -> int.parse(value) |> result.map(int.to_float)
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      view_library(model),
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    // The score (during a game) and the control panel share a bar along the top,
    // side by side when there's room and stacked when there isn't.
    html.div([attr.class("hud")], [view_score(model), view_controls(model)]),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    // Shape Run's transparent canvas, the same size as the animation canvas and
    // stacked directly over it.
    // It takes clicks (to jump) only during a run.
    html.canvas([
      attr.id(game.canvas_id),
      attr.class("canvas game-canvas"),
      attr.classes([#("playing", game.is_playing(model.game))]),
    ]),
    view_game_over(model),
    view_error(model),
  ])
}

// The live score and the drawing's best, shown at the top of the animation area
// while a game is on, with how to jump during a run.
fn view_score(model: Model) -> Element(Msg) {
  let game = model.game
  case game.status {
    game.NotPlaying -> element.none()
    game.Playing | game.GameOver | game.Finished ->
      html.div([attr.class("score")], [
        view_stat("score", game.score_text(game), "score-value"),
        view_stat(
          "best",
          int.to_string(game.best_for(model.best, model.selected)),
          "score-best",
        ),
        case game.status {
          game.Playing ->
            html.span([attr.class("score-hint")], [
              html.text("space / click to jump"),
            ])
          _ -> element.none()
        },
      ])
  }
}

fn view_stat(
  label: String,
  value: String,
  value_class: String,
) -> Element(Msg) {
  html.span([attr.class("score-stat")], [
    html.span([attr.class("score-label")], [html.text(label)]),
    html.span([attr.class(value_class)], [html.text(value)]),
  ])
}

// The panel shown when a run ends: the final score, the drawing's best (or that
// this run set a new one), and ways to play again or close the game.
fn view_game_over(model: Model) -> Element(Msg) {
  let game = model.game
  let best = game.best_for(model.best, model.selected)
  let panel = fn(title, details) {
    html.div([attr.class("game-over")], [
      html.div([attr.class("game-over-title")], [html.text(title)]),
      html.div([attr.class("game-over-score")], details),
      html.div([attr.class("game-over-actions")], [
        html.button([attr.class("game-btn"), event.on_click(PlayGame)], [
          html.text("↻ Restart"),
        ]),
        html.button([attr.class("game-btn"), event.on_click(StopGame)], [
          html.text("✕ Close"),
        ]),
      ]),
    ])
  }
  let scores = [
    view_stat("score", game.score_text(game), "game-over-value"),
    case game.new_best {
      True -> html.span([attr.class("new-best")], [html.text("New best!")])
      False -> view_stat("best", int.to_string(best), "score-best")
    },
  ]
  case game.status {
    game.GameOver -> panel("Game over", scores)
    game.Finished ->
      case game.route {
        [] ->
          panel("Nothing to run on", [
            html.text("This drawing has no paths yet."),
          ])
        _ -> panel("Route complete", scores)
      }
    game.NotPlaying | game.Playing -> element.none()
  }
}

// The Shape Run button in the control panel: Play when no run is going, Stop
// during one.
fn view_game_button(model: Model) -> Element(Msg) {
  let #(label, msg) = case model.game.status {
    game.Playing -> #("■ Stop", StopGame)
    game.NotPlaying | game.GameOver | game.Finished -> #(
      "▶ Play Shape Run",
      PlayGame,
    )
  }
  let best = game.best_for(model.best, model.selected)
  html.div([attr.class("game-control")], [
    html.button([attr.class("game-btn"), event.on_click(msg)], [
      html.text(label),
    ]),
    case best > 0 {
      True ->
        html.span([attr.class("game-control-best")], [
          html.text("best " <> int.to_string(best)),
        ])
      False -> element.none()
    },
  ])
}

// The menu value of the "New drawing…" option. Drawing names are never blank, so
// it can't be mistaken for one.
const new_drawing_value = ""

// The drawing library: a menu of every drawing, showing the one that's open, and
// a last option for creating a new one.
fn view_library(model: Model) -> Element(Msg) {
  html.div([attr.class("library")], [
    html.label([attr.class("library-label")], [
      html.text("drawing"),
      html.select(
        [
          attr.class("drawing-select"),
          attr.attribute("data-test-id", "drawing-select"),
          // Keeps the menu on the open drawing, including after a cancelled
          // "New drawing…" prompt.
          attr.value(model.selected),
          event.on_change(SelectDrawing),
        ],
        list.append(
          list.map(model.drawings, fn(drawing) {
            let #(name, _) = drawing
            html.option(
              [attr.value(name), attr.selected(name == model.selected)],
              name,
            )
          }),
          [html.option([attr.value(new_drawing_value)], "+ New drawing…")],
        ),
      ),
    ]),
  ])
}

// The control panel, overlaid on the top-right of the animation area: one slider
// for the value passed to draw and one for the animation's speed.
fn view_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    view_slider(
      label: "shape_slider",
      test_id: "shape-slider",
      min: int.to_string(shape_min),
      max: int.to_string(shape_max),
      step: "1",
      value: int.to_string(model.shape_slider),
      shown: int.to_string(model.shape_slider),
      on_input: SetShapeSlider,
    ),
    view_slider(
      label: "speed",
      test_id: "speed-slider",
      min: float.to_string(speed_min),
      max: float.to_string(speed_max),
      step: float.to_string(speed_step),
      value: float.to_string(model.speed),
      shown: float.to_string(model.speed) <> "×",
      on_input: SetSpeed,
    ),
    view_game_button(model),
  ])
}

fn view_slider(
  label label: String,
  test_id test_id: String,
  min min: String,
  max max: String,
  step step: String,
  value value: String,
  shown shown: String,
  on_input on_input: fn(String) -> Msg,
) -> Element(Msg) {
  html.label([attr.class("control")], [
    html.span([attr.class("control-label")], [html.text(label)]),
    html.input([
      attr.type_("range"),
      attr.attribute("data-test-id", test_id),
      attr.min(min),
      attr.max(max),
      attr.step(step),
      attr.value(value),
      event.on_input(on_input),
    ]),
    html.span([attr.class("control-value")], [html.text(shown)]),
  ])
}

// The current code's error, overlaid along the bottom of the animation area.
fn view_error(model: Model) -> Element(Msg) {
  case model.error {
    Ok(Nil) -> element.none()
    Error(msg) -> html.pre([attr.class("error")], [html.text("Error: " <> msg)])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
