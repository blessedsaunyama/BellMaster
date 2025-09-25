"use client";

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
        // This will only run on the client, after initial hydration
        setTime(new Date());
        const timerId = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []); // Empty dependency array ensures this runs once on mount

    return (
        <div className="text-center h-full flex items-center justify-center">
            <p className="text-5xl font-bold font-code tracking-wider text-foreground min-h-[64px] flex items-center">
                 {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : <span className="opacity-0">00:00:00</span>}
            </p>
        </div>
    );
};


const Header: React.FC<HeaderProps> = ({ lastSeen }) => {
  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
            <Bell className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-primary font-headline">
            BellMaster
            </h1>
        </div>
        
        <div className="hidden md:flex flex-grow justify-center">
          <CurrentTime />
        </div>

        <div className="flex items-center gap-4">
            <SystemStatus lastSeen={lastSeen} />
            <ThemeToggle />
        </div>
      </div>
      <div className="flex justify-center md:hidden">
        <CurrentTime />
      </div>
    </header>
  );
};

export default Header;
