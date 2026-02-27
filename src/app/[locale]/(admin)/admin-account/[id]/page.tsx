'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography,
  TableCell,
  TableRow,
  InputAdornment,
  MenuItem
} from '@mui/material'

import { useTranslations } from 'next-intl'

import { Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomChip from '@core/components/mui/Chip'
import CustomTextField from '@core/components/mui/TextField'
import ContentTable from '@/components/share/ContentTable'
import type { Column } from '@/components/share/ContentTable'
import ContentPagination from '@/components/share/ContentPagination'

import { useAdminAccount } from '@/hooks/admin-account/admin-account'
import { useActions } from '../action'

export default function AdminAccountDetailPage() {
  const t = useTranslations('admin_account')
  const params = useParams()
  const id = params?.id as string

  const { data: adminRes, isFetching } = useAdminAccount(id)
  const admin = adminRes?.data

  const { handleSuspend, handleActivate, loading: actionLoading } = useActions()

  const [searchTerm, setSearchTerm] = useState('')
  const [serviceType, setServiceType] = useState('all')

  const onToggleLock = async () => {
    if (!admin) return

    if (admin.status === 'active') {
      await handleSuspend(admin.id)
    } else {
      await handleActivate(admin.id)
    }
  }

  // Mock data for services table as per image
  const usedServices = [
    { id: 1, name: 'Đăng ký "Lễ rước cờ"', type: 'active', date: '01/01/2025', typeLabel: 'Hoạt động' },
    { id: 2, name: 'Thêm "Lễ rước cờ" vào yêu thích', type: 'active', date: '02/01/2025', typeLabel: 'Hoạt động' },
    { id: 3, name: 'Thêm "Đền Gióng" vào yêu thích', type: 'location', date: '03/01/2025', typeLabel: 'Địa điểm' },
    { id: 4, name: 'Xem tour360 "Việt phủ Thành Ch...",', type: 'tour360', date: '04/01/2025', typeLabel: 'Tour360' }
  ]

  const columns: Column[] = [
    { width: 60, align: 'center', label: t('stt') || 'STT' },
    { label: t('dich_vu_su_dung') || 'DỊCH VỤ SỬ DỤNG' },
    { width: 150, align: 'center', label: t('loai_dich_vu') || 'LOẠI DỊCH VỤ' },
    { width: 150, align: 'right', label: t('ngay_tao') || 'NGÀY TẠO' }
  ]

  if (isFetching) {
    return <Typography sx={{ p: 6 }}>{t('dang_tai')}</Typography>
  }

  if (!admin) {
    return <Typography sx={{ p: 6 }}>{t('khong_tim_thay_tai_khoan')}</Typography>
  }

  return (
    <Box display='flex' flexDirection='column' gap={6}>
      {/* Breadcrumb / Top Navigation */}
      <Box display='flex' alignItems='center' gap={2}>
        <Box
          component={NextLink}
          href={ROUTES.ADMIN_ACCOUNTS.LIST}
          sx={{ display: 'flex', alignItems: 'center', gap: 1, textDecoration: 'none', color: '#7367F0' }}
        >
          <i className='tabler-chevron-left' />
          <Typography variant='body1' sx={{ color: 'inherit' }}>
            {t('danh_sach') || 'Danh sách'}
          </Typography>
        </Box>
        <Typography variant='body1' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {admin.fullName}
        </Typography>
      </Box>

      {/* Profile Header Card */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 6 }}>
          <Box display='flex' alignItems='center' gap={4}>
            <CustomAvatar
              src={admin.avatar}
              alt={admin.fullName}
              size={100}
              variant='rounded'
              skin='light'
              color='primary'
            >
              {admin.fullName.charAt(0)}
            </CustomAvatar>
            <Box display='flex' flexDirection='column' gap={1}>
              <Box display='flex' alignItems='center' gap={2}>
                <Typography variant='h5' fontWeight={600} sx={{ color: '#4B465C' }}>
                  {admin.fullName}
                </Typography>
                <CustomChip
                  label={admin.status === 'active' ? t('hoat_dong') || 'Hoạt động' : t('da_khoa') || 'Đã khóa'}
                  color={admin.status === 'active' ? 'success' : 'error'}
                  size='small'
                  round='true'
                  sx={{ height: 24 }}
                />
              </Box>
              <Box display='flex' alignItems='center' gap={2}>
                <Typography variant='body2' color='text.secondary'>
                  <i className='tabler-calendar-event' style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  {t('dang_ky_tu') || 'Đăng ký từ'} {new Date(admin.createdAt).toLocaleDateString('vi-VN')}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Box display='flex' gap={4}>
            <Button
              variant='tonal'
              sx={{
                color: '#7367F0',
                backgroundColor: '#7367F01A',
                textTransform: 'none',
                borderRadius: '8px',
                px: 6
              }}
            >
              {t('phan_quyen_tai_khoan') || 'Phân quyền tài khoản'}
            </Button>
            <Button
              variant='tonal'
              color={admin.status === 'active' ? 'error' : 'success'}
              onClick={onToggleLock}
              disabled={admin.status === 'active' ? actionLoading.suspending : actionLoading.activating}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                px: 10,
                backgroundColor: admin.status === 'active' ? '#FF4C511A' : '#28C76F1A'
              }}
            >
              {admin.status === 'active'
                ? t('khoa_tai_khoan') || 'Khóa tài khoản'
                : t('mo_khoa_tai_khoan') || 'Mở khóa tài khoản'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={6}>
        {/* Left Section - Info cards */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Box display='flex' flexDirection='column' gap={6}>
            {/* Basic Info Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 6 }}>
                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mb: 4, textTransform: 'uppercase', letterSpacing: '1px' }}
                >
                  {t('thong_tin_co_ban') || 'Thông tin cơ bản'}
                </Typography>
                <Box display='flex' flexDirection='column' gap={3}>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('ho_va_ten') || 'Họ và tên'}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.fullName}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('gioi_tinh') || 'Giới tính'}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.gender === 'female' ? t('nu') || 'Nữ' : admin.gender === 'male' ? t('nam') || 'Nam' : '-'}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('ngay_sinh') || 'Ngày sinh'}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.birthday ? new Date(admin.birthday).toLocaleDateString('vi-VN') : '-'}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between' gap={4}>
                    <Typography fontWeight={600} variant='body2' color='text.primary' sx={{ whiteSpace: 'nowrap' }}>
                      {t('dia_chi') || 'Địa chỉ'}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'right' }}>
                      {admin.address || '-'}
                    </Typography>
                  </Box>
                </Box>

                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mt: 8, mb: 4, textTransform: 'uppercase', letterSpacing: '1px' }}
                >
                  {t('lien_he') || 'Liên hệ'}
                </Typography>
                <Box display='flex' flexDirection='column' gap={3}>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('so_dien_thoai') || 'Số điện thoại'}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.phoneNumber}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('email') || 'Email'}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.email}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Login Info Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 6 }}>
                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mb: 4, textTransform: 'uppercase', letterSpacing: '1px' }}
                >
                  {t('thong_tin_dang_nhap') || 'Thông tin đăng nhập'}
                </Typography>
                <Box display='flex' alignItems='center' gap={2} sx={{ mb: 4 }}>
                  <Typography fontWeight={600} variant='body2' color='text.primary'>
                    {t('ten_dang_nhap') || 'Tên đăng nhập'}:
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {admin.email}
                  </Typography>
                </Box>
                <Box display='flex' justifyContent='center'>
                  <Button
                    variant='outlined'
                    sx={{
                      color: '#7367F0',
                      borderColor: '#7367F0',
                      textTransform: 'none',
                      borderRadius: '8px',
                      width: '100%'
                    }}
                    fullWidth
                  >
                    {t('cap_mat_khau_moi') || 'Cấp mật khẩu mới'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Grid>

        {/* Right Section - Services Table */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ borderRadius: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: 6, pb: 0 }}>
              <Typography variant='h6' fontWeight={600} sx={{ mb: 6, color: '#4B465C' }}>
                {t('danh_sach_dich_vu_da_su_dung') || 'Danh sách dịch vụ đã sử dụng'}
              </Typography>

              <Box display='flex' gap={4} sx={{ mb: 6 }}>
                <CustomTextField
                  placeholder={t('tim_dich_vu') || 'Tìm dịch vụ'}
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position='start'>
                          <i className='tabler-search text-gray-400' />
                        </InputAdornment>
                      )
                    }
                  }}
                />
                <CustomTextField
                  select
                  value={serviceType}
                  onChange={e => setServiceType(e.target.value)}
                  sx={{ minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                >
                  <MenuItem value='all'>{t('tat_ca_dich_vu') || 'Tất cả dịch vụ'}</MenuItem>
                  <MenuItem value='active'>{t('hoat_dong') || 'Hoạt động'}</MenuItem>
                  <MenuItem value='location'>{t('dia_diem') || 'Địa điểm'}</MenuItem>
                  <MenuItem value='tour360'>Tour360</MenuItem>
                </CustomTextField>
              </Box>
            </CardContent>

            <ContentTable
              columns={columns}
              rows={usedServices}
              loading={false}
              renderRow={(row, idx) => (
                <TableRow key={row.id} hover>
                  <TableCell align='center'>{idx + 1}</TableCell>
                  <TableCell>
                    <Typography variant='body2' color='text.primary' fontWeight={500}>
                      {row.name}
                    </Typography>
                  </TableCell>
                  <TableCell align='center'>
                    <CustomChip
                      label={row.typeLabel}
                      color={row.type === 'active' ? 'success' : row.type === 'location' ? 'info' : 'primary'}
                      size='small'
                      sx={{ height: 24 }}
                    />
                  </TableCell>
                  <TableCell align='right'>
                    <Typography variant='body2' color='text.secondary'>
                      {row.date}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            />
            <Box sx={{ mt: 'auto', p: 4 }}>
              <ContentPagination
                count={usedServices.length}
                page={0}
                rowsPerPage={10}
                onPageChange={() => {}}
                onRowsPerPageChange={() => {}}
              />
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
