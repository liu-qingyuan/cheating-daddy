const { test } = require('node:test'),
    assert = require('node:assert/strict'),
    fs = require('node:fs'),
    vm = require('node:vm'),
    path = require('node:path');

function renderCodeBlock(code) {
    const source = fs.readFileSync(path.join(__dirname, '../src/components/views/AssistantView.js'), 'utf8');
    const start = source.indexOf('    renderCodeBlock(code)'),
        end = source.indexOf('    wrapWordsInSpans(html)', start);
    const context = {};
    vm.runInNewContext('this.methods={' + source.slice(start, end).trim() + '}', context);
    return context.methods.renderCodeBlock(code);
}

test('code blocks get line numbers and indent guides sized to the code', () => {
    const html = renderCodeBlock('def f(a):\n  if a < 1:\n    return 0\n\n  return a\n');
    assert.match(html, /--indent-width: 2ch/);
    assert.equal((html.match(/class="line"/g) || []).length, 5);
    assert.match(html, /<span class="ln">3<\/span><span class="indent">    <\/span>return 0/);
    assert.match(html, /<span class="ln">4<\/span><\/span>/);
    assert.match(html, /a &lt; 1/);
});

test('tabs keep their characters and count as four columns', () => {
    const html = renderCodeBlock('int main() {\n\treturn 0;\n}');
    assert.match(html, /--indent-width: 4ch/);
    assert.match(html, /<span class="indent">\t<\/span>return 0;/);
});
