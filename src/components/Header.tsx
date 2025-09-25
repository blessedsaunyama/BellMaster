import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import SystemStatus from './SystemStatus';
import { ThemeToggle } from './ThemeToggle';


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
        <div className="text-center h-full flex items-center justify-center">
            <p className="text-5xl md:text-7xl font-bold font-code tracking-wider text-foreground min-h-[84px] flex items-center">
                {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : <span className="opacity-0">00:00:00</span>}
            </p>
        </div>
    );
};


const Header: React.FC<HeaderProps> = ({ lastSeen }) => {
  return (
    <header className="space-y-6">
      <div className="grid grid-cols-3 items-start gap-4">
        <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
            <Bell className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-primary font-headline pt-1">
            BellMaster
            </h1>
        </div>
        <div className="flex justify-center">
            <CurrentTime />
        </div>
        <div className="flex justify-end items-center gap-4">
            <SystemStatus lastSeen={lastSeen} />
            <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
