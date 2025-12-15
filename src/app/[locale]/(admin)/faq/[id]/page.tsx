'use client'

import { useEffect, useMemo } from 'react'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { useFaq } from '@/hooks/faq/faq'
import { useRouter } from '@/i18n/navigation'
import { Link as NextLink } from '@/i18n/navigation'

const createFormSchema = (t: any) =>
    z.object({
        question: z.string().optional(),
        answer: z.string().optional(),
        order: z.number().optional(),
    })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
    const t = useTranslations('faq')
    const router = useRouter()
    const params = useParams()
    const id = params?.id as string

    const { data: faqRes, isFetching, isError, error } = useFaq(id)

    const formSchema = useMemo(() => createFormSchema(t), [t])

    const {
        control,
        formState: { errors },
        setError,
        reset,
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            question: '',
            answer: '',
            order: undefined,
        },
        mode: 'onBlur',
    })

    const { displayError } = useDisplayApiError(setError)

    useEffect(() => {
        const detail = faqRes?.data
        if (detail) {
            reset({
                question: detail.question ?? '',
                answer: detail.answer ?? '',
                order: detail.order ?? undefined,
            })
        }
    }, [faqRes, reset])

    useEffect(() => {
        if (isError) {
            displayError(error)
        }
    }, [isError, error, displayError])

    return (
        <Box display="flex" flexDirection="column" gap={4} flex={1}>
            <Typography variant="h5" fontWeight={700}>
                {t('chi_tiet_faq')}
            </Typography>

            <Paper className="p-6 common-paper" elevation={0}>
                <Grid container spacing={4}>
                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="question"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={t('cau_hoi')}
                                    error={!!errors.question}
                                    helperText={errors.question?.message}
                                    disabled
                                    multiline
                                    rows={3}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="answer"
                            control={control}
                            render={({ field }) => (
                                <Editor
                                    value={field.value || ''}
                                    onChange={field.onChange}
                                    label={t('giai_dap')}
                                    error={!!errors.answer}
                                    helperText={errors.answer?.message}
                                    placeholder={t('giai_dap')}
                                    disabled={isFetching}
                                    minHeight={200}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <Controller
                            name="order"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type="number"
                                    label={t('thu_tu')}
                                    error={!!errors.order}
                                    helperText={errors.order?.message}
                                    disabled
                                    value={field.value || ''}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Box display="flex" gap={2} justifyContent="flex-start">
                            <Button component={NextLink} href="/faq" variant="tonal">
                                {t('tro_lai')}
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    )
}

