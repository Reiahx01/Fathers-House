/**
 * A tiny schema checker (no dependencies). Returns a list of readable errors;
 * an empty list means the value is valid. Used in the browser (fail closed) and in tests.
 */

export type Schema =
  | 'string'
  | 'number'
  | 'boolean'
  | 'any'
  | { type: 'any' }
  | { type: 'boolean' }
  | { type: 'string'; min?: number; max?: number; pattern?: RegExp }
  | { type: 'number'; min?: number; max?: number; integer?: boolean }
  | { type: 'array'; items: Schema; min?: number; max?: number }
  | { type: 'object'; props: Readonly<Record<string, Schema>>; optional?: readonly string[]; extra?: boolean }
  | { type: 'enum'; values: readonly (string | number)[] }
  | { type: 'map'; values: Schema };

type SchemaObject = Exclude<Schema, string>;

export function validate(value: unknown, schema: Schema, path = '$'): string[] {
  const errors: string[] = [];
  check(value, schema, path, errors);
  return errors;
}

function typeOf(v: unknown): string {
  if (Array.isArray(v)) return 'array';
  if (v === null) return 'null';
  return typeof v;
}

function asObject(schema: Schema): SchemaObject {
  return typeof schema === 'string' ? ({ type: schema } as SchemaObject) : schema;
}

function check(value: unknown, schema: Schema, path: string, errors: string[]): void {
  const sc = asObject(schema);
  const actual = typeOf(value);
  switch (sc.type) {
    case 'any':
      return;
    case 'string': {
      if (typeof value !== 'string') {
        errors.push(`${path}: expected string, got ${actual}`);
        return;
      }
      if (sc.min !== undefined && value.trim().length < sc.min) errors.push(`${path}: too short`);
      if (sc.max !== undefined && value.length > sc.max) errors.push(`${path}: longer than ${sc.max}`);
      if (sc.pattern && !sc.pattern.test(value)) errors.push(`${path}: does not match ${String(sc.pattern)}`);
      return;
    }
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        errors.push(`${path}: expected number`);
        return;
      }
      if (sc.integer && !Number.isInteger(value)) errors.push(`${path}: expected integer`);
      if (sc.min !== undefined && value < sc.min) errors.push(`${path}: below ${sc.min}`);
      if (sc.max !== undefined && value > sc.max) errors.push(`${path}: above ${sc.max}`);
      return;
    }
    case 'boolean':
      if (typeof value !== 'boolean') errors.push(`${path}: expected boolean, got ${actual}`);
      return;
    case 'enum':
      if (!(typeof value === 'string' || typeof value === 'number') || !sc.values.includes(value)) {
        errors.push(`${path}: must be one of ${sc.values.join(', ')}`);
      }
      return;
    case 'array': {
      if (!Array.isArray(value)) {
        errors.push(`${path}: expected array, got ${actual}`);
        return;
      }
      if (sc.min !== undefined && value.length < sc.min) errors.push(`${path}: needs at least ${sc.min} item(s)`);
      if (sc.max !== undefined && value.length > sc.max) errors.push(`${path}: more than ${sc.max} items`);
      value.forEach((item: unknown, i) => check(item, sc.items, `${path}[${i}]`, errors));
      return;
    }
    case 'map': {
      if (actual !== 'object') {
        errors.push(`${path}: expected object, got ${actual}`);
        return;
      }
      for (const [k, v] of Object.entries(value as object)) check(v, sc.values, `${path}.${k}`, errors);
      return;
    }
    case 'object': {
      if (actual !== 'object') {
        errors.push(`${path}: expected object, got ${actual}`);
        return;
      }
      const obj = value as Record<string, unknown>;
      const optional = new Set(sc.optional ?? []);
      for (const [key, sub] of Object.entries(sc.props)) {
        if (obj[key] === undefined) {
          if (!optional.has(key)) errors.push(`${path}.${key}: missing`);
        } else {
          check(obj[key], sub, `${path}.${key}`, errors);
        }
      }
      if (sc.extra === false) {
        for (const key of Object.keys(obj)) if (!(key in sc.props)) errors.push(`${path}.${key}: unexpected field`);
      }
      return;
    }
  }
}
