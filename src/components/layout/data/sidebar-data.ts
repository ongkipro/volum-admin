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
        title: 'Dashboard',
        url: '/',
        icon: LayoutDashboard,
        moduleId: 'classic-dashboard',
      },
      {
        title: 'E-commerce',
        icon: ShoppingBag,
        moduleId: 'ecommerce',
        items: [
          { title: 'Overview', url: '/dashboards/ecommerce' },
          { title: 'Products', url: '/ecommerce/products' },
          { title: 'Product Detail', url: '/ecommerce/products/prod-01' },
          { title: 'Add Product', url: '/ecommerce/products/create' },
          { title: 'Orders', url: '/ecommerce/orders' },
          { title: 'Order Detail', url: '/ecommerce/orders/ORD-4821' },
        ],
      },
      {
        title: 'Payment',
        icon: Wallet,
        moduleId: 'payment',
        items: [
          { title: 'Overview', url: '/dashboards/payment' },
          { title: 'Transactions', url: '/dashboards/payment/transactions' },
        ],
      },
      {
        title: 'Sales',
        url: '/dashboards/sales',
        icon: BadgeDollarSign,
        moduleId: 'sales',
      },
      {
        title: 'CRM',
        url: '/dashboards/crm',
        icon: Handshake,
        moduleId: 'crm',
      },
      {
        title: 'HR',
        url: '/dashboards/hr',
        badge: 'New',
        icon: UserCheck,
        moduleId: 'hr',
      },
      {
        title: 'Finance',
        url: '/dashboards/finance',
        icon: Landmark,
        moduleId: 'finance',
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
      {
        title: 'Project Management',
        icon: FolderKanban,
        moduleId: 'project-management',
        items: [
          { title: 'Overview', url: '/dashboards/project-management' },
          { title: 'Projects', url: '/dashboards/project-management/projects' },
          { title: 'Reports', url: '/dashboards/project-management/reports' },
          {
            title: 'Project Detail',
            url: '/dashboards/project-management/detail',
          },
        ],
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
        title: 'File Storage',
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
        title: 'Academy',
        icon: GraduationCap,
        moduleId: 'academy',
        items: [
          { title: 'Overview', url: '/dashboards/academy' },
          { title: 'Courses', url: '/dashboards/academy/courses' },
          { title: 'Course Detail', url: '/dashboards/academy/course-detail' },
        ],
      },
      {
        title: 'Hotel',
        icon: BedDouble,
        moduleId: 'hotel',
        items: [
          { title: 'Overview', url: '/dashboards/hotel' },
          { title: 'Bookings Grid', url: '/dashboards/hotel/bookings' },
        ],
      },
      {
        title: 'Real Estate',
        icon: Building2,
        moduleId: 'real-estate',
        items: [
          { title: 'Overview', url: '/dashboards/real-estate' },
          { title: 'Listings', url: '/dashboards/real-estate/list' },
          { title: 'Property Detail', url: '/dashboards/real-estate/detail' },
          { title: 'Property Filter', url: '/dashboards/real-estate/filter' },
        ],
      },
      {
        title: 'Hospital',
        url: '/dashboards/hospital-management',
        icon: Stethoscope,
        moduleId: 'hospital',
      },
      {
        title: 'Logistics',
        icon: Truck,
        moduleId: 'logistics',
        items: [
          { title: 'Overview', url: '/dashboards/logistics' },
          { title: 'Live Fleet Map', url: '/dashboards/logistics/live-map' },
          { title: 'Shipments', url: '/dashboards/logistics/shipments' },
          {
            title: 'Dock Appointments',
            url: '/dashboards/logistics/appointments',
          },
          { title: 'Fleet Directory', url: '/dashboards/logistics/fleet' },
        ],
      },
    ],
  },
  {
    title: 'Apps',
    items: [
      {
        title: 'Chats',
        url: '/chats',
        badge: '3',
        icon: MessagesSquare,
        moduleId: 'chats',
      },
      {
        title: 'Tasks',
        url: '/tasks',
        icon: ListTodo,
        moduleId: 'tasks',
      },
      {
        title: 'Users',
        url: '/users',
        icon: Users,
        moduleId: 'users',
      },
      {
        title: 'API Keys',
        url: '/apps/api-keys',
        badge: 'New',
        icon: KeyRound,
        moduleId: 'api-keys',
      },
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
        title: 'Mail',
        url: '/apps/mail',
        badge: '4',
        icon: Mail,
        moduleId: 'mail',
      },
      {
        title: 'Calendar',
        url: '/apps/calendar',
        icon: CalendarDays,
        moduleId: 'calendar',
      },
      {
        title: 'Todo List',
        url: '/apps/todo-list',
        icon: CheckSquare,
        moduleId: 'todo-list',
      },
      {
        title: 'File Explorer',
        url: '/apps/file-manager',
        icon: FolderOpen,
        moduleId: 'file-explorer',
      },
      {
        title: 'Social Media',
        url: '/apps/social-media',
        icon: AtSign,
        moduleId: 'social-media',
      },
      {
        title: 'Workflows',
        url: '/apps/workflow-automation',
        badge: 'New',
        icon: Workflow,
        moduleId: 'workflow-automation',
      },
      {
        title: 'POS Terminal',
        icon: UtensilsCrossed,
        moduleId: 'pos',
        items: [
          { title: 'Order Register', url: '/apps/pos' },
          { title: 'Floor Tables', url: '/apps/pos/tables' },
        ],
      },
      {
        title: 'App Integrations',
        url: '/apps',
        icon: Package,
        moduleId: 'apps',
      },
    ],
  },
  {
    title: 'AI Apps',
    moduleId: 'ai-apps',
    items: [
      {
        title: 'AI Chat V1',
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
        title: 'Notifications Page',
        url: '/pages/notifications',
        icon: Bell,
        moduleId: 'notifications',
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
        title: 'Auth',
        icon: ShieldCheck,
        moduleId: 'auth',
        items: [
          {
            title: 'Sign In',
            url: '/sign-in',
          },
          {
            title: 'Sign In (2 Col)',
            url: '/sign-in-2',
          },
          {
            title: 'Sign Up',
            url: '/sign-up',
          },
          {
            title: 'Sign Up (2 Col)',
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
        title: 'Errors',
        icon: Bug,
        moduleId: 'errors',
        items: [
          {
            title: 'Unauthorized',
            url: '/errors/unauthorized',
            icon: Lock,
          },
          {
            title: 'Forbidden',
            url: '/errors/forbidden',
            icon: UserX,
          },
          {
            title: 'Not Found',
            url: '/errors/not-found',
            icon: FileX,
          },
          {
            title: 'Internal Server Error',
            url: '/errors/internal-server-error',
            icon: ServerOff,
          },
          {
            title: 'Maintenance Error',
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
          { title: 'Fitness Tracker', url: '/widgets/fitness' },
          { title: 'E-commerce Set', url: '/widgets/ecommerce' },
          { title: 'Analytics Set', url: '/widgets/analytics' },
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
