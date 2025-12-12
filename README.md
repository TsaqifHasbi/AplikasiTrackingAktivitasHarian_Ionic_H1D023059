# Daily Activity Tracker

Aplikasi tracking aktivitas harian dengan timer dan statistik grafik, dibangun dengan **Ionic + React + SQLite**.

## 📁 Struktur Folder

```
src/
├── database/                    # Layer Database
│   ├── sqlite.ts               # Connection manager SQLite
│   └── migrations/
│       └── index.ts            # Definisi schema & migrasi
│
├── models/                      # Type Definitions
│   ├── Activity.ts             # Model aktivitas
│   └── ActivityLog.ts          # Model log durasi
│
├── services/                    # Business Logic
│   ├── activityService.ts      # CRUD aktivitas
│   ├── activityLogService.ts   # CRUD log & statistik
│   └── timerService.ts         # Session timer
│
├── hooks/                       # Custom React Hooks
│   ├── useSQLite.ts            # Hook koneksi database
│   └── useTimer.ts             # Hook timer dengan start/pause/stop
│
├── pages/                       # Halaman Aplikasi
│   ├── Home/
│   │   ├── Home.tsx            # Halaman utama + daftar aktivitas
│   │   └── Home.css
│   ├── AddActivity/
│   │   ├── AddActivity.tsx     # Form tambah/edit aktivitas
│   │   └── AddActivity.css
│   ├── Timer/
│   │   ├── Timer.tsx           # Timer untuk tracking durasi
│   │   └── Timer.css
│   ├── History/
│   │   ├── History.tsx         # Riwayat aktivitas harian
│   │   └── History.css
│   └── Charts/
│       ├── Charts.tsx          # Grafik statistik mingguan
│       └── Charts.css
│
├── components/                  # Komponen Reusable
│   ├── ActivityItem.tsx        # Item aktivitas dengan sliding
│   ├── ActivityItem.css
│   ├── ActivityList.tsx        # Daftar aktivitas
│   └── ActivityList.css
│
├── utils/                       # Helper Functions
│   ├── date.ts                 # Utilitas tanggal
│   └── format.ts               # Format durasi & text
│
├── theme/
│   └── variables.css           # CSS Variables Ionic
│
├── App.tsx                     # Root component + routing
└── App.css                     # Global styles
```

## 🗄️ Database Schema

### Tabel: `activities`
| Column     | Type    | Description              |
|------------|---------|--------------------------|
| id         | INTEGER | Primary key, auto increment |
| name       | TEXT    | Nama aktivitas           |
| created_at | TEXT    | Timestamp pembuatan      |

### Tabel: `activity_logs`
| Column           | Type    | Description              |
|------------------|---------|--------------------------|
| id               | INTEGER | Primary key, auto increment |
| activity_id      | INTEGER | Foreign key ke activities |
| duration_seconds | INTEGER | Durasi dalam detik       |
| date             | TEXT    | Tanggal (YYYY-MM-DD)     |

## 🔧 Teknologi

- **Ionic Framework 8** - UI Components
- **React 19** - Frontend Framework
- **Capacitor** - Native Runtime
- **@capacitor-community/sqlite** - SQLite Database
- **jeep-sqlite** - Web SQLite Support
- **Chart.js + react-chartjs-2** - Grafik Statistik
- **TypeScript** - Type Safety

## 📱 Fitur Aplikasi

### 1. Manajemen Aktivitas
- Tambah aktivitas baru (olahraga, membaca, belajar, dll)
- Edit nama aktivitas
- Hapus aktivitas beserta semua log-nya
- Template aktivitas populer

### 2. Timer Tracking
- Start timer saat mulai aktivitas
- Pause/Resume timer
- Stop timer dan simpan durasi ke database
- Display real-time dengan format HH:MM:SS
- Circular progress indicator

### 3. Data Harian (Today)
- Ringkasan total durasi hari ini
- Daftar aktivitas dengan durasi masing-masing
- Pull-to-refresh

### 4. Riwayat (History)
- View mode: Harian atau Ringkasan
- Data 7 hari terakhir
- Progress bar persentase per aktivitas
- Total durasi mingguan

### 5. Grafik Statistik (Charts)
- Bar Chart: Durasi per hari
- Line Chart: Tren aktivitas mingguan
- Doughnut Chart: Distribusi waktu
- Switch antar tipe chart

## 🚀 Cara Menjalankan

### Development (Web)
```bash
npm install
npm run dev
```

### Build Production
```bash
npm run build
```

### Deploy ke Android
```bash
npx cap add android
npx cap sync
npx cap open android
```

### Deploy ke iOS
```bash
npx cap add ios
npx cap sync
npx cap open ios
```

## 🔌 API Services

### ActivityService
```typescript
activityService.create({ name: "Olahraga" })  // Tambah aktivitas
activityService.getAll()                       // Get semua aktivitas
activityService.getById(id)                    // Get by ID
activityService.update({ id, name })           // Update nama
activityService.delete(id)                     // Hapus aktivitas
```

### ActivityLogService
```typescript
activityLogService.create({ activity_id, duration_seconds, date })
activityLogService.getTodayLogs()              // Log hari ini
activityLogService.getTodayStats()             // Statistik hari ini
activityLogService.getWeeklyStats()            // Statistik mingguan
activityLogService.getWeeklyTotalByActivity()  // Total per aktivitas
```

### useTimer Hook
```typescript
const { 
  elapsedTime,      // Waktu dalam detik
  status,           // 'idle' | 'running' | 'paused'
  isRunning,        // Boolean
  formattedTime,    // "00:00" atau "00:00:00"
  start,            // Mulai timer
  pause,            // Pause timer
  resume,           // Lanjutkan dari pause
  stop,             // Stop & return durasi
  reset             // Reset ke 0
} = useTimer();
```

## 🎨 Theme

Aplikasi menggunakan dark mode dengan color palette:
- **Primary**: Indigo (#6366f1)
- **Secondary**: Violet (#8b5cf6)
- **Success**: Green (#22c55e)
- **Background**: Dark (#0f0f1a)
- **Card**: Dark Gray (#1a1a2e)

## 📝 Catatan Penting

1. **SQLite di Web**: Menggunakan `jeep-sqlite` untuk IndexedDB storage
2. **SQLite di Native**: Menggunakan native SQLite via Capacitor
3. **Data Persistence**: Data tersimpan secara lokal di device
4. **No Backend Required**: Aplikasi fully offline-first

## 👨‍💻 Author

H1D023059 - Daily Activity Tracker Project
