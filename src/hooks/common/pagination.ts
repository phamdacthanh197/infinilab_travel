import { useState } from 'react'

export const usePagination = (initPage = 0, initRowsPerPage = 10) => {
  const [page, setPage] = useState(initPage);
  const [rowsPerPage, setRowsPerPage] = useState(initRowsPerPage);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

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
