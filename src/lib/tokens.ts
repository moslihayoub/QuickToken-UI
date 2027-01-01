import { FigmaExportSchema } from './schemas';
import { FigmaColorValue, FigmaExport, FigmaVariable, TokenItem } from '../types';
import { figmaColorToHex, figmaColorToRgba, hexToFigmaColor, parseCSV } from './utils';

export type TokenDocument = Pick<FigmaExport, 'modes' | 'variables'>;

const inferType = (value: string): FigmaVariable['type'] => {
  if (hexToFigmaColor(value)) return 'COLOR';
  if (/^-?\d+(\.\d+)?(px)?$/.test(value)) return 'FLOAT';
  if (value === 'true' || value === 'false') return 'BOOLEAN';
  return 'STRING';
};

const parseCsvDocument = (content: string): TokenDocument => {
  const [header, ...rows] = parseCSV(content);
  const columns = (header ?? []).map(h => h.trim().toLowerCase());
  const nameAt = columns.indexOf('name');
  const valueAt = columns.indexOf('value');
  const typeAt = columns.indexOf('type');
  if (nameAt < 0 || valueAt < 0) throw new Error("CSV needs 'Name' and 'Value' columns.");

  const variables = rows.map((row, index): FigmaVariable => {
    const name = row[nameAt]?.trim();
    const raw = row[valueAt]?.trim() ?? '';
    if (!name) throw new Error(`CSV line ${index + 2}: missing name.`);

    const declared = typeAt < 0 ? '' : row[typeAt]?.trim().toUpperCase();
    const type = declared === 'COLOR' || declared === 'FLOAT' || declared === 'STRING' || declared === 'BOOLEAN'
      ? declared
      : inferType(raw);

    let resolvedValue: FigmaColorValue | number | string | boolean = raw;
    if (type === 'COLOR') {
      const color = hexToFigmaColor(raw);
      if (!color) throw new Error(`CSV line ${index + 2}: '${raw}' is not a hex color.`);
      resolvedValue = color;
    } else if (type === 'FLOAT') {
      const num = Number(raw.replace(/px$/, ''));
      if (raw === '' || Number.isNaN(num)) throw new Error(`CSV line ${index + 2}: '${raw}' is not a number.`);
      resolvedValue = num;
    } else if (type === 'BOOLEAN') {
      resolvedValue = raw === 'true';
    }

    return { id: `csv-${index}`, name, type, resolvedValuesByMode: { 'mode-1': { resolvedValue } } };
  });

  return { modes: { 'mode-1': 'Default' }, variables };
};

/** Reads a Figma variables export (JSON) or a CSV with Name and Value columns. */
export const parseDocument = (content: string): TokenDocument => {
  const text = content.replace(/^\uFEFF/, '').trim();
  if (!text.startsWith('{') && !text.startsWith('[')) return parseCsvDocument(text);

  const parsed = FigmaExportSchema.safeParse(JSON.parse(text));
  if (!parsed.success) throw new Error('Invalid format: ' + parsed.error.issues[0].message);
  return parsed.data;
};

export const buildTokens = (doc: TokenDocument, modeId: string): TokenItem[] =>
  doc.variables.map(v => {
    const rawValue = v.resolvedValuesByMode[modeId]?.resolvedValue;

    let displayValue: string;
    let cssValue: string;

    if (v.type === 'COLOR') {
      const color = rawValue as FigmaColorValue | undefined;
      const valid = color !== undefined && typeof color.r === 'number';
      displayValue = valid ? figmaColorToHex(color) : '#000000';
      cssValue = valid ? figmaColorToRgba(color) : 'rgb(0,0,0)';
    } else if (v.type === 'FLOAT') {
      displayValue = cssValue = `${(rawValue as number | undefined) ?? 0}px`;
    } else {
      displayValue = cssValue = String(rawValue ?? '');
    }

    const path = v.name.split('/');

    return {
      id: v.id,
      name: v.name,
      group: path[0] || 'Other',
      subGroup: path.length > 2 ? path.slice(1, -1).join(' / ') : '',
      label: path[path.length - 1],
      type: v.type,
      value: rawValue,
      displayValue,
      cssValue,
      originalData: v
    };
  });
