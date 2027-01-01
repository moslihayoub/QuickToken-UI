import { FigmaColorValue, TokenItem } from '../types';

export const toHex = (n: number): string => {
  const hex = Math.round(n * 255).toString(16);
  return hex.length === 1 ? '0' + hex : hex;
};

export const figmaColorToHex = (color: FigmaColorValue): string => {
  const r = toHex(color.r);
  const g = toHex(color.g);
  const b = toHex(color.b);
  const a = color.a < 1 ? toHex(color.a) : '';
  return `#${r}${g}${b}${a}`;
};

export const figmaColorToRgba = (color: FigmaColorValue): string => {
  return `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${color.a.toFixed(2)})`;
};

// Determine if text on top of color should be black or white
export const getContrastColor = (color: FigmaColorValue): string => {
  // Calculate luminance
  const luminance = 0.299 * color.r + 0.587 * color.g + 0.114 * color.b;
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

export const downloadBlob = (content: string, filename: string, contentType: string) => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const jsonToCSV = (items: TokenItem[]): string => {
  const quote = (cell: string) => `"${cell.replace(/"/g, '""')}"`;
  const headers = ['Group', 'Name', 'Value', 'Type', 'CSS Value'];
  const rows = items.map(item =>
    [item.group, item.name, item.displayValue, item.type, item.cssValue].map(quote)
  );
  
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
};

export const parseCSV = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && cell === '') {
      quoted = true;
    } else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += c;
    }
  }
  if (cell !== '' || row.length > 0) rows.push([...row, cell]);

  return rows.filter(r => r.some(value => value.trim() !== ''));
};

export const hexToFigmaColor = (hex: string): FigmaColorValue | null => {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(hex.trim());
  if (!match) return null;
  const channel = (pair: string) => parseInt(pair, 16) / 255;
  return {
    r: channel(match[1].slice(0, 2)),
    g: channel(match[1].slice(2, 4)),
    b: channel(match[1].slice(4, 6)),
    a: match[2] ? channel(match[2]) : 1
  };
};

export const toCssVariables = (items: TokenItem[]): string => {
  const used = new Set<string>();
  const lines = items.map(item => {
    const slug = item.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'token';
    let name = slug;
    for (let n = 2; used.has(name); n++) name = `${slug}-${n}`;
    used.add(name);

    const value = item.type === 'STRING'
      ? `"${item.cssValue.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ')}"`
      : item.cssValue;
    return `  --${name}: ${value};`;
  });

  return `:root {\n${lines.join('\n')}\n}\n`;
};
