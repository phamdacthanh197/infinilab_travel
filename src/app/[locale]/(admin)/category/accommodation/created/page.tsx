'use client'

import { useMemo } from 'react'

import { Box, Button, Grid, MenuItem, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import ImageUploadField from '@/components/share/ImageUploadField'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateAccommodation } from '@/hooks/category/accommodation/accommodation'
import { useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useUpload } from '@/hooks/upload'
import { useAppActions } from '@/utils/use-app-actions'
import { initialAccommodationMockData } from '@/lib/mock/accommodation.mock'

const createFormSchema = (t: any) =>
  z.object({
    topic: z.string().min(1, { message: t('vui_long_nhap_chu_de') }),
    name: z.string().min(1, { message: t('vui_long_nhap_ten_dia_diem') }),
    phoneNumber: z.string().min(1, { message: t('vui_long_nhap_sdt') }).regex(/^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/, { message: t('sdt_khong_hop_le') }),
    address: z.string().optional(),
    province: z.string().optional(),
    ward: z.string().optional(),
    image: z.union([z.instanceof(File), z.string()]).optional(),
    description: z.string().optional(),
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const topicOptions = [
  { value: 'nghi-duong', label: 'Nghỉ dưỡng' },
  { value: 'tham-quan', label: 'Tham quan' },
  { value: 'van-hoa', label: 'Văn hóa' },
]

export default function Page() {
  const t = useTranslations('accommodations')
  const router = useRouter()
  const { showNotification } = useAppActions()
  const { mutateAsync: createAccommodation } = useCreateAccommodation()
  const { mutateAsync: uploadImage } = useUpload()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const provinceOptions = useMemo(() => {
    const uniqueProvinces = Array.from(
      new Set(initialAccommodationMockData.map(item => item.province).filter(Boolean))
    )

    return uniqueProvinces.map(prov => ({ value: prov, label: prov }))
  }, [])

  const wardOptions = useMemo(() => {
    const uniqueWards = Array.from(new Set(initialAccommodationMockData.map(item => item.ward).filter(Boolean)))

    return uniqueWards.map(ward => ({ value: ward, label: ward }))
  }, [])

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      name: '',
      phoneNumber: '',
      address: '',
      province: '',
      ward: '',
      description: '',
      image: '',
    },
    mode: 'onBlur',
  })

  const { displayError } = useDisplayApiError(setError)

  const onSubmit = async (values: FormValues) => {
    try {
      const submitData: any = {
        name: values.name,
        phoneNumber: values.phoneNumber,
        address: values.address,
        province: values.province,
        ward: values.ward,
        description: values.description,
      }

      if (values.image instanceof File) {
        submitData.images = [await uploadImage(values.image)]
      } else if (typeof values.image === 'string' && values.image) {
        submitData.images = [values.image]
      } else {
        submitData.images = []
      }

      await createAccommodation(submitData)

      showNotification({
        title: t('thanh_cong'),
        message: t('tao_moi_thanh_cong'),
      })

      router.push(ROUTES.CATEGORY.ACCOMMODATION.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  return (
    <Box display="flex" flexDirection="column" gap={4} flex={1}>

      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {t('quan_ly_danh_muc')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('danh_sach_dia_diem_luu_tru')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {t('them_dia_diem_luu_tru')}
        </Typography>
      </Box>

      <Typography variant="h5" fontWeight={700}>
        {t('them_dia_diem_luu_tru')}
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
                    label={t('chu_de')}
                    error={!!errors.topic}
                    helperText={errors.topic?.message}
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
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="phoneNumber"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('so_dien_thoai')}
                    error={!!errors.phoneNumber}
                    helperText={errors.phoneNumber?.message}
                    placeholder="0123456789"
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
                  />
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
                    label={t('tinh_thanh')}
                    error={!!errors.province}
                    helperText={errors.province?.message}
                    placeholder={t('tinh_thanh')}
                  >
                    {provinceOptions.map(option => (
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
                name="ward"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    select
                    fullWidth
                    label={t('xa_phuong')}
                    error={!!errors.ward}
                    helperText={errors.ward?.message}
                    placeholder={t('xa_phuong')}
                  >
                    {wardOptions.map(option => (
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
                name="description"
                control={control}
                render={({ field }) => (
                  <Editor
                    value={field.value || ''}
                    onChange={field.onChange}
                    label={t('noi_dung')}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    placeholder={t('noi_dung')}
                    minHeight={200}
                    variant="outlined"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="image"
                control={control}
                render={({ field }) => (
                  <ImageUploadField
                    label={t('anh')}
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
                    id="accommodation-image-upload"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2}>
                <Button type="submit" variant="contained" loading={isSubmitting} disabled={isSubmitting}>
                  {t('luu')}
                </Button>
                <Button variant="tonal" color="secondary" onClick={() => router.back()} disabled={isSubmitting}>
                  {t('tro_lai')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}

