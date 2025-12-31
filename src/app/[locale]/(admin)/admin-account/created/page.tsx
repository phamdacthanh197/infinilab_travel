'use client'

import { useMemo, useState } from 'react'

import { Box, Button, Grid, IconButton, InputAdornment, MenuItem, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'

import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateAdminAccount } from '@/hooks/admin-account/admin-account'
import { Link as NextLink, useRouter } from '@/i18n/navigation'

import { ROUTES } from '@/constants/routes'

const createFormSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, { message: t('vui_long_nhap_ho_ten') }),
    email: z.string().min(1, { message: t('vui_long_nhap_email') }).email({ message: t('email_khong_hop_le') }),
    phoneNumber: z.string().min(1, { message: t('vui_long_nhap_sdt') }),
    password: z.string().min(1, { message: t('vui_long_nhap_mat_khau') }),
    role: z.enum(['admin', 'user'])
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('admin_account')
  const { mutateAsync: create, isPending } = useCreateAdminAccount()
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      role: 'user'
    },
    mode: 'onBlur',
  })

  const { displayError } = useDisplayApiError(setError)

  const onSubmit = async (data: FormValues) => {
    try {
      await create(data)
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
          {t('them_moi')}
        </Typography>
      </Box>

      <Typography variant="h5" fontWeight={700}>
        {t('them_moi')}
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
                    disabled={isPending}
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
                    disabled={isPending}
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
                    disabled={isPending}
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
                    label={t('mat_khau') ?? 'Password'}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    disabled={isPending}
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
                    disabled={isPending}
                  >
                    <MenuItem value="admin">Admin</MenuItem>
                    <MenuItem value="user">User</MenuItem>
                  </CustomTextField>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button variant="contained" type="submit" disabled={isPending}>
                  {t('luu')}
                </Button>
                <Button component={NextLink} href={ROUTES.ADMIN_ACCOUNTS.LIST} variant="tonal" disabled={isPending}>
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
