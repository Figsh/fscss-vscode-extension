const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const intel = require('./intel');

const LANG = 'fscss';
const SELECTOR = { language: LANG };
const MAX_ANALYSIS_CHARS = 1000000;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function config() {
    return vscode.workspace.getConfiguration('fscss');
}

function isFscss(doc) {
    return !!doc && doc.languageId === LANG;
}

function md(signature, body) {
    const m = new vscode.MarkdownString();
    if (signature) m.appendCodeblock(signature, 'fscss');
    if (body) m.appendText(body);
    return m;
}

// Converts the shared "${1:x} / ${}" templates to VS Code snippet syntax.
function toSnippet(tpl) {
    let max = 0;
    tpl.replace(/\$\{(\d+)/g, (m, n) => { max = Math.max(max, Number(n)); return m; });
    const empties = (tpl.match(/\$\{\}/g) || []).length;
    let seen = 0;
    tpl = tpl.replace(/\$\{\}/g, () => {
        seen++;
        return seen === empties ? '$0' : '$' + (++max);
    });
    return tpl.replace(/\$(?![{0-9])/g, '\\$');
}

function snippetItem(label, tpl, kind, detail, documentation, range) {
    const item = new vscode.CompletionItem(label, kind);
    item.insertText = new vscode.SnippetString(toSnippet(tpl));
    if (detail) item.detail = detail;
    if (documentation) item.documentation = new vscode.MarkdownString(documentation);
    if (range) item.range = range;
    return item;
}

function uniqueByName(symbols, kind) {
    const seen = new Set();
    return symbols.filter((s) => {
        if (s.kind !== kind || seen.has(s.name)) return false;
        seen.add(s.name);
        return true;
    });
}

// Symbol index cached per document version.
const symbolCache = new Map();
function symbolsFor(doc) {
    const key = doc.uri.toString();
    const hit = symbolCache.get(key);
    if (hit && hit.version === doc.version) return hit.symbols;
    const text = doc.getText();
    const symbols = text.length > MAX_ANALYSIS_CHARS ? [] : intel.indexSymbols(text);
    symbolCache.set(key, { version: doc.version, symbols });
    return symbols;
}

/* ------------------------------------------------------------------ */
/* Completion                                                          */
/* ------------------------------------------------------------------ */
const CSS_FUNCTIONS = Array.from(intel.LISTS.builtins).filter((b) => !intel.NON_CSS_BUILTINS.has(b));

function isValuePosition(before) {
    const cut = Math.max(before.lastIndexOf(';'), before.lastIndexOf('{'), before.lastIndexOf('}'));
    return before.slice(cut + 1).indexOf(':') >= 0;
}

const completionProvider = {
    provideCompletionItems(document, position) {
        const K = vscode.CompletionItemKind;
        const lineText = document.lineAt(position.line).text;
        const before = lineText.slice(0, position.character);
        const rangeFrom = (col) => new vscode.Range(position.line, col, position.line, position.character);
        const symbols = symbolsFor(document);
        let m;

        // @arr.name!.<method>
        m = /!\.([A-Za-z]*)$/.exec(before);
        if (m) {
            const range = rangeFrom(before.length - m[1].length);
            return Object.keys(intel.METHODS).map((name) => {
                const item = new vscode.CompletionItem(name, K.Method);
                item.insertText = intel.METHODS_WITH_ARGS[name] ? new vscode.SnippetString(name + '($1)') : name;
                item.detail = 'array method';
                item.documentation = new vscode.MarkdownString(intel.METHODS[name]);
                item.range = range;
                return item;
            });
        }

        // @arr. / @fun. / @event. names declared in this file
        m = /@(arr|fun|event)\.([\w-]*)$/.exec(before);
        if (m) {
            const range = rangeFrom(before.length - m[2].length);
            return uniqueByName(symbols, m[1]).map((s) => {
                const item = new vscode.CompletionItem(s.name, K.Variable);
                item.range = range;
                if (s.kind === 'arr') {
                    item.detail = 'array';
                    item.documentation = new vscode.MarkdownString('`[' + s.items + ']`');
                } else if (s.kind === 'event') {
                    item.detail = '@event(' + s.params + ')';
                    item.insertText = new vscode.SnippetString(s.name + '(${1:' + (s.params || 'arg') + '})');
                } else {
                    item.detail = '@fun';
                }
                return item;
            });
        }

        // $variables
        m = /\$([\w-]*)$/.exec(before);
        if (m) {
            const range = rangeFrom(before.length - m[0].length);
            return uniqueByName(symbols, 'var').map((s) => {
                const item = new vscode.CompletionItem('$' + s.name, K.Variable);
                item.insertText = '$' + s.name + '!';
                item.filterText = '$' + s.name;
                item.detail = s.value ? s.value.slice(0, 60) : 'variable';
                item.documentation = new vscode.MarkdownString('Read with `$' + s.name + '!`');
                item.range = range;
                return item;
            });
        }

        // @at-rules and calls to @define blocks in this file
        m = /@([\w-]*)$/.exec(before);
        if (m) {
            const range = rangeFrom(before.length - m[0].length);
            const items = [];
            Object.keys(intel.AT).forEach((k) => {
                const a = intel.AT[k];
                let item;
                if (a.tpl) {
                    item = snippetItem('@' + k, a.tpl, K.Keyword, a.sig, a.doc, range);
                } else {
                    item = new vscode.CompletionItem('@' + k, K.Keyword);
                    item.detail = a.sig;
                    item.documentation = new vscode.MarkdownString(a.doc);
                    item.range = range;
                }
                item.filterText = '@' + k;
                item.sortText = '1' + k;
                items.push(item);
            });
            uniqueByName(symbols, 'define').forEach((s) => {
                const params = intel.paramNames(s.params);
                const tpl = '@' + s.name + '(' + params.map((p, i) => '${' + (i + 1) + ':' + p + '}').join(', ') + ')';
                const item = snippetItem('@' + s.name, tpl, K.Function, '@define ' + s.name + '(' + s.params + ')', null, range);
                item.filterText = '@' + s.name;
                item.sortText = '0' + s.name;
                items.push(item);
            });
            return items;
        }

        // plain words: functions, property shorthands, values, str() labels
        m = /[A-Za-z_%-][\w-]*$/.exec(before);
        const range = rangeFrom(m ? before.length - m[0].length : position.character);
        const items = [];

        Object.keys(intel.FUNCS).forEach((k) => {
            const f = intel.FUNCS[k];
            const item = snippetItem(k, f.tpl, K.Function, f.sig, f.doc, range);
            item.sortText = '2' + k;
            items.push(item);
        });
        CSS_FUNCTIONS.forEach((name) => {
            const item = snippetItem(name, name + '($1)', K.Function, 'CSS function', null, range);
            item.sortText = '8' + name;
            items.push(item);
        });
        items.push(snippetItem('%2', '%${1:2}(${2:width}, ${3:height}[: ${4:50px};])', K.Function,
            '%n(prop, prop[: value;])', intel.PCT_INFO, range));
        items.push(snippetItem('-*-', '-*-${1:transform}: ${2:value};', K.Keyword, 'vendor prefixes',
            'Expands a property across -webkit-, -moz-, -ms-, -o- and the unprefixed form.', range));

        if (isValuePosition(before)) {
            intel.LISTS.values.forEach((v) => {
                const item = new vscode.CompletionItem(v, K.Value);
                item.range = range;
                item.sortText = '9' + v;
                items.push(item);
            });
            intel.LISTS.colors.forEach((c) => {
                const item = new vscode.CompletionItem(c, K.Color);
                item.range = range;
                item.sortText = '9z' + c;
                items.push(item);
            });
        } else {
            Object.keys(intel.SHORT).forEach((k) => {
                const tpl = intel.NO_VALUE[k] ? k + ';' : k + ': ${};';
                const item = snippetItem(k, tpl, K.Property, '→ ' + intel.SHORT[k],
                    'FSCSS shorthand (1.2.5+): `' + k + '` → ' + intel.SHORT[k], range);
                item.sortText = '3' + k;
                items.push(item);
            });
        }

        uniqueByName(symbols, 'str').forEach((s) => {
            const item = new vscode.CompletionItem(s.name, K.Variable);
            item.detail = 'str() block';
            item.range = range;
            item.sortText = '0' + s.name;
            items.push(item);
        });
        return items;
    }
};

/* ------------------------------------------------------------------ */
/* Hover, definition, signature help, outline, quick fixes             */
/* ------------------------------------------------------------------ */
const hoverProvider = {
    provideHover(document, position) {
        const text = document.getText();
        if (text.length > MAX_ANALYSIS_CHARS) return null;
        const tok = intel.tokenAt(document.lineAt(position.line).text, position.character);
        if (!tok) return null;
        const help = intel.describeToken(tok.text, tok.rel, intel.collectSymbols(text));
        if (!help) return null;
        return new vscode.Hover(md(help.title, help.body),
            new vscode.Range(position.line, tok.start, position.line, tok.end));
    }
};

const definitionProvider = {
    provideDefinition(document, position) {
        const ref = intel.refAt(document.lineAt(position.line).text, position.character);
        if (!ref) return null;
        const def = intel.findDefinition(symbolsFor(document), ref);
        if (!def) return null;
        return new vscode.Location(document.uri,
            new vscode.Range(document.positionAt(def.from), document.positionAt(def.to)));
    }
};

const signatureProvider = {
    provideSignatureHelp(document, position) {
        const ctx = intel.callContext(document.lineAt(position.line).text, position.character);
        if (!ctx) return null;
        const sig = intel.signatureFor(ctx, symbolsFor(document));
        if (!sig) return null;
        const info = new vscode.SignatureInformation(sig.label, new vscode.MarkdownString(sig.doc));
        info.parameters = sig.params.map((p) => new vscode.ParameterInformation(p));
        const help = new vscode.SignatureHelp();
        help.signatures = [info];
        help.activeSignature = 0;
        help.activeParameter = Math.min(sig.active, Math.max(sig.params.length - 1, 0));
        return help;
    }
};

const SYMBOL_KIND = {
    define: 'Function', arr: 'Array', fun: 'Object', event: 'Event', var: 'Variable', str: 'String'
};

const symbolProvider = {
    provideDocumentSymbols(document) {
        return symbolsFor(document).map((s) => {
            let detail = '';
            if (s.kind === 'define' || s.kind === 'event') detail = '(' + s.params + ')';
            else if (s.kind === 'arr') detail = '[' + s.items + ']';
            else if (s.kind === 'var') detail = s.value || '';
            return new vscode.DocumentSymbol(
                s.name, detail, vscode.SymbolKind[SYMBOL_KIND[s.kind]],
                new vscode.Range(document.positionAt(s.stmtFrom), document.positionAt(s.stmtTo)),
                new vscode.Range(document.positionAt(s.from), document.positionAt(s.to))
            );
        });
    }
};

const codeActionProvider = {
    provideCodeActions(document, range, context) {
        const actions = [];
        context.diagnostics.forEach((d) => {
            if (d.source !== 'fscss' || d.code !== 'use-param') return;
            const name = document.getText(d.range);
            const action = new vscode.CodeAction('Wrap in @use(' + name + ')', vscode.CodeActionKind.QuickFix);
            action.diagnostics = [d];
            action.edit = new vscode.WorkspaceEdit();
            action.edit.replace(document.uri, d.range, '@use(' + name + ')');
            action.isPreferred = true;
            actions.push(action);
        });
        return actions;
    }
};

/* ------------------------------------------------------------------ */
/* Diagnostics                                                         */
/* ------------------------------------------------------------------ */
function refreshDiagnostics(collection, doc) {
    if (!isFscss(doc)) return 0;
    if (!config().get('diagnostics.enable', true)) {
        collection.delete(doc.uri);
        return 0;
    }
    const text = doc.getText();
    if (text.length > MAX_ANALYSIS_CHARS) {
        collection.delete(doc.uri);
        return 0;
    }
    const sev = {
        error: vscode.DiagnosticSeverity.Error,
        warning: vscode.DiagnosticSeverity.Warning,
        info: vscode.DiagnosticSeverity.Information
    };
    const list = intel.fscssDiagnostics(text).map((d) => {
        const range = new vscode.Range(doc.positionAt(d.from), doc.positionAt(Math.max(d.to, d.from)));
        const diag = new vscode.Diagnostic(range, d.message, sev[d.severity] || sev.warning);
        diag.source = 'fscss';
        if (d.code) diag.code = d.code;
        return diag;
    });
    collection.set(doc.uri, list);
    return list.length;
}

/* ------------------------------------------------------------------ */
/* Compilation (FSCSS CLI)                                             */
/* ------------------------------------------------------------------ */
/**
 * Runs the FSCSS CLI directly so @import and file pathing behave exactly
 * like the terminal.
 */
function runFscssCli(inputPath, outputPath, projectFolder) {
    return new Promise((resolve, reject) => {
        const command = `fscss "${inputPath}" "${outputPath}"`;
        exec(command, {
            cwd: projectFolder,
            shell: true, // Needed to find global npm modules on Windows
            timeout: 30000
        }, (error, stdout, stderr) => {
            if (error) reject(stderr || error.message);
            else resolve(stdout);
        });
    });
}

function outputPathFor(inputPath) {
    return inputPath + '.css';
}

/* ------------------------------------------------------------------ */
/* Activation                                                          */
/* ------------------------------------------------------------------ */
async function activate(context) {
    const diagnostics = vscode.languages.createDiagnosticCollection('fscss');
    const timers = new Map();

    function schedule(doc) {
        if (!isFscss(doc)) return;
        const key = doc.uri.toString();
        clearTimeout(timers.get(key));
        timers.set(key, setTimeout(() => {
            timers.delete(key);
            refreshDiagnostics(diagnostics, doc);
        }, 300));
    }

    // --- Language features ---
    context.subscriptions.push(
        diagnostics,
        vscode.languages.registerCompletionItemProvider(SELECTOR, completionProvider, '@', '$', '.', '!'),
        vscode.languages.registerHoverProvider(SELECTOR, hoverProvider),
        vscode.languages.registerDefinitionProvider(SELECTOR, definitionProvider),
        vscode.languages.registerSignatureHelpProvider(SELECTOR, signatureProvider, '(', ','),
        vscode.languages.registerDocumentSymbolProvider(SELECTOR, symbolProvider),
        vscode.languages.registerCodeActionsProvider(SELECTOR, codeActionProvider, {
            providedCodeActionKinds: [vscode.CodeActionKind.QuickFix]
        })
    );

    // --- Diagnostics lifecycle ---
    vscode.workspace.textDocuments.forEach((d) => refreshDiagnostics(diagnostics, d));
    context.subscriptions.push(
        vscode.workspace.onDidOpenTextDocument((d) => refreshDiagnostics(diagnostics, d)),
        vscode.workspace.onDidChangeTextDocument((e) => schedule(e.document)),
        vscode.workspace.onDidCloseTextDocument((d) => {
            diagnostics.delete(d.uri);
            symbolCache.delete(d.uri.toString());
        }),
        vscode.workspace.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('fscss.diagnostics.enable')) {
                diagnostics.clear();
                vscode.workspace.textDocuments.forEach((d) => refreshDiagnostics(diagnostics, d));
            }
        })
    );

    // --- Command: Check file ---
    const checkCommand = vscode.commands.registerCommand('fscss.check', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || !isFscss(editor.document)) {
            vscode.window.showErrorMessage('This command only works with .fscss / .xfscss files.');
            return;
        }
        const count = refreshDiagnostics(diagnostics, editor.document);
        if (count === 0) {
            vscode.window.showInformationMessage('FSCSS: no issues found.');
        } else {
            vscode.commands.executeCommand('workbench.actions.view.problems');
        }
    });

    // --- Command: Compile and Show Result ---
    const compileCommand = vscode.commands.registerCommand('fscss.compile', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        if (!isFscss(editor.document)) {
            vscode.window.showErrorMessage('This command only works with .fscss / .xfscss files.');
            return;
        }
        if (!vscode.workspace.isTrusted) {
            vscode.window.showWarningMessage('FSCSS compile runs the fscss CLI and is disabled in untrusted workspaces.');
            return;
        }

        // The CLI reads from disk, so make sure the latest edits are saved.
        if (editor.document.isDirty) await editor.document.save();

        const inputPath = editor.document.uri.fsPath;
        const projectFolder = path.dirname(inputPath);
        const outputPath = outputPathFor(inputPath);

        try {
            await runFscssCli(inputPath, outputPath, projectFolder);

            // Read the generated file to show it in the editor
            const cssContent = fs.readFileSync(outputPath, 'utf8');
            const doc = await vscode.workspace.openTextDocument({
                content: cssContent,
                language: 'css'
            });
            await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
        } catch (err) {
            vscode.window.showErrorMessage(`FSCSS Compile Error: ${err}`);
        } finally {
            // Remove the temporary preview file
            try { if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath); } catch (e) { /* ignore */ }
        }
    });

    // --- Event: Auto compile on save ---
    const saveListener = vscode.workspace.onDidSaveTextDocument(async (doc) => {
        if (!isFscss(doc)) return;
        if (!config().get('compileOnSave', true)) return;
        if (!vscode.workspace.isTrusted) return;

        const inputPath = doc.uri.fsPath;
        const projectFolder = path.dirname(inputPath);
        const outputPath = outputPathFor(inputPath);

        try {
            await runFscssCli(inputPath, outputPath, projectFolder);
            vscode.window.setStatusBarMessage('FSCSS compiled via CLI ✔', 2000);
        } catch (err) {
            console.error('FSCSS CLI Auto-compile failed:', err);
            vscode.window.showWarningMessage('FSCSS Auto-compile failed. Check @import paths.');
        }
    });

    context.subscriptions.push(checkCommand, compileCommand, saveListener);
}

function deactivate() {}

module.exports = { activate, deactivate };
