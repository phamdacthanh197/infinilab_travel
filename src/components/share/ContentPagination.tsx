import { Box, Typography, MenuItem, Pagination } from '@mui/material';

import CustomTextField from '@core/components/mui/TextField';

interface ContentPaginationProps {
    page: number;
    rowsPerPage: number;
    count: number;
    onPageChange: (value: number) => void;
    onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function ContentPagination({ page, rowsPerPage, count, onPageChange, onRowsPerPageChange }: ContentPaginationProps) {
    const totalPages = Math.ceil(count / rowsPerPage);
    const from = count === 0 ? 0 : page * rowsPerPage + 1;
    const to = Math.min((page + 1) * rowsPerPage, count);

    return (
        <Box display="flex" justifyContent="space-between" alignItems="center" p={6} py={'15px'}>
            <Box display="flex" alignItems="center" gap={4}>
                <CustomTextField select value={rowsPerPage} onChange={onRowsPerPageChange} slotProps={{
                    input: {
                        style: {
                            height: 34, borderRadius: 10
                        },
                        sx: {
                            color: 'var(--mui-palette-text-disabled)'
                        }
                    }
                }} sx={{ width: 100 }}>
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={25}>25</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                </CustomTextField>
                <Typography variant="body2" color='text.disabled'>
                    {`Hiển thị ${from} đến ${to} trên ${count} bản ghi`}
                </Typography>
            </Box>
            <Pagination
                count={totalPages}
                page={page + 1}
                onChange={(_, value) => onPageChange(value - 1)}
                color="primary"
                shape="rounded"
                showFirstButton
                showLastButton
                variant='tonal'
            />
        </Box>
    );
} 
