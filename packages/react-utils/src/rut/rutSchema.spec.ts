import * as yup from 'yup';

import { RUT_INVALID_MESSAGE, RUT_REQUIRED_MESSAGE } from './rutError';
import rutSchema from './rutSchema';

const messageOf = (schema: yup.Schema, value: unknown): string | null => {
  try {
    schema.validateSync(value);

    return null;
  } catch (error) {
    return (error as yup.ValidationError).message;
  }
};

describe('rutSchema', () => {
  it('accepts a valid RUT in any typing style', () => {
    const schema = rutSchema();

    expect(messageOf(schema, '12.345.678-5')).toBeNull();
    expect(messageOf(schema, '12345678-5')).toBeNull();
    expect(messageOf(schema, ' 7.000.013-k ')).toBeNull();
  });

  it('requires the RUT by default', () => {
    expect(messageOf(rutSchema(), '')).toBe(RUT_REQUIRED_MESSAGE);
    expect(messageOf(rutSchema(), undefined)).toBe(RUT_REQUIRED_MESSAGE);
    expect(messageOf(rutSchema(), '   ')).toBe(RUT_REQUIRED_MESSAGE);
  });

  it('rejects a wrong check digit and a wrong shape', () => {
    expect(messageOf(rutSchema(), '12.345.678-9')).toBe(RUT_INVALID_MESSAGE);
    expect(messageOf(rutSchema(), '123')).toBe(RUT_INVALID_MESSAGE);
    expect(messageOf(rutSchema(), 'abc')).toBe(RUT_INVALID_MESSAGE);
  });

  it('lets an optional RUT be empty but still checks a typed one', () => {
    const schema = rutSchema({ required: false });

    expect(messageOf(schema, '')).toBeNull();
    expect(messageOf(schema, undefined)).toBeNull();
    expect(messageOf(schema, '12.345.678-9')).toBe(RUT_INVALID_MESSAGE);
    expect(messageOf(schema, '12.345.678-5')).toBeNull();
  });

  it('works inside an object schema, keyed by the field', () => {
    const schema = yup.object({ tax_id: rutSchema() });

    expect(() => schema.validateSync({ tax_id: '12345678-5' })).not.toThrow();
    expect(() => schema.validateSync({ tax_id: '' })).toThrow(RUT_REQUIRED_MESSAGE);
  });
});
