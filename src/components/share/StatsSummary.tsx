import React from 'react'

import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

interface Stat {
  value: number
  label: string
  iconBg: string
  iconColor: string
  icon: string | React.ReactNode
  showDivider?: boolean
}

interface StatsSummaryProps {
  stats: Stat[]
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({ stats }) => {
  return (
    <Box display='flex' gap={4}>
      {stats.map((stat, idx) => (
        <Paper
          key={idx}
          className='common-paper'
          elevation={0}
          sx={{
            flex: 1,
            p: 3,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Box
            sx={{
              backgroundColor: stat.iconBg,
              borderRadius: '6px',
              p: 1.2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 40,
              minHeight: 40
            }}
          >
            {typeof stat.icon === 'string' ? <i className={`${stat.icon} ${stat.iconColor} text-xl`} /> : stat.icon}
          </Box>
          <Box>
            <Typography variant='h5' sx={{ fontSize: '35px' }}>
              {stat.value}
            </Typography>
            <Typography variant='body2'>{stat.label}</Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  )
}
