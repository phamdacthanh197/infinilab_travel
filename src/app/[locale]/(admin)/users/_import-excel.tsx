'use client'

import { useCallback, useRef, useState } from 'react'

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  LinearProgress,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs'
import { useTranslations } from 'next-intl'
import * as XLSX from 'xlsx'

import {
  USER_EXCEL_PREVIEW_COLUMNS,
  isUserRowInvalid,
  mapUserExcelRowToDto
} from '@/types/excel-import/user-excel.types'
import type { UserExcelRowData } from '@/types/excel-import/user-excel.types'
import { userService } from '@/lib/api/services/user/user.service'

// ------- Types -------
interface ImportExcelProps {
  onImport?: () => void
}

type ImportStep = 'upload' | 'loading' | 'preview'

const MAX_PREVIEW_ROWS = 50

// ------- Component -------
const ImportExcelDialog = ({ open, onClose, payload }: DialogProps<ImportExcelProps>) => {
  const t = useTranslations('users')

  // UI state
  const [step, setStep] = useState<ImportStep>('upload')
  const [progress, setProgress] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [importing, setImporting] = useState(false)

  // Data state
  const [allRows, setAllRows] = useState<UserExcelRowData[]>([])
  const [totalRows, setTotalRows] = useState(0)
  const [fileName, setFileName] = useState('')

  // Options state
  const [optIsActive, setOptIsActive] = useState(false)
  const [optPublicToday, setOptPublicToday] = useState(false)
  const [optIsLuuNhap, setOptIsLuuNhap] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const previewRows = allRows.slice(0, MAX_PREVIEW_ROWS)
  const invalidCount = allRows.filter(isUserRowInvalid).length

  // ---- Excel parser ----
  const parseExcelFile = useCallback((file: File) => {
    setFileName(file.name)
    setStep('loading')
    setProgress(0)

    const reader = new FileReader()

    // Fake loading progress
    let prog = 0

    const interval = setInterval(() => {
      prog += Math.random() * 15 + 5

      if (prog >= 90) {
        clearInterval(interval)
        prog = 90
      }

      setProgress(Math.min(prog, 90))
    }, 120)

    reader.onload = e => {
      clearInterval(interval)
      setProgress(95)

      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]

        const jsonRows = XLSX.utils.sheet_to_json<UserExcelRowData>(worksheet, {
          defval: ''
        })

        setAllRows(jsonRows)
        setTotalRows(jsonRows.length)
        setProgress(100)

        setTimeout(() => {
          setStep('preview')
        }, 200)
      } catch {
        clearInterval(interval)
        setProgress(0)
        setStep('upload')
      }
    }

    reader.readAsArrayBuffer(file)
  }, [])

  // ---- Drop zone handlers ----
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file) parseExcelFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]

    if (file) parseExcelFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  // ---- Import handler ----
  const handleImport = async () => {
    if (allRows.length === 0) return

    setImporting(true)

    try {
      const validRows = allRows.filter(row => !isUserRowInvalid(row))
      const payloads = validRows.map(mapUserExcelRowToDto)

      // Call API: bulk import (falls back to individual creates in the service)
      await userService.importBulk(payloads)

      payload?.onImport?.()
      onClose()
    } catch {
      // silent error - production should show a toast
    } finally {
      setImporting(false)
    }
  }

  // ---- Reset ----
  const handleReset = () => {
    setStep('upload')
    setAllRows([])
    setTotalRows(0)
    setFileName('')
    setProgress(0)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  // ---- Render: Upload step ----
  const renderUploadStep = () => (
    <Box
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      sx={{
        border: '2px dashed',
        borderColor: isDragging ? 'primary.main' : 'divider',
        borderRadius: 2,
        p: 10,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        bgcolor: isDragging ? 'action.hover' : 'transparent',
        transition: 'all 0.2s',
        cursor: 'pointer'
      }}
      onClick={handleBrowseClick}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          bgcolor: 'action.hover',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <i className='tabler-upload' style={{ fontSize: '1.5rem', color: '#6B7280' }} />
      </Box>
      <Box>
        <Typography variant='h6' fontWeight={600}>
          {t('keo_tha_tep_vao_day')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {t('hoac')}
        </Typography>
      </Box>
      <Button
        variant='contained'
        sx={{ textTransform: 'none' }}
        onClick={e => {
          e.stopPropagation()
          handleBrowseClick()
        }}
      >
        {t('tai_len_tu_may_tinh')}
      </Button>
      <Typography variant='caption' color='text.disabled'>
        {t('dinh_dang_ho_so_excel', { formats: 'XLS, XLSX' })}
      </Typography>
      <input
        ref={fileInputRef}
        type='file'
        accept='.xls,.xlsx'
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </Box>
  )

  // ---- Render: Loading step ----
  const renderLoadingStep = () => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        py: 10
      }}
    >
      <LinearProgress variant='determinate' value={progress} sx={{ width: '100%', height: 8, borderRadius: 4 }} />
      <Typography variant='body2' color='text.secondary'>
        {Math.round(progress)}%
      </Typography>
      <Typography variant='body2' color='text.secondary'>
        Đang trong quá trình nhập, vui lòng đợi giây lát...
      </Typography>
    </Box>
  )

  // ---- Render: Preview step ----
  const renderPreviewStep = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Summary bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Typography variant='body2' fontWeight={600} sx={{ color: 'text.primary' }}>
          Tổng cộng: <strong>{totalRows} người dùng</strong>
          {totalRows > MAX_PREVIEW_ROWS && (
            <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 1 }}>
              (hiển thị {MAX_PREVIEW_ROWS}/{totalRows})
            </Typography>
          )}
        </Typography>
        {invalidCount > 0 && (
          <Tooltip title='Các dòng đỏ có trường thiếu hoặc không đúng định dạng'>
            <Typography variant='caption' sx={{ color: 'error.main', display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <i className='tabler-alert-triangle' />
              {invalidCount} dòng lỗi
            </Typography>
          </Tooltip>
        )}
        <FormControlLabel
          control={<Checkbox size='small' checked={optIsActive} onChange={e => setOptIsActive(e.target.checked)} />}
          label={<Typography variant='caption'>Hoạt động</Typography>}
          sx={{ ml: 'auto', mr: 0 }}
        />
        <FormControlLabel
          control={
            <Checkbox size='small' checked={optPublicToday} onChange={e => setOptPublicToday(e.target.checked)} />
          }
          label={<Typography variant='caption'>Đăng công khai ngay</Typography>}
          sx={{ mr: 0 }}
        />
        <FormControlLabel
          control={<Checkbox size='small' checked={optIsLuuNhap} onChange={e => setOptIsLuuNhap(e.target.checked)} />}
          label={<Typography variant='caption'>Lưu nháp</Typography>}
          sx={{ mr: 0 }}
        />
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        variant='outlined'
        sx={{ maxHeight: 380, borderRadius: 2, overflow: 'auto' }}
      >
        <Table stickyHeader size='small'>
          <TableHead>
            <TableRow>
              {USER_EXCEL_PREVIEW_COLUMNS.map(col => (
                <TableCell
                  key={col}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    bgcolor: '#F9FAFB',
                    whiteSpace: 'nowrap',
                    color: '#374151'
                  }}
                >
                  {col}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {previewRows.map((row, idx) => {
              const invalid = isUserRowInvalid(row)

              return (
                <TableRow
                  key={idx}
                  sx={{
                    bgcolor: invalid ? 'rgba(239,68,68,0.08)' : 'transparent',
                    '&:hover': {
                      bgcolor: invalid ? 'rgba(239,68,68,0.14)' : 'action.hover'
                    }
                  }}
                >
                  {USER_EXCEL_PREVIEW_COLUMNS.map(col => {
                    const val = row[col]
                    const isEmpty = val === null || val === undefined || String(val).trim() === ''

                    return (
                      <TableCell
                        key={col}
                        sx={{
                          fontSize: '0.75rem',
                          whiteSpace: 'nowrap',
                          maxWidth: 200,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          color: invalid && isEmpty ? 'error.main' : 'text.primary'
                        }}
                      >
                        {isEmpty ? (
                          <Typography component='span' variant='caption' color={invalid ? 'error' : 'text.disabled'}>
                            —
                          </Typography>
                        ) : (
                          String(val)
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Re-upload button */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant='caption' color='text.secondary'>
          File: <strong>{fileName}</strong>
        </Typography>
        <Button
          size='small'
          variant='text'
          color='primary'
          sx={{ textTransform: 'none', fontSize: '0.75rem', minWidth: 'auto', p: '2px 6px' }}
          onClick={handleReset}
        >
          Chọn file khác
        </Button>
      </Box>
    </Box>
  )

  // ---- Dialog sizing ----
  const isPreview = step === 'preview'

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={isPreview ? 'lg' : 'sm'}
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 3,
          p: isPreview ? 4 : 6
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
        <IconButton aria-label='close' onClick={handleClose} sx={{ position: 'absolute', right: 16, top: 16 }}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '16px !important', pb: 2 }}>
        {step === 'upload' && renderUploadStep()}
        {step === 'loading' && renderLoadingStep()}
        {step === 'preview' && renderPreviewStep()}
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 4, gap: 4 }}>
        <Button
          variant='contained'
          color='primary'
          sx={{ minWidth: 140, borderRadius: 2, bgcolor: '#beaffd' }}
          disabled={step !== 'preview' || importing}
          onClick={handleImport}
          startIcon={importing ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          {importing ? 'Đang nhập...' : t('nhap_du_lieu')}
        </Button>
        <Button
          variant='tonal'
          onClick={handleClose}
          color='secondary'
          sx={{ minWidth: 120, borderRadius: 2, bgcolor: '#f1f1f2' }}
          disabled={importing}
        >
          {t('huy_bo')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ImportExcelDialog
