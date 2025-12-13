/**
 * Charts Page (Statistik)
 * Halaman grafik statistik aktivitas mingguan
 */

import React, { useState, useCallback } from 'react';
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonIcon,
    IonButtons,
    IonButton,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    useIonViewWillEnter,
    RefresherEventDetail
} from '@ionic/react';
import {
    refreshOutline,
    calendarOutline,
    timeOutline,
    layersOutline,
    trendingUpOutline
} from 'ionicons/icons';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    TooltipItem
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { activityLogService } from '../../services/activityLogService';
import { activityService } from '../../services/activityService';
import { CategoryStats } from '../../models/ActivityLog';
import { CATEGORY_COLORS } from '../../models/Activity';
import { getLast7Days, getShortDayName, getDateDaysAgo, getTodayDate } from '../../utils/date';
import { formatDurationReadable } from '../../utils/format';
import './Charts.css';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const Charts: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(true);
    const [totalDuration, setTotalDuration] = useState<number>(0);
    const [categoryCount, setCategoryCount] = useState<number>(0);
    const [avgDuration, setAvgDuration] = useState<number>(0);
    const [dailyData, setDailyData] = useState<{ date: string; total_duration: number }[]>([]);
    const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [
                totalData,
                categoryCountData,
                avgData,
                dailyTotalsData,
                categoryStatsData
            ] = await Promise.all([
                activityLogService.getWeeklyTotalDuration(),
                activityService.getUniqueCategoryCount(),
                activityLogService.getWeeklyAverageDuration(),
                activityLogService.getDailyTotals(),
                activityLogService.getWeeklyCategoryStats()
            ]);

            setTotalDuration(totalData);
            setCategoryCount(categoryCountData);
            setAvgDuration(avgData);
            setDailyData(dailyTotalsData);
            setCategoryStats(categoryStatsData);
        } catch (error) {
            console.error('Error loading chart data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useIonViewWillEnter(() => {
        loadData();
    });

    const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
        await loadData();
        event.detail.complete();
    };

    // Format duration untuk display
    const formatDuration = (seconds: number): string => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        return `${hrs}j ${mins}m`;
    };

    // Prepare bar chart data
    const last7Days = getLast7Days();
    const barLabels = last7Days.map(date => getShortDayName(date));

    const barData = {
        labels: barLabels,
        datasets: [{
            data: last7Days.map(date => {
                const dayData = dailyData.find(d => d.date === date);
                return dayData ? Math.round(dayData.total_duration / 60) : 0; // Convert to minutes
            }),
            backgroundColor: '#5b6be6',
            borderRadius: 8,
            barThickness: 32
        }]
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1f2937',
                padding: 12,
                cornerRadius: 8,
                callbacks: {
                    label: (context: TooltipItem<'bar'>) => {
                        const minutes = context.raw as number;
                        const hrs = Math.floor(minutes / 60);
                        const mins = minutes % 60;
                        return hrs > 0 ? `${hrs}j ${mins}m` : `${mins}m`;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: {
                    color: '#6b7280',
                    font: { size: 12 }
                }
            },
            y: {
                grid: {
                    color: '#f3f4f6',
                    drawBorder: false
                },
                ticks: {
                    color: '#6b7280',
                    font: { size: 11 },
                    callback: (value: number | string) => {
                        const numValue = typeof value === 'string' ? parseFloat(value) : value;
                        const hrs = Math.floor(numValue / 60);
                        const mins = numValue % 60;
                        return hrs > 0 ? `${hrs}j ${mins}m` : `${mins}m`;
                    }
                },
                beginAtZero: true
            }
        }
    };

    // Prepare doughnut chart data
    const doughnutColors = categoryStats.map(stat => CATEGORY_COLORS[stat.category] || '#8b5cf6');

    const doughnutData = {
        labels: categoryStats.map(stat => stat.category),
        datasets: [{
            data: categoryStats.map(stat => Math.round(stat.total_duration / 60)),
            backgroundColor: doughnutColors,
            borderWidth: 0,
            hoverOffset: 8
        }]
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1f2937',
                padding: 12,
                cornerRadius: 8,
                callbacks: {
                    label: (context: TooltipItem<'doughnut'>) => {
                        const minutes = context.raw as number;
                        const hrs = Math.floor(minutes / 60);
                        const mins = minutes % 60;
                        const label = hrs > 0 ? `${hrs}j ${mins}m` : `${mins}m`;
                        return ` ${context.label}: ${label}`;
                    }
                }
            }
        }
    };

    // Date range
    const startDate = getDateDaysAgo(6);
    const endDate = getTodayDate();
    const dateRange = `${new Date(startDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })} - ${new Date(endDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}`;

    return (
        <IonPage>
            <IonHeader className="ion-no-border">
                <IonToolbar className="charts-toolbar">
                    <IonTitle>Statistik</IonTitle>
                    <IonButtons slot="end">
                        <IonButton onClick={() => loadData()}>
                            <IonIcon slot="icon-only" icon={refreshOutline} />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen className="charts-content">
                <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
                    <IonRefresherContent />
                </IonRefresher>

                {loading ? (
                    <div className="loading-container">
                        <IonSpinner name="crescent" color="primary" />
                    </div>
                ) : (
                    <div className="charts-container">
                        {/* Period Card */}
                        <div className="period-card">
                            <div className="period-icon">
                                <IonIcon icon={calendarOutline} />
                            </div>
                            <div className="period-text">
                                <span className="period-title">Periode 7 Hari Terakhir</span>
                                <span className="period-range">{dateRange}</span>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="stats-grid">
                            <div className="stat-box">
                                <IonIcon icon={timeOutline} className="stat-box-icon primary" />
                                <span className="stat-box-value">{formatDuration(totalDuration)}</span>
                                <span className="stat-box-label">Total Durasi</span>
                            </div>
                            <div className="stat-box">
                                <IonIcon icon={layersOutline} className="stat-box-icon success" />
                                <span className="stat-box-value">{categoryCount}</span>
                                <span className="stat-box-label">Kategori</span>
                            </div>
                            <div className="stat-box">
                                <IonIcon icon={trendingUpOutline} className="stat-box-icon warning" />
                                <span className="stat-box-value">{formatDuration(avgDuration)}</span>
                                <span className="stat-box-label">Rata-rata/Hari</span>
                            </div>
                        </div>

                        {/* Weekly Bar Chart */}
                        <div className="chart-card">
                            <h3 className="chart-title">Aktivitas Mingguan</h3>
                            <p className="chart-subtitle">Total durasi aktivitas per hari</p>
                            <div className="chart-wrapper bar-chart">
                                <Bar data={barData} options={barOptions} />
                            </div>
                        </div>

                        {/* Category Doughnut Chart */}
                        <div className="chart-card">
                            <h3 className="chart-title">Kategori Aktivitas</h3>
                            <p className="chart-subtitle">Distribusi waktu per kategori</p>
                            <div className="doughnut-container">
                                <div className="chart-wrapper doughnut-chart">
                                    <Doughnut data={doughnutData} options={doughnutOptions} />
                                    {categoryStats.length > 0 && (
                                        <div className="doughnut-center">
                                            <span className="center-percentage">
                                                {Math.round(categoryStats[0]?.percentage || 0)}%
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div className="chart-legend">
                                    {categoryStats.map((stat) => (
                                        <div key={stat.category} className="legend-item">
                                            <div
                                                className="legend-color"
                                                style={{ backgroundColor: CATEGORY_COLORS[stat.category] }}
                                            />
                                            <span className="legend-label">{stat.category}</span>
                                            <span className="legend-value">{formatDurationReadable(stat.total_duration)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Detail per Kategori */}
                        <div className="chart-card">
                            <h3 className="chart-title">Detail per Kategori</h3>
                            <div className="category-details">
                                {categoryStats.map((stat) => (
                                    <div key={stat.category} className="category-row">
                                        <div
                                            className="category-indicator"
                                            style={{ backgroundColor: CATEGORY_COLORS[stat.category] }}
                                        />
                                        <span className="category-name">{stat.category}</span>
                                        <span className="category-duration">{formatDurationReadable(stat.total_duration)}</span>
                                    </div>
                                ))}
                                {categoryStats.length === 0 && (
                                    <p className="no-data">Belum ada data</p>
                                )}
                            </div>
                            <div className="category-bars">
                                {categoryStats.map((stat) => (
                                    <div key={stat.category} className="bar-row">
                                        <div
                                            className="bar-fill"
                                            style={{
                                                width: `${stat.percentage}%`,
                                                backgroundColor: CATEGORY_COLORS[stat.category]
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </IonContent>
        </IonPage>
    );
};

export default Charts;
