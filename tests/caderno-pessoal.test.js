const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("caderno-pessoal.html", "utf8");
const start = html.lastIndexOf("<script>");
const end = html.indexOf("</script>", start);
const source = start >= 0 && end > start ? html.slice(start + 8, end) : "";
test("o JavaScript do caderno pessoal tem sintaxe válida", () => {
  assert.ok(source, "script do caderno não encontrado");
  assert.doesNotThrow(() => new vm.Script(source));
});
test("os registros são persistidos em IndexedDB, não em localStorage", () => {
  assert.match(source, /indexedDB\\.open\\(DB,VERSION\\)/);
  assert.doesNotMatch(source, /localStorage\\.(getItem|setItem)/);
});
test("o caderno não transmite registros automaticamente", () => {
  assert.doesNotMatch(source, /\\bfetch\\s*\\(/);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.match(source, /navigator\\.clipboard\\.writeText\\(buildSummary\\(\\)\\)/);
});
test("backup é validado antes da restauração e tem limite de tamanho", () => {
  assert.match(source, /f\\.size>2_000_000/);
  assert.match(source, /data\\.schemaVersion!==VERSION/);
  assert.match(source, /data\\.entries\\.every\\(valid\\)/);
  assert.match(source, /confirm\\("A restauração substituirá todos os registros atuais/);
});
test("a interface apresenta os limites de privacidade do armazenamento", () => {
  assert.match(html, /não é criptografado por este protótipo/i);
  assert.match(html, /revise o texto antes de colar/i);
});
