#!/bin/sh
# Runs the checks with the JavaScript engine built into macOS. Nothing to install.
cd "$(dirname "$0")/.." || exit 1
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -e '
var window = this;
["config/jamaica.js", "lang/en.js", "lang/patwa.js", "engine.js", "tests/cases.js"].forEach(function (f) { load(f); });
var bad = 0;
FF_RESULTS.forEach(function (r) { if (!r.pass) bad++; print((r.pass ? "pass  " : "FAIL  ") + r.name + (r.pass ? "" : "  got " + JSON.stringify(r.got))); });
print((FF_RESULTS.length - bad) + " of " + FF_RESULTS.length + " checks pass");
if (bad) quit(1);'
