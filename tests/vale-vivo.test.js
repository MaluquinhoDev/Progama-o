const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("prototipo-vale-vivo.html", "utf8");
const scriptStart = html.lastIndexOf("<script>");
const scriptEnd = html.indexOf("</script>", scriptStart);
const source = scriptStart >= 0 && scriptEnd > scriptStart
  ? html.slice(scriptStart + 8, scriptEnd)
  : "";

test("o JavaScript embutido do Vale Vivo tem sintaxe válida", () => {
  assert.ok(source, "script principal não encontrado");
  assert.doesNotThrow(() => new vm.Script(source));
});

test("datas são calculadas no calendário local, sem conversão UTC", () => {
  assert.match(source, /const localDate=d=>/);
  assert.match(source, /const today=\(\)=>localDate\(new Date\(\)\)/);
  assert.doesNotMatch(source, /toISOString\(\)\.slice\(0,10\)/);
});

test("importação valida campos e limites antes de substituir os dados", () => {
  assert.match(source, /const validData=d=>/);
  assert.match(source, /!validData\(d\)/);
  assert.match(source, /Arquivo maior que 2 MB/);
});

test("dados locais inválidos não são sobrescritos automaticamente", () => {
  assert.match(source, /storageBlocked=true/);
  assert.match(source, /if\(storageBlocked\)\{toast\(/);
  assert.match(source, /dados locais inválidos foram preservados/);
});
