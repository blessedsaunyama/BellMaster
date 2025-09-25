import React from 'react';
import { Bell } from 'lucide-react';
import SystemStatus from './SystemStatus';

type HeaderProps = {
    lastSeen: number | undefined;
};

const Header: React.FC<HeaderProps> = ({ lastSeen }) => {
  return (
    <header className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Bell className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-primary font-headline">
          BellWise
        </h1>
      </div>
      <div className="flex flex-col items-end">
        <SystemStatus lastSeen={lastSeen} />
      </div>
    </header>
  );
};

export default Header;
