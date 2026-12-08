const statuses = ['todo', 'in progress', 'done', 'canceled', 'backlog'] as const
const labels = ['bug', 'feature', 'documentation'] as const
const priorities = ['low', 'medium', 'high'] as const

const taskTitles = [
  'Audit role permissions for workspace billing',
  'Resolve pagination reset when clearing status filters',
  'Document table URL state contract for list pages',
  'Add keyboard focus restoration after confirmation dialogs',
  'Verify dark-mode contrast on muted badge variants',
  'Standardize empty and error states for operational queues',
  'Review CSV import validation messages for malformed rows',
  'Harden post-sign-in redirect validation to same-origin paths',
  'Align sidebar collapse persistence across browser reloads',
  'Publish release checklist for quarterly admin updates',
  'Fix sticky column shadow clipping on narrow viewports',
  'Add bulk status update confirmation copy for large batches',
  'Migrate chart axis colors to semantic theme tokens',
  'Consolidate user avatar fallbacks without missing image requests',
  'Check RTL chevron alignment in collapsible navigation groups',
  'Add tabular numerals to summary metrics and ledger columns',
  'Verify screen-reader sort state announcements on sortable columns',
  'Trim unused assets from production build output',
  'Draft onboarding guide for adding a new feature route',
  'Validate password visibility toggle target size on touch devices',
] as const

const assignees = [
  'Alya Pratama',
  'Bima Nugroho',
  'Citra Kusuma',
  'Darma Wijaya',
  'Eka Santoso',
  'Farah Putri',
  'Gilang Mahendra',
  'Hana Lestari',
] as const

const BASE_CREATED_MS = Date.UTC(2026, 0, 5, 9, 0, 0)
const DAY_MS = 24 * 60 * 60 * 1000

export const tasks = Array.from({ length: 100 }, (_, index) => {
  const idNumber = 1001 + index * 37
  const titleBase = taskTitles[index % taskTitles.length]
  const batch = Math.floor(index / taskTitles.length) + 1
  const createdAt = new Date(BASE_CREATED_MS + index * DAY_MS)
  const updatedAt = new Date(createdAt.getTime() + ((index % 5) + 1) * DAY_MS)
  const dueDate = new Date(updatedAt.getTime() + ((index % 14) + 3) * DAY_MS)

  return {
    id: `TASK-${idNumber}`,
    title: batch === 1 ? titleBase : `${titleBase} (batch ${batch})`,
    status: statuses[index % statuses.length],
    label: labels[(index * 2) % labels.length],
    priority: priorities[(index * 3) % priorities.length],
    createdAt,
    updatedAt,
    assignee: assignees[index % assignees.length],
    description: `Demo operational task #${index + 1} for ${titleBase.toLowerCase()}.`,
    dueDate,
  }
})
