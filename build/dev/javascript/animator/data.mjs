//# sourceMappingURL=data.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $set from "../gleam_stdlib/gleam/set.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageSet as storage_set,
  storageGet as storage_get,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Library extends $CustomType {
  constructor(drawings, selected) {
    super();
    this.drawings = drawings;
    this.selected = selected;
  }
}
export const Library$Library = (drawings, selected) =>
  new Library(drawings, selected);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$0 = (value) => value.drawings;
export const Library$Library$selected = (value) => value.selected;
export const Library$Library$1 = (value) => value.selected;

/**
 * The localStorage key the library is saved under.
 */
export const library_key = "animator-library";

/**
 * The library as the JSON string stored in localStorage.
 */
export function encode_library(library) {
  let _pipe = $json.object(
    listPrepend(
      ["selected", $json.string(library.selected)],
      listPrepend(
        [
          "drawings",
          $json.array(
            library.drawings,
            (drawing) => {
              let name = drawing[0];
              let source = drawing[1];
              return $json.object(
                listPrepend(
                  ["name", $json.string(name)],
                  listPrepend(
                    ["source", $json.string(source)],
                    $List$Empty$const,
                  ),
                ),
              );
            },
          ),
        ],
        $List$Empty$const,
      ),
    ),
  );
  return $json.to_string(_pipe);
}

/**
 * Save the whole library to localStorage, replacing what was there.
 */
export function save_library(library) {
  return storage_set(library_key, encode_library(library));
}

function unique_names(drawings) {
  let $ = $list.fold(
    drawings,
    [$List$Empty$const, $set.new$()],
    (acc, drawing) => {
      let kept = acc[0];
      let seen = acc[1];
      let $1 = ($string.trim(drawing[0]) === "") || $set.contains(
        seen,
        drawing[0],
      );
      if ($1) {
        return acc;
      } else {
        return [listPrepend(drawing, kept), $set.insert(seen, drawing[0])];
      }
    },
  );
  let kept = $[0];
  return $list.reverse(kept);
}

/**
 * A library of the given drawings with the first one selected.
 */
export function new_library(drawings) {
  let drawings$1 = unique_names(drawings);
  if (drawings$1 instanceof $Empty) {
    return new Library($List$Empty$const, "");
  } else {
    let first = drawings$1.head[0];
    return new Library(drawings$1, first);
  }
}

/**
 * Read a library back from its JSON string. Anything that isn't a usable library
 * is an Error: text that isn't JSON or isn't in this shape, or a library with no
 * drawings. Drawings with a blank name, or a name that repeats an earlier one, are
 * dropped, since the menu tells drawings apart by name, and a selection that names no drawing falls
 * back to the first one.
 */
export function decode_library(text) {
  let drawing_decoder = $decode.field(
    "name",
    $decode.string,
    (name) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => { return $decode.success([name, source]); },
      );
    },
  );
  let library_decoder = $decode.field(
    "drawings",
    $decode.list(drawing_decoder),
    (drawings) => {
      return $decode.optional_field(
        "selected",
        "",
        $decode.string,
        (selected) => {
          return $decode.success(new Library(drawings, selected));
        },
      );
    },
  );
  return $result.try$(
    (() => {
      let _pipe = $json.parse(text, library_decoder);
      return $result.replace_error(_pipe, undefined);
    })(),
    (_use0) => {
      let drawings = _use0.drawings;
      let selected = _use0.selected;
      let $ = unique_names(drawings);
      if ($ instanceof $Empty) {
        return new Error(undefined);
      } else {
        let drawings$1 = $;
        let first = $.head[0];
        let $1 = $list.key_find(drawings$1, selected);
        if ($1 instanceof Ok) {
          return new Ok(new Library(drawings$1, selected));
        } else {
          return new Ok(new Library(drawings$1, first));
        }
      }
    },
  );
}

/**
 * The library saved in localStorage, or a fresh one made from defaults (such as
 * examples.all) if nothing usable is saved there.
 */
export function load_library(defaults) {
  let _block;
  let _pipe = storage_get(library_key);
  _block = $result.try$(_pipe, decode_library);
  let saved = _block;
  if (saved instanceof Ok) {
    let library = saved[0];
    return library;
  } else {
    return new_library(defaults);
  }
}

function unused_name(loop$drawings, loop$name, loop$n) {
  while (true) {
    let drawings = loop$drawings;
    let name = loop$name;
    let n = loop$n;
    let _block;
    if (n === 1) {
      _block = name;
    } else {
      _block = ((name + " (") + $int.to_string(n)) + ")";
    }
    let candidate = _block;
    let $ = $list.key_find(drawings, candidate);
    if ($ instanceof Ok) {
      loop$drawings = drawings;
      loop$name = name;
      loop$n = n + 1;
    } else {
      return candidate;
    }
  }
}

/**
 * Add a drawing with the given source to the end of the library and select it.
 * The name is trimmed of surrounding spaces; a blank name is an Error. A name
 * already in the library gets a number added, such as "fan (2)", so existing
 * drawings are never replaced.
 */
export function add_drawing(library, name, source) {
  let $ = $string.trim(name);
  if ($ === "") {
    return new Error(undefined);
  } else {
    let name$1 = $;
    let name$2 = unused_name(library.drawings, name$1, 1);
    return new Ok(
      new Library(
        $list.append(
          library.drawings,
          listPrepend([name$2, source], $List$Empty$const),
        ),
        name$2,
      ),
    );
  }
}
