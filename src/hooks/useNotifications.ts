// ============================================================
// useNotifications — Notification Permission Hook
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import {
  isNotificationSupported,
  requestNotificationPermission,
} from '../services/notificationService';

export function useNotifications(): {
  isSupported: boolean;
  isGranted: boolean;
  isDenied: boolean;
  requestPermission: () => Promise<boolean>;
} {
  const [isSupported, setIsSupported] = useState(false);
  const [isGranted, setIsGranted] = useState(false);
  const [isDenied, setIsDenied] = useState(false);

  useEffect(() => {
    const supported = isNotificationSupported();
    setIsSupported(supported);

    if (supported) {
      setIsGranted(Notification.permission === 'granted');
      setIsDenied(Notification.permission === 'denied');
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const granted = await requestNotificationPermission();
    setIsGranted(granted);
    setIsDenied(!granted && isNotificationSupported() && Notification.permission === 'denied');
    return granted;
  }, []);

  return {
    isSupported,
    isGranted,
    isDenied,
    requestPermission,
  };
}
