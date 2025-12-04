import React from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';

interface Stat {
    value: number;
    label: string;
    iconBg: string;
    iconColor: string;
    icon: string | React.ReactNode;
    showDivider?: boolean;
}

interface StatsSummaryProps {
    stats: Stat[];
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({ stats }) => {
    return (
        <Paper className='common-paper py-4' elevation={0} sx={{ height: 100, display: 'flex', alignItems: 'center', gap: 4 }}>
            {stats.map((stat, idx) => (
                <React.Fragment key={idx}>
                    <Box display="flex" alignItems="center" flex={1} minWidth={0} gap={2}>
                        <Box
                            sx={{
                                backgroundColor: stat.iconBg,
                                borderRadius: '6px',
                                p: 1.2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 1,
                                minWidth: 40,
                                minHeight: 40,
                            }}
                        >
                            {typeof stat.icon === 'string' ? (
                                <i className={`${stat.icon} ${stat.iconColor} text-xl`} />
                            ) : (
                                stat.icon
                            )}
                        </Box>
                        <Box>
                            <Typography variant="h5">{stat.value}</Typography>
                            <Typography variant='body2'>{stat.label}</Typography>
                        </Box>
                    </Box>
                    {stat.showDivider && idx < stats.length - 1 && (
                        <Divider orientation="vertical" flexItem sx={{ mx: 3, bgcolor: '#E5E7EB', height: 68 }} />
                    )}
                </React.Fragment>
            ))}
        </Paper>
    );
};
