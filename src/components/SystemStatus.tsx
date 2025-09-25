"use client";

import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Loader } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow, fromUnixTime } from 'date-fns';

type SystemStatusProps = {
  lastSeen: number | undefined;
};

const OFFLINE_THRESHOLD_MS = 60 * 1000; // 1 minute in milliseconds

const SystemStatus: React.FC<SystemStatusProps> = ({ lastSeen }) => {
  const [status, setStatus] = useState<'loading' | 'online' | 'offline'>('loading');
  const [lastSeenText, setLastSeenText] = useState('');

  useEffect(() => {
    if (lastSeen === undefined) {
      setStatus('loading');
      return;
    }

    const checkStatus = () => {
      const now = Date.now();
      const lastSeenDate = fromUnixTime(lastSeen / 1000); // Assuming lastSeen is in seconds or milliseconds
      
      // ESP32 seems to send milliseconds timestamp, no need to multiply by 1000
      const timeSinceHeartbeat = now - lastSeen;

      if (timeSinceHeartbeat < OFFLINE_THRESHOLD_MS) {
        setStatus('online');
      } else {
        setStatus('offline');
      }
      setLastSeenText(formatDistanceToNow(lastSeen, { addSuffix: true }));
    };

    checkStatus();
    const interval = setInterval(checkStatus, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [lastSeen]);

  if (status === 'loading') {
    return (
      <Badge variant="secondary" className="flex items-center gap-2 text-sm py-1.5 px-3">
        <Loader className="w-4 h-4 animate-spin" />
        Checking Status...
      </Badge>
    );
  }

  if (status === 'online') {
    return (
      <Badge
        variant={'default'}
        className="flex items-center gap-2 text-sm py-1.5 px-3 transition-colors"
      >
        <CheckCircle2 className="w-4 h-4" />
        System Online
      </Badge>
    );
  }

  return (
     <Badge
      variant={'destructive'}
      className="flex items-center gap-2 text-sm py-1.5 px-3 transition-colors"
    >
      <XCircle className="w-4 h-4" />
      <span>System Offline. Last seen {lastSeenText}</span>
    </Badge>
  );
};

export default SystemStatus;
