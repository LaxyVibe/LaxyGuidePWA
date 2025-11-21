import React, { useEffect, useState } from 'react';
import './OfflineIndicator.css';

interface OfflineIndicatorProps {}

const OfflineIndicator: React.FC<OfflineIndicatorProps> = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowIndicator(true);
      setTimeout(() => setShowIndicator(false), 3000); // Hide after 3 seconds
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowIndicator(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Show indicator if initially offline
    if (!navigator.onLine) {
      setShowIndicator(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showIndicator) return null;

  return (
    <div className={`offline-indicator ${isOnline ? 'online' : 'offline'}`}>
      <div className="indicator-content">
        <span className="indicator-icon">
          {isOnline ? '🟢' : '🔴'}
        </span>
        <span className="indicator-text">
          {isOnline ? 'Back online!' : 'You are offline'}
        </span>
      </div>
    </div>
  );
};

export default OfflineIndicator;
