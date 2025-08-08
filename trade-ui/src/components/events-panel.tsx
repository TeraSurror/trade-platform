'use client';

import { useAppStore } from '@/lib/store';
import { format, parseISO, isAfter } from 'date-fns';

export function EventsPanel() {
  const { events, selectedSymbol } = useAppStore();

  const upcomingEvents = events.filter(event => 
    isAfter(parseISO(event.date), new Date())
  );

  return (
    <div className="bg-card rounded-lg border h-64 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Events</h3>
          <div className="flex items-center space-x-2">
            <button className="text-xs text-primary hover:text-primary/80 transition-colors">
              {selectedSymbol}
            </button>
            <span className="text-xs text-muted-foreground">•</span>
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Portfolio
            </button>
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className="flex-1 overflow-y-auto">
        {upcomingEvents.length > 0 ? (
          <div className="p-2 space-y-2">
            {upcomingEvents.map((event) => (
              <EventItem key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <div className="w-12 h-12 bg-secondary rounded-lg mx-auto mb-3 flex items-center justify-center">
                <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-sm">No upcoming events</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EventItem({ event }: { event: any }) {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'earnings':
        return '📊';
      case 'dividend':
        return '💰';
      case 'split':
        return '✂️';
      default:
        return '📅';
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'earnings':
        return 'bg-primary/20 text-primary';
      case 'dividend':
        return 'bg-success/20 text-success';
      case 'split':
        return 'bg-accent text-accent-foreground';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="p-3 hover:bg-accent/50 rounded-lg cursor-pointer border border-border">
      <div className="flex items-start space-x-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${getEventColor(event.type)}`}>
          {getEventIcon(event.type)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-foreground truncate">
              {event.title}
            </h4>
            <span className="text-xs text-muted-foreground ml-2">
              {event.symbol}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {format(parseISO(event.date), 'MMM dd, yyyy')}
          </p>
          {event.description && (
            <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-1">
              {event.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}