'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography, Switch, Autocomplete, Chip } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import MediaUpload from '@/components/share/MultiMediaUploader'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { useAccommodation, useUpdateAccommodation } from '@/hooks/category/accommodation/accommodation'
import { useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useAppActions } from '@/utils/use-app-actions'
import { type MediaFileItem } from '@/lib/api/services/media-upload.service'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'

const createFormSchema = (t: any) =>
  z.object({
    topic: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
    name: z.string().min(1, { message: t('vui_long_nhap_ten_dia_diem') }),
    address: z.string().min(1, { message: t('vui_long_nhap_dia_chi') }),
    googleMapLink: z.string().min(1, { message: t('vui_long_nhap_link_dia_diem') }),
    description: z.string().min(1, { message: t('vui_long_nhap_mo_ta_chi_tiet') }),
    images: z.array(z.any()).min(1, { message: t('vui_long_tai_len_phuong_tien') }),

    operatingTimeEnabled: z.boolean(),
    operatingTimeStart: z.date().optional(),
    operatingTimeEnd: z.date().optional(),
    priceEnabled: z.boolean(),
    price: z.string().optional(),
    amenitiesEnabled: z.boolean(),
    amenities: z.array(z.string()).optional(),
    contactPhoneEnabled: z.boolean(),
    contactPhone: z.string().optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const topicOptions = [
  { value: 'nghi-duong', label: 'Nghỉ dưỡng' },
  { value: 'tham-quan', label: 'Tham quan' },
  { value: 'van-hoa', label: 'Văn hóa' },
  { value: 'tam-linh', label: 'Tâm linh' }
]

const amenityOptions = ['Wifi miễn phí', 'Bãi đậu xe', 'Nhà hàng', 'Hồ bơi', 'Phòng tập gym', 'Dịch vụ phòng']

export default function Page() {
  const t = useTranslations('accommodations')
  const tCommon = useTranslations('touristDestinations')
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const { showNotification } = useAppActions()
  const { mutateAsync: updateAccommodation, isPending: isUpdating } = useUpdateAccommodation()
  const { data: accommodationRes, isFetching } = useAccommodation(id)

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setError,
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      name: '',
      address: '',
      googleMapLink: '',
      description: '',
      images: [],
      operatingTimeEnabled: true,
      operatingTimeStart: undefined,
      operatingTimeEnd: undefined,
      priceEnabled: true,
      price: '',
      amenitiesEnabled: true,
      amenities: [],
      contactPhoneEnabled: true,
      contactPhone: ''
    },
    mode: 'onBlur'
  })

  const operatingTimeEnabled = watch('operatingTimeEnabled')
  const priceEnabled = watch('priceEnabled')
  const amenitiesEnabled = watch('amenitiesEnabled')
  const contactPhoneEnabled = watch('contactPhoneEnabled')

  const { displayError } = useDisplayApiError(setError)

  useEffect(() => {
    const defaultStart = new Date()

    defaultStart.setHours(8, 0, 0, 0)
    const defaultEnd = new Date()

    defaultEnd.setHours(17, 0, 0, 0)

    reset(prev => ({
      ...prev,
      operatingTimeStart: prev.operatingTimeStart || defaultStart,
      operatingTimeEnd: prev.operatingTimeEnd || defaultEnd
    }))
  }, [reset])

  useEffect(() => {
    const detail = accommodationRes?.data as any

    if (detail) {
      let startTime: Date | undefined = undefined
      let endTime: Date | undefined = undefined

      if (detail.operatingTime) {
        const [startStr, endStr] = detail.operatingTime.split(' - ')

        const parseTime = (timeStr: string) => {
          if (!timeStr) return undefined
          const [time, ampm] = timeStr.split(' ')
          const timeParts = time.split(':').map(Number)

          let hours = timeParts[0]
          const minutes = timeParts[1]

          const date = new Date()

          if (ampm === 'PM' && hours < 12) hours += 12
          if (ampm === 'AM' && hours === 12) hours = 0
          date.setHours(hours, minutes, 0, 0)

          return date
        }

        startTime = parseTime(startStr)
        endTime = parseTime(endStr)
      }

      const defaultStart = new Date()

      defaultStart.setHours(8, 0, 0, 0)
      const defaultEnd = new Date()

      defaultEnd.setHours(17, 0, 0, 0)

      reset({
        topic: detail.topic || 'nghi-duong',
        name: detail.name ?? '',
        address: detail.address ?? '',
        googleMapLink: detail.googleMapLink ?? '',
        description: detail.description ?? '',
        images: detail.images || [],
        operatingTimeEnabled: true,
        operatingTimeStart: startTime || defaultStart,
        operatingTimeEnd: endTime || defaultEnd,
        priceEnabled: true,
        price: detail.price ?? '',
        amenitiesEnabled: true,
        amenities: detail.amenities || [],
        contactPhoneEnabled: true,
        contactPhone: detail.phoneNumber ?? ''
      })
    }
  }, [accommodationRes, reset])

  const onSubmit = async (values: FormValues) => {
    try {
      const rawFiles = (values.images || [])
        .filter((item: MediaFileItem) => item.status === 'done' && item.file)
        .map((item: MediaFileItem) => item.file)

      let formattedOperatingTime = undefined

      if (values.operatingTimeEnabled && values.operatingTimeStart && values.operatingTimeEnd) {
        const formatTime = (d: Date) => {
          const h = d.getHours()
          const m = d.getMinutes()
          const ampm = h >= 12 ? 'PM' : 'AM'
          const h12 = h % 12 || 12
          const hStr = h12 < 10 ? `0${h12}` : `${h12}`
          const mStr = m < 10 ? `0${m}` : `${m}`

          return `${hStr}:${mStr} ${ampm}`
        }

        formattedOperatingTime = `${formatTime(values.operatingTimeStart)} - ${formatTime(values.operatingTimeEnd)}`
      }

      const submitData: any = {
        name: values.name,
        address: values.address,
        description: values.description,
        phoneNumber: values.contactPhoneEnabled ? values.contactPhone : undefined,
        rawFiles: rawFiles,
        operatingTime: formattedOperatingTime,
        price: values.priceEnabled ? values.price : undefined,
        amenities: values.amenitiesEnabled ? values.amenities : [],
        status: 'active'
      }

      await updateAccommodation({
        id,
        data: submitData
      })

      showNotification({
        title: t('thanh_cong'),
        message: t('cap_nhat_thanh_cong')
      })

      router.push(ROUTES.CATEGORY.ACCOMMODATION.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  const onSaveDraft = async () => {
    const values = watch()

    try {
      const rawFiles = (values.images || [])
        .filter((item: MediaFileItem) => item.status === 'done' && item.file)
        .map((item: MediaFileItem) => item.file)

      let formattedOperatingTime = undefined

      if (values.operatingTimeEnabled && values.operatingTimeStart && values.operatingTimeEnd) {
        const formatTime = (d: Date) => {
          const h = d.getHours()
          const m = d.getMinutes()
          const ampm = h >= 12 ? 'PM' : 'AM'
          const h12 = h % 12 || 12
          const hStr = h12 < 10 ? `0${h12}` : `${h12}`
          const mStr = m < 10 ? `0${m}` : `${m}`

          return `${hStr}:${mStr} ${ampm}`
        }

        formattedOperatingTime = `${formatTime(values.operatingTimeStart)} - ${formatTime(values.operatingTimeEnd)}`
      }

      const submitData: any = {
        name: values.name,
        address: values.address,
        description: values.description,
        phoneNumber: values.contactPhoneEnabled ? values.contactPhone : undefined,
        rawFiles: rawFiles,
        operatingTime: formattedOperatingTime,
        price: values.priceEnabled ? values.price : undefined,
        amenities: values.amenitiesEnabled ? values.amenities : [],
        status: 'draft'
      }

      await updateAccommodation({
        id,
        data: submitData
      })

      showNotification({
        title: t('thanh_cong'),
        message: tCommon('da_luu_nháp_thong_tin')
      })

      router.push(ROUTES.CATEGORY.ACCOMMODATION.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  return (
    <Box display='flex' flexDirection='column' gap={4} flex={1}>
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('quan_ly_danh_muc')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {t('danh_sach_dia_diem_luu_tru')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('chinh_sua_dia_diem_luu_tru')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('chinh_sua_dia_diem_luu_tru')}
      </Typography>

      <Paper className='p-6 common-paper' elevation={0} sx={{ borderRadius: '8px' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={5}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_dia_diem')}
                    required
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    placeholder={t('ten_dia_diem')}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Controller
                name='topic'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={topicOptions}
                    value={topicOptions.find(option => option.value === field.value) || null}
                    onChange={(_, newValue) => field.onChange(newValue?.value || '')}
                    getOptionLabel={option => option.label || ''}
                    renderInput={params => (
                      <CustomTextField
                        {...params}
                        fullWidth
                        label={tCommon('chu_de')}
                        error={!!errors.topic}
                        helperText={errors.topic?.message}
                        placeholder={tCommon('chon_chu_de')}
                      />
                    )}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='address'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    required
                    label={t('dia_chi')}
                    placeholder={t('dia_chi')}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='googleMapLink'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    required
                    label={tCommon('link_dia_diem')}
                    placeholder={tCommon('nhap_link_dia_diem')}
                    error={!!errors.googleMapLink}
                    helperText={errors.googleMapLink?.message}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='images'
                control={control}
                render={({ field }) => (
                  <Box>
                    <MediaUpload
                      label={
                        <Typography
                          component='span'
                          variant='inherit'
                          sx={{
                            fontWeight: 500,
                            color: errors.images ? '#EA5455' : 'text.primary'
                          }}
                        >
                          {`${tCommon('tai_len_phuong_tien')} *`}
                        </Typography>
                      }
                      value={field.value}
                      onChange={items => field.onChange(items)}
                    />
                    {errors.images && (
                      <Typography
                        variant='caption'
                        sx={{
                          ml: 4,
                          mt: 1,
                          display: 'block',
                          color: '#EA5455'
                        }}
                      >
                        {errors.images.message as string}
                      </Typography>
                    )}
                  </Box>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <Box>
                    <Editor
                      value={field.value || ''}
                      onChange={field.onChange}
                      label={`${tCommon('mo_ta_chi_tiet')} *`}
                      minHeight={150}
                      disabled={isFetching}
                    />
                    {errors.description && (
                      <Typography
                        variant='caption'
                        sx={{
                          mt: 1,
                          display: 'block',
                          color: '#EA5455'
                        }}
                      >
                        {errors.description.message as string}
                      </Typography>
                    )}
                  </Box>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1 }}>
                {tCommon('thoi_gian_hoat_dong')}
              </Typography>
              <Box display='flex' alignItems='flex-start' gap={2}>
                <Box sx={{ flex: 1 }}>
                  <Controller
                    name='operatingTimeStart'
                    control={control}
                    render={({ field }) => (
                      <AppReactDatepicker
                        selected={field.value}
                        onChange={date => field.onChange(date)}
                        showTimeSelect
                        showTimeSelectOnly
                        timeIntervals={15}
                        timeCaption='Thời gian'
                        dateFormat='h:mm aa'
                        disabled={!operatingTimeEnabled || isFetching}
                        placeholderText='Ví dụ: 08:00 AM'
                        customInput={<CustomTextField {...field} fullWidth />}
                      />
                    )}
                  />
                </Box>
                <Typography sx={{ mt: 2 }}>-</Typography>
                <Box sx={{ flex: 1 }}>
                  <Controller
                    name='operatingTimeEnd'
                    control={control}
                    render={({ field }) => (
                      <AppReactDatepicker
                        selected={field.value}
                        onChange={date => field.onChange(date)}
                        showTimeSelect
                        showTimeSelectOnly
                        timeIntervals={15}
                        timeCaption='Thời gian'
                        dateFormat='h:mm aa'
                        disabled={!operatingTimeEnabled || isFetching}
                        placeholderText='Ví dụ: 05:00 PM'
                        customInput={<CustomTextField {...field} fullWidth />}
                      />
                    )}
                  />
                </Box>
                <Controller
                  name='operatingTimeEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} />
                  )}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='price'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={tCommon('gia_ve_bang_gia')}
                      disabled={!priceEnabled || isFetching}
                      placeholder={tCommon('nhap_gia_ve_bang_gia')}
                    />
                  )}
                />
                <Controller
                  name='priceEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} sx={{ mt: 5 }} />
                  )}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='amenities'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      multiple
                      options={amenityOptions}
                      value={value || []}
                      disabled={!amenitiesEnabled || isFetching}
                      onChange={(_, newValue) => onChange(newValue)}
                      fullWidth
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          label={tCommon('tien_ich')}
                          placeholder={tCommon('chon_tien_ich')}
                        />
                      )}
                      renderTags={(tagValue, getTagProps) =>
                        tagValue.map((option, index) => (
                          <Chip label={option} {...getTagProps({ index })} key={option} size='small' />
                        ))
                      }
                    />
                  )}
                />
                <Controller
                  name='amenitiesEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} sx={{ mt: 5 }} />
                  )}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='contactPhone'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={tCommon('sdt_lien_he')}
                      disabled={!contactPhoneEnabled || isFetching}
                      placeholder={tCommon('nhap_so_dien_thoai')}
                    />
                  )}
                />
                <Controller
                  name='contactPhoneEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} sx={{ mt: 5 }} />
                  )}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display='flex' justifyContent='space-between' alignItems='center' mt={4}>
                <Box display='flex' gap={2}>
                  <Button
                    type='submit'
                    variant='contained'
                    sx={{ bgcolor: '#7367F0', '&:hover': { bgcolor: '#665dd8' } }}
                    loading={isUpdating}
                    disabled={isSubmitting}
                  >
                    {t('cap_nhat')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='primary'
                    sx={{ bgcolor: '#E7E6FF', color: '#7367F0', borderColor: 'transparent' }}
                    disabled={isSubmitting}
                  >
                    {tCommon('xem_truoc')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='secondary'
                    sx={{ bgcolor: '#F1F1F2', color: '#808390', borderColor: 'transparent' }}
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                  >
                    {tCommon('huy')}
                  </Button>
                </Box>
                <Button
                  variant='outlined'
                  color='primary'
                  sx={{ bgcolor: '#E7E6FF', color: '#7367F0', borderColor: 'transparent' }}
                  onClick={onSaveDraft}
                  loading={isUpdating}
                  disabled={isSubmitting}
                >
                  {tCommon('luu_nhap')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}
