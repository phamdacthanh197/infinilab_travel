'use client'

import { useMemo } from 'react'

import { useTranslations } from 'next-intl'


import { Box, Typography, Grid, CircularProgress } from '@mui/material'
import type { ApexOptions } from 'apexcharts'

// Component Imports
import { StatsSummary } from '@/components/share/StatsSummary'
import AppReactApexCharts from '@/components/share/AppReactApexCharts'
import { useDashboardStats } from '@/hooks/dashboard/useDashboard'

export default function DashboardPage() {
  const t = useTranslations('dashboard')
  const { data: response, isLoading } = useDashboardStats()
  const statsData = response?.data

  const stats = useMemo(() => {
    if (!statsData) return []

    return [
      {
        value: statsData.overview.totalVisits,
        label: t('luot_truy_cap'),
        iconBg: '#F3E8FF',
        iconColor: 'text-purple-600',
        icon: 'tabler-eye',
        showDivider: true
      },
      {
        value: statsData.overview.itinerariesCreated,
        label: t('lich_trinh_khoi_tao'),
        iconBg: '#D1FAE5',
        iconColor: 'text-green-600',
        icon: 'tabler-calendar',
        showDivider: true
      },
      {
        value: statsData.overview.newUsers,
        label: t('nguoi_dung_moi'),
        iconBg: '#DBEAFF',
        iconColor: 'text-blue-600',
        icon: 'tabler-user-plus',
        showDivider: true
      },
      {
        value: statsData.overview.activeUsers,
        label: t('nguoi_dung_hoat_dong'),
        iconBg: '#FEF3C7',
        iconColor: 'text-yellow-600',
        icon: 'tabler-users'
      }
    ]
  }, [statsData, t])

  // Line Chart - Total Users
  const lineChartOptions: ApexOptions = {
    chart: {
      type: 'area',
      height: 300,
      toolbar: {
        show: false
      },
      zoom: {
        enabled: false
      }
    },
    stroke: {
      curve: 'smooth',
      width: 3
    },
    colors: ['#7C3AED', '#E5E7EB'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.1,
        stops: [0, 90, 100]
      }
    },
    dataLabels: {
      enabled: false
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'left',
      labels: {
        colors: 'var(--mui-palette-text-secondary)'
      },
      markers: {
      }
    },
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      strokeDashArray: 4,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    xaxis: {
      categories: [
        t('thang_1'),
        t('thang_2'),
        t('thang_3'),
        t('thang_4'),
        t('thang_5'),
        t('thang_6'),
        t('thang_7')
      ],
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        formatter: (value) => {
          return value >= 1000 ? `${(value / 1000).toFixed(0)}K` : value.toString()
        }
      }
    },
    tooltip: {
      y: {
        formatter: (value) => {
          return value.toLocaleString()
        }
      }
    }
  }

  const lineChartSeries = useMemo(() => {
    if (!statsData) return []

    return [
      {
        name: t('nam_nay'),
        data: statsData.userGrowth.thisYear
      },
      {
        name: t('nam_ngoai'),
        data: statsData.userGrowth.lastYear
      }
    ]
  }, [statsData, t])

  // Bar Chart - Tourist Activities
  const touristActivitiesOptions: ApexOptions = {
    chart: {
      type: 'bar',
      height: 350,
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '45%',
        borderRadius: 8,
        borderRadiusApplication: 'end',
        distributed: true,
      }
    },
    dataLabels: {
      enabled: false
    },
    colors: ['#7C3AED', '#14B8A6', '#3B82F6', '#A855F7', '#10B981', '#8B5CF6', '#06B6D4', '#6366F1', '#EC4899'],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.5,
        gradientToColors: ['#A78BFA', '#5EEAD4', '#60A5FA', '#C084FC', '#34D399', '#A78BFA', '#22D3EE', '#818CF8', '#F472B6'],
        inverseColors: false,
        opacityFrom: 0.9,
        opacityTo: 0.6,
        stops: [0, 100]
      }
    },
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      strokeDashArray: 4
    },
    xaxis: {
      categories: statsData?.touristActivities.categories || [],
      labels: {
        style: {
          fontSize: '12px',
          colors: 'var(--mui-palette-text-secondary)'
        }
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        formatter: (value) => {
          return value >= 1000 ? `${(value / 1000).toFixed(0)}K` : value.toString()
        },
        style: {
          colors: 'var(--mui-palette-text-secondary)'
        }
      }
    },
    tooltip: {
      y: {
        formatter: (value) => {
          return value.toLocaleString()
        }
      }
    }
  }

  const touristActivitiesSeries = useMemo(() => {
    if (!statsData) return []

    return [
      {
        name: t('hoat_dong'),
        data: statsData.touristActivities.data
      }
    ]
  }, [statsData, t])

  // Bar Chart - Tourism Types
  const tourismTypesOptions: ApexOptions = {
    chart: {
      type: 'bar',
      height: 350,
      toolbar: {
        show: false
      },
      parentHeightOffset: 0
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '35%',
        borderRadius: 8,
        borderRadiusApplication: 'end',
        distributed: true,
      }
    },
    dataLabels: {
      enabled: false
    },
    colors: ['#7C3AED', '#A855F7', '#10B981'],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.5,
        gradientToColors: ['#A78BFA', '#C084FC', '#34D399'],
        inverseColors: false,
        opacityFrom: 0.9,
        opacityTo: 0.6,
        stops: [0, 100]
      }
    },
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      strokeDashArray: 4
    },
    xaxis: {
      categories: statsData?.tourismTypes.categories || [],
      labels: {
        style: {
          fontSize: '14px',
          colors: 'var(--mui-palette-text-secondary)'
        }
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        formatter: (value) => {
          return value >= 1000 ? `${(value / 1000).toFixed(0)}K` : value.toString()
        },
        style: {
          colors: 'var(--mui-palette-text-secondary)'
        }
      }
    },
    tooltip: {
      y: {
        formatter: (value) => {
          return value.toLocaleString()
        }
      }
    }
  }

  const tourismTypesSeries = useMemo(() => {
    if (!statsData) return []

    return [
      {
        name: t('lua_chon'),
        data: statsData.tourismTypes.data
      }
    ]
  }, [statsData, t])

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box display="flex" flexDirection="column" gap={6} flex={1}>
      <Box>
        <Box className="hidden xl:block">
          <StatsSummary stats={stats} />
        </Box>
        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden">
          {stats.map((stat, index) => (
            <StatsSummary key={index} stats={[{ ...stat, showDivider: false }]} />
          ))}
        </Box>
      </Box>

      <Grid container>
        <Grid size={{ xs: 12 }}>
          <Box className="common-paper" p={6} bgcolor="background.paper" borderRadius={2}>
            <Box mb={4}>
              <Typography variant="h5" fontWeight={600} mb={1}>
                {t('tong_nguoi_dung')}
              </Typography>
              <Box display="flex" gap={4} mt={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('tong_du_an')}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('trang_thai_hoat_dong')}
                  </Typography>
                </Box>
              </Box>
            </Box>
            <AppReactApexCharts
              type="area"
              height={300}
              options={lineChartOptions}
              series={lineChartSeries}
            />
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={6}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Box className="common-paper" p={6} bgcolor="background.paper" borderRadius={2}>
            <Typography variant="h5" fontWeight={600} mb={4}>
              {t('hoat_dong_du_khach')}
            </Typography>
            <AppReactApexCharts
              type="bar"
              height={350}
              options={touristActivitiesOptions}
              series={touristActivitiesSeries}
            />
          </Box>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Box className="common-paper" p={6} bgcolor="background.paper" borderRadius={2}>
            <Typography variant="h5" fontWeight={600} mb={4}>
              {t('loai_hinh_du_lich')}
            </Typography>
            <AppReactApexCharts
              type="bar"
              height={350}
              options={tourismTypesOptions}
              series={tourismTypesSeries}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
