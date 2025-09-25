import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import SystemStatus from './SystemStatus';

type HeaderProps = {
    lastSeen: number | undefined;
};

const CurrentTime: React.FC = () => {
    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        setTime(new Date());
        const timerId = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []);

    return (
        <div className="text-center">
            <p className="text-5xl md:text-7xl font-bold font-code tracking-wider text-foreground h-[84px] flex items-center justify-center">
                {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : '00:00:00'}
            </p>
        </div>
    );
};


const Header: React.FC<HeaderProps> = ({ lastSeen }) => {
  return (
    <header className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
            <Bell className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-primary font-headline">
            BellMaster
            </h1>
        </div>
        <div className="flex-1 flex justify-center">
            <CurrentTime />
        </div>
        <div className="flex flex-col items-end">
            <SystemStatus lastSeen={lastSeen} />
        </div>
      </div>
    </header>
  );
};

export default Header;
