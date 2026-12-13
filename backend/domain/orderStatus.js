// The order workflow: the ONLY place the backend defines statuses and moves.
// To add a status, change this file (plus the database rule and the frontend buttons).

const ALLOWED_MOVES = {
  'Pending':     ['In Progress'],
  'In Progress': ['Pending', 'On Hold', 'Completed'],
  'On Hold':     ['In Progress'],
  'Completed':   [],
};

// The list of status names comes FROM the table above, so it can never disagree
const STATUSES = Object.keys(ALLOWED_MOVES);   // → ['Pending', 'In Progress', 'On Hold', 'Completed']

// "Is moving from X to Y allowed?"
function canMove(from, to) {
  return (ALLOWED_MOVES[from] || []).includes(to);
}

module.exports = { ALLOWED_MOVES, STATUSES, canMove };