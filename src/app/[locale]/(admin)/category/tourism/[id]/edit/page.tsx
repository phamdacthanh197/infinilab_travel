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
import { useTouristDestination, useUpdateTouristDestination } from '@/hooks/category/tourism/tourist-destination'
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

    // Các trường mới với Switch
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
  const t = useTranslations('touristDestinations')
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const { showNotification } = useAppActions()
  const { data: destinationRes, isFetching } = useTouristDestination(id)
  const { mutateAsync: updateDestination, isPending: isUpdating } = useUpdateTouristDestination()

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
      operatingTimeStart: new Date(new Date().setHours(8, 0, 0, 0)),
      operatingTimeEnd: new Date(new Date().setHours(17, 0, 0, 0)),
      priceEnabled: true,
      price: '',
      amenitiesEnabled: true,
      amenities: [],
      contactPhoneEnabled: true,
      contactPhone: ''
    },
    mode: 'onBlur'
  })

  const { displayError } = useDisplayApiError(setError)

  // Hydrate data from API
  useEffect(() => {
    const detail = destinationRes?.data

    if (detail) {
      // Parse operating time string back to Dates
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

      // Convert existing URLs to MediaFileItem
      const existingImages: MediaFileItem[] = (detail.images || []).map((url: string, index: number) => ({
        id: `existing_${index}_${url}`,
        file: { name: url.split('/').pop() || 'image.jpg', size: 0, type: 'image/jpeg' } as any,
        raw: {} as any,
        preview: url,
        status: 'done',
        error: null,
        progress: 100,
        starred: index === 0
      }))

      reset({
        topic: detail.topic || '',
        name: detail.name || '',
        address: detail.address || '',
        googleMapLink: detail.googleMapLink || '',
        description: detail.description || '',
        images: existingImages,
        operatingTimeEnabled: !!detail.operatingTime,
        operatingTimeStart: startTime || new Date(new Date().setHours(8, 0, 0, 0)),
        operatingTimeEnd: endTime || new Date(new Date().setHours(17, 0, 0, 0)),
        priceEnabled: !!detail.price,
        price: detail.price || '',
        amenitiesEnabled: !!(detail.amenities && detail.amenities.length > 0),
        amenities: detail.amenities || [],
        contactPhoneEnabled: !!detail.contactPhone,
        contactPhone: detail.contactPhone || ''
      })
    }
  }, [destinationRes, reset])

  // Watch switches
  const operatingTimeEnabled = watch('operatingTimeEnabled')
  const priceEnabled = watch('priceEnabled')
  const amenitiesEnabled = watch('amenitiesEnabled')
  const contactPhoneEnabled = watch('contactPhoneEnabled')

  const prepareSubmitData = (values: FormValues) => {
    // Logic split new files and existing URLs
    const rawFiles = (values.images || [])
      .filter((item: MediaFileItem) => item.status === 'done' && item.file && !item.id.startsWith('existing_'))
      .map((item: MediaFileItem) => item.file)

    const existingImages = (values.images || [])
      .filter((item: MediaFileItem) => item.id.startsWith('existing_'))
      .map((item: MediaFileItem) => item.preview) as string[]

    // Format operating time if enabled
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

    return {
      ...values,
      rawFiles: rawFiles,
      images: existingImages,
      operatingTime: formattedOperatingTime,
      price: values.priceEnabled ? values.price : undefined,
      amenities: values.amenitiesEnabled ? values.amenities : [],
      contactPhone: values.contactPhoneEnabled ? values.contactPhone : undefined
    }
  }

  const onSaveDraft = async () => {
    const values = watch()

    try {
      const submitData = prepareSubmitData(values)

      await updateDestination({
        id,
        data: { ...submitData, status: 'draft' } as any
      })

      showNotification({
        title: t('thanh_cong'),
        message: t('da_luu_nháp_thong_tin')
      })

      router.push(ROUTES.CATEGORY.TOURISM.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  const onSubmit = async (values: FormValues) => {
    try {
      const submitData = prepareSubmitData(values)

      await updateDestination({
        id,
        data: submitData as any
      })

      showNotification({
        title: t('thanh_cong'),
        message: t('cap_nhat_thanh_cong')
      })

      router.push(ROUTES.CATEGORY.TOURISM.LIST)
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
          {t('dia_diem_du_lich')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('sua')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('chinh_sua_dia_diem')}
      </Typography>

      <Paper className='p-6 common-paper' elevation={0} sx={{ borderRadius: '8px' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={5}>
            {/* Tên lưu trú & Chủ đề */}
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
                    placeholder={t('nhap_ten_dia_diem')}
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
                    disabled={isFetching}
                    renderInput={params => (
                      <CustomTextField
                        {...params}
                        fullWidth
                        label={t('chu_de')}
                        error={!!errors.topic}
                        helperText={errors.topic?.message}
                        placeholder={t('chon_chu_de')}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Địa chỉ */}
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
                    placeholder={t('nhap_dia_chi')}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            {/* Link địa điểm */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name='googleMapLink'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    required
                    label={t('link_dia_diem')}
                    placeholder={t('nhap_link_dia_diem')}
                    error={!!errors.googleMapLink}
                    helperText={errors.googleMapLink?.message}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            {/* Tải lên phương tiện */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name='images'
                control={control}
                render={({ field }) => (
                  <Box>
                    <MediaUpload
                      label={
                        <Typography
                          variant='inherit'
                          sx={{
                            fontWeight: 500,
                            color: errors.images ? '#EA5455' : 'text.primary'
                          }}
                        >
                          {`${t('tai_len_phuong_tien')} *`}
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

            {/* Mô tả chi tiết */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <Box>
                    <Editor
                      value={field.value || ''}
                      onChange={field.onChange}
                      label={`${t('mo_ta_chi_tiet')} *`}
                      minHeight={150}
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

            {/* Thời gian hoạt động */}
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1 }}>
                {t('thoi_gian_hoat_dong')}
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
                        customInput={
                          <CustomTextField
                            {...field}
                            fullWidth
                            error={!!errors.operatingTimeStart}
                            helperText={errors.operatingTimeStart?.message}
                          />
                        }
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
                        customInput={
                          <CustomTextField
                            {...field}
                            fullWidth
                            error={!!errors.operatingTimeEnd}
                            helperText={errors.operatingTimeEnd?.message}
                          />
                        }
                      />
                    )}
                  />
                </Box>
                <Controller
                  name='operatingTimeEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} disabled={isFetching} />
                  )}
                />
              </Box>
            </Grid>

            {/* Giá vé/ bảng giá */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='price'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('gia_ve_bang_gia')}
                      disabled={!priceEnabled || isFetching}
                      placeholder={t('nhap_gia_ve_bang_gia')}
                    />
                  )}
                />
                <Controller
                  name='priceEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch
                      checked={value}
                      onChange={e => onChange(e.target.checked)}
                      sx={{ mt: 5 }}
                      disabled={isFetching}
                    />
                  )}
                />
              </Box>
            </Grid>

            {/* Tiện ích */}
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
                        <CustomTextField {...params} label={t('tien_ich')} placeholder={t('chon_tien_ich')} />
                      )}
                      renderTags={(tagValue, getTagProps) =>
                        tagValue.map((option, index) => (
                          <Chip label={option} {...getTagProps({ index })} key={index} size='small' />
                        ))
                      }
                    />
                  )}
                />
                <Controller
                  name='amenitiesEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch
                      checked={value}
                      onChange={e => onChange(e.target.checked)}
                      sx={{ mt: 5 }}
                      disabled={isFetching}
                    />
                  )}
                />
              </Box>
            </Grid>

            {/* SĐT liên hệ */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='contactPhone'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('sdt_lien_he')}
                      disabled={!contactPhoneEnabled || isFetching}
                      placeholder={t('nhap_so_dien_thoai')}
                    />
                  )}
                />
                <Controller
                  name='contactPhoneEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch
                      checked={value}
                      onChange={e => onChange(e.target.checked)}
                      sx={{ mt: 5 }}
                      disabled={isFetching}
                    />
                  )}
                />
              </Box>
            </Grid>

            {/* Footer Buttons */}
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
                    {t('xem_truoc')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='secondary'
                    sx={{ bgcolor: '#F1F1F2', color: '#808390', borderColor: 'transparent' }}
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                  >
                    {t('huy')}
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
                  {t('luu_nhap')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}
