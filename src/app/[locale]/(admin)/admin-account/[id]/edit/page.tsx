'use client'

import { useEffect, useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, IconButton, InputAdornment, MenuItem, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'

import { useDisplayApiError } from '@/hooks/common/error'
import { useAdminAccount, useUpdateAdminAccount } from '@/hooks/admin-account/admin-account'
import { Link as NextLink, useRouter } from '@/i18n/navigation'

import { ROUTES } from '@/constants/routes'

const createFormSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, { message: t('vui_long_nhap_ho_ten') }),
    email: z.string().min(1, { message: t('vui_long_nhap_email') }).email({ message: t('email_khong_hop_le') }),
    phoneNumber: z.string().min(1, { message: t('vui_long_nhap_sdt') }),
    password: z.string().optional(),
    role: z.enum(['admin', 'user'])
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('admin_account')
  const params = useParams()
  const id = params?.id as string
  const router = useRouter()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const { data: adminAccountRes, isFetching } = useAdminAccount(id)
  const { mutateAsync: update, isPending: isUpdating } = useUpdateAdminAccount()

  const [showPassword, setShowPassword] = useState(false)

  const {
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      role: 'user'
    }
  })

  const { displayError } = useDisplayApiError(setError)

  useEffect(() => {
    if (adminAccountRes?.data) {
      const detail = adminAccountRes.data

      reset({
        fullName: detail.fullName,
        email: detail.email,
        phoneNumber: detail.phoneNumber,
        role: detail.role,
        password: detail.password || ''
      })
    }
  }, [adminAccountRes, reset])

  const onSubmit = async (data: FormValues) => {
    try {
      await update({ id, data })
      router.push(ROUTES.ADMIN_ACCOUNTS.LIST)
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
          {t('danh_sach_tai_khoan')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {t('chi_tiet_tai_khoan')}
        </Typography>
      </Box>

      <Typography variant="h5" fontWeight={700}>
        {t('chi_tiet_tai_khoan')}
      </Typography>

      <Paper className="p-6 common-paper" elevation={0}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12 }}>
              <Controller
                name="fullName"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ho_ten')}
                    error={!!errors.fullName}
                    helperText={errors.fullName?.message}
                    disabled={isFetching || isUpdating}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('email')}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    disabled={isFetching || isUpdating}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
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
                    disabled={isFetching || isUpdating}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    type={showPassword ? 'text' : 'password'}
                    label={`${t('mat_khau') ?? 'Password'} (${t('khong_bat_buoc') ?? 'Optional'})`}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    disabled={isFetching || isUpdating}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              edge="end"
                              onClick={() => setShowPassword(!showPassword)}
                              onMouseDown={e => e.preventDefault()}
                            >
                              <i className={showPassword ? 'tabler-eye-off' : 'tabler-eye'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    select
                    fullWidth
                    label={t('vai_tro')}
                    id='select-role'
                    {...field}
                    error={!!errors.role}
                    helperText={errors.role?.message}
                    disabled={isFetching || isUpdating}
                  >
                    <MenuItem value="admin">Admin</MenuItem>
                    <MenuItem value="user">User</MenuItem>
                  </CustomTextField>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button variant="contained" type="submit" disabled={isFetching || isUpdating}>
                  {t('luu')}
                </Button>
                <Button component={NextLink} href={ROUTES.ADMIN_ACCOUNTS.LIST} variant="tonal" disabled={isFetching || isUpdating}>
                  {t('tro_lai') ?? 'Back'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}
