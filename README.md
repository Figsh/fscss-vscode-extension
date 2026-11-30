# FSCSS VS Code Extension

Official Visual Studio Code support for **FSCSS (Figured Shorthand Cascading Style Sheets)**.

This extension brings a powerful developer experience for writing `.fscss` with syntax highlighting, advanced snippets, and compilation support.

---

## Acode (Mobile) Support

Want to write FSCSS on Android in **Acode**? Check out the dedicated Acode plugin:

- **Repository & Releases:** [github.com/Figsh/fscss-acode-plugin](https://github.com/Figsh/fscss-acode-plugin)
- **Acode Plugin:** [acode.app/plugin/dev.figsh.fscss](https://acode.app/plugin/dev.figsh.fscss)

---

# Features

## Syntax Highlighting

**Full FSCSS-aware highlighting including:**

- `@define`, `pattern`, `@fun`, `@obj`
- `@import`, `@use`, `@match`
- `@arr`, `@event`, `@random`
- Built-in functions like `exec()`, `num()`, `rpt()`, `copy()`, `count()`, `inline()`
- Shorthand helpers like `%2(...)`
- Variables like `$color`
- Method helpers like `.randint`, `.list`, `.join`, `.length`, `.reverse`

> Works alongside standard CSS — no conflicts.

---

## Advanced Code Snippets

Write FSCSS faster than ever using powerful snippets.

Core Snippets

Trigger| Description
`def`| Create `@define` function
`defc`| Call defined function
`fun`| Create `@fun` block
`obj`| Create `@obj` style object
`use`| Use selector inside define

---

Imports

Trigger| Description
`imp`| Import module
`impm`| Multi import
`impa`| Alias import
`impw`| Import all (`*`)
`impr`| Import from URL

---

Variables & Strings

Trigger| Description
`var`| Declare variable
`varu`| Use variable
`str`| Create string prompt
`stru`| Use string variable

---

Arrays & Randomization

Trigger| Description
`arr`| Create array
`arrl`| Loop through array
`arrr`| Random per element
`arrri`| Global random
`ajon`| Join array
`arls`| Output list
`rand`| Inline random
`randa`| Random from array

---

Utilities & Logic

Trigger| Description
`num`| Math evaluation
`cou`| Number range
`rpt`| Repeat values
`cpy`| Copy value
`ext`| Extract string
`even`| Conditional logic (`@event`)

---

Animation & Selectors

Trigger| Description
`key`| Keyframes (single selector)
`keym`| Keyframes (multi selector)
`attr`| Attribute selector

---

Debugging

Trigger| Description
`exe`| Console log
`exew`| Console warn

---

## IntelliSense (v1.2+)

**Autocomplete**

- `@` at-rules with signatures and docs, plus calls to `@define` blocks in your file (parameters become tab stops)
- Names after `@arr.`, `@fun.` and `@event.`, and `$variables` declared in the file
- Array methods after `@arr.name!.`
- Built-in functions (`num`, `count`, `length`, `copy`, `rpt`, `exec`, `inline`, `pattern`, `mx`, `mxs`, `ratio-fit`)
- 1.2.5+ property shorthands (`px`, `stack`, `rounded`, `bg`, ...) with their expansions, CSS colors and values

**Hover docs**: hover any FSCSS keyword, function, shorthand or array method. Symbols from your file show their own definition.

**Go to Definition (F12)** for `@define` calls, `$variables`, `@arr.` / `@fun.` / `@event.` references and `str()` labels.

**Signature help** while typing arguments of `@define` calls and FSCSS functions.

**Outline / Go to Symbol (Ctrl+Shift+O)** lists defines, arrays, funs, events, variables and `str()` blocks.

**Diagnostics** (Problems panel):

- Unclosed backticks, brackets and braces
- `@define` parameters read without `@use(param)` (with a Quick Fix)
- Undefined `@arr.`, `@fun.`, `@event.`, `$var!` and `@define` calls (skipped in files that use `@import`)
- Unknown or chained array methods, empty `@import()`

Turn diagnostics off with `fscss.diagnostics.enable`.

---

## FSCSS Compilation

**Compile FSCSS directly inside VS Code.**

Command:

`FSCSS: Compile and Show Result`

**This will:**

1. Save the current `.fscss` / `.xfscss` file
2. Run the `fscss` CLI
3. Show the generated CSS beside your editor

---

##  Auto Compile on Save

When you save a `.fscss` or `.xfscss` file, the extension runs the `fscss` CLI and writes the result next to it:

style.fscss → style.fscss.css

Turn this off with the `fscss.compileOnSave` setting. Compiling is disabled in untrusted workspaces.

Perfect for real-time development.

---

##  Requirements

**Install FSCSS compiler:**

Global

`npm install -g fscss`

Project

`npm install fscss`

---

## Example

FSCSS
```css
@define center(elem){`
  @use(elem){
    display:flex;
    justify-content:center;
    align-items:center;
  }
`}

@center(.box)
```
Output CSS
```css
.box{
  display:flex;
  justify-content:center;
  align-items:center;
}
```
---

## 📂 Supported Files

- `.fscss`
- `.xfscss`

---

## 🛠 Commands

Command | Description
--- | ---
FSCSS: Compile and Show Result | Compile the current file and preview the CSS
FSCSS: Check File | Refresh diagnostics and open the Problems panel

---

## About FSCSS

Learn more:

https://fscss.devtem.org

---

##  Roadmap

Planned improvements:

- Go to definition across `@import`ed files
- Live preview
- Inline compiler feedback
- Rename symbol / find references

---

## Contributing

Feel free to contribute, suggest features, or report issues.

GitHub:
https://github.com/Figsh/fscss-vscode-extension

---

## ❤️ Support

If you like FSCSS, consider:

- Starring the repo
- Sharing the extension
- Writing about it

---

**Happy coding with FSCSS**
