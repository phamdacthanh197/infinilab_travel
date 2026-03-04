'use client'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography, Chip, Divider, Skeleton } from '@mui/material'

import { useTranslations } from 'next-intl'

import { useRestaurant } from '@/hooks/category/restaurant/restaurant'
import { Link as NextLink, useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'

export default function RestaurantDetailPage() {
  const t = useTranslations('restaurants')
  const tCommon = useTranslations('touristDestinations')
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const { data: restaurantRes, isLoading } = useRestaurant(id)
  const restaurant = restaurantRes?.data

  if (isLoading) {
    return (
      <Box display='flex' flexDirection='column' gap={4} flex={1}>
        <Skeleton variant='text' width='30%' height={40} />
        <Skeleton variant='rectangular' width='100%' height={400} />
      </Box>
    )
  }

  if (!restaurant) {
    return (
      <Box p={6}>
        <Typography variant='h5'>{t('chua_co_du_lieu')}</Typography>
        <Button component={NextLink} href={ROUTES.CATEGORY.RESTAURANT.LIST} sx={{ mt: 4 }}>
          {t('tro_lai')}
        </Button>
      </Box>
    )
  }

  const images = restaurant.images || []
  const mainImage = images[0] || '/images/avatars/1.png'
  const secondaryImages = images.slice(1, 3)
  const remainingCount = images.length > 3 ? images.length - 3 : 0

  return (
    <Box display='flex' flexDirection='column' gap={4} flex={1}>
      {/* Header Section */}
      <Box display='flex' flexDirection={{ xs: 'column', md: 'row' }} justifyContent='space-between' alignItems={{ md: 'center' }} gap={4}>
        <Box>
          <Typography variant='h5' fontWeight={700} sx={{ mb: 1 }}>
            {t('chi_tiet_nha_hang')}
          </Typography>
          <Box display='flex' alignItems='center' gap={1}>
            <Typography component={NextLink} href={ROUTES.DASHBOARD} variant='body2' color='primary'>
              {t('quan_ly_danh_muc')}
            </Typography>
            <Typography variant='body2' color='text.secondary'>/</Typography>
            <Typography component={NextLink} href={ROUTES.CATEGORY.RESTAURANT.LIST} variant='body2' color='primary'>
              {t('nha_hang_quan_an')}
            </Typography>
            <Typography variant='body2' color='text.secondary'>/</Typography>
            <Typography variant='body2' color='text.secondary'>
              {restaurant.name}
            </Typography>
          </Box>
        </Box>
        <Box display='flex' gap={3}>
          <Button
            variant='outlined'
            color='secondary'
            startIcon={<i className='tabler-arrow-left' />}
            onClick={() => router.back()}
            sx={{ bgcolor: '#F1F1F2', color: '#808390', borderColor: 'transparent' }}
          >
            {t('tro_lai')}
          </Button>
          <Button
            variant='contained'
            component={NextLink}
            href={ROUTES.CATEGORY.RESTAURANT.EDIT(id)}
            startIcon={<i className='tabler-edit' />}
            sx={{ bgcolor: '#7367F0', '&:hover': { bgcolor: '#665dd8' } }}
          >
            {t('sua')}
          </Button>
        </Box>
      </Box>

      <Grid container spacing={6}>
        {/* Main Content (Left Column) */}
        <Grid size={{ xs: 12, lg: 8 }} sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {/* Gallery Card */}
          <Paper className='common-paper' elevation={0}>
            <Typography variant='h6' fontWeight={600} display='flex' alignItems='center' gap={2} sx={{ mb: 4 }}>
              <i className='tabler-photo text-primary' /> {tCommon('tai_len_phuong_tien')}
            </Typography>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, md: remainingCount > 0 || secondaryImages.length > 0 ? 8 : 12 }}>
                <Box
                  component='img'
                  src={mainImage}
                  alt={restaurant.name}
                  sx={{
                    width: '100%',
                    height: 400,
                    objectFit: 'cover',
                    borderRadius: '8px'
                  }}
                />
              </Grid>
              {(secondaryImages.length > 0 || remainingCount > 0) && (
                <Grid size={{ xs: 12, md: 4 }}>
                  <Box display='flex' flexDirection='column' gap={4} height='100%'>
                    {secondaryImages.map((img, index) => (
                      <Box
                        key={index}
                        component='img'
                        src={img}
                        sx={{
                          width: '100%',
                          height: index === 0 && secondaryImages.length === 1 ? '100%' : 192,
                          objectFit: 'cover',
                          borderRadius: '8px'
                        }}
                      />
                    ))}
                    {remainingCount > 0 && (
                      <Box
                        sx={{
                          width: '100%',
                          height: 192,
                          bgcolor: 'rgba(0,0,0,0.5)',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                      >
                        <Box
                          component='img'
                          src={images[3]}
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            position: 'absolute',
                            zIndex: -1,
                            filter: 'brightness(0.5)'
                          }}
                        />
                        <Typography variant='h5' fontWeight={700}>+{remainingCount} {tCommon('anh')}</Typography>
                      </Box>
                    )}
                  </Box>
                </Grid>
              )}
            </Grid>
          </Paper>

          {/* Description Card */}
          <Paper className='common-paper' elevation={0}>
            <Typography variant='h6' fontWeight={600} display='flex' alignItems='center' gap={2} sx={{ mb: 4 }}>
              <i className='tabler-file-text text-primary' /> {tCommon('mo_ta_chi_tiet')}
            </Typography>
            <Box
              className='prose max-w-none'
              dangerouslySetInnerHTML={{ __html: restaurant.description || '' }}
              sx={{ color: 'text.secondary' }}
            />
          </Paper>

          {/* Amenities Card */}
          <Paper className='common-paper' elevation={0}>
            <Typography variant='h6' fontWeight={600} display='flex' alignItems='center' gap={2} sx={{ mb: 4 }}>
              <i className='tabler-tools text-primary' /> {tCommon('tien_ich')}
            </Typography>
            <Box display='flex' flexWrap='wrap' gap={2}>
              {restaurant.amenities?.map((amenity: string) => (
                <Chip
                  key={amenity}
                  label={amenity}
                  variant='outlined'
                  sx={{
                    borderRadius: '100px',
                    bgcolor: 'rgba(115, 103, 240, 0.08)',
                    color: '#7367F0',
                    border: '1px solid rgba(115, 103, 240, 0.2)'
                  }}
                />
              )) || <Typography variant='body2' color='text.disabled'>-</Typography>}
            </Box>
          </Paper>
        </Grid>

        {/* Sidebar (Right Column) */}
        <Grid size={{ xs: 12, lg: 4 }} sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {/* Info Card */}
          <Paper className='common-paper' elevation={0}>
            <Typography variant='h6' fontWeight={700} sx={{ mb: 6 }}>
              {tCommon('thong_tin_co_ban')}
            </Typography>
            <Box display='flex' flexDirection='column' gap={6}>
              <Box display='flex' gap={4}>
                <Box sx={{ p: 2, bgcolor: 'rgba(115, 103, 240, 0.1)', borderRadius: '8px', height: 'fit-content' }}>
                  <i className='tabler-map-pin text-primary' style={{ fontSize: '20px' }} />
                </Box>
                <Box>
                  <Typography variant='caption' fontWeight={600} sx={{ textTransform: 'uppercase', color: 'text.disabled' }}>
                    {t('dia_chi')}
                  </Typography>
                  <Typography variant='body1' fontWeight={500}>{restaurant.address || '-'}</Typography>
                </Box>
              </Box>

              <Box display='flex' gap={4}>
                <Box sx={{ p: 2, bgcolor: 'rgba(40, 199, 111, 0.1)', borderRadius: '8px', height: 'fit-content' }}>
                  <i className='tabler-tag text-success' style={{ fontSize: '20px' }} />
                </Box>
                <Box>
                  <Typography variant='caption' fontWeight={600} sx={{ textTransform: 'uppercase', color: 'text.disabled' }}>
                    {t('chu_de')}
                  </Typography>
                  <Box mt={1}>
                    <Chip
                      label={restaurant.type === 'nha_hang' ? t('nha_hang') : t('quan_an')}
                      size='small'
                      sx={{
                        borderRadius: '4px',
                        bgcolor: 'rgba(115, 103, 240, 0.12)',
                        color: '#7367F0',
                        fontWeight: 600
                      }}
                    />
                  </Box>
                </Box>
              </Box>

              <Box display='flex' gap={4}>
                <Box sx={{ p: 2, bgcolor: 'rgba(0, 207, 232, 0.1)', borderRadius: '8px', height: 'fit-content' }}>
                  <i className='tabler-clock text-info' style={{ fontSize: '20px' }} />
                </Box>
                <Box>
                  <Typography variant='caption' fontWeight={600} sx={{ textTransform: 'uppercase', color: 'text.disabled' }}>
                    {tCommon('thoi_gian_hoat_dong')}
                  </Typography>
                  <Typography variant='body1' fontWeight={500}>{restaurant.operatingTime || '-'}</Typography>
                  {restaurant.status === 'active' && (
                    <Typography variant='caption' color='success.main' sx={{ fontStyle: 'italic', fontWeight: 500 }}>
                      {t('hoat_dong')}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box display='flex' gap={4}>
                <Box sx={{ p: 2, bgcolor: 'rgba(255, 159, 67, 0.1)', borderRadius: '8px', height: 'fit-content' }}>
                  <i className='tabler-currency-dollar text-warning' style={{ fontSize: '20px' }} />
                </Box>
                <Box>
                  <Typography variant='caption' fontWeight={600} sx={{ textTransform: 'uppercase', color: 'text.disabled' }}>
                    {tCommon('gia_ve_bang_gia')}
                  </Typography>
                  <Typography variant='h6' fontWeight={700} color='text.primary'>
                    {restaurant.price || t('mien_phi')}
                  </Typography>
                </Box>
              </Box>

              <Box display='flex' gap={4}>
                <Box sx={{ p: 2, bgcolor: 'rgba(115, 103, 240, 0.1)', borderRadius: '8px', height: 'fit-content' }}>
                  <i className='tabler-phone-call text-primary' style={{ fontSize: '20px' }} />
                </Box>
                <Box>
                  <Typography variant='caption' fontWeight={600} sx={{ textTransform: 'uppercase', color: 'text.disabled' }}>
                    {t('so_dien_thoai')}
                  </Typography>
                  <Typography variant='body1' fontWeight={500}>{restaurant.phoneNumber || '-'}</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 4 }} />

              <Button
                fullWidth
                variant='contained'
                color='error'
                startIcon={<i className='tabler-map' />}
                href={restaurant.googleMapLink}
                target='_blank'
                sx={{ py: 2.5, fontWeight: 600 }}
              >
                {tCommon('link_dia_diem')}
              </Button>
            </Box>
          </Paper>

          {/* Quick Stats Card */}
          <Paper
            elevation={0}
            sx={{
              p: 6,
              bgcolor: '#7367F0',
              color: 'white',
              borderRadius: '8px',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Typography variant='h6' sx={{ mb: 4, color: 'rgba(255,255,255,0.9)' }}>
                Đánh giá tổng quan
              </Typography>
              <Box display='flex' alignItems='baseline' gap={2} mb={2}>
                <Typography variant='h3' fontWeight={700}>4.8</Typography>
                <Typography variant='body2' sx={{ opacity: 0.8 }}>/ 5.0</Typography>
              </Box>
              <Box display='flex' gap={1} mb={4}>
                {[1, 2, 3, 4].map(i => (
                  <i key={i} className='tabler-star-filled' style={{ fontSize: '16px' }} />
                ))}
                <i className='tabler-star' style={{ fontSize: '16px', opacity: 0.3 }} />
              </Box>
              <Typography variant='caption' sx={{ fontStyle: 'italic', opacity: 0.8 }}>
                Dựa trên 124 lượt đánh giá từ khách hàng.
              </Typography>
            </Box>
            <Box
              sx={{
                position: 'absolute',
                right: -16,
                bottom: -16,
                opacity: 0.1,
                fontSize: '128px',
                pointerEvents: 'none'
              }}
            >
              <i className='tabler-award' />
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
