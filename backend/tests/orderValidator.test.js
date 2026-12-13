const { validateCreateOrder, validateStatus } = require('../validation/orderValidator');
const { ValidationError } = require('../errors');

// A known-good order we can copy and change one field at a time
const validOrder = { productName: '  Bearing 6204 ', quantity: 300, dueDate: '2099-12-31' };

describe('validateCreateOrder', () => {

  test('accepts a valid order and trims the product name', () => {
    expect(validateCreateOrder(validOrder)).toEqual({
      productName: 'Bearing 6204',
      quantity: 300,
      dueDate: '2099-12-31',
    });
  });

  test('rejects a quantity of 0 or less', () => {
    expect(() => validateCreateOrder({ ...validOrder, quantity: 0 })).toThrow(ValidationError);
    expect(() => validateCreateOrder({ ...validOrder, quantity: -5 })).toThrow(ValidationError);
  });

  test('rejects a quantity sent as text', () => {
    expect(() => validateCreateOrder({ ...validOrder, quantity: '100' })).toThrow(ValidationError);
  });

  test('rejects a due date in the past', () => {
    expect(() => validateCreateOrder({ ...validOrder, dueDate: '2020-01-01' })).toThrow(ValidationError);
  });

  test('reports every problem at once', () => {
    try {
      validateCreateOrder({});          // everything missing
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      expect(Object.keys(err.details)).toEqual(['productName', 'quantity', 'dueDate']);
      return;                           // test passes
    }
    throw new Error('Expected validation to fail, but it passed');
  });

});

describe('validateStatus', () => {

  test('accepts a known status', () => {
    expect(validateStatus({ status: 'On Hold' })).toBe('On Hold');
  });

  test('rejects an unknown status', () => {
    expect(() => validateStatus({ status: 'Done' })).toThrow(ValidationError);
  });

});