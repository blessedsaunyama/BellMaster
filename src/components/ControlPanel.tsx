"use client";

import React from 'react';
import { ref, set, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Power } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from './ui/skeleton';

type ControlData = {
  enabled: boolean;
  manualOverride: { trigger: boolean };
} | null;

type ControlPanelProps = {
  controlData: ControlData
};

const ControlPanel: React.FC<ControlPanelProps> = ({ controlData }) => {
  const { toast } = useToast();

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
    if (window.confirm("Are you sure you want to trigger the manual/emergency bell?")) {
      try {
        await set(ref(db, 'control/manualOverride/trigger'), true);
        toast({ title: "Emergency Bell Triggered", description: "The manual bell has been activated.", variant: "destructive" });
      } catch (error) {
        console.error("Error triggering manual bell:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to trigger emergency bell." });
      }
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
                  <p className="text-xs font-code text-muted-foreground mt-1">/control/enabled</p>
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
                        <p className="text-xs font-code text-muted-foreground mt-1">/control/manualOverride/trigger</p>
                    </div>
                </div>
                <Button
                    variant="destructive"
                    className="w-full"
                    onClick={handleManualBellTrigger}
                >
                    Trigger Emergency Bell
                </Button>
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
