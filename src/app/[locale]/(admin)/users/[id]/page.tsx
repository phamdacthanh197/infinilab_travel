'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'

import { useDisplayApiError } from '@/hooks/common/error'
import { useUser } from '@/hooks/user/user'
import { Link as NextLink } from '@/i18n/navigation'

import { ROUTES } from '@/constants/routes'


const createFormSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, { message: t('vui_long_nhap_ho_ten') }),
    email: z.string().min(1, { message: t('vui_long_nhap_email') }).email({ message: t('email_khong_hop_le') }),
    phoneNumber: z.string().min(1, { message: t('vui_long_nhap_sdt') }),
    status: z.string()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('users')
  const params = useParams()
  const id = params?.id as string

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const { data: userRes, isFetching, isError, error } = useUser(id)

  const {
    control,
    setError,
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      status: ''
    },
    mode: 'onBlur'
  })

  const { displayError } = useDisplayApiError(setError)

  useEffect(() => {
    if (userRes?.data) {
      const detail = userRes.data

      reset({
        fullName: detail.fullName,
        email: detail.email,
        phoneNumber: detail.phoneNumber,
        status: detail.status === 'active' ? t('hoat_dong') : t('da_khoa')
      })
    }
  }, [userRes, reset, t])

  useEffect(() => {
    if (isError) {
      displayError(error)
    }
  }, [isError, error, displayError])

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
          {t('danh_sach_nguoi_dung')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {t('chi_tiet_nguoi_dung')}
        </Typography>
      </Box>

      <Typography variant="h5" fontWeight={700}>
        {t('chi_tiet_nguoi_dung')}
      </Typography>

      <Paper className="p-6 common-paper" elevation={0}>
        <form>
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
                    disabled={isFetching}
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
                    disabled={isFetching}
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
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button component={NextLink} href={ROUTES.USER_MANAGEMENT.LIST} variant="tonal">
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
