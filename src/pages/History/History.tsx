/**
 * History Page (Riwayat Aktivitas)
 * Halaman riwayat dengan grouping tanggal dan filter periode dinamis
 */

import React, { useState, useCallback } from 'react';
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonAlert,
    IonToast,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    useIonViewWillEnter,
    RefresherEventDetail
} from '@ionic/react';
import {
    chevronBackOutline,
    chevronForwardOutline,
    calendarOutline,
    timeOutline,
    trashOutline,
    fitnessOutline,
    briefcaseOutline,
    bookOutline,
    schoolOutline,
    appsOutline
} from 'ionicons/icons';
import { activityLogService } from '../../services/activityLogService';
import { ActivityLogWithName } from '../../models/ActivityLog';
import { ActivityCategory, CATEGORY_COLORS } from '../../models/Activity';
import { formatDisplayDate } from '../../utils/date';
import { formatDurationReadable } from '../../utils/format';
import './History.css';

const getCategoryIcon = (category: ActivityCategory) => {
    const icons: Record<ActivityCategory, string> = {
        'Olahraga': fitnessOutline,
        'Bekerja': briefcaseOutline,
        'Membaca': bookOutline,
        'Belajar': schoolOutline,
        'Lainnya': appsOutline
    };
    return icons[category] || appsOutline;
};

// Helper untuk format nama bulan
const getMonthName = (dateStr: string) => {
    const date = new Date(dateStr + '-01'); // YYYY-MM-01
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};

// Helper untuk cek apakah tanggal dalam minggu ini (Senin - Minggu)
const isDateInThisWeek = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    const day = today.getDay() || 7; // Get current day number, converting Sun to 7
    if (day !== 1) today.setHours(-24 * (day - 1)); // Set to Monday of this week
    today.setHours(0, 0, 0, 0); // Start of Monday
    return d >= today;
};

// Helper untuk cek apakah tanggal dalam bulan ini
const isDateInThisMonth = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
};

const History: React.FC = () => {
    // Data States
    const [allLogs, setAllLogs] = useState<ActivityLogWithName[]>([]);
    const [groupedLogs, setGroupedLogs] = useState<{ [date: string]: ActivityLogWithName[] }>({});
    const [availablePeriods, setAvailablePeriods] = useState<string[]>([]);

    // UI States
    const [loading, setLoading] = useState<boolean>(true);
    const [showDeleteAlert, setShowDeleteAlert] = useState<boolean>(false);
    const [logToDelete, setLogToDelete] = useState<ActivityLogWithName | null>(null);
    const [showToast, setShowToast] = useState<boolean>(false);
    const [toastMessage, setToastMessage] = useState<string>('');
    const [totalPeriodDuration, setTotalPeriodDuration] = useState<number>(0);
    const [totalPeriodCount, setTotalPeriodCount] = useState<number>(0);

    // State untuk navigasi slider
    const [periodIndex, setPeriodIndex] = useState<number>(0);
    const [periodList, setPeriodList] = useState<string[]>(['week', 'month']);

    // Helper wrapper for stats update (karena dipisah di processData, state perlu di-pass atau di-set global)
    // Sederhananya, saya satukan logic update stats di processData tapi saya butuh setternya
    const setTotalActivities = (count: number) => setTotalPeriodCount(count);
    const setTotalDuration = (duration: number) => setTotalPeriodDuration(duration);

    const processData = useCallback((logs: ActivityLogWithName[], period: string) => {
        // 1. Filter Logs based on Period
        let filteredLogs: ActivityLogWithName[] = [];

        if (period === 'week') {
            filteredLogs = logs.filter(log => isDateInThisWeek(log.date));
        } else if (period === 'month') {
            filteredLogs = logs.filter(log => isDateInThisMonth(log.date));
        } else {
            // Period is YYYY-MM
            filteredLogs = logs.filter(log => log.date.startsWith(period));
        }

        // 2. Calculate Stats
        setTotalActivities(filteredLogs.length);
        setTotalDuration(filteredLogs.reduce((sum, log) => sum + log.duration_seconds, 0));

        // 3. Group Logs by Date
        const groups: { [date: string]: ActivityLogWithName[] } = {};
        filteredLogs.forEach(log => {
            if (!groups[log.date]) {
                groups[log.date] = [];
            }
            groups[log.date].push(log);
        });
        setGroupedLogs(groups);
    }, [setTotalActivities, setTotalDuration]); // Dependencies for useCallback

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // 1. Get All Data
            const logsData = await activityLogService.getAll();
            setAllLogs(logsData);

            // 2. Identify Available Months
            const months = new Set<string>();
            const today = new Date();
            const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

            logsData.forEach(log => {
                const monthStr = log.date.substring(0, 7); // YYYY-MM
                if (monthStr !== currentMonthStr) {
                    months.add(monthStr);
                }
            });

            // Sort months descending (latest first)
            const sortedMonths = Array.from(months).sort().reverse();

            // Gabungkan menjadi satu list periode navigasi
            const fullPeriodList = ['week', 'month', ...sortedMonths];
            setPeriodList(fullPeriodList);

            // 3. Process Initial View based on current index
            // Pastikan index valid (jika data berubah)
            let safeIndex = periodIndex;
            if (safeIndex >= fullPeriodList.length) safeIndex = 0;

            processData(logsData, fullPeriodList[safeIndex]);

        } catch (error) {
            console.error('Error loading history:', error);
        } finally {
            setLoading(false);
        }
    }, [periodIndex, processData]); // periodIndex jadi dependency karena loadData pake index saat ini

    useIonViewWillEnter(() => {
        loadData();
    });

    // Navigasi Slider
    const handlePrevPeriod = () => {
        if (periodIndex < periodList.length - 1) {
            const newIndex = periodIndex + 1;
            setPeriodIndex(newIndex);
            processData(allLogs, periodList[newIndex]);
        }
    };

    const handleNextPeriod = () => {
        if (periodIndex > 0) {
            const newIndex = periodIndex - 1;
            setPeriodIndex(newIndex);
            processData(allLogs, periodList[newIndex]);
        }
    };

    const getPeriodLabel = (period: string) => {
        if (period === 'week') return 'Minggu Ini';
        if (period === 'month') return 'Bulan Ini';
        return getMonthName(period); // Format nama bulan indonesia
    };

    const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
        await loadData();
        event.detail.complete();
    };

    const handleDeleteLog = async () => {
        if (!logToDelete?.id) return;

        try {
            await activityLogService.delete(logToDelete.id);
            setToastMessage('Log berhasil dihapus');
            setShowToast(true);
            await loadData();
        } catch (error) {
            console.error('Error deleting log:', error);
            setToastMessage('Gagal menghapus log');
            setShowToast(true);
        } finally {
            setLogToDelete(null);
            setShowDeleteAlert(false);
        }
    };

    const formatTotalDurationText = (seconds: number): string => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        return `${hrs}j ${mins}m`;
    };

    return (
        <IonPage>
            <IonHeader className="ion-no-border">
                <IonToolbar className="history-toolbar">
                    <IonTitle>Riwayat Aktivitas</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen className="history-content">
                <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
                    <IonRefresherContent />
                </IonRefresher>

                {/* Period Slider Navigation (Arrow Style) */}
                <div className="period-nav-container">
                    <button
                        className="period-nav-btn"
                        onClick={handlePrevPeriod}
                        disabled={periodIndex === periodList.length - 1}
                    >
                        <IonIcon icon={chevronBackOutline} />
                    </button>

                    <div className="period-display">
                        <IonIcon icon={calendarOutline} className="period-icon-indicator" />
                        <span className="period-label">{getPeriodLabel(periodList[periodIndex] || 'week')}</span>
                    </div>

                    <button
                        className="period-nav-btn"
                        onClick={handleNextPeriod}
                        disabled={periodIndex === 0}
                    >
                        <IonIcon icon={chevronForwardOutline} />
                    </button>
                </div>

                {/* Stats Summary */}
                <div className="stats-card gradient">
                    <div className="stat-item">
                        <span className="stat-value">{totalPeriodCount}</span>
                        <span className="stat-label">Aktivitas</span>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="stat-item">
                        <span className="stat-value">{formatTotalDurationText(totalPeriodDuration)}</span>
                        <span className="stat-label">Total Durasi</span>
                    </div>
                </div>

                {/* Activity List */}
                {loading ? (
                    <div className="loading-container">
                        <IonSpinner name="crescent" color="primary" />
                    </div>
                ) : (
                    <div className="grouped-activity-list">
                        {Object.keys(groupedLogs).length === 0 ? (
                            <div className="empty-state">
                                <p>Tidak ada aktivitas pada periode ini</p>
                            </div>
                        ) : (
                            Object.keys(groupedLogs).map(date => (
                                <div key={date} className="date-group">
                                    <div className="date-header">
                                        {formatDisplayDate(date)}
                                    </div>
                                    <div className="date-items">
                                        {groupedLogs[date].map((log, index) => (
                                            <div key={log.id} className="activity-card-compact" style={{ marginTop: index > 0 ? '8px' : '0' }}>
                                                <div
                                                    className="card-icon mini"
                                                    style={{ backgroundColor: `${CATEGORY_COLORS[log.category || 'Lainnya']}15` }}
                                                >
                                                    <IonIcon
                                                        icon={getCategoryIcon(log.category || 'Lainnya')}
                                                        style={{ color: CATEGORY_COLORS[log.category || 'Lainnya'] }}
                                                    />
                                                </div>
                                                <div className="card-content">
                                                    <h4>{log.activity_name}</h4>
                                                    <div className="card-meta">
                                                        <span
                                                            className="category-badge mini"
                                                            style={{
                                                                backgroundColor: `${CATEGORY_COLORS[log.category || 'Lainnya']}15`,
                                                                color: CATEGORY_COLORS[log.category || 'Lainnya']
                                                            }}
                                                        >
                                                            {log.category}
                                                        </span>
                                                        <span className="time-info">
                                                            <IonIcon icon={timeOutline} />
                                                            {log.start_time ? new Date(log.start_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="card-right">
                                                    <span className="duration-text">{formatDurationReadable(log.duration_seconds)}</span>
                                                </div>
                                                <button
                                                    className="delete-btn-mini"
                                                    onClick={() => {
                                                        setLogToDelete(log);
                                                        setShowDeleteAlert(true);
                                                    }}
                                                >
                                                    <IonIcon icon={trashOutline} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Delete Confirmation */}
                <IonAlert
                    isOpen={showDeleteAlert}
                    onDidDismiss={() => setShowDeleteAlert(false)}
                    header="Hapus Log?"
                    message={`Yakin ingin menghapus log "${logToDelete?.activity_name}"?`}
                    buttons={[
                        { text: 'Batal', role: 'cancel' },
                        { text: 'Hapus', role: 'destructive', handler: handleDeleteLog }
                    ]}
                />

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={2000}
                    position="bottom"
                />
            </IonContent>
        </IonPage>
    );
};

export default History;
