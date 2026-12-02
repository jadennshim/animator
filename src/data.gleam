//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.
////
//// The whole library is kept in localStorage under one key, `library_key`, as
//// JSON:
////
////     {
////       "selected": "fan",
////       "drawings": [
////         { "name": "fan", "source": "fn draw(shape_slider: Int) ..." },
////         ...
////       ]
////     }
////
//// Saving everything under one key means the drawings and the selection are
//// always written together, so they can't get out of step.

import gleam/dynamic/decode
import gleam/int
import gleam/json
import gleam/list
import gleam/result
import gleam/set
import gleam/string

/// The localStorage key the library is saved under.
pub const library_key = "animator-library"

/// Every drawing, in menu order, and the name of the one open in the editor.
pub type Library {
  Library(drawings: List(#(String, String)), selected: String)
}

// ── Saving and loading ────────────────────────────────────────────────────────

/// Save the whole library to localStorage, replacing what was there.
pub fn save_library(library: Library) -> Nil {
  storage_set(library_key, encode_library(library))
}

/// The library saved in localStorage, or a fresh one made from defaults (such as
/// examples.all) if nothing usable is saved there.
pub fn load_library(defaults: List(#(String, String))) -> Library {
  let saved =
    storage_get(library_key)
    |> result.try(decode_library)
  case saved {
    Ok(library) -> library
    Error(Nil) -> new_library(defaults)
  }
}

/// A library of the given drawings with the first one selected.
pub fn new_library(drawings: List(#(String, String))) -> Library {
  let drawings = unique_names(drawings)
  case drawings {
    [#(first, _), ..] -> Library(drawings, first)
    [] -> Library([], "")
  }
}

/// Add a drawing with the given source to the end of the library and select it.
/// The name is trimmed of surrounding spaces; a blank name is an Error. A name
/// already in the library gets a number added, such as "fan (2)", so existing
/// drawings are never replaced.
pub fn add_drawing(
  library: Library,
  name: String,
  source: String,
) -> Result(Library, Nil) {
  case string.trim(name) {
    "" -> Error(Nil)
    name -> {
      let name = unused_name(library.drawings, name, 1)
      Ok(Library(list.append(library.drawings, [#(name, source)]), name))
    }
  }
}

// name if no drawing has it, or else the first of "name (2)", "name (3)", ...
// that no drawing has.
fn unused_name(
  drawings: List(#(String, String)),
  name: String,
  n: Int,
) -> String {
  let candidate = case n {
    1 -> name
    _ -> name <> " (" <> int.to_string(n) <> ")"
  }
  case list.key_find(drawings, candidate) {
    Ok(_) -> unused_name(drawings, name, n + 1)
    Error(Nil) -> candidate
  }
}

/// The library as the JSON string stored in localStorage.
pub fn encode_library(library: Library) -> String {
  json.object([
    #("selected", json.string(library.selected)),
    #(
      "drawings",
      json.array(library.drawings, fn(drawing) {
        let #(name, source) = drawing
        json.object([
          #("name", json.string(name)),
          #("source", json.string(source)),
        ])
      }),
    ),
  ])
  |> json.to_string
}

/// Read a library back from its JSON string. Anything that isn't a usable library
/// is an Error: text that isn't JSON or isn't in this shape, or a library with no
/// drawings. Drawings with a blank name, or a name that repeats an earlier one, are
/// dropped, since the menu tells drawings apart by name, and a selection that names no drawing falls
/// back to the first one.
pub fn decode_library(text: String) -> Result(Library, Nil) {
  let drawing_decoder = {
    use name <- decode.field("name", decode.string)
    use source <- decode.field("source", decode.string)
    decode.success(#(name, source))
  }
  let library_decoder = {
    use drawings <- decode.field("drawings", decode.list(drawing_decoder))
    use selected <- decode.optional_field("selected", "", decode.string)
    decode.success(Library(drawings, selected))
  }
  use Library(drawings, selected) <- result.try(
    json.parse(text, library_decoder) |> result.replace_error(Nil),
  )
  case unique_names(drawings) {
    [] -> Error(Nil)
    [#(first, _), ..] as drawings ->
      case list.key_find(drawings, selected) {
        Ok(_) -> Ok(Library(drawings, selected))
        Error(Nil) -> Ok(Library(drawings, first))
      }
  }
}

// Keep the first drawing with each name, dropping any with a blank name.
fn unique_names(drawings: List(#(String, String))) -> List(#(String, String)) {
  let #(kept, _) =
    list.fold(drawings, #([], set.new()), fn(acc, drawing) {
      let #(kept, seen) = acc
      case string.trim(drawing.0) == "" || set.contains(seen, drawing.0) {
        True -> acc
        False -> #([drawing, ..kept], set.insert(seen, drawing.0))
      }
    })
  list.reverse(kept)
}

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String
