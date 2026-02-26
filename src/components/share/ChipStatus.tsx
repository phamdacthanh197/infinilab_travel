import CustomChip from '@core/components/mui/Chip'

interface ChipStatusProps {
  status: 'active' | 'inactive' | 'blocked' | 'draft' | 'published' | 'pending'
}

export default function ChipStatus({ status }: ChipStatusProps) {
  const isActive = status === 'active'
  const isDraft = status === 'draft'

  let label = 'Hoạt động'
  let color: 'success' | 'error' | 'warning' | 'info' = 'success'

  if (isDraft) {
    label = 'Lưu nháp'
    color = 'info'
  } else if (status === 'pending') {
    label = 'Chờ duyệt'
    color = 'warning'
  } else if (!isActive) {
    label = status === 'blocked' ? 'Đã khóa' : 'Tạm dừng'
    color = 'error'
  }

  return <CustomChip label={label} color={color} variant='tonal' size='small' />
}
