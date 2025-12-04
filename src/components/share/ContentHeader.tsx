import type { ReactNode } from 'react';

import { Box, Typography } from '@mui/material';

interface ContentHeaderProps {
    title: string;
    left?: ReactNode;
    right?: ReactNode;
}

export default function ContentHeader({ title, left, right }: ContentHeaderProps) {
    return (
        <Box>
            <Typography variant="h5">{title}</Typography>
            <Box display="flex" justifyContent="space-between" alignItems="center" my={'25px'}>
                <Box>{left}</Box>
                <Box>{right}</Box>
            </Box>
        </Box>
    );
} 
