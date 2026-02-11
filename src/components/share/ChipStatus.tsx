import CustomChip from '@core/components/mui/Chip'

interface ChipStatusProps {
  status: 'active' | 'inactive' | 'pending' | 'blocked'
}

export default function ChipStatus({ status }: ChipStatusProps) {
  const isActive = status === 'active'
  const isPending = status === 'pending'

  let label = 'Hoạt động'
  let color: 'success' | 'error' | 'warning' = 'success'

  if (isPending) {
    label = 'Chờ duyệt'
    color = 'warning'
  } else if (!isActive) {
    label = status === 'blocked' ? 'Đã khóa' : 'Tạm dừng'
    color = 'error'
  }

  return <CustomChip label={label} color={color} variant='tonal' size='small' />
}
