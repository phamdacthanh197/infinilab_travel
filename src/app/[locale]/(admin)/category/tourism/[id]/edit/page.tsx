'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, MenuItem, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import ImageUploadField from '@/components/share/ImageUploadField'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import {
  useTouristDestination,
  useUpdateTouristDestination,
} from '@/hooks/category/tourism/tourist-destination'
import { useUpload } from '@/hooks/upload'
import { useRouter } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'
import { ROUTES } from '@/constants/routes'
import { initialMockData } from '@/lib/mock/tourist-destination.mock'

const createFormSchema = (t: any) =>
  z.object({
    topic: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
    name: z.string().min(1, { message: t('vui_long_nhap_ten_dia_diem') }),
    address: z.string().optional(),
    province: z.string().optional(),
    ward: z.string().optional(),
    image: z.union([z.instanceof(File), z.string()]).optional(),
    description: z.string().optional(),
    fairyTale: z.string().optional(),
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const topicOptions = [
  { value: 'nghi-duong', label: 'Nghỉ dưỡng' },
  { value: 'tham-quan', label: 'Tham quan' },
  { value: 'van-hoa', label: 'Văn hóa' },
]

export default function Page() {
  const t = useTranslations('touristDestinations')
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const { showNotification } = useAppActions()
  const { mutateAsync: updateDestination } = useUpdateTouristDestination()
  const { mutateAsync: uploadImage } = useUpload()
  const { data: destinationRes, isFetching } = useTouristDestination(id)

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const provinceOptions = useMemo(() => {
    const uniqueProvinces = Array.from(new Set(initialMockData.map(item => item.province).filter(Boolean)))


    return uniqueProvinces.map(prov => ({ value: prov, label: prov }))
  }, [])

  const wardOptions = useMemo(() => {
    const uniqueWards = Array.from(new Set(initialMockData.map(item => item.ward).filter(Boolean)))


    return uniqueWards.map(ward => ({ value: ward, label: ward }))
  }, [])

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: 'nghi-duong',
      name: '',
      address: '',
      description: '',
      fairyTale: '',
      image: '',
    },
    mode: 'onBlur',
  })

  const { displayError } = useDisplayApiError(setError)

  // hydrate data
  useEffect(() => {
    const detail = destinationRes?.data

    if (detail) {
      reset({
        topic: 'nghi-duong',
        name: detail.name ?? '',
        address: detail.address ?? '',
        province: detail.province ?? '',
        ward: detail.ward ?? '',
        description: detail.description ?? '',
        fairyTale: detail.fairyTale ?? '',
        image: detail.images?.[0] ?? '',
      })
    }
  }, [destinationRes, reset])

  const onSubmit = async (values: FormValues) => {
    try {
      const submitData: any = {
        name: values.name,
        address: values.address,
        province: values.province,
        ward: values.ward,
        description: values.description,
        fairyTale: values.fairyTale,
      }

      // Upload image nếu là File
      if (values.image instanceof File) {
        submitData.images = [await uploadImage(values.image)]
      } else if (typeof values.image === 'string' && values.image) {
        submitData.images = [values.image]
      } else {
        submitData.images = []
      }

      await updateDestination({
        id,
        data: submitData,
      })

      showNotification({
        title: t('thanh_cong'),
        message: t('cap_nhat_thanh_cong'),
      })

      router.push(ROUTES.CATEGORY.TOURISM.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  return (
    <Box display="flex" flexDirection="column" gap={4} flex={1}>

      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {t('quan_ly_dia_diem_du_lich')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('dia_diem_du_lich')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {t('chinh_sua_dia_diem')}
        </Typography>
      </Box>
      <Typography variant="h5" fontWeight={700}>
        {t('chinh_sua_dia_diem')}
      </Typography>

      <Paper className="p-6 common-paper" elevation={0}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="topic"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    select
                    label="Chủ đề"
                    error={!!errors.topic}
                    helperText={errors.topic?.message}
                    disabled={isFetching}
                  >
                    {topicOptions.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <Controller
                name="name"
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

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('dia_chi')}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    placeholder={t('dia_chi')}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="ward"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    select
                    fullWidth
                    label="Xã/Phường"
                    error={!!errors.ward}
                    helperText={errors.ward?.message}
                    placeholder="Chọn Xã/Phường"
                    disabled={isFetching}
                  >
                    {/* Render Mock Data */}
                    {wardOptions.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="province"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    select
                    fullWidth
                    label="Tỉnh/Thành phố"
                    error={!!errors.province}
                    helperText={errors.province?.message}
                    placeholder="Chọn Tỉnh/TP"
                    disabled={isFetching}
                  >
                    {/* Render Mock Data */}
                    {provinceOptions.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                )}
              />
            </Grid>



            <Grid size={{ xs: 12 }}>
              <Controller
                name="image"
                control={control}
                render={({ field }) => (
                  <ImageUploadField
                    label="Hình ảnh"
                    value={field.value}
                    onChange={(file: File | string | null) => {
                      if (file instanceof File) {
                        const validTypes = ['image/jpeg', 'image/png', 'image/webp']

                        if (!validTypes.includes(file.type)) {
                          setError('image', {
                            type: 'validate',
                            message: 'Định dạng ảnh không hợp lệ. Chỉ hỗ trợ jpg, png, webp',
                          })

                          return
                        }

                        clearErrors('image')
                      }

                      field.onChange(file ?? '')
                    }}
                    onError={errorMessage => setError('image', { type: 'validate', message: errorMessage })}
                    error={errors.image?.message?.toString()}
                    required={false}
                    imageType="thumbnail"
                    maxSizeMB={5}
                    accept="image/jpeg,image/png,image/webp"
                    id="tourist-image-upload-update"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Editor
                    value={field.value || ''}
                    onChange={field.onChange}
                    label={t('mo_ta')}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    placeholder={t('mo_ta')}
                    disabled={isFetching}
                    minHeight={200}
                    variant="outlined"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="fairyTale"
                control={control}
                render={({ field }) => (
                  <Editor
                    value={field.value || ''}
                    onChange={field.onChange}
                    label={t('cau_chuyen_co_tich')}
                    error={!!errors.fairyTale}
                    helperText={errors.fairyTale?.message}
                    placeholder={t('cau_chuyen_co_tich')}
                    disabled={isFetching}
                    minHeight={200}
                    variant="outlined"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2}>
                <Button
                  type="submit"
                  variant="contained"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                >
                  {t('sua')}
                </Button>
                <Button
                  variant="tonal"
                  color="secondary"
                  onClick={() => router.back()}
                  disabled={isSubmitting}
                >
                  {t('huy_bo')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}
