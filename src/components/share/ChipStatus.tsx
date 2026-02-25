import CustomChip from '@core/components/mui/Chip'

interface ChipStatusProps {
  status: 'active' | 'inactive' | 'pending' | 'blocked' | 'draft'
}

export default function ChipStatus({ status }: ChipStatusProps) {
  const isActive = status === 'active'
  const isPending = status === 'pending'
  const isDraft = status === 'draft'

  let label = 'Hoạt động'
  let color: 'success' | 'error' | 'warning' | 'info' = 'success'

  if (isPending) {
    label = 'Chờ duyệt'
    color = 'warning'
  } else if (isDraft) {
    label = 'Lưu nháp'
    color = 'info'
  } else if (!isActive) {
    label = status === 'blocked' ? 'Đã khóa' : 'Tạm dừng'
    color = 'error'
  }

  return <CustomChip label={label} color={color} variant='tonal' size='small' />
}
