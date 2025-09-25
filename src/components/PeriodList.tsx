import React from 'react';
import { Period } from './BellwiseDashboard';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, School, Coffee, Home, Clock } from 'lucide-react';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { Switch } from './ui/switch';
import { Checkbox } from './ui/checkbox';

type PeriodListProps = {
  periods: Period[];
  onEdit: (period: Period) => void;
  onDelete: (id: string) => void;
  onToggleActive: (period: Period) => void;
  loading: boolean;
  disabled: boolean;
  selectedPeriods: Set<string>;
  onToggleSelection: (periodId: string) => void;
  onToggleAll: (isChecked: boolean) => void;
};

const PeriodIcon = ({ type }: { type: Period['type'] }) => {
  switch (type) {
    case 'lesson':
      return <School className="w-5 h-5 text-chart-1" />;
    case 'recess':
      return <Coffee className="w-5 h-5 text-chart-4" />;
    case 'home':
      return <Home className="w-5 h-5 text-chart-2" />;
    default:
      return null;
  }
};

const PeriodList: React.FC<PeriodListProps> = ({ 
  periods, 
  onEdit, 
  onDelete, 
  onToggleActive, 
  loading, 
  disabled,
  selectedPeriods,
  onToggleSelection,
  onToggleAll
 }) => {
  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
      </div>
    );
  }

  if (periods.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-10">
        <Clock className="mx-auto h-12 w-12" />
        <p className="mt-4">No periods scheduled yet.</p>
        <p>Click "Add Period" to get started.</p>
      </div>
    );
  }

  const allSelected = periods.length > 0 && selectedPeriods.size === periods.length;
  const isIndeterminate = selectedPeriods.size > 0 && selectedPeriods.size < periods.length;

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
             <TableHead className="w-[50px]">
              <Checkbox
                checked={allSelected}
                onCheckedChange={(isChecked) => onToggleAll(isChecked as boolean)}
                aria-label="Select all periods"
                disabled={disabled}
              />
            </TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {periods.map((period) => (
            <TableRow key={period.id} data-state={selectedPeriods.has(period.id) && "selected"}>
              <TableCell>
                <Checkbox
                  checked={selectedPeriods.has(period.id)}
                  onCheckedChange={() => onToggleSelection(period.id)}
                  aria-label={`Select period at ${period.time}`}
                  disabled={disabled}
                />
              </TableCell>
              <TableCell className="font-medium">{period.time}</TableCell>
              <TableCell>
                <Badge variant="outline" className="flex items-center gap-2 w-fit">
                    <PeriodIcon type={period.type} />
                    <span className="capitalize">{period.type}</span>
                </Badge>
              </TableCell>
              <TableCell>
                <Switch
                  checked={period.active}
                  onCheckedChange={() => onToggleActive(period)}
                  aria-label={`Toggle period at ${period.time}`}
                  disabled={disabled}
                />
              </TableCell>
              <TableCell className="text-right space-x-2">
                <Button variant="ghost" size="icon" onClick={() => onEdit(period)} disabled={disabled}>
                  <Pencil className="w-4 h-4" />
                  <span className="sr-only">Edit</span>
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onDelete(period.id)} className="text-destructive hover:text-destructive" disabled={disabled}>
                  <Trash2 className="w-4 h-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default PeriodList;
