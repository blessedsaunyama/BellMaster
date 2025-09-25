"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, set, push, child, remove, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { PlusCircle } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import ControlPanel from '@/components/ControlPanel';
import DurationSettings from '@/components/DurationSettings';
import PeriodList from '@/components/PeriodList';
import PeriodForm from '@/components/PeriodForm';
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


// Types
export type PeriodType = 'lesson' | 'recess' | 'home';

export type Period = {
  id: string;
  time: string;
  type: PeriodType;
  active: boolean;
};

export type Durations = {
  lesson: number;
  recess: number;
  home: number;
};

export type ControlData = {
  enabled: boolean;
  heartbeat: {
    lastSeen: number;
  };
  manualOverride: {
    trigger: boolean;
    lastIssued?: string;
  };
};

const BellwiseDashboard: React.FC = () => {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [durations, setDurations] = useState<Durations | null>(null);
  const [controlData, setControlData] = useState<ControlData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<Period | null>(null);
  const [showSystemOffAlert, setShowSystemOffAlert] = useState(false);


  const { toast } = useToast();

  useEffect(() => {
    const scheduleRef = ref(db, 'periods');
    const settingsRef = ref(db, 'settings/durations');
    const controlRef = ref(db, 'control');

    const unsubscribeSchedule = onValue(scheduleRef, (snapshot) => {
      const data = snapshot.val();
      const periodsArray: Period[] = data ? Object.entries(data).map(([id, value]) => ({
        id,
        ...(value as Omit<Period, 'id'>),
      })) : [];
      setPeriods(periodsArray);
      setLoading(false);
    });

    const unsubscribeSettings = onValue(settingsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setDurations(data);
      }
    });

    const unsubscribeControl = onValue(controlRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setControlData(data);
      }
    });

    return () => {
      unsubscribeSchedule();
      unsubscribeSettings();
      unsubscribeControl();
    };
  }, []);

  const sortedPeriods = useMemo(() => {
    return [...periods].sort((a, b) => a.time.localeCompare(b.time));
  }, [periods]);

  const handleSavePeriod = async (periodData: Omit<Period, 'id'|'active'>) => {
    if (!controlData?.enabled) {
      setShowSystemOffAlert(true);
      return;
    }
    try {
      const dataToSave = { ...periodData, active: editingPeriod ? editingPeriod.active : true };
      if (editingPeriod) {
        await set(ref(db, `periods/${editingPeriod.id}`), dataToSave);
        toast({ title: "Success", description: "Period updated successfully." });
      } else {
        const newPeriodRef = push(child(ref(db), 'periods'));
        await set(newPeriodRef, dataToSave);
        toast({ title: "Success", description: "Period added successfully." });
      }
      setIsFormOpen(false);
      setEditingPeriod(null);
    } catch (error) {
      console.error("Error saving period:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to save period." });
    }
  };
  
  const handleDeletePeriod = async (periodId: string) => {
     if (!controlData?.enabled) {
      setShowSystemOffAlert(true);
      return;
    }
    try {
      await remove(ref(db, `periods/${periodId}`));
      toast({ title: "Success", description: "Period deleted." });
    } catch (error) {
      console.error("Error deleting period:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to delete period." });
    }
  };

  const handleToggleActive = async (period: Period) => {
    if (!controlData?.enabled) {
      setShowSystemOffAlert(true);
      return;
    }
    try {
      await update(ref(db, `periods/${period.id}`), { active: !period.active });
      toast({ title: "Success", description: `Period at ${period.time} is now ${!period.active ? 'active' : 'inactive'}.` });
    } catch (error) {
      console.error("Error toggling period active state:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to update period." });
    }
  };

  const handleEditPeriod = (period: Period) => {
    if (!controlData?.enabled) {
      setShowSystemOffAlert(true);
      return;
    }
    setEditingPeriod(period);
    setIsFormOpen(true);
  };
  
  const handleAddNewPeriod = () => {
    if (!controlData?.enabled) {
      setShowSystemOffAlert(true);
      return;
    }
    setEditingPeriod(null);
    setIsFormOpen(true);
  };
  
  const isSystemEnabled = controlData?.enabled ?? false;

  return (
    <div className="space-y-8">
      <Header lastSeen={controlData?.heartbeat.lastSeen} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className={!isSystemEnabled ? 'opacity-50 pointer-events-none' : ''}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Bell Schedule</CardTitle>
                <CardDescription>Manage your daily bell periods.</CardDescription>
              </div>
              <Button onClick={handleAddNewPeriod} disabled={!isSystemEnabled}>
                <PlusCircle className="mr-2" /> Add Period
              </Button>
            </CardHeader>
            <CardContent>
              <PeriodList
                periods={sortedPeriods}
                onEdit={handleEditPeriod}
                onDelete={handleDeletePeriod}
                onToggleActive={handleToggleActive}
                loading={loading}
                disabled={!isSystemEnabled}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <ControlPanel controlData={controlData} />
          <DurationSettings initialDurations={durations} disabled={!isSystemEnabled} onInteraction={() => !isSystemEnabled && setShowSystemOffAlert(true)}/>
        </div>
      </div>

      <PeriodForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSavePeriod}
        period={editingPeriod}
      />
      
       <AlertDialog open={showSystemOffAlert} onOpenChange={setShowSystemOffAlert}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>System is Turned Off</AlertDialogTitle>
              <AlertDialogDescription>
                The master switch is off, so all schedule operations are disabled. Please enable the system in the 'System Control' panel to make changes.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction onClick={() => setShowSystemOffAlert(false)}>
                OK
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );
};

export default BellwiseDashboard;
