import { isModuleEnabled } from '@/config/modules'
import {
  AtSign,
  AudioLines,
  AudioWaveform,
  BadgeDollarSign,
  BedDouble,
  Bell,
  Blocks,
  Bot,
  Bug,
  Building2,
  CalendarDays,
  CheckSquare,
  Coins,
  Columns3,
  Command,
  Construction,
  Cpu,
  CreditCard,
  FileX,
  FolderKanban,
  FolderOpen,
  GalleryVerticalEnd,
  Globe,
  GraduationCap,
  Handshake,
  HardDrive,
  HelpCircle,
  Inbox,
  KeyRound,
  Landmark,
  LayoutDashboard,
  ListTodo,
  Lock,
  Mail,
  MessageSquarePlus,
  MessagesSquare,
  Monitor,
  Package,
  Palette,
  ServerOff,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  StickyNote,
  Tag,
  Truck,
  User,
  UserCheck,
  UserCircle,
  UserCog,
  UserX,
  Users,
  UtensilsCrossed,
  Wallet,
  Wand2,
  Workflow,
  Wrench,
} from 'lucide-react'
import { ClerkLogo } from '@/assets/clerk-logo'
import { type NavGroup, type SidebarData } from '../types'

const rawNavGroups: NavGroup[] = [
  {
    title: 'Dashboards',
    items: [
      {
        title: 'Classic Dashboard',
        url: '/',
        icon: LayoutDashboard,
        moduleId: 'classic-dashboard',
      },
      {
        title: 'E-commerce',
        icon: ShoppingBag,
        moduleId: 'ecommerce',
        items: [
          { title: 'Dashboard', url: '/dashboards/ecommerce' },
          { title: 'Product List', url: '/ecommerce/products' },
          { title: 'Product Detail', url: '/ecommerce/products/prod-01' },
          { title: 'Add Product', url: '/ecommerce/products/create' },
          { title: 'Order List', url: '/ecommerce/orders' },
          { title: 'Order Detail', url: '/ecommerce/orders/ORD-4822' },
        ],
      },
      {
        title: 'Payment Dashboard',
        icon: Wallet,
        moduleId: 'payment',
        items: [
          { title: 'Dashboard', url: '/dashboards/payment' },
          { title: 'Transactions', url: '/dashboards/payment/transactions' },
        ],
      },
      {
        title: 'Hotel Dashboard',
        icon: BedDouble,
        moduleId: 'hotel',
        items: [
          { title: 'Dashboard', url: '/dashboards/hotel' },
          { title: 'Bookings', url: '/dashboards/hotel/bookings' },
        ],
      },
      {
        title: 'Project Management',
        icon: FolderKanban,
        moduleId: 'project-management',
        items: [
          { title: 'Dashboard', url: '/dashboards/project-management' },
          { title: 'Reports', url: '/dashboards/project-management/reports' },
          {
            title: 'Project List',
            url: '/dashboards/project-management/projects',
          },
          {
            title: 'Project Detail',
            url: '/dashboards/project-management/detail',
          },
        ],
      },
      {
        title: 'Real Estate',
        icon: Building2,
        moduleId: 'real-estate',
        items: [
          { title: 'Dashboard', url: '/dashboards/real-estate' },
          { title: 'Listings', url: '/dashboards/real-estate/list' },
          { title: 'Detail Page', url: '/dashboards/real-estate/detail' },
          { title: 'Filter', url: '/dashboards/real-estate/filter' },
        ],
      },
      {
        title: 'Sales',
        url: '/dashboards/sales',
        icon: BadgeDollarSign,
        moduleId: 'sales',
      },
      {
        title: 'HR',
        url: '/dashboards/hr',
        badge: 'New',
        icon: UserCheck,
        moduleId: 'hr',
      },
      {
        title: 'CRM',
        url: '/dashboards/crm',
        icon: Handshake,
        moduleId: 'crm',
      },
      {
        title: 'Website Analytics',
        url: '/dashboards/website-analytics',
        icon: Globe,
        moduleId: 'website-analytics',
      },
      {
        title: 'AI Analytics',
        url: '/dashboards/ai-analytics',
        badge: 'New',
        icon: Cpu,
        moduleId: 'ai-analytics',
      },
      {
        title: 'File Manager',
        url: '/dashboards/file-manager',
        icon: HardDrive,
        moduleId: 'file-manager-dashboard',
      },
      {
        title: 'Crypto',
        url: '/dashboards/crypto',
        icon: Coins,
        moduleId: 'crypto',
      },
      {
        title: 'Academy/School',
        icon: GraduationCap,
        moduleId: 'academy',
        items: [
          { title: 'Dashboard', url: '/dashboards/academy' },
          { title: 'Course List', url: '/dashboards/academy/courses' },
          { title: 'Course Detail', url: '/dashboards/academy/course-detail' },
        ],
      },
      {
        title: 'Hospital Management',
        url: '/dashboards/hospital-management',
        icon: Stethoscope,
        moduleId: 'hospital',
      },
      {
        title: 'Finance Dashboard',
        url: '/dashboards/finance',
        icon: Landmark,
        moduleId: 'finance',
      },
      {
        title: 'Logistics',
        icon: Truck,
        moduleId: 'logistics',
        items: [
          { title: 'Overview', url: '/dashboards/logistics' },
          { title: 'Live Map', url: '/dashboards/logistics/live-map' },
          { title: 'Shipments', url: '/dashboards/logistics/shipments' },
          { title: 'Appointments', url: '/dashboards/logistics/appointments' },
          { title: 'Fleet', url: '/dashboards/logistics/fleet' },
        ],
      },
      {
        title: 'Affiliate',
        icon: Share2,
        moduleId: 'affiliate',
        items: [
          { title: 'Overview', url: '/dashboards/affiliate' },
          { title: 'Campaigns', url: '/dashboards/affiliate/campaigns' },
          { title: 'Links', url: '/dashboards/affiliate/links' },
          { title: 'Conversions', url: '/dashboards/affiliate/conversions' },
          { title: 'Payouts', url: '/dashboards/affiliate/payouts' },
        ],
      },
    ],
  },
  {
    title: 'Apps',
    items: [
      {
        title: 'Kanban',
        url: '/apps/kanban',
        icon: Columns3,
        moduleId: 'kanban',
      },
      {
        title: 'Notes',
        url: '/apps/notes',
        icon: StickyNote,
        moduleId: 'notes',
      },
      {
        title: 'Chats',
        url: '/chats',
        badge: '3',
        icon: MessagesSquare,
        moduleId: 'chats',
      },
      {
        title: 'Social Media',
        url: '/apps/social-media',
        icon: AtSign,
        moduleId: 'social-media',
      },
      {
        title: 'Workflow Automation',
        url: '/apps/workflow-automation',
        icon: Workflow,
        moduleId: 'workflow-automation',
      },
      {
        title: 'Mail',
        url: '/apps/mail',
        badge: '4',
        icon: Mail,
        moduleId: 'mail',
      },
      {
        title: 'Todo List App',
        url: '/apps/todo-list',
        icon: CheckSquare,
        moduleId: 'todo-list',
      },
      {
        title: 'Tasks',
        url: '/tasks',
        icon: ListTodo,
        moduleId: 'tasks',
      },
      {
        title: 'Calendar',
        url: '/apps/calendar',
        icon: CalendarDays,
        moduleId: 'calendar',
      },
      {
        title: 'File Manager',
        url: '/apps/file-manager',
        icon: FolderOpen,
        moduleId: 'file-explorer',
      },
      {
        title: 'API Keys',
        url: '/apps/api-keys',
        badge: 'New',
        icon: KeyRound,
        moduleId: 'api-keys',
      },
      {
        title: 'POS App',
        icon: UtensilsCrossed,
        moduleId: 'pos',
        items: [
          { title: 'Menu', url: '/apps/pos' },
          { title: 'Tables', url: '/apps/pos/tables' },
        ],
      },
    ],
  },
  {
    title: 'AI Apps',
    moduleId: 'ai-apps',
    items: [
      {
        title: 'AI Chat',
        url: '/apps/ai-chat',
        icon: Bot,
      },
      {
        title: 'AI Chat V2',
        url: '/apps/ai-chat-v2',
        icon: MessageSquarePlus,
      },
      {
        title: 'Image Generator',
        url: '/apps/ai-image-generator',
        icon: Wand2,
      },
      {
        title: 'Text to Speech',
        url: '/apps/text-to-speech',
        icon: AudioLines,
      },
    ],
  },
  {
    title: 'Pages',
    items: [
      {
        title: 'Users List',
        url: '/users',
        icon: Users,
        moduleId: 'users',
      },
      {
        title: 'Profile V1',
        url: '/pages/profile',
        icon: User,
        moduleId: 'profiles',
      },
      {
        title: 'Profile V2',
        url: '/pages/user-profile',
        icon: UserCircle,
        moduleId: 'profiles',
      },
      {
        title: 'Onboarding Flow',
        url: '/pages/onboarding-flow',
        icon: Sparkles,
        moduleId: 'onboarding',
      },
      {
        title: 'Empty States',
        icon: Inbox,
        moduleId: 'empty-states',
        items: [
          {
            title: 'Empty States 01',
            url: '/pages/empty-states/01',
          },
          {
            title: 'Empty States 02',
            url: '/pages/empty-states/02',
          },
          {
            title: 'Empty States 03',
            url: '/pages/empty-states/03',
          },
          {
            title: 'Empty States 04',
            url: '/pages/empty-states/04',
          },
        ],
      },
      {
        title: 'Settings',
        icon: Settings,
        moduleId: 'settings',
        items: [
          {
            title: 'Profile',
            url: '/settings',
            icon: UserCog,
          },
          {
            title: 'Account',
            url: '/settings/account',
            icon: Wrench,
          },
          {
            title: 'Billing',
            url: '/settings/billing',
            badge: 'New',
            icon: CreditCard,
          },
          {
            title: 'Appearance',
            url: '/settings/appearance',
            icon: Palette,
          },
          {
            title: 'Notifications',
            url: '/settings/notifications',
            icon: Bell,
          },
          {
            title: 'Display',
            url: '/settings/display',
            icon: Monitor,
          },
        ],
      },
      {
        title: 'Pricing',
        icon: Tag,
        moduleId: 'pricing',
        items: [
          {
            title: 'Column Pricing',
            url: '/pages/pricing/column',
          },
          {
            title: 'Table Pricing',
            url: '/pages/pricing/table',
          },
          {
            title: 'Single Pricing',
            url: '/pages/pricing/single',
          },
        ],
      },
      {
        title: 'Authentication',
        icon: ShieldCheck,
        moduleId: 'auth',
        items: [
          {
            title: 'Login v1',
            url: '/sign-in',
          },
          {
            title: 'Login v2',
            url: '/sign-in-2',
          },
          {
            title: 'Register v1',
            url: '/sign-up',
          },
          {
            title: 'Register v2',
            url: '/sign-up-2',
          },
          {
            title: 'Forgot Password',
            url: '/forgot-password',
          },
          {
            title: 'OTP',
            url: '/otp',
          },
        ],
      },
      {
        title: 'Notifications Page',
        url: '/pages/notifications',
        icon: Bell,
        moduleId: 'notifications',
      },
      {
        title: 'Error Pages',
        icon: Bug,
        moduleId: 'errors',
        items: [
          {
            title: '404',
            url: '/errors/not-found',
            icon: FileX,
          },
          {
            title: '500',
            url: '/errors/internal-server-error',
            icon: ServerOff,
          },
          {
            title: '403',
            url: '/errors/forbidden',
            icon: UserX,
          },
          {
            title: '401',
            url: '/errors/unauthorized',
            icon: Lock,
          },
          {
            title: '503',
            url: '/errors/maintenance-error',
            icon: Construction,
          },
        ],
      },
    ],
  },
  {
    title: 'Others',
    items: [
      {
        title: 'Widgets',
        icon: Blocks,
        badge: 'New',
        moduleId: 'widgets',
        items: [
          { title: 'Fitness', url: '/widgets/fitness' },
          { title: 'E-commerce', url: '/widgets/ecommerce' },
          { title: 'Analytics', url: '/widgets/analytics' },
        ],
      },
      {
        title: 'App Integrations',
        url: '/apps',
        icon: Package,
        moduleId: 'apps',
      },
      {
        title: 'Help Center',
        url: '/help-center',
        icon: HelpCircle,
        moduleId: 'help-center',
      },
      {
        title: 'Secured by Clerk',
        icon: ClerkLogo,
        moduleId: 'clerk',
        items: [
          {
            title: 'Sign In',
            url: '/clerk/sign-in',
          },
          {
            title: 'Sign Up',
            url: '/clerk/sign-up',
          },
          {
            title: 'User Management',
            url: '/clerk/user-management',
          },
        ],
      },
    ],
  },
]

const enabledNavGroups: NavGroup[] = rawNavGroups
  .filter((group) => isModuleEnabled(group.moduleId))
  .map((group) => ({
    ...group,
    items: group.items
      .filter((item) => isModuleEnabled(item.moduleId))
      .map((item) =>
        item.items
          ? {
              ...item,
              items: item.items.filter((sub) => isModuleEnabled(sub.moduleId)),
            }
          : item
      ),
  }))
  .filter((group) => group.items.length > 0)

export const sidebarData: SidebarData = {
  user: {
    name: 'Demo Admin',
    email: 'demo@volum.dev',
    avatar: '',
  },
  teams: [
    {
      name: 'Volum Store',
      logo: Command,
      plan: 'Enterprise',
    },
    {
      name: 'Volum Outlet',
      logo: GalleryVerticalEnd,
      plan: 'Basic',
    },
    {
      name: 'Volum Wholesale',
      logo: AudioWaveform,
      plan: 'B2B',
    },
  ],
  navGroups: enabledNavGroups,
}
