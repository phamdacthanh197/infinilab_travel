'use client'

import { useMemo } from 'react'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateFaq } from '@/hooks/faq/faq'
import { useRouter } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'

const createFormSchema = (t: any) =>
  z.object({
    question: z.string().min(1, { message: t('vui_long_nhap_cau_hoi') }),
    answer: z.string().min(1, { message: t('vui_long_nhap_giai_dap') }),
    order: z.number().optional(),
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('faq')
  const router = useRouter()
  const { showNotification } = useAppActions()
  const { mutateAsync: createFaq } = useCreateFaq()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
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

  const onSubmit = async (values: FormValues) => {
    try {
      const submitData: any = {
        question: values.question,
        answer: values.answer,
        order: values.order,
      }

      await createFaq(submitData)

      showNotification({
        title: t('thanh_cong'),
        message: t('tao_moi_thanh_cong'),
      })

      router.push('/faq')
    } catch (error) {
      displayError(error)
    }
  }

  return (
    <Box display="flex" flexDirection="column" gap={4} flex={1}>
      <Typography variant="h5" fontWeight={700}>
        {t('them_moi')}
      </Typography>

      <Paper className="p-6 common-paper" elevation={0}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
                    required
                    error={!!errors.question}
                    helperText={errors.question?.message}
                    placeholder={t('cau_hoi')}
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
                    placeholder={t('thu_tu')}
                    value={field.value || ''}
                    onChange={e => {
                      const value = e.target.value

                      field.onChange(value === '' ? undefined : parseInt(value, 10))
                    }}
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

