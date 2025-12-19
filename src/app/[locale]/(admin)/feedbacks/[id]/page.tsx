/* eslint-disable newline-before-return */
'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, MenuItem, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'
import ImageUploadField from '@/components/share/ImageUploadField'



import { ROUTES } from '@/constants/routes'
import { useDisplayApiError } from '@/hooks/common/error'
import { useFeedback } from '@/hooks/feedback/feedback'
import { Link as NextLink } from '@/i18n/navigation'

const createFormSchema = (t: any) =>
    z.object({
        fullName: z.string().min(1, { message: t('vui_long_nhap_ho_ten') }),
        email: z.string().optional(),
        phoneNumber: z.string().optional(),
        type: z.string().optional(),
        locationType: z.string().optional(),
        locationName: z.string().optional(),
        coverImage: z.union([z.instanceof(File), z.string()]).optional(),
        content: z.string().optional(),
    })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const feedbackTypeOptions = [
    { value: 'gop-y', label: 'Góp ý' },
    { value: 'he-thong', label: 'Hệ thống' },
    { value: 'tai-khoan', label: 'Tài khoản' },
    { value: 'ky-thuat', label: 'Kỹ thuật' },
    { value: 'du-lich', label: 'Trải nghiệm du lịch' },
    { value: 'khac', label: 'Khác' },
]

const locationTypeOptions = [
    { value: 'diem-du-lich', label: 'Điểm du lịch' },
    { value: 'luu-tru', label: 'Lưu trú' },
    { value: 'nha-hang', label: 'Nhà hàng' },
    { value: 'ocop', label: 'Sản phẩm OCOP' },
    { value: 'khac', label: 'Khác' },
]

export default function Page() {
    const t = useTranslations('feedbacks')
    const params = useParams()
    const id = params?.id as string

    const { data: feedbackRes, isFetching, isError, error } = useFeedback(id)

    const formSchema = useMemo(() => createFormSchema(t), [t])

    const {
        control,
        formState: { errors },
        setError,
        clearErrors,
        reset,
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phoneNumber: '',
            type: '',
            locationType: '',
            locationName: '',
            content: '',
        },
        mode: 'onBlur',
    })

    const { displayError } = useDisplayApiError(setError)

    useEffect(() => {
        const detail = feedbackRes?.data

        if (detail) {
            reset({
                fullName: detail.fullName ?? '',
                email: detail.email ?? '',
                phoneNumber: detail.phoneNumber ?? '',
                type: detail.type ?? '',
                locationType: detail.locationType ?? '',
                locationName: detail.locationName ?? '',
                content: detail.content ?? '',
            })
        }
    }, [feedbackRes, reset])

    useEffect(() => {
        if (isError) {
            displayError(error)
        }
    }, [isError, error, displayError])

    return (
        <Box display="flex" flexDirection="column" gap={4} flex={1}>
            <Typography variant="h5" fontWeight={700}>
                {t('chi_tiet_gop_y')}
            </Typography>

            <Paper className="p-6 common-paper" elevation={0}>
                <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 6 }}>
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
                                    disabled
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 3 }}>
                        <Controller
                            name="type"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField {...field} fullWidth select label={t('loai_phan_anh')} disabled error={!!errors.type}>
                                    {feedbackTypeOptions.map(option => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 3 }}>
                        <Controller
                            name="locationType"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    select
                                    label={t('loai_dia_diem')}
                                    disabled
                                    error={!!errors.locationType}
                                >
                                    {locationTypeOptions.map(option => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <Controller
                            name="locationName"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('ten_dia_diem')}
                                    disabled
                                    error={!!errors.locationName}
                                    helperText={errors.locationName?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label="Email"
                                    disabled
                                    error={!!errors.email}
                                    helperText={errors.email?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <Controller
                            name="phoneNumber"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('so_dien_thoai')}
                                    disabled
                                    error={!!errors.phoneNumber}
                                    helperText={errors.phoneNumber?.message}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="coverImage"
                            control={control}
                            render={({ field }) => (
                                <ImageUploadField
                                    label={t('anh_bia')}
                                    value={field.value}
                                    onChange={(file: File | string | null) => {
                                        if (file instanceof File) {
                                            const validTypes = ['image/jpeg', 'image/png', 'image/webp']

                                            if (!validTypes.includes(file.type)) {
                                                setError('coverImage', {
                                                    type: 'validate',
                                                    message: 'Định dạng ảnh không hợp lệ. Chỉ hỗ trợ jpg, png, webp',
                                                })

                                                return
                                            }

                                            clearErrors('coverImage')
                                        }

                                        field.onChange(file ?? '')
                                    }}
                                    onError={errorMessage => setError('coverImage', { type: 'validate', message: errorMessage })}
                                    error={errors.coverImage?.message?.toString()}
                                    required={false}
                                    imageType="thumbnail"
                                    maxSizeMB={5}
                                    accept="image/jpeg,image/png,image/webp"
                                    id="shared-post-cover-image-upload-update"
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="content"
                            control={control}
                            render={({ field }) => (
                                <Editor
                                    value={field.value || ''}
                                    onChange={field.onChange}
                                    label={t('noi_dung')}
                                    error={!!errors.content}
                                    helperText={errors.content?.message}
                                    placeholder={t('noi_dung')}
                                    minHeight={200}
                                    variant="outlined"
                                    disabled={isFetching}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Box display="flex" gap={2} justifyContent="flex-start">
                            <Button component={NextLink} href={ROUTES.FEEDBACKS} variant="tonal">
                                {t('tro_lai')}
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    )
}

