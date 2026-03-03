'use client'

import { useMemo, useState, useEffect } from 'react'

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
  ButtonGroup,
  Menu
} from '@mui/material'

import { useTranslations } from 'next-intl'
import { useDialogs } from '@toolpad/core/useDialogs'

import { Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'

import AdminAccountForm from './_form'

import ContentHeader from '@/components/share/ContentHeader'
import ContentPagination from '@/components/share/ContentPagination'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import CustomTextField from '@core/components/mui/TextField'
import CustomChip from '@core/components/mui/Chip'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { useActions } from './action'

import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useReportDateRange } from '@/hooks/reports/useDestinationReport'
import { useAdminAccounts, useBulkCreateAdminAccount } from '@/hooks/admin-account/admin-account'
import type {
  AdminAccountDto,
  AdminAccountListQueryParams
} from '@/lib/api/services/admin-account/admin-account.service'
import ImportExcelDialog from '@/components/share/ImportExcelDialog'
import {
  ADMIN_ACCOUNT_EXCEL_COLUMNS_CONFIG,
  isAdminAccountRowInvalid,
  mapAdminAccountExcelRowToDto,
  type AdminAccountExcelRowData
} from '@/types/excel-import/admin-account-excel.types'
import { useAppActions } from '@/utils/use-app-actions'

type Row = AdminAccountDto

export default function Page() {
  const { handleDelete, handleActivate, handleSuspend, loading: actionLoading } = useActions()
  const dialogs = useDialogs()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const openMenu = Boolean(anchorEl)
  const [mounted, setMounted] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const { mutateAsync: bulkCreate } = useBulkCreateAdminAccount()
  const { showNotification } = useAppActions()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleOpenCreate = () => {
    handleMenuClose()
    dialogs.open(AdminAccountForm, {
      onSubmit: success => {
        if (success) refetch()
      }
    })
  }

  const handleOpenEdit = (data: Row) => {
    dialogs.open(AdminAccountForm, {
      isEdit: true,
      data,
      onSubmit: success => {
        if (success) refetch()
      }
    })
  }

  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } = usePagination()

  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'all'>('all')

  // Initialize date range with current month
  const defaultDateRange = useReportDateRange('month')
  const [fromDate, setFromDate] = useState<Date | null>(new Date(defaultDateRange.from))
  const [toDate, setToDate] = useState<Date | null>(new Date(defaultDateRange.to))

  const [order, setOrder] = useState<{ field: string; direction: 'asc' | 'desc' }>({
    field: 'createdAt',
    direction: 'desc'
  })

  const handleToggleSort = (field: string) => {
    setOrder(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'desc' ? 'asc' : 'desc'
    }))
    setPage(0)
  }

  const queryParams: AdminAccountListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    fromDate: fromDate ? fromDate.toISOString().split('T')[0] : undefined,
    toDate: toDate ? toDate.toISOString().split('T')[0] : undefined,
    orderBy: order.field,
    orderDirection: order.direction
  }

  const { data, isFetching: loadingTable, refetch } = useAdminAccounts(queryParams)

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 0
  const tableData = data?.data ?? []

  const statsData = useMemo(() => {
    if (!mounted || typeof window === 'undefined') {
      return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
    }

    try {
      const stored = sessionStorage.getItem('admin_accounts_v1')

      if (!stored) {
        return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
      }

      const allData: AdminAccountDto[] = JSON.parse(stored)
      const thirtyDaysAgo = new Date()

      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      return {
        total: allData.length,
        totalNew: allData.filter(item => item.createdAt && new Date(item.createdAt) >= thirtyDaysAgo).length,
        totalActive: allData.filter(item => item.status === 'active').length,
        totalInactive: allData.filter(item => item.status === 'inactive').length
      }
    } catch (error) {
      return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, mounted])

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.id)

    if (success) {
      refetch()
    }
  }

  const t = useTranslations('admin_account')

  const stats = useMemo(() => {
    return [
      {
        value: statsData.total,
        label: t('tong_so'),
        iconBg: '#F3F4F6',
        iconColor: 'text-gray-900',
        icon: 'tabler-users',
        showDivider: true
      },
      {
        value: statsData.totalNew,
        label: t('moi_30_ngay_gan_nhat'),
        iconBg: '#DBEAFF',
        iconColor: 'text-blue-600',
        icon: 'tabler-user-plus'
      },
      {
        value: statsData.totalActive,
        label: t('dang_hoat_dong'),
        iconBg: '#D1FAE5',
        iconColor: 'text-green-600',
        icon: 'tabler-user-check'
      },
      {
        value: statsData.totalInactive,
        label: t('da_khoa'),
        iconBg: '#FEE2E2',
        iconColor: 'text-red-600',
        icon: 'tabler-user-off'
      }
    ]
  }, [statsData, t])

  const columns: Column[] = [
    { width: 50, align: 'center', label: t('stt') },
    { width: 250, label: t('ho_ten') },
    { width: 140, align: 'center', label: t('vai_tro') },
    { width: 300, label: t('email') },
    { width: 150, label: t('so_dien_thoai') },
    { width: 140, align: 'center', label: t('trang_thai') },
    {
      width: 180,
      align: 'center',
      label: (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            cursor: 'pointer',
            userSelect: 'none'
          }}
          onClick={() => handleToggleSort('createdAt')}
        >
          <Typography variant='body2' sx={{ fontWeight: 600, color: '#2F2B3DE5' }}>
            {t('ngay_dang_ky').toUpperCase()}
          </Typography>
          <i
            className='tabler-arrows-up-down'
            style={{ fontSize: '1.1rem', color: order.field === 'createdAt' ? '#7367F0' : '#6B7280' }}
          />
        </Box>
      )
    },
    { width: 140, align: 'right', label: '' }
  ]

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

  const renderRow = (row: Row, idx: number) => {
    const isActive = row.status === 'active'
    const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

    return (
      <TableRow key={row.id} hover sx={{ height: 50 }}>
        <TableCell align='center' padding='none'>
          {globalIndex}
        </TableCell>
        <TableCell padding='none'>
          <Typography color='text.primary' variant='body1'>
            {row.fullName}
          </Typography>
        </TableCell>
        <TableCell align='center' padding='none'>
          <CustomChip
            round='true'
            color={row.role === 'admin' ? 'primary' : 'success'}
            label={row.role === 'admin' ? 'Admin' : 'User'}
            sx={{ textTransform: 'capitalize' }}
          />
        </TableCell>
        <TableCell padding='none'>
          <Typography variant='body2' color='text.secondary'>
            {row.email}
          </Typography>
        </TableCell>
        <TableCell padding='none'>
          <Typography variant='body2' color='text.secondary'>
            {row.phoneNumber}
          </Typography>
        </TableCell>
        <TableCell align='center' padding='none'>
          <ChipStatus status={row.status} />
        </TableCell>
        <TableCell align='center' padding='none'>
          <Typography variant='body2' color='text.secondary'>
            {new Date(row.createdAt).toLocaleDateString('vi-VN')}
          </Typography>
        </TableCell>
        <TableCell align='right' padding='none'>
          <Box display='flex' gap={1} justifyContent='flex-end'>
            <Tooltip placement='top' title={isActive ? t('khoa') : t('mo_khoa')}>
              <Switch
                checked={isActive}
                onChange={() => handleToggleItemStatus(row)}
                disabled={actionLoading.activating || actionLoading.suspending}
              />
            </Tooltip>
            <Tooltip placement='top' title={t('xem_chi_tiet')}>
              <IconButton component={NextLink} href={ROUTES.ADMIN_ACCOUNTS.DETAIL(row.id)}>
                <i className='tabler-eye' />
              </IconButton>
            </Tooltip>
            {/* <Tooltip placement='top' title={t('chinh_sua')}>
              <IconButton onClick={() => handleOpenEdit(row)}>
                <i className='tabler-edit' />
              </IconButton>
            </Tooltip> */}
            <Tooltip placement='top' title={t('xoa')}>
              <IconButton onClick={() => handleDeleteItem(row)} loading={actionLoading.deleting}>
                <i className='tabler-trash' />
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

  const handleStatusFilterChange = (value: 'active' | 'inactive' | 'all') => {
    setStatusFilter(value)
    setPage(0)
  }

  const headerLeft = (
    <Box
      display='flex'
      gap={2}
      sx={{
        flexDirection: { xs: 'column', md: 'row' },
        width: { xs: '100%', md: 'auto' },
        alignItems: 'center'
      }}
    >
      <CustomTextField
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position='start'>
                <i className='tabler-search text-gray-400' />
              </InputAdornment>
            )
          }
        }}
        placeholder={t('tim_kiem')}
        sx={{ minWidth: 240, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />

      <CustomTextField
        select
        value={statusFilter}
        onChange={e => handleStatusFilterChange(e.target.value as 'active' | 'inactive' | 'all')}
        sx={{ minWidth: 170, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        slotProps={{
          select: {
            IconComponent: () => (
              <i className='tabler-chevron-right mr-2' style={{ fontSize: '1.25rem', color: '#666' }} />
            )
          }
        }}
      >
        <MenuItem value='all'>{t('tat_ca_trang_thai')}</MenuItem>
        <MenuItem value='active'>{t('hoat_dong')}</MenuItem>
        <MenuItem value='inactive'>{t('da_khoa')}</MenuItem>
      </CustomTextField>

      <AppReactDatepicker
        selected={fromDate}
        onChange={(date: Date | null) => {
          setFromDate(date)
          setPage(0)
        }}
        showMonthYearPicker
        dateFormat='MM/yyyy'
        placeholderText={t('filter_from_date')}
        customInput={
          <CustomTextField
            sx={{
              width: { xs: '100%', md: 150 },
              '& .MuiOutlinedInput-root': { borderRadius: 2 }
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='tabler-calendar' />
                  </InputAdornment>
                )
              }
            }}
          />
        }
      />

      <AppReactDatepicker
        selected={toDate}
        onChange={(date: Date | null) => {
          setToDate(date)
          setPage(0)
        }}
        showMonthYearPicker
        dateFormat='MM/yyyy'
        minDate={fromDate ?? undefined}
        placeholderText={t('filter_to_date')}
        customInput={
          <CustomTextField
            sx={{
              width: { xs: '100%', md: 150 },
              '& .MuiOutlinedInput-root': { borderRadius: 2 }
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='tabler-calendar' />
                  </InputAdornment>
                )
              }
            }}
          />
        }
      />
    </Box>
  )

  const headerRight = (
    <Box display='flex' alignItems='center'>
      <ButtonGroup variant='contained' color='primary' sx={{ height: 40, borderRadius: 2 }}>
        <Button
          startIcon={<i className='tabler-plus' />}
          sx={{ px: 4, textTransform: 'none', fontWeight: 500 }}
          onClick={handleOpenCreate}
        >
          {t('tao_ho_so_moi')}
        </Button>
        <Button size='small' sx={{ minWidth: 40, p: 0 }} onClick={handleMenuClick}>
          <i className='tabler-chevron-down' />
        </Button>
      </ButtonGroup>
      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        sx={{
          '& .MuiPaper-root': {
            borderRadius: 2,
            mt: 1,
            minWidth: 180,
            boxShadow: '0px 4px 18px 0px rgba(15, 20, 34, 0.1)'
          }
        }}
      >
        <MenuItem
          onClick={() => {
            handleMenuClose()
            setImportDialogOpen(true)
          }}
          sx={{ gap: 2 }}
        >
          <i className='tabler-file-import' style={{ fontSize: '1.25rem', color: '#7367F0' }} />
          <Typography color='primary.main'>{t('nhap_bang_excel')}</Typography>
        </MenuItem>
        <MenuItem onClick={handleOpenCreate} sx={{ gap: 2 }}>
          <i className='tabler-file-plus' style={{ fontSize: '1.25rem' }} />
          <Typography>{t('tao_ho_so_moi')}</Typography>
        </MenuItem>
      </Menu>
    </Box>
  )

  const handleImportAdminAccounts = async (validRows: AdminAccountExcelRowData[]) => {
    const dtoList = validRows.map(mapAdminAccountExcelRowToDto)

    await bulkCreate(dtoList)
    refetch()
    showNotification({
      title: t('thanh_cong'),
      message: `Đã nhập ${dtoList.length} tài khoản thành công`
    })
  }

  return (
    <>
      <Box display='flex' flexDirection='column' gap={6} flex={1}>
        <Box display='flex' alignItems='center' gap={1}>
          <Typography variant='body2' color='text.secondary'>
            {t('quan_ly_danh_muc')}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            /
          </Typography>
          <Typography variant='body2' fontWeight={700} color='text.primary'>
            {t('danh_sach_tai_khoan')}
          </Typography>
        </Box>
        <Box>
          <Box className='hidden xl:block'>
            <StatsSummary stats={stats} />
          </Box>
          <Box className='grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden'>
            {stats.map((stat, index) => (
              <StatsSummary key={index} stats={[{ ...stat, showDivider: false }]} />
            ))}
          </Box>
        </Box>

        <Paper className='flex flex-col flex-1 p-0 common-paper' elevation={0}>
          <Box p={6} pb={0}>
            <ContentHeader title={t('danh_sach_tai_khoan')} left={headerLeft} right={headerRight} />
          </Box>
          <Box flex={1} display='flex' flexDirection='column'>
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

      <ImportExcelDialog<AdminAccountExcelRowData>
        open={importDialogOpen}
        onClose={() => setImportDialogOpen(false)}
        title={t('nhap_bang_excel')}
        description='Vui lòng nhập hồ sơ bằng Excel'
        columns={ADMIN_ACCOUNT_EXCEL_COLUMNS_CONFIG}
        onImport={handleImportAdminAccounts}
        isRowInvalid={isAdminAccountRowInvalid}
      />
    </>
  )
}
