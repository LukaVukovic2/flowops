import React from 'react';
import ReactDOM from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { TranslationProvider } from './context/TranslationContext';
import Notification from './components/common/Notification';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TranslationProvider>
      <AuthProvider>
        <NotificationProvider>
          <App />
          <Notification />
        </NotificationProvider>
      </AuthProvider>
    </TranslationProvider>
  </React.StrictMode>
);
