import { useState, useEffect, useMemo } from 'react'
import { useDebounce } from 'react-use'

export function usePagination() {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')

  useDebounce(
    () => {
      setDebouncedSearchTerm(searchTerm)
      setPage(0) // Reset to first page when search changes
    },
    500,
    [searchTerm],
  )

  return {
    page,
    rowsPerPage,
    searchTerm,
    debouncedSearchTerm,
    setPage,
    setRowsPerPage,
    setSearchTerm,
  }
}

