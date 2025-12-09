import CustomChip from '@core/components/mui/Chip'
import { ENUM_COMMON_STATUS } from '@/types/api'

interface ChipStatusProps {
  status: ENUM_COMMON_STATUS | 'active' | 'inactive' | 'pending'
}

export default function ChipStatus({ status }: ChipStatusProps) {
  const isActive = status === ENUM_COMMON_STATUS.Active || status === 'active'
  const isPending = status === 'pending'

  let label = 'Hoạt động'
  let color: 'success' | 'error' | 'warning' = 'success'

  if (isPending) {
    label = 'Chờ duyệt'
    color = 'error'
  } else if (!isActive) {
    label = 'Tạm dừng'
    color = 'error'
  }

  return (
    <CustomChip
      label={label}
      color={color}
      variant="tonal"
      size="small"
    />
  )
}

