"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, set, push, child, remove, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { PlusCircle, Trash2 } from 'lucide-react';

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
  AlertDialogCancel,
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
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [deletingPeriodId, setDeletingPeriodId] = useState<string | null>(null);
  const [selectedPeriods, setSelectedPeriods] = useState<Set<string>>(new Set());
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);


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

  const handleDeleteConfirmation = (periodId: string) => {
    if (!controlData?.enabled) {
      setShowSystemOffAlert(true);
      return;
    }
    setDeletingPeriodId(periodId);
    setShowDeleteAlert(true);
  };
  
  const handleDeletePeriod = async () => {
    if (!deletingPeriodId) return;

    try {
      await remove(ref(db, `periods/${deletingPeriodId}`));
      toast({ title: "Success", description: "Period deleted." });
    } catch (error) {
      console.error("Error deleting period:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to delete period." });
    } finally {
      setShowDeleteAlert(false);
      setDeletingPeriodId(null);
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

  const handleTogglePeriodSelection = (periodId: string) => {
    setSelectedPeriods(prev => {
      const newSelection = new Set(prev);
      if (newSelection.has(periodId)) {
        newSelection.delete(periodId);
      } else {
        newSelection.add(periodId);
      }
      return newSelection;
    });
  };

  const handleToggleAllPeriods = (isChecked: boolean) => {
    if (isChecked) {
      setSelectedPeriods(new Set(sortedPeriods.map(p => p.id)));
    } else {
      setSelectedPeriods(new Set());
    }
  };

  const handleBatchDelete = async () => {
    if (!controlData?.enabled) {
      setShowSystemOffAlert(true);
      return;
    }
    const updates: { [key: string]: null } = {};
    selectedPeriods.forEach(id => {
      updates[`/periods/${id}`] = null;
    });

    try {
      await update(ref(db), updates);
      toast({ title: "Success", description: `${selectedPeriods.size} periods deleted.` });
    } catch (error) {
      console.error("Error batch deleting periods:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to delete selected periods." });
    } finally {
      setSelectedPeriods(new Set());
      setShowBatchDeleteAlert(false);
    }
  };
  
  const isSystemEnabled = controlData?.enabled ?? false;

  return (
    <div className="space-y-8">
      <Header lastSeen={controlData?.heartbeat.lastSeen} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className={!isSystemEnabled ? 'opacity-50' : ''}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Bell Schedule</CardTitle>
                <CardDescription>Manage your daily bell periods.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {selectedPeriods.size > 0 && (
                  <Button variant="destructive" onClick={() => !isSystemEnabled ? setShowSystemOffAlert(true) : setShowBatchDeleteAlert(true)}>
                    <Trash2 className="mr-2" />
                    Delete ({selectedPeriods.size})
                  </Button>
                )}
                <Button onClick={handleAddNewPeriod}>
                  <PlusCircle className="mr-2" /> Add Period
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <PeriodList
                periods={sortedPeriods}
                onEdit={handleEditPeriod}
                onDelete={handleDeleteConfirmation}
                onToggleActive={handleToggleActive}
                loading={loading}
                disabled={!isSystemEnabled}
                selectedPeriods={selectedPeriods}
                onToggleSelection={handleTogglePeriodSelection}
                onToggleAll={handleToggleAllPeriods}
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

        <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the period.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeletePeriod} className="bg-destructive hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={showBatchDeleteAlert} onOpenChange={setShowBatchDeleteAlert}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {selectedPeriods.size} periods?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the selected periods.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleBatchDelete} className="bg-destructive hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );
};

export default BellwiseDashboard;
