// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'

const verticalMenuData = (): VerticalMenuDataType[] => [
  {
    label: 'Thống kê',
    href: '/dashboard',
    icon: 'tabler-layout-grid'
  },
  {
    label: 'Chức năng quản lý',
    isSection: true,
    children: [
      {
        label: 'Quản lý tổ chức',
        href: '/organization',
        icon: 'tabler-sitemap'
      },
      {
        label: 'Gói dịch vụ',
        href: '/package',
        icon: 'tabler-bookmark'
      }
    ]
  },
  {
    label: 'Hỗ trợ',
    isSection: true,
    children: [
      {
        label: 'Cài đặt',
        href: '/setting',
        icon: 'tabler-settings'
      },
      {
        label: 'Hỗ trợ',
        href: '/support',
        icon: 'tabler-headset'
      }
    ]
  }
]

export default verticalMenuData
