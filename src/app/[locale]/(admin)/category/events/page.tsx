'use client';

import { useMemo, useState } from 'react';

import {
    Box,
    Button,
    IconButton,
    InputAdornment,
    MenuItem,
    Paper,
    Switch,
    TableCell,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';

import { useTranslations } from 'next-intl';

import ContentHeader from '@/components/share/ContentHeader';
import ContentPagination from '@/components/share/ContentPagination';
import type { Column } from '@/components/share/ContentTable';
import ContentTable from '@/components/share/ContentTable';
import CustomTextField from '@core/components/mui/TextField';
import { useActions } from './action';

// API
import CustomIconButton from '@/@core/components/mui/IconButton';
import ChipStatus from '@/components/share/ChipStatus';
import { StatsSummary } from '@/components/share/StatsSummary';
import { usePagination } from '@/hooks/common/pagination';
import { useEvents } from '@/hooks/category/events/event';
import type { EventDto, EventListQueryParams } from '@/lib/api/services/category/events/event.service';
import DateTime from '@/utils/date-time';
import { ROUTES } from '@/constants/routes';
import { Link as NextLink } from '@/i18n/navigation';

type Row = EventDto;

export default function Page() {
    const { handleDelete, handleSuspend, handleActivate, loading: actionLoading } = useActions();

    const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } =
        usePagination();

    const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'pending' | 'all'>('all');

    const params: EventListQueryParams = {
        page: page + 1,
        perPage: rowsPerPage,
        search: debouncedSearchTerm || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter,
    };

    const { data, isFetching: loadingTable, refetch } = useEvents(params);

    const totalEntries = data?._metadata?.pagination?.total ?? 0;
    const responsePage = data?._metadata?.pagination?.page ?? 0;
    const tableData = useMemo(() => data?.data ?? [], [data?.data]);

    // Mock stats
    const statsData = useMemo(() => {
        return {
            total: totalEntries,
            totalNew: 0,
            totalActive: tableData.filter(item => item.status === 'active').length,
            totalPending: tableData.filter(item => item.status === 'pending').length,
        };
    }, [totalEntries, tableData]);

    const handleDeleteItem = async (data: Row) => {
        const success = await handleDelete(data.id);

        if (success) refetch();
    };

    const handleToggleItemStatus = async (data: Row) => {
        const isActive = data.status === 'active';
        let success = false;

        if (isActive) {
            success = await handleSuspend(data.id);
        } else {
            success = await handleActivate(data.id);
        }

        if (success) {
            refetch();
        }
    };

    const t = useTranslations('festivalsEvents');

    const stats = useMemo(() => {
        return [
            {
                value: statsData.total,
                label: t('le_hoi_va_su_kien'),
                iconBg: '#F3F4F6',
                iconColor: 'text-gray-900',
                icon: 'tabler-calendar-event',
                showDivider: true,
            },
            {
                value: statsData.totalNew,
                label: t('moi_30_ngay_gan_nhat'),
                iconBg: '#DBEAFF',
                iconColor: 'text-blue-600',
                icon: 'tabler-calendar-plus',
            },
            {
                value: statsData.totalActive,
                label: t('dang_hoat_dong'),
                iconBg: '#D1FAE5',
                iconColor: 'text-green-600',
                icon: 'tabler-calendar-check',
            },
            {
                value: statsData.totalPending,
                label: t('chua_duyet'),
                iconBg: '#FEE2E2',
                iconColor: 'text-red-600',
                icon: 'tabler-calendar-minus',
            },
        ];
    }, [statsData, t]);

    const columns: Column[] = [
        { width: 60, align: 'center', label: t('stt') },
        { width: 250, label: t('tieu_de_le_hoi') },
        { width: 200, label: t('dia_chi') },
        { width: 150, align: 'center', label: t('ngay_bat_dau') },
        { width: 150, align: 'center', label: t('trang_thai') },
        { width: 120, align: 'right', label: '' },
    ];

    const renderRow = (row: Row, idx: number) => {
        const isActive = row.status === 'active';
        const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1;

        return (
            <TableRow key={row.id} hover sx={{ height: 50 }}>
                <TableCell align="center" padding="none">{globalIndex}</TableCell>
                <TableCell padding="none">
                    <Tooltip placement="top" title={row.name}>
                        <Typography className="w-[250px] truncate" color="text.primary" variant="body1">
                            {row.name}
                        </Typography>
                    </Tooltip>
                </TableCell>
                <TableCell padding="none">
                    <Tooltip placement="top" title={row.address}>
                        <Typography className="w-[200px] truncate" variant="body2" color="text.secondary">
                            {row.address || '-'}
                        </Typography>
                    </Tooltip>
                </TableCell>
                <TableCell align="center" padding="none">{DateTime.format(row.startDate)}</TableCell>
                <TableCell align="center" padding="none">
                    <ChipStatus status={row.status} />
                </TableCell>
                <TableCell align="right" padding="none">
                    <Box display="flex" gap={1} justifyContent="flex-end">
                        <Tooltip placement="top" title={isActive ? t('tam_dung') : t('hoat_dong')}>
                            <Switch
                                checked={isActive}
                                onChange={() => handleToggleItemStatus(row)}
                                disabled={actionLoading.activating || actionLoading.suspending}
                            />
                        </Tooltip>
                        <Tooltip placement="top" title={t('sua')}>
                            <IconButton component={NextLink} href={ROUTES.CATEGORY.EVENTS.EDIT(row.id)}>
                                <i className="tabler-edit" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip placement="top" title={t('xoa')}>
                            <IconButton onClick={() => handleDeleteItem(row)} loading={actionLoading.deleting}>
                                <i className="tabler-trash" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </TableCell>
            </TableRow>
        );
    };

    const headerLeft = (
        <Box
            display="flex"
            gap={2}
            sx={{
                flexDirection: { xs: 'column', md: 'row' },
                width: { xs: '100%', md: 'auto' },
            }}
        >
            <CustomTextField
                slotProps={{
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <i className="tabler-search" />
                            </InputAdornment>
                        ),
                    },
                }}
                placeholder={t('tim_kiem')}
                sx={{
                    minWidth: { xs: '100%', md: 300 },
                }}
                value={searchTerm}
                onChange={e => {
                    setSearchTerm(e.target.value);
                    setPage(0);
                }}
            />
            <CustomTextField
                select
                value={statusFilter}
                onChange={e => {
                    setStatusFilter(e.target.value as any);
                    setPage(0);
                }}
                sx={{
                    minWidth: { xs: '100%', md: 160 },
                }}
            >
                <MenuItem value="all">{t('tat_ca_trang_thai')}</MenuItem>
                <MenuItem value="active">{t('hoat_dong')}</MenuItem>
                <MenuItem value="pending">{t('chua_duyet')}</MenuItem>
                <MenuItem value="inactive">{t('tam_dung')}</MenuItem>
            </CustomTextField>
        </Box>
    );

    const headerRight = (
        <>
            <CustomIconButton
                component={NextLink}
                href={ROUTES.CATEGORY.EVENTS.CREATE}
                variant="contained"
                className="flex md:hidden"
                color="primary"
            >
                <i className="tabler-plus" />
            </CustomIconButton>
            <Button
                component={NextLink}
                href={ROUTES.CATEGORY.EVENTS.CREATE}
                variant="contained"
                startIcon={<i className="tabler-plus" />}
                color="primary"
                className="hidden md:flex"
                sx={{ minWidth: 150, height: 40 }}
            >
                {t('them_moi')}
            </Button>
        </>
    );

    return (
        <Box display="flex" flexDirection="column" gap={4} flex={1}>
            <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body2" color="text.secondary">
                    {t('quan_ly_danh_muc')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    /
                </Typography>
                <Typography variant="body2" fontWeight={700} color="text.primary">
                    {t('le_hoi_va_su_kien')}
                </Typography>
            </Box>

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

                <Paper className="flex flex-col flex-1 p-0 common-paper" elevation={0}>
                    <Box p={6} pb={0}>
                        <ContentHeader title={t('danh_sach_le_hoi_su_kien')} left={headerLeft} right={headerRight} />
                    </Box>
                    <Box flex={1} display="flex" flexDirection="column">
                        <ContentTable
                            columns={columns}
                            rows={tableData}
                            loading={loadingTable}
                            renderRow={renderRow}
                            emptyText={t('chua_co_du_lieu')}
                            calcheight={400}
                        />
                        <ContentPagination
                            page={page}
                            rowsPerPage={rowsPerPage}
                            count={totalEntries}
                            onPageChange={newPage => setPage(newPage)}
                            onRowsPerPageChange={e => {
                                setRowsPerPage(parseInt(e.target.value, 10));
                                setPage(0);
                            }}
                        />
                    </Box>
                </Paper>
            </Box>
        </Box>
    );
}
