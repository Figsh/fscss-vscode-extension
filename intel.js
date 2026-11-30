/*
 * FSCSS intelligence core — pure functions, no VS Code dependency.
 * Knowledge base source: https://fscss.devtem.org/docs
 */
"use strict";

  var LISTS = {
    special: new Set([
      "_init", "if", "el-if", "el", "return", "_log", "_warn", "_info",
      "_error", "from", "as", "to", "default", "export"
    ]),
    builtins: new Set([
      "cos", "cin", "inline", "exec", "find", "pick", "length", "count",
      "copy", "str", "re", "store", "join", "prefix", "surround", "unit",
      "block", "num", "rpt", "mx", "mxs", "linear-gradient", "radial-gradient",
      "repeating-linear-gradient", "repeating-radial-gradient",
      "conic-gradient", "repeating-conic-gradient", "var", "calc", "min",
      "max", "clamp", "rgb", "rgba", "hsl", "hsla", "hwb", "lch", "lab",
      "color-mix", "color", "url", "attr", "counter", "counters", "element",
      "image-set", "fit-content", "minmax", "repeat", "steps", "cubic-bezier",
      "matrix", "translate", "translateX", "translateY", "translateZ",
      "scale", "scaleX", "scaleY", "scaleZ", "rotate", "rotateX", "rotateY",
      "rotateZ", "skew", "skewX", "skewY", "perspective"
    ]),
    methods: new Set([
      "length", "last", "reverse", "first", "list", "indices", "randint",
      "segment", "map", "sum", "unique", "sort", "shuffle", "min", "max",
      "obj", "xfscss"
    ]),
    colors: new Set([
      "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige",
      "bisque", "black", "blanchedalmond", "blue", "blueviolet", "brown",
      "burlywood", "cadetblue", "chartreuse", "chocolate", "coral",
      "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan",
      "darkgoldenrod", "darkgray", "darkgreen", "darkgrey", "darkkhaki",
      "darkmagenta", "darkolivegreen", "darkorange", "darkorchid", "darkred",
      "darksalmon", "darkseagreen", "darkslateblue", "darkslategray",
      "darkslategrey", "darkturquoise", "darkviolet", "deeppink", "deepskyblue",
      "dimgray", "dimgrey", "dodgerblue", "firebrick", "floralwhite",
      "forestgreen", "fuchsia", "gainsboro", "ghostwhite", "gold", "goldenrod",
      "gray", "green", "greenyellow", "grey", "honeydew", "hotpink",
      "indianred", "indigo", "ivory", "khaki", "lavender", "lavenderblush",
      "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan",
      "lightgoldenrodyellow", "lightgray", "lightgreen", "lightgrey",
      "lightpink", "lightsalmon", "lightseagreen", "lightskyblue",
      "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow",
      "lime", "limegreen", "linen", "magenta", "maroon", "mediumaquamarine",
      "mediumblue", "mediumorchid", "mediumpurple", "mediumseagreen",
      "mediumslateblue", "mediumspringgreen", "mediumturquoise",
      "mediumvioletred", "midnightblue", "mintcream", "mistyrose",
      "moccasin", "navajowhite", "navy", "oldlace", "olive", "olivedrab",
      "orange", "orangered", "orchid", "palegoldenrod", "palegreen",
      "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru",
      "pink", "plum", "powderblue", "purple", "rebeccapurple", "red",
      "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown",
      "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue",
      "slategray", "slategrey", "snow", "springgreen", "steelblue", "tan",
      "teal", "thistle", "tomato", "turquoise", "violet", "wheat", "white",
      "whitesmoke", "yellow", "yellowgreen", "transparent", "currentColor"
    ]),
    values: new Set([
      "auto", "initial", "inherit", "unset", "revert", "revert-layer", "none",
      "normal", "bold", "bolder", "lighter", "italic", "oblique", "underline",
      "overline", "line-through", "solid", "dashed", "dotted", "double",
      "groove", "ridge", "inset", "outset", "hidden", "visible", "collapse",
      "separate", "scroll", "fixed", "local", "no-repeat", "repeat",
      "repeat-x", "repeat-y", "round", "space", "cover", "contain",
      "border-box", "padding-box", "content-box", "ellipsis", "break-word",
      "keep-all", "loose", "strict", "inline", "block", "inline-block",
      "flex", "inline-flex", "grid", "inline-grid", "table", "inline-table",
      "list-item", "contents", "flow", "flow-root", "start", "end", "left",
      "right", "center", "justify", "match-parent", "baseline",
      "first-baseline", "last-baseline", "safe", "unsafe", "stretch",
      "flex-start", "flex-end", "self-start", "self-end", "space-between",
      "space-around", "space-evenly", "row", "row-reverse", "column",
      "column-reverse", "wrap", "nowrap", "wrap-reverse", "fill",
      "max-content", "min-content", "fit-content", "available", "static",
      "relative", "absolute", "sticky", "clip", "overlay", "subgrid", "dense",
      "minmax", "auto-fill", "auto-fit", "fr", "ease", "linear", "ease-in",
      "ease-out", "ease-in-out", "step-start", "step-end", "forwards",
      "backwards", "both", "alternate", "alternate-reverse", "infinite",
      "paused", "running"
    ])
  };

  var AT = {
    define: {
      sig: "@define name(param: default) { … }",
      doc: "Reusable, parameterized style block. Read parameters inside the body with @use(param) — bare parameter names are not resolved. Call it with @name(args). Wrap full structures (e.g. @media) in a backtick block.",
      tpl: "@define ${1:name}(${2:param}: ${3:default}) {\n  ${4:property}: @use(${2});\n}"
    },
    use: {
      sig: "@use(param)",
      doc: "Reads a @define parameter inside the define body.",
      tpl: "@use(${1:param})"
    },
    fun: {
      sig: "@fun(name){ key: value; }",
      doc: "Named group of key/value pairs (design tokens). @fun.name injects the whole block, @fun.name.prop one declaration, @fun.name.prop.value only the value.",
      tpl: "@fun(${1:name}){\n  ${2:prop}: ${3:value};\n}"
    },
    arr: {
      sig: "@arr name[a, b, c]",
      doc: "1-indexed array. @arr.name[2] reads an item, @arr.name[] auto-indexes (one rule per item), @arr.name!.method uses a method. Mutate with @arr.name!+[x] and @arr.name!-[2].",
      tpl: "@arr ${1:name}[${2:a, b, c}];"
    },
    random: {
      sig: "@random([a, b, c]) / @random(@arr.name)",
      doc: "Picks one value from an inline list or a declared array (at compile time, or per render in runtime mode).",
      tpl: "@random([${1:a, b, c}])"
    },
    event: {
      sig: "@event name(arg) { if … el-if … el … }",
      doc: "Conditional values. Use if / el-if / el with return: value; Supports ==, >, <, >=, <= on numbers. Call with @event.name(value).",
      tpl: "@event ${1:name}(${2:arg}) {\n  if ${2}: ${3:value} {\n    return: ${4:a};\n  }\n  el {\n    return: ${5:b};\n  }\n}"
    },
    import: {
      sig: "@import((module) from lib-or-path)",
      doc: "Loads modules from a built-in library, local path or URL. Supports multiple names, `module as alias`, wildcard (*), and quoted remote URLs.",
      tpl: "@import((${1:module}) from ${2:lib-or-path})"
    },
    ext: {
      sig: "@ext(start, length: name)",
      doc: "Slices a string by index and stores it. Read it back as @ext.name.",
      tpl: "@ext(${1:start},${2:length}: ${3:name})"
    },
    match: {
      sig: "@match",
      doc: "Pattern lookup, available from v1.2.4. See the docs for details.",
      tpl: null
    },
    obj: {
      sig: "@obj(name){ … }",
      doc: "FSCSS object block.",
      tpl: "@obj(${1:name}){\n  ${}\n}"
    }
  };

  var CSS_AT = new Set([
    "media", "supports", "keyframes", "font-face", "layer", "container", "page",
    "charset", "namespace", "property", "document", "counter-style",
    "font-feature-values", "starting-style", "scope", "view-transition",
    "position-try", "custom", "import"
  ]);

  var FUNCS = {
    num: {
      sig: "num(expression)",
      doc: "Evaluates + - * / at compile time. Append a unit after the closing paren: num(40*4)px. Use < > instead of ( ) [ ] { } for grouping: num(<45-2> / 2 * <5-3>).",
      tpl: "num(${1:expression})"
    },
    count: {
      sig: "count(limit[, start])",
      doc: "Comma-separated number sequence: count(5) → 1,2,3,4,5. limit can be an array length (1.2.1+): count(@arr.x!.length, 1).",
      tpl: "count(${1:10}, ${2:1})"
    },
    length: {
      sig: 'length("text")',
      doc: "Character count of a string (spaces and punctuation included). Often combined with num().",
      tpl: 'length("${1:text}")'
    },
    copy: {
      sig: "copy(length, name)",
      doc: "Copies a substring (positive length from the start, negative from the end) of the value and stores it as a variable named name.",
      tpl: "copy(${1:4}, ${2:name})"
    },
    rpt: {
      sig: "rpt(count, value)",
      doc: "Repeats a value count times — handy inside content strings.",
      tpl: "rpt(${1:10}, '${2:— }')"
    },
    exec: {
      sig: "exec(_log|_warn, message)",
      doc: "Prints debugging output to the console at compile time. Produces no CSS.",
      tpl: "exec(${1:_log}, '${2:message}')"
    },
    inline: {
      sig: "inline(`…`)",
      doc: "Removes the outer curly brackets and formats the lines of the given block.",
      tpl: "inline(`\n  ${}\n`)"
    },
    str: {
      sig: 'str(name, "css properties")',
      doc: "Stores a reusable block of CSS text under a label. Writing the bare label inside a selector injects the block.",
      tpl: 'str(${1:name}, "\n  ${2:property: value;}\n")'
    },
    pattern: {
      sig: 'pattern(threshold: "description", `css`)',
      doc: "Injects CSS when a phrase elsewhere in the stylesheet is similar enough (score 0–1, default 1) to the description. Since 1.1.25.",
      tpl: 'pattern(${1:0.6}: "${2:description}", `\n  ${}\n`)'
    },
    mx: {
      sig: "mx(prop, prop, ': value;')",
      doc: "Applies one value to several properties (explicit colon and semicolon). Prefer %n(...).",
      tpl: "mx(${1:width}, ${2:height}, ': ${3:200px};')"
    },
    mxs: {
      sig: "mxs(prop, prop, 'value')",
      doc: "Applies one plain value to several properties. Prefer %n(...).",
      tpl: "mxs(${1:width}, ${2:height}, '${3:200px}')"
    },
    "ratio-fit": {
      sig: "inset: ratio-fit(16 / 9)",
      doc: "Centers an aspect-ratio box that fits its container (position, inset, margin, aspect-ratio, width, height).",
      tpl: "ratio-fit(${1:16 / 9})"
    }
  };

  var METHODS = {
    length: "Number of items",
    first: "First item",
    last: "Last item",
    list: "Comma-separated list of all items",
    join: "Join items with a custom separator: .join(+)",
    reverse: "Items in reverse order",
    shuffle: "Items in random order",
    sort: "Alphabetic or numeric sort",
    unique: "Remove duplicate items",
    indices: "1-based index list (1,2,3)",
    randint: "One random item",
    segment: "Wrap each item in brackets",
    sum: "Sum of numeric items",
    min: "Minimum numeric value",
    max: "Maximum numeric value",
    unit: "Append a unit to each item: .unit(px)",
    prefix: "Prepend a prefix to each item: .prefix(btn-)",
    surround: "Wrap each item with before and after values: .surround([,])"
  };
  var METHODS_WITH_ARGS = { join: 1, unit: 1, prefix: 1, surround: 1 };

  var SHORT = {
    "inset-x": "left + right", "inset-y": "top + bottom",
    "margin-x": "margin-left + margin-right", "margin-y": "margin-top + margin-bottom",
    mx: "margin-left + margin-right", my: "margin-top + margin-bottom",
    "padding-x": "padding-left + padding-right", "padding-y": "padding-top + padding-bottom",
    px: "padding-left + padding-right", py: "padding-top + padding-bottom",
    "gap-x": "column-gap", "gap-y": "row-gap",
    "scroll-mx": "scroll-margin left/right", "scroll-my": "scroll-margin top/bottom",
    "scroll-px": "scroll-padding left/right", "scroll-py": "scroll-padding top/bottom",
    "safe-x": "padding-left/right: max(V, env(safe-area-inset-*))",
    "safe-y": "padding-top/bottom: max(V, env(safe-area-inset-*))",
    "inset-safe": "top/right/bottom/left with safe-area env",
    w: "width", h: "height", "min-w": "min-width", "max-w": "max-width",
    "min-h": "min-height", "max-h": "max-height",
    size: "width + height (one or two values)", "min-size": "min-width + min-height",
    "max-size": "max-width + max-height",
    m: "margin", mt: "margin-top", mb: "margin-bottom", ml: "margin-left", mr: "margin-right",
    p: "padding", pt: "padding-top", pb: "padding-bottom", pl: "padding-left", pr: "padding-right",
    fs: "font-size", fw: "font-weight", ff: "font-family", lh: "line-height", ls: "letter-spacing",
    ta: "text-align", td: "text-decoration", tt: "text-transform", ws: "white-space", tsh: "text-shadow",
    ov: "overflow", ovx: "overflow-x", ovy: "overflow-y",
    z: "z-index", op: "opacity", cur: "cursor", pe: "pointer-events", us: "user-select", pos: "position",
    jc: "justify-content", ai: "align-items", ac: "align-content", ji: "justify-items",
    js: "justify-self", as: "align-self", pi: "place-items",
    fdir: "flex-direction", fwrap: "flex-wrap", grow: "flex-grow", shrink: "flex-shrink", basis: "flex-basis",
    trans: "transition", anim: "animation", tf: "transform", fil: "filter",
    shadow: "box-shadow", aspect: "aspect-ratio", "obj-fit": "object-fit", "obj-pos": "object-position",
    center: "center: x → flex + justify-content; y → flex + align-items; other → grid + place-items",
    stack: "flex column with gap", hstack: "flex row with gap",
    fill: "absolute (or fixed) + inset: 0", "abs-center": "absolute + inset: 0 + margin: auto",
    truncate: "single-line ellipsis overflow", "line-clamp": "-webkit-line-clamp + overflow hidden",
    cols: "grid-template-columns: repeat(N, 1fr)", rows: "grid-template-rows",
    "auto-fit": "repeat(auto-fit, minmax(MIN, 1fr))", glass: "backdrop-filter: blur(V)", ring: "box-shadow: 0 0 0 W",
    "place-x": "justify-content + justify-items", "place-y": "align-content + align-items",
    "origin-x": "transform-origin: V center", "origin-y": "transform-origin: center V",
    "object-x": "object-position: V center", "object-y": "object-position: center V",
    "border-x": "border-left + border-right", "border-y": "border-top + border-bottom",
    "border-t": "border-top", "border-b": "border-bottom", "border-l": "border-left", "border-r": "border-right",
    bw: "border-width", bs: "border-style", bc: "border-color",
    rounded: "border-radius", radius: "border-radius",
    "rounded-t": "top corner radii", "rounded-b": "bottom corner radii",
    "rounded-l": "left corner radii", "rounded-r": "right corner radii",
    "rounded-tl": "border-top-left-radius", "rounded-tr": "border-top-right-radius",
    "rounded-bl": "border-bottom-left-radius", "rounded-br": "border-bottom-right-radius",
    bg: "background", "bg-x": "background-position-x", "bg-y": "background-position-y",
    "bg-size-x": "background-size: W auto", "bg-size-y": "background-size: auto H"
  };
  var NO_VALUE = { fill: 1, truncate: 1, "abs-center": 1 };

  var NON_CSS_BUILTINS = new Set([
    "cos", "cin", "inline", "exec", "find", "pick", "length", "count", "copy",
    "str", "re", "store", "join", "prefix", "surround", "unit", "block", "num",
    "rpt", "mx", "mxs"
  ]);

  var PCT_INFO = "Assigns one value to several properties: %2(width, height[: 50px;]). %2–%6 and beyond are supported.";

  /* ------------------------------------------------------------------ */
  /* Source analysis helpers                                             */
  /* ------------------------------------------------------------------ */
  function dict() { return Object.create(null); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Replace comments with spaces (offsets stay identical).
  function maskComments(text) {
    var out = text.split("");
    var n = text.length;
    var i = 0, k, end;
    while (i < n) {
      var c = text.charAt(i), d = text.charAt(i + 1);
      if (c === "/" && d === "*") {
        end = text.indexOf("*/", i + 2);
        end = end < 0 ? n : end + 2;
        for (k = i; k < end; k++) if (out[k] !== "\n") out[k] = " ";
        i = end;
        continue;
      }
      if (c === "/" && d === "/" && text.charAt(i - 1) !== ":") {
        end = text.indexOf("\n", i);
        if (end < 0) end = n;
        for (k = i; k < end; k++) out[k] = " ";
        i = end;
        continue;
      }
      i++;
    }
    return out.join("");
  }

  function splitTopLevel(str) {
    var parts = [], depth = 0, cur = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === "(" || ch === "[") depth++;
      else if (ch === ")" || ch === "]") depth--;
      if (ch === "," && depth === 0) { parts.push(cur); cur = ""; }
      else cur += ch;
    }
    if (cur.trim()) parts.push(cur);
    return parts;
  }

  function paramNames(str) {
    return splitTopLevel(str).map(function (p) {
      var m = /^\s*([\w-]+)/.exec(p);
      return m ? m[1] : null;
    }).filter(Boolean);
  }

  function collectSymbols(raw) {
    var text = maskComments(raw);
    var s = {
      arrays: dict(), funs: dict(), events: dict(), defines: dict(),
      vars: dict(), strs: dict(), hasImports: false
    };
    var m, re;
    re = /@arr\s*\(?\s*([\w-]+)\s*\[([^\]]*)\]/g;
    while ((m = re.exec(text))) s.arrays[m[1]] = m[2].trim();
    re = /@fun\s*\(\s*([\w-]+)\s*\)/g;
    while ((m = re.exec(text))) s.funs[m[1]] = true;
    re = /@event\s+([\w-]+)\s*\(([^)]*)\)/g;
    while ((m = re.exec(text))) s.events[m[1]] = m[2].trim();
    re = /@define\s+([\w-]+)\s*\(([^)]*)\)/g;
    while ((m = re.exec(text))) s.defines[m[1]] = m[2].trim();
    re = /\$([A-Za-z_][\w-]*)\s*:\s*([^;{}]*)/g;
    while ((m = re.exec(text))) s.vars[m[1]] = m[2].trim();
    re = /\bcopy\(\s*-?\d+\s*,\s*([\w-]+)\s*\)/g;
    while ((m = re.exec(text))) if (!(m[1] in s.vars)) s.vars[m[1]] = "";
    re = /\bstr\(\s*([\w-]+)\s*,/g;
    while ((m = re.exec(text))) s.strs[m[1]] = true;
    s.hasImports = /@import\s*\(/.test(text) || /\bexec\s*\([^)]*\.x?fscss/i.test(text);
    return s;
  }

  /* ------------------------------------------------------------------ */
  /* Checks (shared by the editor linter and the "Check file" command)   */
  /* ------------------------------------------------------------------ */
  function checkBalance(masked, diags) {
    var stack = [];
    var closers = { ")": "(", "]": "[", "}": "{" };
    var quote = null, tick = -1;
    for (var i = 0; i < masked.length; i++) {
      var c = masked.charAt(i);
      if (c === "\\") { i++; continue; }
      if (quote) {
        if (c === quote) quote = null;
        else if (c === "\n" && quote === "'") quote = null;
        continue;
      }
      if (c === "`") { tick = tick < 0 ? i : -1; continue; }
      if (c === '"' || c === "'") { quote = c; continue; }
      if (c === "(" || c === "[" || c === "{") {
        stack.push({ ch: c, at: i });
      } else if (c === ")" || c === "]" || c === "}") {
        if (stack.length && stack[stack.length - 1].ch === closers[c]) {
          stack.pop();
        } else {
          diags.push({ from: i, to: i + 1, severity: "warning", message: "Unmatched '" + c + "'" });
        }
      }
    }
    if (tick >= 0) {
      diags.push({
        from: tick, to: tick + 1, severity: "error",
        message: "Unclosed backtick (`) — backtick blocks need a closing `"
      });
    }
    stack.slice(0, 5).forEach(function (o) {
      diags.push({ from: o.at, to: o.at + 1, severity: "error", message: "Unclosed '" + o.ch + "'" });
    });
  }

  function matchingBrace(text, open) {
    var depth = 0;
    for (var i = open; i < text.length; i++) {
      var c = text.charAt(i);
      if (c === "{") depth++;
      else if (c === "}") { depth--; if (depth === 0) return i; }
    }
    return -1;
  }

  function blank(str) { return str.replace(/[^\n]/g, " "); }

  function checkDefines(masked, diags) {
    var re = /@define\s+([\w-]+)\s*\(([^)]*)\)\s*\{/g, m;
    while ((m = re.exec(masked))) {
      var params = paramNames(m[2]);
      if (!params.length) continue;
      var open = m.index + m[0].length - 1;
      var close = matchingBrace(masked, open);
      if (close < 0) continue;
      var body = masked.slice(open + 1, close);
      var declRe = /([\w-]+)\s*:\s*([^;{}`]+);/g, d;
      while ((d = declRe.exec(body))) {
        var value = d[2]
          .replace(/@use\([^)]*\)/g, blank)
          .replace(/"[^"]*"|'[^']*'/g, blank);
        var valueStart = open + 1 + d.index + d[0].length - d[2].length - 1;
        for (var p = 0; p < params.length; p++) {
          var pr = new RegExp("(^|[\\s,(/*+-])" + esc(params[p]) + "(?=$|[\\s,;)/*+-])");
          var hit = pr.exec(value);
          if (hit) {
            var at = valueStart + hit.index + hit[1].length;
            diags.push({
              from: at, to: at + params[p].length, severity: "warning", code: "use-param", param: params[p],
              message: 'Parameter "' + params[p] + '" must be read with @use(' + params[p] + ")"
            });
          }
        }
      }
    }
  }

  function fscssDiagnostics(raw) {
    var masked = maskComments(raw);
    var diags = [];
    var syms = collectSymbols(raw);
    var m, re;

    checkBalance(masked, diags);
    checkDefines(masked, diags);

    re = /@import\s*\(\s*(?:\(\s*\))?\s*\)/g;
    while ((m = re.exec(masked))) {
      diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: "Empty @import — name a module to import" });
    }
    re = /@arr\s*\(?\s*[\w-]+\s*\[\s*\]/g;
    while ((m = re.exec(masked))) {
      diags.push({ from: m.index, to: m.index + m[0].length, severity: "info", message: "Empty @arr — add items or use count()" });
    }

    // Array method names and chaining
    re = /@arr\.[\w-]+!\.([A-Za-z]+)(\([^)]*\))?(\.[A-Za-z])?/g;
    while ((m = re.exec(masked))) {
      var mStart = m.index + m[0].indexOf("!.") + 2;
      if (!(m[1] in METHODS)) {
        diags.push({ from: mStart, to: mStart + m[1].length, severity: "warning", message: 'Unknown array method ".' + m[1] + '"' });
      } else if (m[3]) {
        var at = m.index + m[0].length - 2;
        diags.push({ from: at, to: at + 2, severity: "warning", message: "Array methods can't be chained — each returns a plain string" });
      }
    }

    if (!syms.hasImports) {
      re = /@arr\.([\w-]+)/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.arrays)) {
          diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: 'Array "' + m[1] + '" is not declared in this file' });
        }
      }
      re = /@fun\.([\w-]+)/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.funs)) {
          diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: '@fun "' + m[1] + '" is not declared in this file' });
        }
      }
      re = /@event\.([\w-]+)/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.events)) {
          diags.push({ from: m.index, to: m.index + m[0].length, severity: "warning", message: '@event "' + m[1] + '" is not declared in this file' });
        }
      }
      re = /\$([A-Za-z_][\w-]*)!/g;
      while ((m = re.exec(masked))) {
        if (!(m[1] in syms.vars)) {
          diags.push({ from: m.index, to: m.index + m[0].length - 1, severity: "warning", message: 'Variable "$' + m[1] + '" is not declared in this file' });
        }
      }
      re = /@([A-Za-z_][\w-]*)\s*\(/g;
      while ((m = re.exec(masked))) {
        var name = m[1];
        if (name in AT || CSS_AT.has(name) || name in syms.defines) continue;
        diags.push({ from: m.index, to: m.index + name.length + 1, severity: "warning", message: "@" + name + "() — no @define " + name + " in this file" });
      }
    }

    diags.sort(function (a, b) { return a.from - b.from; });
    return diags;
  }

  function lineCol(text, offset) {
    var before = text.slice(0, offset);
    var line = before.split("\n").length;
    return line + ":" + (offset - before.lastIndexOf("\n"));
  }

  /* ------------------------------------------------------------------ */
  /* Definitions / help                                                  */
  /* ------------------------------------------------------------------ */
  var TOKEN_CH = /[@$%\w.!-]/;

  function tokenAt(text, idx) {
    var s = idx, e = idx;
    while (s > 0 && TOKEN_CH.test(text.charAt(s - 1))) s--;
    while (e < text.length && TOKEN_CH.test(text.charAt(e))) e++;
    if (s === e) return null;
    return { start: s, end: e, text: text.slice(s, e), rel: idx - s };
  }

  function describeToken(token, rel, syms) {
    var name, i;
    // method after "!"
    i = token.indexOf("!.");
    if (i >= 0 && rel > i) {
      name = token.slice(i + 2).split(/[.(]/)[0];
      if (name in METHODS) return { title: "." + name, body: "Array method (use after @arr.name!). " + METHODS[name] + "." };
    }
    if (token.charAt(0) === "@") {
      name = token.slice(1).split(/[.(!]/)[0];
      if (name in syms.defines) {
        return { title: "@" + name + "(" + syms.defines[name] + ")", body: "@define in this file. Parameters are read with @use(param)." };
      }
      if (name in AT) return { title: AT[name].sig, body: AT[name].doc };
      return null;
    }
    if (token.charAt(0) === "$") {
      name = token.slice(1).replace(/!$/, "");
      if (name in syms.vars) {
        return { title: "$" + name, body: "FSCSS variable" + (syms.vars[name] ? " = " + syms.vars[name] : "") + ". Read it with $" + name + "!" };
      }
      return null;
    }
    if (token.charAt(0) === "%") return { title: "%n(...)", body: PCT_INFO };
    name = token.replace(/[.!]+$/, "");
    if (name in FUNCS) return { title: FUNCS[name].sig, body: FUNCS[name].doc };
    if (name in SHORT) return { title: name, body: "FSCSS shorthand → " + SHORT[name] };
    if (name in syms.strs) return { title: name, body: "str() block defined in this file — injects its stored CSS." };
    return null;
  }


  /* ------------------------------------------------------------------ */
  /* Symbol index with positions (go to definition, outline)             */
  /* ------------------------------------------------------------------ */
  function indexSymbols(raw) {
    var text = maskComments(raw);
    var out = [];
    var m, re;
    function add(kind, m, prefix, extra) {
      var name = m[1];
      var from = m.index + (prefix ? prefix.exec(m[0])[0].length : m[0].lastIndexOf(name));
      var item = { kind: kind, name: name, from: from, to: from + name.length, stmtFrom: m.index, stmtTo: m.index + m[0].length };
      if (extra) for (var k in extra) item[k] = extra[k];
      out.push(item);
    }
    re = /@define\s+([\w-]+)\s*\(([^)]*)\)/g;
    while ((m = re.exec(text))) add("define", m, /^@define\s+/, { params: m[2].trim() });
    re = /@arr\s*\(?\s*([\w-]+)\s*\[([^\]]*)\]/g;
    while ((m = re.exec(text))) add("arr", m, /^@arr\s*\(?\s*/, { items: m[2].trim() });
    re = /@fun\s*\(\s*([\w-]+)\s*\)/g;
    while ((m = re.exec(text))) add("fun", m, /^@fun\s*\(\s*/);
    re = /@event\s+([\w-]+)\s*\(([^)]*)\)/g;
    while ((m = re.exec(text))) add("event", m, /^@event\s+/, { params: m[2].trim() });
    re = /\$([A-Za-z_][\w-]*)\s*:\s*([^;{}]*)/g;
    while ((m = re.exec(text))) add("var", m, /^\$/, { value: m[2].trim() });
    re = /\bcopy\(\s*-?\d+\s*,\s*([\w-]+)\s*\)/g;
    while ((m = re.exec(text))) add("var", m, null, { value: "" });
    re = /\bstr\(\s*([\w-]+)\s*,/g;
    while ((m = re.exec(text))) add("str", m, /^\bstr\(\s*/);
    out.sort(function (a, b) { return a.from - b.from; });
    return out;
  }

  // What does the token under the cursor refer to?
  function refAt(lineText, rel) {
    var tok = tokenAt(lineText, rel);
    if (!tok) return null;
    var t = tok.text, m;
    if (t.charAt(0) === "@") {
      m = /^@(arr|fun|event)\.([\w-]+)/.exec(t);
      if (m) return { kind: m[1], name: m[2], start: tok.start + 1 + m[1].length + 1, end: tok.start + 1 + m[1].length + 1 + m[2].length };
      var name = t.slice(1).split(/[.(!]/)[0];
      return name ? { kind: "define", name: name, start: tok.start + 1, end: tok.start + 1 + name.length } : null;
    }
    if (t.charAt(0) === "$") {
      var v = t.slice(1).replace(/!$/, "");
      return v ? { kind: "var", name: v, start: tok.start + 1, end: tok.start + 1 + v.length } : null;
    }
    if (/^[A-Za-z_][\w-]*$/.test(t)) return { kind: "str", name: t, start: tok.start, end: tok.end };
    return null;
  }

  function findDefinition(symbols, ref) {
    for (var i = 0; i < symbols.length; i++) {
      if (symbols[i].kind === ref.kind && symbols[i].name === ref.name) return symbols[i];
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Signature help                                                      */
  /* ------------------------------------------------------------------ */
  // Finds the innermost unclosed "(" before the cursor on this line.
  function callContext(lineText, col) {
    var depth = 0, active = 0, i;
    var commas = [];
    for (i = col - 1; i >= 0; i--) {
      var c = lineText.charAt(i);
      if (c === ")" || c === "]") depth++;
      else if (c === "(" || c === "[") {
        if (depth === 0) {
          if (c === "[") return null;
          var before = lineText.slice(0, i);
          var m = /(@?[\w-]+)\s*$/.exec(before);
          if (!m) return null;
          // count top-level commas between "(" and the cursor
          var inner = lineText.slice(i + 1, col), d = 0;
          for (var k = 0; k < inner.length; k++) {
            var ch = inner.charAt(k);
            if (ch === "(" || ch === "[") d++;
            else if (ch === ")" || ch === "]") d--;
            else if (ch === "," && d === 0) active++;
          }
          return { name: m[1], active: active };
        }
        depth--;
      }
    }
    return null;
  }

  function signatureFor(ctx, symbols) {
    var name = ctx.name, label, doc, params;
    if (name.charAt(0) === "@") {
      var n = name.slice(1), s = null;
      for (var i = 0; i < symbols.length; i++) {
        if (symbols[i].kind === "define" && symbols[i].name === n) { s = symbols[i]; break; }
      }
      if (!s) return null;
      params = splitTopLevel(s.params).map(function (p) { return p.trim(); });
      label = "@" + n + "(" + params.join(", ") + ")";
      doc = "@define in this file. Parameters are read inside the body with @use(param).";
    } else if (name in FUNCS) {
      var f = FUNCS[name];
      var pm = /\(([^)]*)\)/.exec(f.sig);
      params = pm ? splitTopLevel(pm[1]).map(function (p) { return p.trim(); }) : [];
      label = f.sig;
      doc = f.doc;
    } else return null;
    return { label: label, doc: doc, params: params, active: ctx.active };
  }

  module.exports = {
    LISTS: LISTS, AT: AT, CSS_AT: CSS_AT, FUNCS: FUNCS, METHODS: METHODS,
    METHODS_WITH_ARGS: METHODS_WITH_ARGS, SHORT: SHORT, NO_VALUE: NO_VALUE,
    NON_CSS_BUILTINS: NON_CSS_BUILTINS, PCT_INFO: PCT_INFO,
    maskComments: maskComments, collectSymbols: collectSymbols, paramNames: paramNames,
    splitTopLevel: splitTopLevel, fscssDiagnostics: fscssDiagnostics, lineCol: lineCol,
    tokenAt: tokenAt, describeToken: describeToken,
    indexSymbols: indexSymbols, refAt: refAt, findDefinition: findDefinition,
    callContext: callContext, signatureFor: signatureFor
  };
