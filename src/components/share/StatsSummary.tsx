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
  color?: string
  rpos?: string
  trend?: 'up' | 'down' | 'neutral'
  trendDiff?: number
}

interface StatsSummaryProps {
  stats: Stat[]
  onStatClick?: (index: number) => void
  activeStat?: number
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({ stats, onStatClick, activeStat }) => {
  return (
    <Box display='flex' gap={3}>
      {stats.map((stat, idx) => (
        <Paper
          key={idx}
          className='common-paper'
          elevation={0}
          onClick={() => onStatClick?.(idx)}
          sx={{
            flex: 1,
            p: 3,
            borderRadius: 2,
            borderBottom: `4px solid ${activeStat === idx ? stat.color : stat.color}40`,
            borderColor: stat.iconBg,
            cursor: onStatClick ? 'pointer' : 'default',
            transition: 'all 0.2s',
            bgcolor: activeStat === idx ? `${stat.color}08` : 'background.paper',
            '&:hover': onStatClick
              ? {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 4px 18px 0 rgba(0,0,0,0.1)',
                  bgcolor: `${stat.color}08`
                }
              : {}
          }}
        >
          <Box display='flex' alignItems='center' gap={2}>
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
              <Typography variant='h5' sx={{ color: stat.color }}>
                {stat.label}
              </Typography>
            </Box>
          </Box>
          <Typography variant='h2'>{stat.value}</Typography>
          {stat.trend && (
            <Box display='flex' alignItems='center' gap={2}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.5,
                  py: 0.5,
                  borderRadius: '4px',
                  backgroundColor: stat.trend === 'up' ? '#28C76F1F' : stat.trend === 'down' ? '#FF4C511F' : '#F1F1F2',
                  color: stat.trend === 'up' ? '#28C76F' : stat.trend === 'down' ? '#FF4C51' : '#6B7280'
                }}
              >
                <i
                  className={`tabler-arrow-${stat.trend === 'up' ? 'up' : stat.trend === 'down' ? 'down' : 'right'} text-xs`}
                />
                <Typography variant='caption' sx={{ fontWeight: 700, color: 'inherit' }}>
                  {stat.trendDiff}%
                </Typography>
              </Box>
              <Typography variant='body2' color='text.secondary'>
                So với tuần trước
              </Typography>
            </Box>
          )}
        </Paper>
      ))}
    </Box>
  )
}
