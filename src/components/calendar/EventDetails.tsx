
import React, { useState, useCallback, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useIsMobile } from '@/hooks/use-mobile';
import { logger } from '@/lib/logger';
import { useEventStore } from "@/lib/store";
import { useEventCRUD } from '@/hooks/use-event-crud';
import { useUndoRedo } from '@/hooks/use-undo-redo';
import { toast } from 'sonner';
import dayjs from 'dayjs';
import EnhancedEventForm from './EnhancedEventForm';
import { CalendarEventType } from '@/lib/stores/types';
import { useTodos } from '@/hooks/use-todos';
import { useMirrorSync } from '@/hooks/use-mirror-sync';
import { Calendar, Clock, CheckCircle, Lock, Unlock, Users, Repeat, AlertTriangle } from 'lucide-react';
import { RecurringEventEditDialog } from './RecurringEventEditDialog';
import { EditScope } from '@/hooks/use-recurring-events';

// Error boundary specific to EventDetails to catch rendering errors
class EventDetailsErrorBoundary extends Component<
  { children: ReactNode; onClose: () => void },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: ReactNode; onClose: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('EventDetails', 'Render error', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Dialog open={true} onOpenChange={() => {
          this.setState({ hasError: false, error: undefined });
          this.props.onClose();
        }}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle size={20} />
                Error Loading Event
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-muted-foreground">
                There was an error loading this event's details. The event data may be corrupted.
              </p>
              {import.meta.env.DEV && this.state.error && (
                <pre className="mt-2 text-xs bg-destructive/10 p-2 rounded overflow-auto">
                  {this.state.error.message}
                </pre>
              )}
            </div>
            <DialogFooter>
              <Button onClick={() => {
                this.setState({ hasError: false, error: undefined });
                this.props.onClose();
              }}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    }

    return this.props.children;
  }
}

interface EventDetailsProps {
  open: boolean;
  onClose: () => void;
}

const EventDetails: React.FC<EventDetailsProps> = ({ open, onClose }) => {
  const isMobile = useIsMobile();
  const selectedEvent = useEventStore(s => s.selectedEvent);
  const events = useEventStore(s => s.events);

  const { updateEvent, removeEvent } = useEventCRUD();
  const { trackDeleteEvent, trackUpdateEvent } = useUndoRedo();
  const { toggleTodo, deleteTodo } = useTodos();
  const { syncEventTitle, syncEventCompletion, deleteWithSync, getLinksForFast } = useMirrorSync();
  const [isEditing, setIsEditing] = useState(false);
  const [showRecurringDeleteDialog, setShowRecurringDeleteDialog] = useState(false);
  const [showRecurringEditDialog, setShowRecurringEditDialog] = useState(false);
  const [editScope, setEditScope] = useState<EditScope | null>(null);
  const [pendingUpdatedEvent, setPendingUpdatedEvent] = useState<CalendarEventType | null>(null);

  // Reset local edit state when the dialog closes so the next event opens in view mode
  useEffect(() => {
    if (!open) {
      setIsEditing(false);
      setShowRecurringDeleteDialog(false);
      setShowRecurringEditDialog(false);
      setEditScope(null);
      setPendingUpdatedEvent(null);
    }
  }, [open]);

  // Whether this is a recurring event / instance. Computed up here (null-safe)
  // because the executeUpdate callback below reads it — declaring it after the
  // early return left it in the temporal dead zone, so referencing it from the
  // useCallback dependency array threw on render and tripped the error boundary
  // ("Error Loading Event"). Must stay above the first hook that uses it.
  const isRecurringEvent = Boolean(
    selectedEvent && (
      selectedEvent.isRecurring ||
      selectedEvent.recurrenceParentId ||
      (selectedEvent.id && selectedEvent.id.includes('_'))
    )
  );

  // All hooks must be called before any early returns!
  // Memoize handleRecurringDeleteConfirm at the top level
  const handleRecurringDeleteConfirm = useCallback(async (scope: EditScope) => {
    if (!selectedEvent) return;

    try {
      // Synced/external recurring events (id starts with 'synced_'). The series is a
      // single synced doc expanded client-side; deleting the instance id alone used to
      // remove only the one occurrence even when the user picked "all". Pass the scope
      // through so removeEvent can delete the whole Google series for 'all'/'future'
      // and just the occurrence for 'single'.
      if (selectedEvent.id.startsWith('synced_')) {
        await removeEvent(selectedEvent.id, scope as 'single' | 'all' | 'thisAndFuture');
        toast.success(
          scope === 'single'
            ? "This occurrence has been removed"
            : scope === 'all'
            ? "All occurrences deleted"
            : "This and future occurrences deleted"
        );
        setShowRecurringDeleteDialog(false);
        onClose();
        return;
      }

      // Malleabite-native recurring events: split on '_' is safe (no 'synced_' prefix)
      const parentId = selectedEvent.recurrenceParentId ||
        (selectedEvent.id.includes('_') ? selectedEvent.id.split('_')[0] : selectedEvent.id);
      const instanceDate = selectedEvent.id.includes('_')
        ? selectedEvent.id.split('_')[1]
        : dayjs(selectedEvent.startsAt).format('YYYY-MM-DD');

      if (scope === 'single') {
        // Add exception to parent event — update parent so UI refreshes immediately
        const parentEvent = events.find(e => e.id === parentId);
        if (parentEvent) {
          const updatedParent = {
            ...parentEvent,
            recurrenceExceptions: [...(parentEvent.recurrenceExceptions || []), instanceDate],
          };
          await updateEvent(updatedParent);
          toast.success("This occurrence has been removed");
        } else {
          // Parent not in local store — delete the virtual instance directly
          await removeEvent(selectedEvent.id);
          toast.success("Event deleted");
        }
      } else if (scope === 'all') {
        await removeEvent(parentId);
        // Also delete any exception events that reference this parent
        // (created when user previously edited "this occurrence only")
        const childExceptions = events.filter(e => e.recurrenceParentId === parentId);
        for (const child of childExceptions) {
          await removeEvent(child.id);
        }
        toast.success("All occurrences deleted");
      } else if (scope === 'thisAndFuture') {
        // Truncate the series by setting endDate to the day before this occurrence
        const parentEvent = events.find(e => e.id === parentId);
        if (parentEvent) {
          const endDate = dayjs(selectedEvent.startsAt).subtract(1, 'day').format('YYYY-MM-DD');
          const updatedParent = {
            ...parentEvent,
            recurrenceRule: parentEvent.recurrenceRule ? {
              ...parentEvent.recurrenceRule,
              endDate,
              count: undefined,
            } : undefined,
          };
          await updateEvent(updatedParent);
          toast.success("This and future occurrences deleted");
        } else {
          await removeEvent(parentId);
          toast.success("This and future occurrences deleted");
        }
      }

      setShowRecurringDeleteDialog(false);
      onClose();
    } catch (error) {
      logger.error("EventDetails", "Error deleting recurring event", error);
      toast.error("Failed to delete event");
    }
  }, [selectedEvent, events, updateEvent, removeEvent, onClose]);

  const executeUpdate = useCallback(async (updatedEvent: CalendarEventType, scope?: EditScope) => {
    try {
      let result: { success: boolean; error?: unknown };
      const isSyncedEvent = selectedEvent.id.startsWith('synced_');
      
      if (isSyncedEvent) {
        result = await updateEvent({ ...updatedEvent, id: selectedEvent.id }, scope);
        
        // If scope is 'all', update all local instances in store for instant feedback
        if (scope === 'all' && result.success) {
          const store = useEventStore.getState();
          const lastUnderscore = selectedEvent.googleEventId ? selectedEvent.googleEventId.lastIndexOf('_') : -1;
          const masterGoogleId = lastUnderscore > 0 ? selectedEvent.googleEventId!.slice(0, lastUnderscore) : selectedEvent.googleEventId;
          const parentId = selectedEvent.recurrenceParentId || `synced_${selectedEvent.calendarId}_${masterGoogleId}`;
          const instancesToUpdate = store.events.filter(e => e.recurrenceParentId === parentId || e.id === parentId);
          instancesToUpdate.forEach(inst => {
            store.updateEvent({
              ...inst,
              title: updatedEvent.title,
              description: updatedEvent.description,
              location: updatedEvent.location,
              color: updatedEvent.color,
              isAllDay: updatedEvent.isAllDay,
            });
          });
        }
      } else if (isRecurringEvent && scope && scope !== 'all') {
        const parentId = selectedEvent.recurrenceParentId ||
          (selectedEvent.id.includes('_') ? selectedEvent.id.split('_')[0] : selectedEvent.id);
        const instanceDate = selectedEvent.id.includes('_')
          ? selectedEvent.id.split('_')[1]
          : dayjs(selectedEvent.startsAt).format('YYYY-MM-DD');

        if (scope === 'single') {
          // Add exception to parent and create standalone event for this occurrence
          const parentEvent = events.find(e => e.id === parentId);
          if (parentEvent) {
            const updatedParent = {
              ...parentEvent,
              recurrenceExceptions: [...(parentEvent.recurrenceExceptions || []), instanceDate],
            };
            await updateEvent(updatedParent);
          }
          const { id, recurrenceRule, isRecurring, recurrenceParentId, ...eventData } = updatedEvent;
          result = await updateEvent({ ...eventData, id: `${parentId}_exc_${instanceDate}` } as CalendarEventType);
        } else {
          // 'thisAndFuture' — update the parent event
          result = await updateEvent({ ...updatedEvent, id: parentId });
        }
      } else {
        result = await updateEvent(updatedEvent);
      }

      if (!result.success) return;

      // S2: If the title changed, propagate to linked entities
      if (updatedEvent.title && updatedEvent.title !== selectedEvent.title) {
        await syncEventTitle(selectedEvent.id, updatedEvent.title);
      }

      toast.success("Event updated");
      setIsEditing(false);
      setEditScope(null);
      setPendingUpdatedEvent(null);
      onClose();
    } catch (error) {
      logger.error("EventDetails", "Error updating event", error);
      toast.error("Failed to update event");
    }
  }, [selectedEvent, isRecurringEvent, events, updateEvent, syncEventTitle, onClose]);

  const handleRecurringEditConfirm = useCallback(async (scope: EditScope) => {
    setEditScope(scope);
    setShowRecurringEditDialog(false);
    if (pendingUpdatedEvent) {
      await executeUpdate(pendingUpdatedEvent, scope);
    }
  }, [pendingUpdatedEvent, executeUpdate]);

  // Early return if no event selected - AFTER all hooks
  if (!selectedEvent) {
    return null;
  }

  // Format time from startsAt and endsAt fields (wrapped in try-catch)
  const timeRange = (() => {
    try {
      if (selectedEvent.startsAt && selectedEvent.endsAt) {
        const start = dayjs(selectedEvent.startsAt);
        const end = dayjs(selectedEvent.endsAt);
        if (start.isValid() && end.isValid()) {
          return `${start.format('h:mm A')} - ${end.format('h:mm A')}`;
        }
      }
      // Fallback: try to extract from description (legacy format "HH:MM - HH:MM | Description")
      const descriptionParts = selectedEvent.description?.split('|') || [];
      const legacyTimeRange = descriptionParts[0]?.trim();
      if (legacyTimeRange && /^\d{2}:\d{2}\s*-\s*\d{2}:\d{2}$/.test(legacyTimeRange)) {
        return legacyTimeRange;
      }
      return 'All day';
    } catch (error) {
      logger.error('EventDetails', 'Error formatting time', error);
      return 'All day';
    }
  })();

  // Get actual description (not the time part)
  const actualDescription = (() => {
    try {
      const desc = selectedEvent.description || '';
      // If description contains the pipe format, extract the description part
      if (desc.includes('|')) {
        return desc.split('|').slice(1).join('|').trim();
      }
      // If description looks like a time range, return empty
      if (/^\d{2}:\d{2}\s*-\s*\d{2}:\d{2}$/.test(desc.trim())) {
        return '';
      }
      return desc;
    } catch (error) {
      logger.error('EventDetails', 'Error getting description', error);
      return '';
    }
  })();

  const handleDeleteClick = () => {
    if (isRecurringEvent) {
      setShowRecurringDeleteDialog(true);
    } else {
      handleDelete();
    }
  };

  const handleDelete = async () => {
    try {
      // If it's a todo event, also handle todo item
      if (selectedEvent.isTodo && selectedEvent.todoId) {
        // Only delete the calendar event, not the todo item
        logger.debug("EventDetails", "Removing todo calendar event", { id: selectedEvent.id });
      }

      // Track for undo before deleting
      trackDeleteEvent(selectedEvent);

      // S2: Check for linked entities and unlink them (keep linked entities, just remove links)
      const links = getLinksForFast('event', selectedEvent.id);
      if (links.length > 0) {
        await deleteWithSync('event', selectedEvent.id, 'unlink');
        toast.success("Event deleted · linked items kept");
      } else {
        await removeEvent(selectedEvent.id);
        toast.success("Event deleted");
      }
      onClose();
    } catch (error) {
      logger.error("EventDetails", "Error deleting event", error);
      toast.error("Failed to delete event");
    }
  };

  const handleComplete = async () => {
    try {
      if (!selectedEvent.todoId) {
        toast.error("No todo associated with this event");
        return;
      }

      // Toggle the todo to complete it
      await toggleTodo(selectedEvent.todoId);

      // Update calendar event to reflect completion
      const updatedEvent = {
        ...selectedEvent,
        color: "#22c55e", // Green color to indicate completion
      };

      await updateEvent(updatedEvent);

      // S2: Propagate completion to any other linked entities
      await syncEventCompletion(selectedEvent.id, true);

      toast.success("Todo marked as complete");
      onClose();
    } catch (error) {
      logger.error("EventDetails", "Error completing todo", error);
      toast.error("Failed to complete todo");
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleUpdate = async (updatedEvent: CalendarEventType) => {
    if (isRecurringEvent) {
      setPendingUpdatedEvent(updatedEvent);
      setShowRecurringEditDialog(true);
      return;
    }
    await executeUpdate(updatedEvent);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  // Format date for display
  const formattedDate = (() => {
    try {
      if (selectedEvent.date) {
        const dateObj = dayjs(selectedEvent.date);
        if (dateObj.isValid()) return dateObj.format('dddd, MMMM D, YYYY');
      }
      if (selectedEvent.startsAt) {
        const dateObj = dayjs(selectedEvent.startsAt);
        if (dateObj.isValid()) return dateObj.format('dddd, MMMM D, YYYY');
      }
      return 'Date not available';
    } catch (error) {
      logger.error('EventDetails', 'Error formatting date', error);
      return 'Date not available';
    }
  })();

  // Get participants if any
  const hasParticipants = selectedEvent.participants && selectedEvent.participants.length > 0;

  const contentBody = isEditing ? (
    <EnhancedEventForm
      initialEvent={selectedEvent}
      onSave={handleUpdate}
      onCancel={handleCancel}
    />
  ) : (
    <>
      {!isMobile && (
        <DialogHeader>
          <DialogTitle className="text-xl">{selectedEvent.title}</DialogTitle>
        </DialogHeader>
      )}
      {isMobile && (
        <SheetHeader className="pb-2">
          <SheetTitle className="text-xl">{selectedEvent.title}</SheetTitle>
        </SheetHeader>
      )}


              <div className="py-4 space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <span className="text-sm font-medium text-muted-foreground">Date</span>
                    <p className="text-foreground">{formattedDate}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <span className="text-sm font-medium text-muted-foreground">Time</span>
                    <p className="text-foreground">{timeRange}</p>
                  </div>
                </div>

                {actualDescription && (
                  <div className="mb-4 border-t pt-3">
                    <span className="text-sm font-medium text-muted-foreground block mb-1">Description</span>
                    <p className="text-foreground">{actualDescription}</p>
                  </div>
                )}

                {hasParticipants && (
                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Participants</span>
                      <p className="text-foreground">
                        {Array.isArray(selectedEvent.participants)
                          ? selectedEvent.participants.join(', ')
                          : String(selectedEvent.participants || '')}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mt-3 border-t pt-3">
                  {selectedEvent.isTodo && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/20 text-xs">
                      <CheckCircle size={14} />
                      <span>Todo</span>
                    </div>
                  )}

                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const updated = { ...selectedEvent, isLocked: !selectedEvent.isLocked };
                      await updateEvent(updated);
                      toast.success(updated.isLocked ? 'Event locked' : 'Event unlocked');
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs cursor-pointer transition-colors ${selectedEvent.isLocked
                        ? 'bg-yellow-500/20 hover:bg-yellow-500/30'
                        : 'bg-muted hover:bg-muted/80'
                      }`}
                  >
                    {selectedEvent.isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                    <span>{selectedEvent.isLocked ? 'Locked' : 'Unlocked'}</span>
                  </button>

                  {selectedEvent.hasAlarm && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/20 text-xs">
                      <Clock size={14} />
                      <span>Alarm</span>
                    </div>
                  )}

                  {selectedEvent.hasReminder && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 text-xs">
                      <Clock size={14} />
                      <span>Reminder</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-between gap-2 pt-2 border-t">
                <div>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteClick}
                    className="transition-colors hover:bg-destructive/90 w-full sm:w-auto"
                  >
                    Delete
                  </Button>
                </div>
                <div className="flex gap-2">
                  {selectedEvent.isTodo && (
                    <Button
                      variant="secondary"
                      onClick={handleComplete}
                      className="transition-colors hover:bg-secondary/80 flex-1 sm:flex-none"
                    >
                      Complete
                    </Button>
                  )}
                  <Button
                    onClick={handleEdit}
                    className="transition-colors hover:bg-primary/90 flex-1 sm:flex-none"
                  >
                    Edit
                  </Button>
                </div>
              </div>
            </>
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
          <SheetContent side="bottom" className="h-[85vh] overflow-y-auto rounded-t-2xl px-4 pb-8">
            {contentBody}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
          <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto bg-background/95 border-white/10">
            {contentBody}
          </DialogContent>
        </Dialog>
      )}

      {/* Recurring Event Delete Dialog */}
      {selectedEvent && isRecurringEvent && (
        <RecurringEventEditDialog
          open={showRecurringDeleteDialog}
          onOpenChange={setShowRecurringDeleteDialog}
          event={selectedEvent}
          action="delete"
          onConfirm={handleRecurringDeleteConfirm}
          onCancel={() => setShowRecurringDeleteDialog(false)}
        />
      )}

      {/* Recurring Event Edit Scope Dialog */}
      {selectedEvent && isRecurringEvent && (
        <RecurringEventEditDialog
          open={showRecurringEditDialog}
          onOpenChange={setShowRecurringEditDialog}
          event={selectedEvent}
          action="edit"
          onConfirm={handleRecurringEditConfirm}
          onCancel={() => setShowRecurringEditDialog(false)}
        />
      )}
    </>
  );
};

// Wrap EventDetails with error boundary
const EventDetailsWithErrorBoundary: React.FC<EventDetailsProps> = ({ open, onClose }) => {
  return (
    <EventDetailsErrorBoundary onClose={onClose}>
      <EventDetails open={open} onClose={onClose} />
    </EventDetailsErrorBoundary>
  );
};

export default EventDetailsWithErrorBoundary;
