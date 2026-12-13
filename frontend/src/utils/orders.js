// Shared, simple helpers for displaying orders

export function formatId(id) {
  return 'PO-' + String(id).padStart(5, '0')
}

// Which buttons to show for each status (mirrors the backend workflow)
export const STATUS_ACTIONS = {
  'Pending':     [{ to: 'In Progress', label: 'Start' }],
  'In Progress': [
    { to: 'Pending',   label: 'Pause' },
    { to: 'On Hold',   label: 'Hold' },
    { to: 'Completed', label: 'Complete' },
  ],
  'On Hold':     [{ to: 'In Progress', label: 'Resume' }],
  'Completed':   [],
}