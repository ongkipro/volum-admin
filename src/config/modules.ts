export type ModuleId =
  | 'classic-dashboard'
  | 'ecommerce'
  | 'payment'
  | 'sales'
  | 'crm'
  | 'hr'
  | 'finance'
  | 'affiliate'
  | 'project-management'
  | 'website-analytics'
  | 'ai-analytics'
  | 'file-manager-dashboard'
  | 'crypto'
  | 'academy'
  | 'hotel'
  | 'real-estate'
  | 'hospital'
  | 'logistics'
  | 'tasks'
  | 'apps'
  | 'chats'
  | 'users'
  | 'api-keys'
  | 'kanban'
  | 'notes'
  | 'mail'
  | 'calendar'
  | 'todo-list'
  | 'file-explorer'
  | 'social-media'
  | 'workflow-automation'
  | 'pos'
  | 'ai-apps'
  | 'widgets'
  | 'profiles'
  | 'onboarding'
  | 'empty-states'
  | 'pricing'
  | 'notifications'
  | 'clerk'
  | 'auth'
  | 'errors'
  | 'settings'
  | 'help-center'

/**
 * Plug-and-play module registry.
 * Downstream projects forked from `volum-admin` can toggle modules off here
 * to prune navigation items without editing layout components.
 */
const DEFAULT_ENABLED_MODULES: Record<ModuleId, boolean> = {
  'classic-dashboard': true,
  ecommerce: true,
  payment: true,
  sales: true,
  crm: true,
  hr: true,
  finance: true,
  affiliate: true,
  'project-management': true,
  'website-analytics': true,
  'ai-analytics': true,
  'file-manager-dashboard': true,
  crypto: true,
  academy: true,
  hotel: true,
  'real-estate': true,
  hospital: true,
  logistics: true,
  tasks: true,
  apps: true,
  chats: true,
  users: true,
  'api-keys': true,
  kanban: true,
  notes: true,
  mail: true,
  calendar: true,
  'todo-list': true,
  'file-explorer': true,
  'social-media': true,
  'workflow-automation': true,
  pos: true,
  'ai-apps': true,
  widgets: true,
  profiles: true,
  onboarding: true,
  'empty-states': true,
  pricing: true,
  notifications: true,
  clerk: true,
  auth: true,
  errors: true,
  settings: true,
  'help-center': true,
}

export function isModuleEnabled(
  moduleId?: ModuleId,
  overrides?: Partial<Record<ModuleId, boolean>>
): boolean {
  if (!moduleId) return true
  if (overrides && moduleId in overrides) {
    return Boolean(overrides[moduleId])
  }
  return DEFAULT_ENABLED_MODULES[moduleId]
}
