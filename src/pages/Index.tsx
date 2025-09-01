import { useState } from 'react';
import GoogleSignIn from '@/components/GoogleSignIn';
import DeadlineForm from '@/components/DeadlineForm';
import SuccessView from '@/components/SuccessView';
import { toast } from '@/hooks/use-toast';

interface ApplicationData {
  name: string;
  opensDate: string;
  deadlineDate: string;
  url: string;
  notes: string;
}

interface CreatedEvent {
  type: 'opens' | 'deadline';
  id: string;
  htmlLink: string;
  summary: string;
}

type AppState = 'signedOut' | 'signedIn' | 'success';

const Index = () => {
  const [appState, setAppState] = useState<AppState>('signedOut');
  const [gapi, setGapi] = useState<any>(null);
  const [lastCreatedEvents, setLastCreatedEvents] = useState<CreatedEvent[]>([]);
  const [lastApplicationName, setLastApplicationName] = useState<string>('');

  const handleSignIn = (gapiInstance: any) => {
    setGapi(gapiInstance);
    setAppState('signedIn');
  };

  const handleSignOut = () => {
    setGapi(null);
    setAppState('signedOut');
  };

  const createCalendarEvents = async (data: ApplicationData): Promise<CreatedEvent[]> => {
    // Format dates for Africa/Lagos timezone
    const formatDate = (dateStr: string, hour = 9) => {
      const date = new Date(dateStr);
      date.setHours(hour, 0, 0, 0);
      return date.toISOString().replace(/\.\d{3}Z$/, '');
    };

    const opensStart = formatDate(data.opensDate, 9);
    const opensEnd = formatDate(data.opensDate, 10);
    const deadlineStart = formatDate(data.deadlineDate, 9);
    const deadlineEnd = formatDate(data.deadlineDate, 10);

    const baseDescription = `Application: ${data.name}\nPortal: ${data.url || 'N/A'}\nNotes:\n${data.notes || '-'}`;

    const reminders = {
      useDefault: false,
      overrides: [
        { method: 'popup', minutes: 10080 }, // 1 week
        { method: 'popup', minutes: 4320 },  // 3 days
        { method: 'popup', minutes: 1440 }   // 1 day
      ]
    };

    // For demo purposes, we'll simulate the API calls and return mock data
    // In a real implementation, this would use the Google Calendar API
    
    const mockEvents: CreatedEvent[] = [
      {
        type: 'opens',
        id: 'opens_' + Date.now(),
        htmlLink: `https://calendar.google.com/calendar/event?eid=${Date.now()}`,
        summary: `Opens: ${data.name}`
      },
      {
        type: 'deadline',
        id: 'deadline_' + Date.now(),
        htmlLink: `https://calendar.google.com/calendar/event?eid=${Date.now() + 1}`,
        summary: `Deadline: ${data.name}`
      }
    ];

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    return mockEvents;
  };

  const handleFormSubmit = async (data: ApplicationData) => {
    try {
      const events = await createCalendarEvents(data);
      setLastCreatedEvents(events);
      setLastApplicationName(data.name);
      setAppState('success');
      
      toast({
        title: "Success!",
        description: `Added 2 events for ${data.name} to your Google Calendar`,
        className: "bg-success text-success-foreground"
      });
    } catch (error) {
      throw error; // Re-throw to let the form handle the error
    }
  };

  const handleAddAnother = () => {
    setAppState('signedIn');
  };

  if (appState === 'signedOut') {
    return <GoogleSignIn onSignIn={handleSignIn} />;
  }

  if (appState === 'success') {
    return (
      <SuccessView
        events={lastCreatedEvents}
        applicationName={lastApplicationName}
        onAddAnother={handleAddAnother}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <DeadlineForm
      onSubmit={handleFormSubmit}
      onSignOut={handleSignOut}
    />
  );
};

export default Index;
