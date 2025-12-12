/**
 * Daily Activity Tracker - Main App Component
 * Light Theme dengan Purple Accent
 */

import React, { useState } from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import {
  homeOutline,
  home,
  timeOutline,
  time,
  statsChartOutline,
  statsChart
} from 'ionicons/icons';

/* Pages */
import Home from './pages/Home/Home';
import AddActivity from './pages/AddActivity/AddActivity';
import Timer from './pages/Timer/Timer';
import History from './pages/History/History';
import Charts from './pages/Charts/Charts';

/* Hooks */
import { useSQLite } from './hooks/useSQLite';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './theme/variables.css';

/* App Styles */
import './App.css';

setupIonicReact({
  mode: 'ios'
});

const App: React.FC = () => {
  const { isReady, isLoading, error } = useSQLite();
  const [selectedTab, setSelectedTab] = useState<string>('home');

  if (isLoading) {
    return (
      <IonApp>
        <div className="app-loading">
          <div className="loading-content">
            <div className="loading-spinner"></div>
            <h2>Daily Activity Tracker</h2>
            <p>Mempersiapkan aplikasi...</p>
          </div>
        </div>
      </IonApp>
    );
  }

  if (error) {
    return (
      <IonApp>
        <div className="app-error">
          <div className="error-content">
            <div className="error-icon">⚠️</div>
            <h2>Terjadi Kesalahan</h2>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Coba Lagi
            </button>
          </div>
        </div>
      </IonApp>
    );
  }

  return (
    <IonApp>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route exact path="/home">
              <Home />
            </Route>
            <Route exact path="/history">
              <History />
            </Route>
            <Route exact path="/charts">
              <Charts />
            </Route>
            <Route exact path="/add-activity">
              <AddActivity />
            </Route>
            <Route exact path="/add-activity/:id">
              <AddActivity />
            </Route>
            <Route exact path="/timer/:activityId">
              <Timer />
            </Route>
            <Route exact path="/">
              <Redirect to="/home" />
            </Route>
          </IonRouterOutlet>

          <IonTabBar slot="bottom" className="app-tab-bar">
            <IonTabButton
              tab="home"
              href="/home"
              className={selectedTab === 'home' ? 'tab-selected' : ''}
              onClick={() => setSelectedTab('home')}
            >
              <IonIcon icon={selectedTab === 'home' ? home : homeOutline} />
              <IonLabel>Beranda</IonLabel>
            </IonTabButton>

            <IonTabButton
              tab="history"
              href="/history"
              className={selectedTab === 'history' ? 'tab-selected' : ''}
              onClick={() => setSelectedTab('history')}
            >
              <IonIcon icon={selectedTab === 'history' ? time : timeOutline} />
              <IonLabel>Riwayat</IonLabel>
            </IonTabButton>

            <IonTabButton
              tab="charts"
              href="/charts"
              className={selectedTab === 'charts' ? 'tab-selected' : ''}
              onClick={() => setSelectedTab('charts')}
            >
              <IonIcon icon={selectedTab === 'charts' ? statsChart : statsChartOutline} />
              <IonLabel>Statistik</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
