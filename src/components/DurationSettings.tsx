"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ref, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from './ui/skeleton';

type Durations = {
  lesson: number;
  recess: number;
  home: number;
};

const durationSchema = z.object({
  lesson: z.coerce.number().min(0, "Must be positive"),
  recess: z.coerce.number().min(0, "Must be positive"),
  home: z.coerce.number().min(0, "Must be positive"),
});

type DurationSettingsProps = {
  initialDurations: Durations | null;
  disabled: boolean;
  onInteraction: () => void;
};

const DurationSettings: React.FC<DurationSettingsProps> = ({ initialDurations, disabled, onInteraction }) => {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof durationSchema>>({
    resolver: zodResolver(durationSchema),
    values: initialDurations || { lesson: 0, recess: 0, home: 0 },
  });
  
  useEffect(() => {
    if (initialDurations) {
      form.reset(initialDurations);
    }
  }, [initialDurations, form]);


  const onSubmit = async (data: z.infer<typeof durationSchema>) => {
    if (disabled) {
        onInteraction();
        return;
    }
    try {
      await update(ref(db, 'settings'), { durations: data });
      toast({ title: "Success", description: "Durations updated successfully." });
    } catch (error) {
      console.error("Error updating durations:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to update durations." });
    }
  };

  return (
    <Card className={disabled ? 'opacity-50' : ''} onClick={disabled ? onInteraction : undefined}>
      <CardHeader>
        <CardTitle>Duration Settings</CardTitle>
        <CardDescription>Global bell durations in seconds.</CardDescription>
      </CardHeader>
      <CardContent>
        {initialDurations ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <fieldset disabled={disabled} className="space-y-4">
                <FormField
                  control={form.control}
                  name="lesson"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lesson Bell Duration</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="recess"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recess Bell Duration</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 2" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="home"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Home Bell Duration</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </fieldset>
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || disabled}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save Durations'}
              </Button>
            </form>
          </Form>
        ) : (
          <div className="space-y-8">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DurationSettings;
