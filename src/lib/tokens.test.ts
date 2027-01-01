import { describe, it, expect } from 'vitest';
import { buildTokens, parseDocument } from './tokens';
import { jsonToCSV, parseCSV, toCssVariables } from './utils';
import { DEMO_DATA_STR } from './demo';

const withModes = JSON.stringify({
  modes: { light: 'Light', dark: 'Dark' },
  variables: [
    {
      id: '1', name: 'Color/Bg', type: 'COLOR',
      resolvedValuesByMode: {
        light: { resolvedValue: { r: 1, g: 1, b: 1, a: 1 } },
        dark: { resolvedValue: { r: 0, g: 0, b: 0, a: 1 } },
      },
    },
    { id: '2', name: 'Flag/On', type: 'BOOLEAN', resolvedValuesByMode: { light: { resolvedValue: true }, dark: { resolvedValue: false } } },
  ],
});

describe('tokens', () => {
  it('reads each mode and accepts booleans', () => {
    const doc = parseDocument(withModes);
    expect(buildTokens(doc, 'light').map(t => t.displayValue)).toEqual(['#ffffff', 'true']);
    expect(buildTokens(doc, 'dark').map(t => t.displayValue)).toEqual(['#000000', 'false']);
  });

  it('imports back its own CSV export', () => {
    const tokens = buildTokens(parseDocument(DEMO_DATA_STR), 'mode-1');
    const again = buildTokens(parseDocument(jsonToCSV(tokens)), 'mode-1');
    expect(again.map(t => [t.name, t.type, t.displayValue])).toEqual(tokens.map(t => [t.name, t.type, t.displayValue]));
  });

  it('keeps quotes, commas and line breaks in CSV cells', () => {
    expect(parseCSV('Name,Value\r\n"a,""b""","x\ny"\r\n')).toEqual([['Name', 'Value'], ['a,"b"', 'x\ny']]);
  });

  it('infers types when a CSV has no Type column', () => {
    const doc = parseDocument('Name,Value\nColor/A,#ff0000\nSize/B,12px\nFont/C,Inter');
    expect(doc.variables.map(v => v.type)).toEqual(['COLOR', 'FLOAT', 'STRING']);
  });

  it('rejects a CSV without the required columns or with a bad color', () => {
    expect(() => parseDocument('foo,bar\n1,2')).toThrow(/columns/);
    expect(() => parseDocument('Name,Value,Type\nA,red,COLOR')).toThrow(/hex/);
  });

  it('builds unique CSS variable names and quotes strings', () => {
    const doc = parseDocument('Name,Value\nFont/Mono,JetBrains Mono\nfont mono,8px');
    expect(toCssVariables(buildTokens(doc, 'mode-1'))).toBe(':root {\n  --font-mono: "JetBrains Mono";\n  --font-mono-2: 8px;\n}\n');
  });
});
