"use client";

import React, { useState } from 'react';
import { ref, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Power, History } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from './ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { format } from 'date-fns';


type ControlData = {
  enabled: boolean;
  manualOverride: { trigger: boolean, lastIssued?: string };
} | null;

type ControlPanelProps = {
  controlData: ControlData
};

const ControlPanel: React.FC<ControlPanelProps> = ({ controlData }) => {
  const { toast } = useToast();
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const handleMasterSwitchToggle = async (enabled: boolean) => {
    try {
      await update(ref(db, 'control'), { enabled });
      toast({ title: "Master Switch Updated", description: `All bells are now ${enabled ? 'enabled' : 'suspended'}.` });
    } catch (error) {
      console.error("Error updating master switch:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to update master switch." });
    }
  };

  const handleManualBellTrigger = async () => {
    try {
      await update(ref(db, 'control/manualOverride'), {
        trigger: true,
        lastIssued: new Date().toISOString()
      });
      toast({ title: "Emergency Bell Triggered", description: "The manual bell has been activated.", variant: "destructive" });
      setIsAlertOpen(false);
    } catch (error) {
      console.error("Error triggering manual bell:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to trigger emergency bell." });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Control</CardTitle>
        <CardDescription>Master controls for the bell system.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {controlData ? (
          <>
            <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
              <div className="flex items-center gap-3">
                <Power className="w-5 h-5 text-primary" />
                <div>
                  <Label htmlFor="master-switch" className="font-bold">Master Switch</Label>
                  <p className="text-sm text-muted-foreground">Suspend/resume all bells.</p>
                </div>
              </div>
              <Switch
                id="master-switch"
                checked={controlData.enabled}
                onCheckedChange={handleMasterSwitchToggle}
                aria-label="Master bell switch"
              />
            </div>

            <div className="flex flex-col gap-3 p-4 bg-background rounded-lg border">
                <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                    <div>
                        <p className="font-bold">Manual/Emergency Bell</p>
                    </div>
                </div>
                 <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      Trigger Emergency Bell
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action will trigger the manual/emergency bell immediately. This should only be used for emergencies or special announcements.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleManualBellTrigger}>
                        Yes, Trigger Bell
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                {controlData.manualOverride?.lastIssued && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
                    <History className="w-4 h-4" />
                    <span>Last triggered: {format(new Date(controlData.manualOverride.lastIssued), "PPpp")}</span>
                  </div>
                )}
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ControlPanel;
