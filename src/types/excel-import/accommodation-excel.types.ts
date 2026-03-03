/**
 * Type definitions for Accommodation Excel import
 * Defines the expected columns and validation rules for the accommodation import Excel template
 */

import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type AccommodationExcelRowData = BaseImportPreviewDto & {
  'TÊN ĐỊA ĐIỂM LƯU TRÚ': string
  'SỐ ĐIỆN THOẠI'?: string
  'ĐỊA CHỈ': string
  'TỈNH/THÀNH PHỐ'?: string
  'QUẬN/HUYỆN'?: string
  'PHƯỜNG/XÃ'?: string
  'MÔ TẢ': string
  [key: string]: any
}

/** Required columns - if missing or empty the row is highlighted red */
export const ACCOMMODATION_EXCEL_REQUIRED_COLUMNS: Array<keyof AccommodationExcelRowData> = [
  'TÊN ĐỊA ĐIỂM LƯU TRÚ',
  'ĐỊA CHỈ',
  'MÔ TẢ'
]

/** Columns config for preview table */
export const ACCOMMODATION_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<AccommodationExcelRowData>[] = [
  { key: 'TÊN ĐỊA ĐIỂM LƯU TRÚ', label: 'Tên địa điểm lưu trú' },
  { key: 'SỐ ĐIỆN THOẠI', label: 'Số điện thoại' },
  { key: 'ĐỊA CHỈ', label: 'Địa chỉ' },
  { key: 'TỈNH/THÀNH PHỐ', label: 'Tỉnh/Thành phố' },
  { key: 'QUẬN/HUYỆN', label: 'Quận/Huyện' },
  { key: 'PHƯỜNG/XÃ', label: 'Phường/Xã' },
  { key: 'MÔ TẢ', label: 'Mô tả' }
]

/**
 * Validates an Excel row and returns true if the row has any invalid/missing required fields.
 * Optional fields (SĐT, Tỉnh, Quận, Phường) are NOT validated.
 */
export function isAccommodationRowInvalid(row: AccommodationExcelRowData): boolean {
  // Check required fields only
  for (const col of ACCOMMODATION_EXCEL_REQUIRED_COLUMNS) {
    const val = row[col]

    if (val === null || val === undefined || String(val).trim() === '') {
      return true
    }
  }

  return false
}

/**
 * Maps an Excel row to the API payload for bulk accommodation creation
 */
export function mapAccommodationExcelRowToDto(row: AccommodationExcelRowData): {
  name: string
  phoneNumber?: string
  address: string
  province?: string
  ward?: string
  description: string
} {
  return {
    name: String(row['TÊN ĐỊA ĐIỂM LƯU TRÚ']).trim(),
    phoneNumber: row['SỐ ĐIỆN THOẠI'] ? String(row['SỐ ĐIỆN THOẠI']).trim() : undefined,
    address: String(row['ĐỊA CHỈ']).trim(),
    province: row['TỈNH/THÀNH PHỐ'] ? String(row['TỈNH/THÀNH PHỐ']).trim() : undefined,
    ward: row['PHƯỜNG/XÃ'] ? String(row['PHƯỜNG/XÃ']).trim() : undefined,
    description: String(row['MÔ TẢ']).trim()
  }
}
