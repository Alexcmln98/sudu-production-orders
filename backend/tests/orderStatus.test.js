const { canMove, STATUSES } = require('../domain/orderStatus');

describe('canMove (order workflow rules)', () => {

  test('allows Pending → In Progress (Start)', () => {
    expect(canMove('Pending', 'In Progress')).toBe(true);
  });

  test('blocks Pending → Completed (must start first)', () => {
    expect(canMove('Pending', 'Completed')).toBe(false);
  });

  test('allows In Progress → On Hold and back (Hold / Resume)', () => {
    expect(canMove('In Progress', 'On Hold')).toBe(true);
    expect(canMove('On Hold', 'In Progress')).toBe(true);
  });

  test('Completed is final: it cannot move anywhere', () => {
    for (const status of STATUSES) {
      expect(canMove('Completed', status)).toBe(false);
    }
  });

  test('an unknown status does not crash, it is just not allowed', () => {
    expect(canMove('Lost', 'Pending')).toBe(false);
  });

});