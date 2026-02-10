'use client'

import type { ChangeEvent } from 'react'

import { useState, useRef, useEffect } from 'react'

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Typography,
  Box,
  InputAdornment,
  Avatar,
  Divider
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'
import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { useCreateUser } from '@/hooks/user/user'
import type { UserDto, UserCreateRequestDto } from '@/lib/api/services/user/user.service'
import { useAppActions } from '@/utils/use-app-actions'
import { uploadService, StandardApiError } from '@/lib/api'

const createFormSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, t('vui_long_nhap_ho_ten')),
    email: z.string().email(t('email_khong_hop_le')).min(1, t('vui_long_nhap_email')),
    phoneNumber: z.string().min(1, t('vui_long_nhap_sdt')),
    gender: z.enum(['male', 'female']).optional(),
    birthday: z.string().optional(),
    address: z.string().optional(),
    username: z.string().min(1, 'Vui lòng nhập tên đăng nhập'),
    password: z.string().min(8, t('yeu_cau_mat_khau_1')),
    avatar: z.string().optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

interface FormProps {
  onSubmit?: (success: boolean) => void
  data?: UserDto
  isEdit?: boolean
}

const initialData: FormValues = {
  fullName: '',
  email: '',
  phoneNumber: '',
  gender: 'male',
  birthday: '',
  address: '',
  username: '',
  password: '',
  avatar: ''
}

const UserForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
  const t = useTranslations('users')
  const isEdit = payload?.isEdit ?? false
  const { showNotification } = useAppActions()

  const { mutateAsync: executeCreate } = useCreateUser()

  const getDefaultValues = (): FormValues => {
    if (payload?.data) {
      return {
        fullName: payload.data.fullName,
        email: payload.data.email,
        phoneNumber: payload.data.phoneNumber,
        gender: payload.data.gender || 'male',
        birthday: payload.data.birthday || '',
        address: payload.data.address || '',
        username: (payload.data as any).username || '',
        password: ''
      }
    }

    return initialData
  }

  const formSchema = createFormSchema(t)

  const {
    control,
    handleSubmit: hookFormSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
    mode: 'onBlur'
  })

  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (payload?.data?.avatar) {
      setPreviewSrc(payload.data.avatar)
    }
  }, [payload?.data])

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file) {
      if (file.size > 1024 * 1024) {
        showNotification({ message: 'Kích thước file không được vượt quá 1MB', severity: 'error' })

        return
      }

      try {
        setUploading(true)
        const response = await uploadService.upload(file)

        if (response.data) {
          setValue('avatar', response.data.completedUrl)
          setPreviewSrc(response.data.completedUrl)
        }
      } catch (error) {
        if (error instanceof StandardApiError) {
          showNotification({ message: error.message, severity: 'error' })
        } else {
          showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
        }
      } finally {
        setUploading(false)
      }
    }
  }

  const handleClearImage = () => {
    setPreviewSrc(null)
    setValue('avatar', '')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const onSubmit = async (data: FormValues) => {
    try {
      if (isEdit) {
        // Implement update if needed
      } else {
        await executeCreate(data as UserCreateRequestDto)
      }

      showNotification({ message: t('thanh_cong'), severity: 'success' })
      onClose()
      payload?.onSubmit?.(true)
    } catch (error) {
      showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
      payload?.onSubmit?.(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => onClose()}
      maxWidth='md'
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 3,
          p: 6
        }
      }}
      component='form'
      onSubmit={hookFormSubmit(onSubmit)}
    >
      <DialogTitle component='div' sx={{ textAlign: 'center', pb: 0 }}>
        <Typography variant='h4' fontWeight={600} gutterBottom>
          {isEdit ? 'Chỉnh sửa hồ sơ' : 'Tạo hồ sơ mới'}
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          Vui lòng nhập đầy đủ thông tin hồ sơ mới.
        </Typography>
        <IconButton aria-label='close' onClick={() => onClose()} sx={{ position: 'absolute', right: 16, top: 16 }}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 6 }}>
        <Grid container spacing={5}>
          {/* Avatar Section */}
          <Grid size={{ xs: 12 }}>
            <Box display='flex' alignItems='flex-start' gap={5}>
              <Box
                sx={{
                  width: 100,
                  height: 100,
                  bgcolor: 'action.selected',
                  borderRadius: 1,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {previewSrc ? (
                  <img src={previewSrc} alt='Avatar' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <i className='tabler-user' style={{ fontSize: '3rem' }} />
                )}
              </Box>
              <Box>
                <Typography variant='body2' fontWeight={600} sx={{ mb: 2 }}>
                  Tải ảnh{' '}
                  <Typography component='span' variant='caption' color='text.disabled'>
                    (không bắt buộc)
                  </Typography>
                </Typography>
                <Box sx={{ border: '1px dashed', borderColor: 'divider', p: 2, borderRadius: 1, mb: 2 }}>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    • Tỉ lệ 1:1, 3:4
                  </Typography>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    • Định dạng JPG, PNG
                  </Typography>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    • Kích thước tối đa 1MB
                  </Typography>
                </Box>
                <Box display='flex' gap={2}>
                  <Button variant='contained' size='small' component='label' disabled={uploading}>
                    {uploading ? 'Đang tải...' : 'Tải ảnh'}
                    <input
                      hidden
                      type='file'
                      accept='image/png, image/jpeg'
                      onChange={handleFileChange}
                      ref={fileInputRef}
                    />
                  </Button>
                  <Button
                    variant='tonal'
                    size='small'
                    color='secondary'
                    onClick={handleClearImage}
                    disabled={!previewSrc || uploading}
                  >
                    Xoá ảnh
                  </Button>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Form Fields */}
          <Grid size={{ xs: 12 }}>
            <Controller
              name='fullName'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label='Tên người dùng'
                  required
                  error={!!errors.fullName}
                  helperText={errors.fullName?.message}
                  placeholder='Tên người dùng'
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='email'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label='Email'
                  required
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  placeholder='example@email.com'
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='phoneNumber'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label='Số điện thoại'
                  required
                  error={!!errors.phoneNumber}
                  helperText={errors.phoneNumber?.message}
                  placeholder='Số điện thoại'
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='gender'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  select
                  label='Giới tính'
                  required
                  error={!!errors.gender}
                  helperText={errors.gender?.message}
                >
                  <MenuItem value='male'>Nam</MenuItem>
                  <MenuItem value='female'>Nữ</MenuItem>
                </CustomTextField>
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='birthday'
              control={control}
              render={({ field: { value, onChange } }) => (
                <AppReactDatepicker
                  selected={value ? new Date(value) : null}
                  onChange={(date: Date | null) => {
                    onChange(date ? date.toISOString().split('T')[0] : '')
                  }}
                  placeholderText='Chọn ngày sinh'
                  dateFormat='dd/MM/yyyy'
                  customInput={
                    <CustomTextField
                      fullWidth
                      label='Ngày sinh'
                      required
                      error={!!errors.birthday}
                      helperText={errors.birthday?.message}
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
                  label='Địa chỉ (không bắt buộc)'
                  error={!!errors.address}
                  helperText={errors.address?.message}
                  placeholder='Địa chỉ'
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Divider
              textAlign='left'
              sx={{
                my: 2,
                '&::before': { display: 'none' }
              }}
            >
              <Typography variant='body2' color='text.secondary' fontWeight={600}>
                Thông tin đăng nhập
              </Typography>
            </Divider>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Controller
              name='username'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label='Tên đăng nhập'
                  required
                  error={!!errors.username}
                  helperText={errors.username?.message}
                  placeholder='Tên đăng nhập'
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Controller
              name='password'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label='Mật khẩu'
                  required
                  type='password'
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  placeholder='Mật khẩu'
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position='start'>
                          <i className='tabler-lock' />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              )}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 6, gap: 4 }}>
        <Button variant='contained' type='submit' disabled={isSubmitting} sx={{ minWidth: 120, borderRadius: 2 }}>
          {isEdit ? 'Cập nhật' : 'Tạo mới'}
        </Button>
        <Button
          variant='tonal'
          onClick={() => onClose()}
          color='secondary'
          sx={{ minWidth: 120, borderRadius: 2, bgcolor: '#f1f1f2' }}
        >
          {t('huy_bo')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default UserForm
