'use client'

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  Box,
  Link,
  Avatar
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs'
import { useTranslations } from 'next-intl'

interface ImportExcelProps {
  onImport?: (file: File) => void
}

const ImportExcelDialog = ({ open, onClose, payload }: DialogProps<ImportExcelProps>) => {
  const t = useTranslations('users')

  return (
    <Dialog
      open={open}
      onClose={() => onClose()}
      maxWidth='sm'
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 3,
          p: 6
        }
      }}
    >
      <DialogTitle component='div' sx={{ textAlign: 'center', pb: 0 }}>
        <Typography variant='h4' fontWeight={600} gutterBottom>
          {t('nhap_ho_so_nguoi_dung')}
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {t('mo_ta_nhap_excel')}. {t('tai_mau_tai_day')}{' '}
          <Link href='#' sx={{ color: 'primary.main', fontWeight: 600 }}>
            {t('o_day')}
          </Link>
          .
        </Typography>
        <IconButton aria-label='close' onClick={() => onClose()} sx={{ position: 'absolute', right: 16, top: 16 }}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 10, pb: 10 }}>
        <Box
          sx={{
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 2,
            p: 10,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4
          }}
        >
          <Avatar sx={{ width: 48, height: 48, bgcolor: 'action.hover', color: 'text.secondary' }}>
            <i className='tabler-upload' style={{ fontSize: '1.5rem' }} />
          </Avatar>
          <Box>
            <Typography variant='h6' fontWeight={600}>
              {t('keo_tha_tep_vao_day')}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t('hoac')}
            </Typography>
          </Box>
          <Button variant='contained' sx={{ textTransform: 'none' }}>
            {t('tai_len_tu_may_tinh')}
          </Button>
          <Typography variant='caption' color='text.disabled'>
            {t('dinh_dang_ho_so_excel', { formats: 'XLS, XLSX' })}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 6, gap: 4 }}>
        <Button
          variant='contained'
          color='primary'
          sx={{ minWidth: 120, borderRadius: 2, bgcolor: '#beaffd' }}
          disabled
        >
          {t('nhap_du_lieu')}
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

export default ImportExcelDialog
