"use client";

import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Loader } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type SystemStatusProps = {
  lastSeen: number | undefined;
};

const OFFLINE_THRESHOLD = 60000; // 1 minute in milliseconds

const SystemStatus: React.FC<SystemStatusProps> = ({ lastSeen }) => {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    if (lastSeen === undefined) {
      setIsOnline(null); // Loading state
      return;
    }

    const checkStatus = () => {
      const timeSinceHeartbeat = Date.now() - lastSeen;
      setIsOnline(timeSinceHeartbeat < OFFLINE_THRESHOLD);
    };

    checkStatus();
    const interval = setInterval(checkStatus, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [lastSeen]);

  if (isOnline === null) {
    return (
      <Badge variant="secondary" className="flex items-center gap-2 text-sm py-1.5 px-3">
        <Loader className="w-4 h-4 animate-spin" />
        Checking Status...
      </Badge>
    );
  }

  return (
    <Badge
      variant={isOnline ? 'default' : 'destructive'}
      className="flex items-center gap-2 text-sm py-1.5 px-3 transition-colors"
    >
      {isOnline ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
      {isOnline ? 'System Online' : 'System Offline'}
    </Badge>
  );
};

export default SystemStatus;
