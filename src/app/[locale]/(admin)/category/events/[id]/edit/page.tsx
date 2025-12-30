'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import {
    Box,
    Button,
    Grid,
    MenuItem,
    Paper,
    Typography,
    InputAdornment,
} from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import ImageUploadField from '@/components/share/ImageUploadField'
import Editor from '@/components/share/TextEditor/RichTextEditor'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'

import { useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useAppActions } from '@/utils/use-app-actions'
import { useEvent, useUpdateEvent } from '@/hooks/category/events/event'
import { useUpload } from '@/hooks/upload'
import { useDisplayApiError } from '@/hooks/common/error'

const createFormSchema = (t: any) =>
    z.object({
        name: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
        address: z.string().optional(),
        province: z.string().optional(),
        ward: z.string().optional(),
        startDate: z.date().nullable(),
        endDate: z.date().nullable(),
        startTime: z.date().nullable(),
        endTime: z.date().nullable(),
        sendNotification: z.boolean().default(true),
        image: z.union([z.instanceof(File), z.string()]).optional(),
        content: z.string().optional(),
    })

type FormValues = {
    name: string;
    address?: string;
    province?: string;
    ward?: string;
    startDate: Date | null;
    endDate: Date | null;
    startTime: Date | null;
    endTime: Date | null;
    sendNotification: boolean;
    image?: string | File;
    content?: string;
}

export default function Page() {
    const params = useParams()
    const id = params?.id as string

    const t = useTranslations('festivalsEvents')
    const router = useRouter()
    const { showNotification } = useAppActions()
    const { data: eventRes, isFetching } = useEvent(id)
    const { mutateAsync: updateEvent } = useUpdateEvent()
    const { mutateAsync: uploadImage } = useUpload()

    const formSchema = useMemo(() => createFormSchema(t), [t])

    const {
        control,
        handleSubmit,
        reset,
        setError,
        clearErrors,
        formState: { errors, isSubmitting },
    } = useForm<any>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            address: '',
            province: '',
            ward: '',
            startDate: null,
            endDate: null,
            startTime: null,
            endTime: null,
            sendNotification: true,
            image: '',
            content: '',
        },
        mode: 'onBlur',
    })

    const { displayError } = useDisplayApiError(setError)

    // Hydrate data
    useEffect(() => {
        const detail = eventRes?.data

        if (detail) {
            reset({
                name: detail.name ?? '',
                address: detail.address ?? '',
                province: detail.province ?? '',
                ward: detail.ward ?? '',
                startDate: detail.startDate ? new Date(detail.startDate) : null,
                endDate: detail.endDate ? new Date(detail.endDate) : null,
                startTime: detail.startTime ? new Date(detail.startTime) : null,
                endTime: detail.endTime ? new Date(detail.endTime) : null,
                sendNotification: detail.sendNotification ?? true,
                image: detail.images?.[0] ?? '',
                content: detail.description ?? '',
            })
        }
    }, [eventRes, reset])

    const onSubmit = async (values: FormValues) => {
        try {
            const submitData: any = {
                ...values,
                startDate: values.startDate?.toISOString(),
                endDate: values.endDate?.toISOString(),
                startTime: values.startTime?.toISOString(),
                endTime: values.endTime?.toISOString(),
            }

            if (values.image instanceof File) {
                submitData.images = [await uploadImage(values.image)]
            } else if (typeof values.image === 'string' && values.image) {
                submitData.images = [values.image]
            } else {
                submitData.images = []
            }

            delete submitData.image
            submitData.description = values.content
            delete submitData.content

            await updateEvent({ id, data: submitData })

            showNotification({
                title: 'Thành công',
                message: 'Cập nhật lễ hội thành công',
            })
            router.push(ROUTES.CATEGORY.EVENTS.LIST)
        } catch (error) {
            displayError(error)
        }
    }

    if (isFetching && !eventRes) {
        return <Typography>Loading...</Typography>
    }

    return (
        <Box display="flex" flexDirection="column" gap={4} flex={1}>
            {/* Breadcrumbs */}
            <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body2" color="text.secondary">
                    {t('quan_ly_tin_tuc')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    <i className="tabler-chevron-right text-xl" />
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('le_hoi_va_su_kien')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    <i className="tabler-chevron-right text-xl" />
                </Typography>
                <Typography variant="body2" fontWeight={700} color="text.primary">
                    Chi tiết
                </Typography>
            </Box>

            <Typography variant="h5" fontWeight={700}>
                Chi tiết
            </Typography>

            <Paper className="p-0 common-paper" elevation={0}>
                <Box
                    p={{ xs: 3, md: 6 }}
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                    }}
                >

                    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                        <Grid container spacing={{ xs: 3, md: 6 }}>
                            <Grid size={{ xs: 12 }}>
                                <Controller
                                    name="name"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label={t('tieu_de_le_hoi')}
                                            error={!!errors.name}
                                            helperText={errors.name?.message?.toString()}
                                            placeholder={t('tieu_de_le_hoi')}
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Address Row */}
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Controller
                                    name="address"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label={t('dia_chi')}
                                            placeholder={t('dia_chi')}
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
                                            label={t('xa_phuong')}
                                            placeholder={t('xa_phuong')}
                                        >
                                            <MenuItem value="">{t('xa_phuong')}</MenuItem>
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
                                            label={t('tinh_thanh_pho')}
                                            placeholder={t('tinh_thanh_pho')}
                                        >
                                            <MenuItem value="">{t('tinh_thanh_pho')}</MenuItem>
                                        </CustomTextField>
                                    )}
                                />
                            </Grid>

                            {/* Date and Time Row */}
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Controller
                                    name="startDate"
                                    control={control}
                                    render={({ field }) => (
                                        <AppReactDatepicker
                                            selected={field.value}
                                            onChange={field.onChange}
                                            placeholderText="dd/mm/yyyy"
                                            dateFormat="dd/MM/yyyy"
                                            customInput={
                                                <CustomTextField
                                                    fullWidth
                                                    label={t('ngay_bat_dau')}
                                                    slotProps={{
                                                        input: {
                                                            endAdornment: (
                                                                <InputAdornment position="end">
                                                                    <i className="tabler-calendar text-textSecondary" />
                                                                </InputAdornment>
                                                            ),
                                                        },
                                                    }}
                                                />
                                            }
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 4 }}>
                                <Controller
                                    name="endDate"
                                    control={control}
                                    render={({ field }) => (
                                        <AppReactDatepicker
                                            selected={field.value}
                                            onChange={field.onChange}
                                            placeholderText="dd/mm/yyyy"
                                            dateFormat="dd/MM/yyyy"
                                            customInput={
                                                <CustomTextField
                                                    fullWidth
                                                    label={t('ngay_ket_thuc')}
                                                    slotProps={{
                                                        input: {
                                                            endAdornment: (
                                                                <InputAdornment position="end">
                                                                    <i className="tabler-calendar text-textSecondary" />
                                                                </InputAdornment>
                                                            ),
                                                        },
                                                    }}
                                                />
                                            }
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 4 }}>
                                <Box display="flex" gap={4}>
                                    <Box flex={1}>
                                        <Controller
                                            name="startTime"
                                            control={control}
                                            render={({ field }) => (
                                                <AppReactDatepicker
                                                    showTimeSelect
                                                    showTimeSelectOnly
                                                    timeIntervals={15}
                                                    timeCaption="Time"
                                                    dateFormat="HH:mm"
                                                    selected={field.value}
                                                    onChange={field.onChange}
                                                    customInput={
                                                        <CustomTextField
                                                            fullWidth
                                                            label={t('gio_bat_dau')}
                                                            slotProps={{
                                                                input: {
                                                                    endAdornment: (
                                                                        <InputAdornment position="end">
                                                                            <i className="tabler-clock text-textSecondary" />
                                                                        </InputAdornment>
                                                                    ),
                                                                },
                                                            }}
                                                        />
                                                    }
                                                />
                                            )}
                                        />
                                    </Box>
                                    <Box flex={1}>
                                        <Controller
                                            name="endTime"
                                            control={control}
                                            render={({ field }) => (
                                                <AppReactDatepicker
                                                    showTimeSelect
                                                    showTimeSelectOnly
                                                    timeIntervals={15}
                                                    timeCaption="Time"
                                                    dateFormat="HH:mm"
                                                    selected={field.value}
                                                    onChange={field.onChange}
                                                    customInput={
                                                        <CustomTextField
                                                            fullWidth
                                                            label={t('gio_ket_thuc')}
                                                            slotProps={{
                                                                input: {
                                                                    endAdornment: (
                                                                        <InputAdornment position="end">
                                                                            <i className="tabler-clock text-textSecondary" />
                                                                        </InputAdornment>
                                                                    ),
                                                                },
                                                            }}
                                                        />
                                                    }
                                                />
                                            )}
                                        />
                                    </Box>
                                </Box>
                            </Grid>

                            {/* Image Upload */}
                            <Grid size={{ xs: 12 }}>
                                <Controller
                                    name="image"
                                    control={control}
                                    render={({ field }) => (
                                        <ImageUploadField
                                            label={t('anh_bia')}
                                            value={field.value}
                                            onChange={(file: File | string | null) => {
                                                if (file instanceof File) {
                                                    const validTypes = ['image/jpeg', 'image/png', 'image/webp']

                                                    if (!validTypes.includes(file.type)) {
                                                        setError('image', {
                                                            type: 'validate',
                                                            message: 'Định dạng ảnh không hợp lệ.',
                                                        })

                                                        return
                                                    }

                                                    clearErrors('image')
                                                }

                                                field.onChange(file ?? '')
                                            }}
                                            error={errors.image?.message?.toString()}
                                            imageType="thumbnail"
                                            maxSizeMB={5}
                                            id="event-image-upload-edit"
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
                                            minHeight={400}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Footer Buttons */}
                            <Grid size={{ xs: 12 }}>
                                <Box display="flex" gap={4} mt={4}>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        sx={{ minWidth: 160, backgroundColor: '#6200EE' }}
                                        loading={isSubmitting}
                                    >
                                        {t('luu')}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        sx={{ minWidth: 160, color: 'text.primary', borderColor: 'divider' }}
                                        onClick={() => router.back()}
                                    >
                                        {t('tro_lai')}
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Box>
            </Paper>
        </Box>
    )
}
