/**
 * Home Page
 * Dengan popup modal untuk mulai aktivitas baru
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonAlert,
    IonToast,
    IonButtons,
    IonButton,
    IonFab,
    IonFabButton,
    IonModal,
    IonSelect,
    IonSelectOption,
    RefresherEventDetail
} from '@ionic/react';
import {
    notificationsOutline,
    pauseCircle,
    stopCircle,
    playCircle,
    checkmarkCircle,
    timeOutline,
    trashOutline,
    add,
    fitnessOutline,
    briefcaseOutline,
    bookOutline,
    schoolOutline,
    appsOutline,
    heartOutline,
    bedOutline,
    colorPaletteOutline,
    playOutline,
    createOutline,
    // closeOutline
} from 'ionicons/icons';
import { useTimer } from '../../hooks/useTimer';
import { CATEGORY_COLORS, ActivityCategory, ACTIVITY_CATEGORIES } from '../../models/Activity';
import { ActivityLogWithName } from '../../models/ActivityLog';
import { activityService } from '../../services/activityService';
import { activityLogService } from '../../services/activityLogService';
import { formatDisplayDate, getTodayDate } from '../../utils/date';
import { formatDurationReadable } from '../../utils/format';
import './Home.css';

const getCategoryIcon = (category: ActivityCategory) => {
    const icons: Record<ActivityCategory, string> = {
        'Olahraga': fitnessOutline,
        'Membaca': bookOutline,
        'Belajar': schoolOutline,
        'Beribadah': heartOutline,
        'Bekerja': briefcaseOutline,
        'Istirahat': bedOutline,
        'Hobi': colorPaletteOutline,
        'Lainnya': appsOutline
    };
    return icons[category] || appsOutline;
};

const Home: React.FC = () => {
    const [todayLogs, setTodayLogs] = useState<ActivityLogWithName[]>([]);
    const [completedCount, setCompletedCount] = useState<number>(0);
    const [totalDuration, setTotalDuration] = useState<number>(0);
    const [, setLoading] = useState<boolean>(true);
    const [showToast, setShowToast] = useState<boolean>(false);
    const [toastMessage, setToastMessage] = useState<string>('');
    const [showDeleteAlert, setShowDeleteAlert] = useState<boolean>(false);
    const [logToDelete, setLogToDelete] = useState<ActivityLogWithName | null>(null);

    // Timer state
    const [currentLogId, setCurrentLogId] = useState<number | null>(null);
    const [currentActivity, setCurrentActivity] = useState<{ name: string; category: ActivityCategory } | null>(null);
    const [isTimerActive, setIsTimerActive] = useState<boolean>(false);

    // Modal state
    const [showModal, setShowModal] = useState<boolean>(false);
    const [newActivityName, setNewActivityName] = useState<string>('');
    const [newActivityCategory, setNewActivityCategory] = useState<ActivityCategory>('Olahraga');

    const {
        elapsedTime,
        status,
        start,
        pause,
        resume,
        stop,
        reset
    } = useTimer();

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const [logsData, countData, durationData] = await Promise.all([
                activityLogService.getTodayLogs(),
                activityLogService.getTodayCompletedCount(),
                activityLogService.getTodayTotalDuration()
            ]);
            setTodayLogs(logsData);
            setCompletedCount(countData);
            setTotalDuration(durationData);

            // Check for running log
            const runningLog = await activityLogService.getRunningLog();
            if (runningLog) {
                setCurrentLogId(runningLog.id || null);
                setCurrentActivity({
                    name: runningLog.activity_name || 'Aktivitas',
                    category: runningLog.category || 'Lainnya'
                });
                setIsTimerActive(true);
            }
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
        await loadData();
        event.detail.complete();
    };

    // Open modal to start new activity
    const handleOpenModal = () => {
        if (isTimerActive) {
            setToastMessage('Selesaikan aktivitas yang sedang berjalan terlebih dahulu');
            setShowToast(true);
            return;
        }
        setNewActivityName('');
        setNewActivityCategory('Olahraga');
        setShowModal(true);
    };

    // Start new activity from modal
    const handleStartActivity = async () => {
        if (!newActivityName.trim()) {
            setToastMessage('Masukkan nama aktivitas');
            setShowToast(true);
            return;
        }

        try {
            // Create new activity
            const activityId = await activityService.create({
                name: newActivityName.trim(),
                category: newActivityCategory
            });

            // Create log with running status
            const logId = await activityLogService.create({
                activity_id: activityId,
                duration_seconds: 0,
                date: getTodayDate(),
                start_time: new Date().toISOString(),
                status: 'running'
            });

            setCurrentLogId(logId);
            setCurrentActivity({
                name: newActivityName.trim(),
                category: newActivityCategory
            });
            setIsTimerActive(true);
            start();
            setShowModal(false);
            await loadData();
        } catch (error) {
            console.error('Error starting activity:', error);
            setToastMessage('Gagal memulai aktivitas');
            setShowToast(true);
        }
    };

    const handlePauseTimer = () => {
        pause();
    };

    const handleResumeTimer = () => {
        resume();
    };

    const handleStopTimer = async () => {
        const duration = stop();

        if (currentLogId && duration > 0) {
            try {
                await activityLogService.updateStatus(currentLogId, 'completed', duration);
                setToastMessage(`Tersimpan! ${formatDurationReadable(duration)}`);
                setShowToast(true);
                await loadData();
            } catch (error) {
                console.error('Error saving log:', error);
                setToastMessage('Gagal menyimpan');
                setShowToast(true);
            }
        }

        setCurrentLogId(null);
        setCurrentActivity(null);
        setIsTimerActive(false);
        reset();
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

    const formatTime = (seconds: number): string => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const formatTotalDuration = (seconds: number): string => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        return `${hrs}j ${mins}m`;
    };

    const today = getTodayDate();
    const todayFormatted = formatDisplayDate(today);

    return (
        <IonPage>
            <IonHeader className="ion-no-border">
                <IonToolbar className="home-toolbar">
                    <IonTitle className="home-title">
                        <div className="title-wrapper">
                            <span className="app-name">Daily Activity Tracker</span>
                            <span className="today-date">{todayFormatted}</span>
                        </div>
                    </IonTitle>
                    <IonButtons slot="end">
                        <IonButton>
                            <IonIcon slot="icon-only" icon={notificationsOutline} />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen className="home-content">
                <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
                    <IonRefresherContent />
                </IonRefresher>

                {/* Timer Card - Tap to Start or Show Running Timer */}
                {isTimerActive ? (
                    // Active Timer
                    <div className="timer-card active">
                        <div className="timer-activity-name">{currentActivity?.name}</div>
                        <div className="timer-display">{formatTime(elapsedTime)}</div>
                        <div className={`timer-status ${status}`}>
                            <IonIcon icon={playCircle} />
                            <span>
                                {status === 'running' && 'Berjalan'}
                                {status === 'paused' && 'Dijeda'}
                            </span>
                        </div>
                        <div className="timer-controls">
                            {status === 'running' ? (
                                <button className="control-btn pause" onClick={handlePauseTimer} aria-label="Jeda timer">
                                    <IonIcon icon={pauseCircle} />
                                </button>
                            ) : (
                                <button className="control-btn play" onClick={handleResumeTimer} aria-label="Lanjutkan timer">
                                    <IonIcon icon={playCircle} />
                                </button>
                            )}
                            <button className="control-btn stop" onClick={handleStopTimer} aria-label="Hentikan timer">
                                <IonIcon icon={stopCircle} />
                            </button>
                        </div>
                    </div>
                ) : (
                    // Start New Activity Card
                    <div className="timer-card start" onClick={handleOpenModal}>
                        <div className="start-icon">
                            <IonIcon icon={playOutline} />
                        </div>
                        <div className="start-title">Mulai Aktivitas Baru</div>
                        <div className="start-subtitle">Tap untuk memulai timer</div>
                    </div>
                )}

                {/* Stats Card */}
                <div className="stats-card">
                    <div className="stat-item">
                        <IonIcon icon={checkmarkCircle} className="stat-icon success" />
                        <span className="stat-value">{completedCount}</span>
                        <span className="stat-label">Selesai</span>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="stat-item">
                        <IonIcon icon={timeOutline} className="stat-icon primary" />
                        <span className="stat-value">{formatTotalDuration(totalDuration)}</span>
                        <span className="stat-label">Total Durasi</span>
                    </div>
                </div>

                {/* Today's Activities */}
                <div className="section-header">
                    <h3>Aktivitas Hari Ini</h3>
                    <span className="activity-count">{todayLogs.length} selesai</span>
                </div>

                <div className="activity-list">
                    {todayLogs.length === 0 ? (
                        <div className="empty-state">
                            <p>Belum ada aktivitas hari ini</p>
                        </div>
                    ) : (
                        todayLogs.map(log => (
                            <div key={log.id} className="activity-card">
                                <div
                                    className="card-icon"
                                    style={{ backgroundColor: `${CATEGORY_COLORS[log.category || 'Lainnya']}20` }}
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
                                            className="category-badge"
                                            style={{
                                                backgroundColor: `${CATEGORY_COLORS[log.category || 'Lainnya']}20`,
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
                                    {log.status === 'running' ? (
                                        <span className="status-badge running">Berlangsung</span>
                                    ) : (
                                        <>
                                            <span className="duration">{formatDurationReadable(log.duration_seconds)}</span>
                                            <span className="status-badge completed">Selesai</span>
                                        </>
                                    )}
                                </div>
                                <button
                                    className="delete-btn"
                                    onClick={() => {
                                        setLogToDelete(log);
                                        setShowDeleteAlert(true);
                                    }}
                                    aria-label="Hapus aktivitas"
                                >
                                    <IonIcon icon={trashOutline} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* FAB to start activity */}
                {!isTimerActive && (
                    <IonFab vertical="bottom" horizontal="end" slot="fixed">
                        <IonFabButton onClick={handleOpenModal}>
                            <IonIcon icon={add} />
                            <span className="fab-label">Mulai Aktivitas</span>
                        </IonFabButton>
                    </IonFab>
                )}

                {/* New Activity Modal */}
                <IonModal
                    isOpen={showModal}
                    onDidDismiss={() => setShowModal(false)}
                    className="new-activity-modal"
                >
                    <div className="modal-content">
                        <div className="modal-header">
                            <div className="modal-icon">
                                <IonIcon icon={createOutline} />
                            </div>
                            <h2>Aktivitas Baru</h2>
                        </div>

                        <div className="modal-body">
                            <div className="input-group">
                                <label>Nama Aktivitas</label>
                                <div className="input-wrapper">
                                    <IonIcon icon={createOutline} />
                                    {/* Native Input to avoid Shadow DOM borders */}
                                    <input
                                        type="text"
                                        value={newActivityName}
                                        placeholder="Contoh: Jogging pagi"
                                        onChange={(e) => setNewActivityName(e.target.value)}
                                        className="activity-input-native"
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Kategori</label>
                                <div className="select-wrapper">
                                    <IonIcon icon={getCategoryIcon(newActivityCategory)} style={{ color: CATEGORY_COLORS[newActivityCategory] }} />
                                    <IonSelect
                                        value={newActivityCategory}
                                        onIonChange={(e) => setNewActivityCategory(e.detail.value)}
                                        interface="popover"
                                        interfaceOptions={{
                                            cssClass: 'custom-popover'
                                        }}
                                        className="category-select"
                                    >
                                        {ACTIVITY_CATEGORIES.map(cat => (
                                            <IonSelectOption key={cat} value={cat}>{cat}</IonSelectOption>
                                        ))}
                                    </IonSelect>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={() => setShowModal(false)}>
                                Batal
                            </button>
                            <button className="btn-start" onClick={handleStartActivity}>
                                <IonIcon icon={playOutline} />
                                Mulai
                            </button>
                        </div>
                    </div>
                </IonModal>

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

export default Home;
