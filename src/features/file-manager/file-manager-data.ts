import { type FileCategoryId } from './file-type-utils'

export const STORAGE_CAPACITY_GB = 2048

type StorageCategoryStat = {
  id: FileCategoryId
  files: number
  gb: number
  sharePct: number
}

export const STORAGE_CATEGORIES: Record<FileCategoryId, StorageCategoryStat> = {
  documents: { id: 'documents', files: 1390, gb: 200, sharePct: 16 },
  images: { id: 'images', files: 5678, gb: 78, sharePct: 6 },
  videos: { id: 'videos', files: 901, gb: 522, sharePct: 42 },
  audio: { id: 'audio', files: 642, gb: 320, sharePct: 26 },
  others: { id: 'others', files: 234, gb: 112, sharePct: 9 },
}

export const KPI_CATEGORY_ORDER: FileCategoryId[] = [
  'documents',
  'images',
  'videos',
  'others',
]

export const STORAGE_BAR_ORDER: FileCategoryId[] = [
  'videos',
  'audio',
  'documents',
  'others',
  'images',
]

export const STORAGE_BREAKDOWN_ORDER: FileCategoryId[] = [
  'documents',
  'images',
  'videos',
  'audio',
  'others',
]

export const MONTHLY_FILE_TRANSFERS = [
  { month: 'Jan', desktop: 186, mobile: 82 },
  { month: 'Feb', desktop: 305, mobile: 196 },
  { month: 'Mar', desktop: 237, mobile: 124 },
  { month: 'Apr', desktop: 173, mobile: 148 },
  { month: 'May', desktop: 209, mobile: 130 },
  { month: 'Jun', desktop: 264, mobile: 158 },
  { month: 'Jul', desktop: 214, mobile: 139 },
  { month: 'Aug', desktop: 292, mobile: 174 },
  { month: 'Sep', desktop: 248, mobile: 142 },
  { month: 'Oct', desktop: 318, mobile: 188 },
  { month: 'Nov', desktop: 276, mobile: 165 },
  { month: 'Dec', desktop: 334, mobile: 204 },
]

export type UploadActivityPeriod = '12m' | '30d' | '7d'

export const UPLOAD_ACTIVITY_BY_PERIOD: Record<
  UploadActivityPeriod,
  { label: string; uploads: number }[]
> = {
  '12m': [
    { label: 'Jan', uploads: 310 },
    { label: 'Feb', uploads: 425 },
    { label: 'Mar', uploads: 390 },
    { label: 'Apr', uploads: 468 },
    { label: 'May', uploads: 512 },
    { label: 'Jun', uploads: 495 },
    { label: 'Jul', uploads: 560 },
    { label: 'Aug', uploads: 618 },
    { label: 'Sep', uploads: 584 },
    { label: 'Oct', uploads: 642 },
    { label: 'Nov', uploads: 678 },
    { label: 'Dec', uploads: 712 },
  ],
  '30d': [
    { label: 'Wk 1', uploads: 142 },
    { label: 'Wk 2', uploads: 176 },
    { label: 'Wk 3', uploads: 164 },
    { label: 'Wk 4', uploads: 198 },
  ],
  '7d': [
    { label: 'Mon', uploads: 28 },
    { label: 'Tue', uploads: 44 },
    { label: 'Wed', uploads: 39 },
    { label: 'Thu', uploads: 56 },
    { label: 'Fri', uploads: 63 },
    { label: 'Sat', uploads: 24 },
    { label: 'Sun', uploads: 31 },
  ],
}

export type RecentUploadedFile = {
  id: string
  name: string
  size: string
  uploadDate: string
  category: FileCategoryId
}

export const INITIAL_RECENT_UPLOADED_FILES: RecentUploadedFile[] = [
  {
    id: 'recent-1',
    name: 'project-proposal.docx',
    size: '2.38 MB',
    uploadDate: 'Aug 19, 2026',
    category: 'documents',
  },
  {
    id: 'recent-2',
    name: 'company-logo.png',
    size: '1.14 MB',
    uploadDate: 'Aug 18, 2026',
    category: 'images',
  },
  {
    id: 'recent-3',
    name: 'presentation.pptx',
    size: '5.34 MB',
    uploadDate: 'Aug 16, 2026',
    category: 'documents',
  },
  {
    id: 'recent-4',
    name: 'budget.xlsx',
    size: '957.03 KB',
    uploadDate: 'Aug 14, 2026',
    category: 'documents',
  },
  {
    id: 'recent-5',
    name: 'product-video.mp4',
    size: '150.68 MB',
    uploadDate: 'Aug 11, 2026',
    category: 'videos',
  },
  {
    id: 'recent-6',
    name: 'podcast-episode-12.mp3',
    size: '45.97 MB',
    uploadDate: 'Aug 9, 2026',
    category: 'audio',
  },
  {
    id: 'recent-7',
    name: 'brand-assets.zip',
    size: '82.4 MB',
    uploadDate: 'Aug 7, 2026',
    category: 'others',
  },
  {
    id: 'recent-8',
    name: 'team-photo.jpg',
    size: '3.24 MB',
    uploadDate: 'Aug 5, 2026',
    category: 'images',
  },
]

export type FileOwner = {
  name: string
  avatar: string
  initials: string
}

export const FILE_OWNERS = {
  you: { name: 'You', avatar: '/images/avatars/avatar-1.jpg', initials: 'YO' },
  liam: {
    name: 'Liam Walker',
    avatar: '/images/avatars/avatar-2.jpg',
    initials: 'LW',
  },
  sophie: {
    name: 'Sophie Lee',
    avatar: '/images/avatars/avatar-3.jpg',
    initials: 'SL',
  },
  olivia: {
    name: 'Olivia Adams',
    avatar: '/images/avatars/avatar-4.jpg',
    initials: 'OA',
  },
  emily: {
    name: 'Emily Carter',
    avatar: '/images/avatars/avatar-5.jpg',
    initials: 'EC',
  },
} satisfies Record<string, FileOwner>

export type FileNode = {
  id: string
  parentId: string | null
  name: string
  kind: 'folder' | 'file'
  owner: FileOwner
  modified: string
  modifiedFull: string
  modifiedTs: number
  size: string
  sizeBytes: number
  shared: boolean
}

export const EXPLORER_CAPACITY_BYTES = 50 * 1024 * 1024 * 1024
export const EXPLORER_BASE_USED_GB = 2.4

const MB = 1024 * 1024
const GB = 1024 * MB

export const INITIAL_FILE_NODES: FileNode[] = [
  // Root folders (6)
  {
    id: 'fld-design',
    parentId: null,
    name: 'Design',
    kind: 'folder',
    owner: FILE_OWNERS.you,
    modified: 'Nov 23, 2026',
    modifiedFull: 'Nov 23, 2026, 2:40 PM',
    modifiedTs: 1795444800000,
    size: '94.3 MB',
    sizeBytes: Math.round(94.3 * MB),
    shared: true,
  },
  {
    id: 'fld-documents',
    parentId: null,
    name: 'Documents',
    kind: 'folder',
    owner: FILE_OWNERS.you,
    modified: 'Nov 21, 2026',
    modifiedFull: 'Nov 21, 2026, 11:20 AM',
    modifiedTs: 1795260000000,
    size: '5.1 MB',
    sizeBytes: Math.round(5.1 * MB),
    shared: false,
  },
  {
    id: 'fld-downloads',
    parentId: null,
    name: 'Downloads',
    kind: 'folder',
    owner: FILE_OWNERS.you,
    modified: 'Nov 17, 2026',
    modifiedFull: 'Nov 17, 2026, 4:05 PM',
    modifiedTs: 1794931500000,
    size: '220 MB',
    sizeBytes: 220 * MB,
    shared: false,
  },
  {
    id: 'fld-music',
    parentId: null,
    name: 'Music',
    kind: 'folder',
    owner: FILE_OWNERS.you,
    modified: 'Oct 30, 2026',
    modifiedFull: 'Oct 30, 2026, 9:15 AM',
    modifiedTs: 1793351700000,
    size: '128 MB',
    sizeBytes: 128 * MB,
    shared: false,
  },
  {
    id: 'fld-pictures',
    parentId: null,
    name: 'Pictures',
    kind: 'folder',
    owner: FILE_OWNERS.you,
    modified: 'Nov 10, 2026',
    modifiedFull: 'Nov 10, 2026, 1:50 PM',
    modifiedTs: 1794318600000,
    size: '16.2 MB',
    sizeBytes: Math.round(16.2 * MB),
    shared: false,
  },
  {
    id: 'fld-projects',
    parentId: null,
    name: 'Projects',
    kind: 'folder',
    owner: FILE_OWNERS.you,
    modified: 'Nov 24, 2026',
    modifiedFull: 'Nov 24, 2026, 3:12 PM',
    modifiedTs: 1795533120000,
    size: '59.8 MB',
    sizeBytes: Math.round(59.8 * MB),
    shared: true,
  },

  // Root files (9)
  {
    id: 'file-arion-sketch',
    parentId: null,
    name: 'Arion admin kit.sketch',
    kind: 'file',
    owner: FILE_OWNERS.liam,
    modified: 'Oct 25, 2026',
    modifiedFull: 'Oct 25, 2026, 6:30 PM',
    modifiedTs: 1792953000000,
    size: '1.2 MB',
    sizeBytes: Math.round(1.2 * MB),
    shared: false,
  },
  {
    id: 'file-brand-ai',
    parentId: null,
    name: 'Brand illustrations.ai',
    kind: 'file',
    owner: FILE_OWNERS.sophie,
    modified: 'Nov 14, 2026',
    modifiedFull: 'Nov 14, 2026, 5:45 PM',
    modifiedTs: 1794678300000,
    size: '1.9 GB',
    sizeBytes: Math.round(1.9 * GB),
    shared: false,
  },
  {
    id: 'file-brand-pdf-v1',
    parentId: null,
    name: 'Brand style guide (v1).pdf',
    kind: 'file',
    owner: FILE_OWNERS.olivia,
    modified: 'Jul 8, 2026',
    modifiedFull: 'Jul 8, 2026, 2:10 PM',
    modifiedTs: 1783519800000,
    size: '4.1 MB',
    sizeBytes: Math.round(4.1 * MB),
    shared: false,
  },
  {
    id: 'file-brand-pdf',
    parentId: null,
    name: 'Brand style guide.pdf',
    kind: 'file',
    owner: FILE_OWNERS.olivia,
    modified: 'Nov 16, 2026',
    modifiedFull: 'Nov 16, 2026, 10:15 AM',
    modifiedTs: 1794824100000,
    size: '4.5 MB',
    sizeBytes: Math.round(4.5 * MB),
    shared: true,
  },
  {
    id: 'file-brief-docx',
    parentId: null,
    name: 'Project brief.docx',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Nov 23, 2026',
    modifiedFull: 'Nov 23, 2026, 9:40 AM',
    modifiedTs: 1795426800000,
    size: '1.2 MB',
    sizeBytes: Math.round(1.2 * MB),
    shared: true,
  },
  {
    id: 'file-brief-fig',
    parentId: null,
    name: 'Project brief.fig',
    kind: 'file',
    owner: FILE_OWNERS.emily,
    modified: 'Nov 24, 2026',
    modifiedFull: 'Nov 24, 2026, 11:05 AM',
    modifiedTs: 1795518300000,
    size: '1.4 MB',
    sizeBytes: Math.round(1.4 * MB),
    shared: false,
  },
  {
    id: 'file-rocket-fig',
    parentId: null,
    name: 'Rocket admin kit.fig',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Nov 20, 2026',
    modifiedFull: 'Nov 20, 2026, 4:25 PM',
    modifiedTs: 1795191900000,
    size: '1.8 MB',
    sizeBytes: Math.round(1.8 * MB),
    shared: true,
  },
  {
    id: 'file-rocket-sketch',
    parentId: null,
    name: 'Rocket admin kit.sketch',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Nov 6, 2026',
    modifiedFull: 'Nov 6, 2026, 12:00 PM',
    modifiedTs: 1793966400000,
    size: '1.5 MB',
    sizeBytes: Math.round(1.5 * MB),
    shared: false,
  },
  {
    id: 'file-vcard-psd',
    parentId: null,
    name: 'vCard resume.psd',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Sep 30, 2026',
    modifiedFull: 'Sep 30, 2026, 8:50 AM',
    modifiedTs: 1790758200000,
    size: '2.5 MB',
    sizeBytes: Math.round(2.5 * MB),
    shared: false,
  },

  // Nested files inside folders
  {
    id: 'child-design-1',
    parentId: 'fld-design',
    name: 'Volum tokens v3.fig',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Nov 23, 2026',
    modifiedFull: 'Nov 23, 2026, 2:30 PM',
    modifiedTs: 1795444200000,
    size: '54.8 MB',
    sizeBytes: Math.round(54.8 * MB),
    shared: true,
  },
  {
    id: 'child-design-2',
    parentId: 'fld-design',
    name: 'Marketing icons.ai',
    kind: 'file',
    owner: FILE_OWNERS.sophie,
    modified: 'Nov 19, 2026',
    modifiedFull: 'Nov 19, 2026, 4:15 PM',
    modifiedTs: 1795104900000,
    size: '39.5 MB',
    sizeBytes: Math.round(39.5 * MB),
    shared: true,
  },
  {
    id: 'child-docs-1',
    parentId: 'fld-documents',
    name: 'Q4 budget forecast.xlsx',
    kind: 'file',
    owner: FILE_OWNERS.olivia,
    modified: 'Nov 21, 2026',
    modifiedFull: 'Nov 21, 2026, 11:18 AM',
    modifiedTs: 1795259880000,
    size: '2.9 MB',
    sizeBytes: Math.round(2.9 * MB),
    shared: false,
  },
  {
    id: 'child-docs-2',
    parentId: 'fld-documents',
    name: 'Vendor NDA template.pdf',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Nov 15, 2026',
    modifiedFull: 'Nov 15, 2026, 3:00 PM',
    modifiedTs: 1794754800000,
    size: '2.2 MB',
    sizeBytes: Math.round(2.2 * MB),
    shared: false,
  },
  {
    id: 'child-dl-1',
    parentId: 'fld-downloads',
    name: 'Installer bundle.zip',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Nov 17, 2026',
    modifiedFull: 'Nov 17, 2026, 4:02 PM',
    modifiedTs: 1794931320000,
    size: '148 MB',
    sizeBytes: 148 * MB,
    shared: false,
  },
  {
    id: 'child-dl-2',
    parentId: 'fld-downloads',
    name: 'Product walkthrough.mp4',
    kind: 'file',
    owner: FILE_OWNERS.liam,
    modified: 'Nov 12, 2026',
    modifiedFull: 'Nov 12, 2026, 10:05 AM',
    modifiedTs: 1794477900000,
    size: '72 MB',
    sizeBytes: 72 * MB,
    shared: false,
  },
  {
    id: 'child-music-1',
    parentId: 'fld-music',
    name: 'Podcast intro master.mp3',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Oct 30, 2026',
    modifiedFull: 'Oct 30, 2026, 9:10 AM',
    modifiedTs: 1793351400000,
    size: '64 MB',
    sizeBytes: 64 * MB,
    shared: false,
  },
  {
    id: 'child-pic-1',
    parentId: 'fld-pictures',
    name: 'Studio hero shot.png',
    kind: 'file',
    owner: FILE_OWNERS.emily,
    modified: 'Nov 10, 2026',
    modifiedFull: 'Nov 10, 2026, 1:45 PM',
    modifiedTs: 1794318300000,
    size: '16.2 MB',
    sizeBytes: Math.round(16.2 * MB),
    shared: false,
  },
  {
    id: 'child-proj-1',
    parentId: 'fld-projects',
    name: 'Storefront launch plan.docx',
    kind: 'file',
    owner: FILE_OWNERS.you,
    modified: 'Nov 24, 2026',
    modifiedFull: 'Nov 24, 2026, 3:10 PM',
    modifiedTs: 1795533000000,
    size: '18.4 MB',
    sizeBytes: Math.round(18.4 * MB),
    shared: true,
  },
  {
    id: 'child-proj-2',
    parentId: 'fld-projects',
    name: 'Design system audit.pdf',
    kind: 'file',
    owner: FILE_OWNERS.olivia,
    modified: 'Nov 22, 2026',
    modifiedFull: 'Nov 22, 2026, 5:20 PM',
    modifiedTs: 1795368000000,
    size: '41.4 MB',
    sizeBytes: Math.round(41.4 * MB),
    shared: true,
  },
]
