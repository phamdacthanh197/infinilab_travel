'use client'

import { useMemo, useState } from 'react'

import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Switch,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'

import { useTranslations } from 'next-intl'

import ContentHeader from '@/components/share/ContentHeader'
import ContentPagination from '@/components/share/ContentPagination'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import CustomTextField from '@core/components/mui/TextField'
import { useActions } from './action'

import CustomIconButton from '@/@core/components/mui/IconButton'
import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useFeedbacks } from '@/hooks/feedback/feedback'
import type { FeedbackDto } from '@/lib/api/services/feedback/feedback.service'
import type { FeedbackListQueryParams } from '@/lib/api/services/feedback/feedback.service'
import DateTime from '@/utils/date-time'
import { Link as NextLink } from '@/i18n/navigation'

type Row = FeedbackDto

const feedbackTypeOptions = [
  { value: 'gop-y', label: 'Góp ý' },
  { value: 'he-thong', label: 'Hệ thống' },
  { value: 'tai-khoan', label: 'Tài khoản' },
  { value: 'ky-thuat', label: 'Kỹ thuật' },
  { value: 'du-lich', label: 'Trải nghiệm du lịch' },
  { value: 'khac', label: 'Khác' },
]

const locationTypeOptions = [
  { value: 'diem-du-lich', label: 'Điểm du lịch' },
  { value: 'luu-tru', label: 'Lưu trú' },
  { value: 'nha-hang', label: 'Nhà hàng' },
  { value: 'ocop', label: 'Sản phẩm OCOP' },
  { value: 'khac', label: 'Khác' },
]

export default function Page() {
  const { handleDelete, handleSuspend, handleActivate, loading: actionLoading } = useActions()

  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } =
    usePagination()

  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'pending' | 'all'>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [locationTypeFilter, setLocationTypeFilter] = useState<string>('all')

  const params: FeedbackListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    type: typeFilter === 'all' ? undefined : typeFilter,
  }

  const { data, isFetching: loadingTable, refetch } = useFeedbacks(params)

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 0
  const tableData = data?.data ?? []

  const statsData = useMemo(() => {
    if (typeof window === 'undefined') {
      return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
    }

    try {
      const stored = sessionStorage.getItem('feedbacks')
      if (!stored) {
        return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
      }

      const allData: FeedbackDto[] = JSON.parse(stored)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      return {
        total: allData.length,
        totalNew: allData.filter(item => item.createdAt && new Date(item.createdAt) >= thirtyDaysAgo).length,
        totalActive: allData.filter(item => item.status === 'active').length,
        totalInactive: allData.filter(item => item.status === 'inactive' || item.status === 'pending').length,
      }
    } catch (error) {
      return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
    }
  }, [data])

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.id)
    if (success) {
      refetch()
    }
  }

  const handleToggleItemStatus = async (data: Row) => {
    const isActive = data.status === 'active'

    let success = false

    if (isActive) {
      success = await handleSuspend(data.id)
    } else {
      success = await handleActivate(data.id)
    }

    if (success) {
      refetch()
    }
  }

  const t = useTranslations('feedbacks')

  const stats = useMemo(() => {
    return [
      {
        value: statsData.total,
        label: t('tong_so'),
        iconBg: '#F3F4F6',
        iconColor: 'text-gray-900',
        icon: 'tabler-message',
        showDivider: true,
      },
      {
        value: statsData.totalNew,
        label: t('moi_30_ngay_gan_nhat'),
        iconBg: '#DBEAFF',
        iconColor: 'text-blue-600',
        icon: 'tabler-clock-hour-4',
      },
      {
        value: statsData.totalActive,
        label: t('dang_hoat_dong'),
        iconBg: '#D1FAE5',
        iconColor: 'text-green-600',
        icon: 'tabler-circle-check',
      },
      {
        value: statsData.totalInactive,
        label: t('chua_duyet'),
        iconBg: '#FEE2E2',
        iconColor: 'text-red-600',
        icon: 'tabler-ban',
      },
    ]
  }, [statsData, t])

  const columns: Column[] = [
    { width: 60, align: 'center', label: t('stt') },
    { width: 200, label: t('ho_ten') },
    { width: 150, label: t('loai_phan_anh') },
    // { width: 150, label: t('loai_dia_diem') },
    // { width: 200, label: t('ten_dia_diem') },
    { width: 220, label: 'Email' },
    { width: 140, label: t('so_dien_thoai') },
    { width: 140, align: 'center', label: t('ngay_gui') },
    { width: 140, align: 'center', label: t('trang_thai') },
    { width: 140, align: 'right', label: '' },
  ]

  const renderRow = (row: Row, idx: number) => {
    const isActive = row.status === 'active'
    const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

    const typeLabel = feedbackTypeOptions.find(opt => opt.value === row.type)?.label || row.type
    const locationTypeLabel = locationTypeOptions.find(opt => opt.value === row.locationType)?.label || row.locationType

    return (
      <TableRow key={row.id} hover sx={{ height: 50 }}>
        <TableCell align="center" padding="none">
          {globalIndex}
        </TableCell>
        <TableCell padding="none">
          <Tooltip placement="top" title={row.fullName}>
            <Typography className="w-[200px] truncate" color="text.primary" variant="body1">
              {row.fullName}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell padding="none">
          <Typography className="w-[140px] truncate" variant="body2" color="text.secondary">
            {typeLabel}
          </Typography>
        </TableCell>
        {/* <TableCell padding="none">
          <Typography className="w-[140px] truncate" variant="body2" color="text.secondary">
            {locationTypeLabel}
          </Typography>
        </TableCell>
        <TableCell padding="none">
          <Tooltip placement="top" title={row.locationName}>
            <Typography className="w-[180px] truncate" variant="body2" color="text.secondary">
              {row.locationName || '-'}
            </Typography>
          </Tooltip>
        </TableCell> */}
        <TableCell padding="none">
          <Typography className="w-[200px] truncate" variant="body2" color="text.secondary">
            {row.email || '-'}
          </Typography>
        </TableCell>
        <TableCell padding="none">
          <Typography variant="body2" color="text.secondary">
            {row.phoneNumber || '-'}
          </Typography>
        </TableCell>
        <TableCell align="center" padding="none">
          {DateTime.format(row.createdAt)}
        </TableCell>
        <TableCell align="center" padding="none">
          <ChipStatus status={row.status} />
        </TableCell>
        <TableCell align="right" padding="none">
          <Box display="flex" gap={1} justifyContent="flex-end">
            <Tooltip placement="top" title={isActive ? t('khoa') : t('mo_khoa')}>
              <Switch
                checked={isActive}
                onChange={() => handleToggleItemStatus(row)}
                disabled={actionLoading.activating || actionLoading.suspending}
              />
            </Tooltip>
            <Tooltip placement="top" title={t('xem_chi_tiet')}>
              <IconButton component={NextLink} href={`/feedbacks/${row.id}`}>
                <i className="tabler-eye" />
              </IconButton>
            </Tooltip>
            <Tooltip placement="top" title={t('xoa')}>
              <IconButton onClick={() => handleDeleteItem(row)} loading={actionLoading.deleting}>
                <i className="tabler-trash" />
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>
    )
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setPage(0)
  }

  const handleStatusFilterChange = (value: 'active' | 'inactive' | 'pending' | 'all') => {
    setStatusFilter(value)
    setPage(0)
  }

  const handleTypeFilterChange = (value: string) => {
    setTypeFilter(value)
    setPage(0)
  }

  const handleLocationTypeFilterChange = (value: string) => {
    setLocationTypeFilter(value)
    setPage(0)
  }

  const headerLeft = (
    <Box display="flex" gap={2}>
      <CustomTextField
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <i className="tabler-search" />
              </InputAdornment>
            ),
          },
        }}
        placeholder={t('tim_kiem')}
        sx={{ minWidth: 240 }}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />
      <CustomTextField select value={typeFilter} onChange={e => handleTypeFilterChange(e.target.value)} sx={{ minWidth: 160 }}>
        <MenuItem value="all">{t('tat_ca_loai')}</MenuItem>
        {feedbackTypeOptions.map(option => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </CustomTextField>
      <CustomTextField
        select
        value={statusFilter}
        onChange={e => handleStatusFilterChange(e.target.value as 'active' | 'inactive' | 'pending' | 'all')}
        sx={{ minWidth: 150 }}
      >
        <MenuItem value="all">{t('tat_ca_trang_thai')}</MenuItem>
        <MenuItem value="active">{t('hoat_dong')}</MenuItem>
        <MenuItem value="pending">{t('chua_duyet')}</MenuItem>
        <MenuItem value="inactive">{t('tam_dung')}</MenuItem>
      </CustomTextField>
    </Box>
  )

  // const headerRight = (
  //   <Button variant="tonal" disabled sx={{ width: 175, height: 40 }}>
  //     {t('khong_ho_tro_tao_moi')}
  //   </Button>
  // )

  return (
    <Box display="flex" flexDirection="column" gap={6} flex={1}>
      <StatsSummary stats={stats} />

      <Paper className="flex flex-col flex-1 p-0 common-paper" elevation={0}>
        <Box p={6} pb={0}>
          <ContentHeader title={t('danh_sach_gop_y')} left={headerLeft} />
        </Box>
        <Box flex={1} display="flex" flexDirection="column">
          <ContentTable
            columns={columns}
            rows={tableData ?? []}
            loading={loadingTable}
            renderRow={renderRow}
            emptyText={t('chua_co_du_lieu')}
            calcheight={400}
          />
          <ContentPagination
            page={page}
            rowsPerPage={rowsPerPage}
            count={totalEntries}
            onPageChange={newPage => setPage(newPage)}
            onRowsPerPageChange={e => {
              setRowsPerPage(parseInt(e.target.value, 10))
              setPage(0)
            }}
          />
        </Box>
      </Paper>
    </Box>
  )
}

