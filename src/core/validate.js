/**
 * A tiny schema checker (no dependencies). Returns a list of readable errors;
 * an empty list means the value is valid.
 *
 * Schema forms:
 *   'string' | 'number' | 'boolean' | 'any'
 *   { type: 'string', min, max, pattern }
 *   { type: 'number', min, max, integer }
 *   { type: 'array', items, min, max }
 *   { type: 'object', props: { key: schema }, optional: ['key'], extra: false }
 *   { type: 'enum', values: [...] }
 *   { type: 'map', values: schema }   // object with arbitrary keys
 */

export function validate(value, schema, path = '$') {
  const errors = [];
  check(value, schema, path, errors);
  return errors;
}

function typeOf(v) {
  if (Array.isArray(v)) return 'array';
  if (v === null) return 'null';
  return typeof v;
}

function check(value, schema, path, errors) {
  const sc = typeof schema === 'string' ? { type: schema } : schema;
  const actual = typeOf(value);
  switch (sc.type) {
    case 'any':
      return;
    case 'string':
      if (actual !== 'string') return void errors.push(`${path}: expected string, got ${actual}`);
      if (sc.min !== undefined && value.trim().length < sc.min) errors.push(`${path}: too short`);
      if (sc.max !== undefined && value.length > sc.max) errors.push(`${path}: longer than ${sc.max}`);
      if (sc.pattern && !sc.pattern.test(value)) errors.push(`${path}: does not match ${sc.pattern}`);
      return;
    case 'number':
      if (actual !== 'number' || !Number.isFinite(value)) return void errors.push(`${path}: expected number`);
      if (sc.integer && !Number.isInteger(value)) errors.push(`${path}: expected integer`);
      if (sc.min !== undefined && value < sc.min) errors.push(`${path}: below ${sc.min}`);
      if (sc.max !== undefined && value > sc.max) errors.push(`${path}: above ${sc.max}`);
      return;
    case 'boolean':
      if (actual !== 'boolean') errors.push(`${path}: expected boolean, got ${actual}`);
      return;
    case 'enum':
      if (!sc.values.includes(value)) errors.push(`${path}: must be one of ${sc.values.join(', ')}`);
      return;
    case 'array':
      if (actual !== 'array') return void errors.push(`${path}: expected array, got ${actual}`);
      if (sc.min !== undefined && value.length < sc.min) errors.push(`${path}: needs at least ${sc.min} item(s)`);
      if (sc.max !== undefined && value.length > sc.max) errors.push(`${path}: more than ${sc.max} items`);
      value.forEach((item, i) => check(item, sc.items, `${path}[${i}]`, errors));
      return;
    case 'map':
      if (actual !== 'object') return void errors.push(`${path}: expected object, got ${actual}`);
      for (const [k, v] of Object.entries(value)) check(v, sc.values, `${path}.${k}`, errors);
      return;
    case 'object': {
      if (actual !== 'object') return void errors.push(`${path}: expected object, got ${actual}`);
      const optional = new Set(sc.optional || []);
      for (const [key, sub] of Object.entries(sc.props || {})) {
        if (value[key] === undefined) {
          if (!optional.has(key)) errors.push(`${path}.${key}: missing`);
        } else {
          check(value[key], sub, `${path}.${key}`, errors);
        }
      }
      if (sc.extra === false) {
        for (const key of Object.keys(value)) {
          if (!(key in (sc.props || {}))) errors.push(`${path}.${key}: unexpected field`);
        }
      }
      return;
    }
    default:
      errors.push(`${path}: unknown schema type "${sc.type}"`);
  }
}
