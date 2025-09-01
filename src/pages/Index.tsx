import { useEffect, useState } from 'react';
import GoogleSignIn from '@/components/GoogleSignIn';
import DeadlineForm from '@/components/DeadlineForm';
import SuccessView from '@/components/SuccessView';
import CaptureInstall from '@/components/CaptureInstall';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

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
  const [lastCreatedEvents, setLastCreatedEvents] = useState<CreatedEvent[]>([]);
  const [lastApplicationName, setLastApplicationName] = useState<string>('');
  const [savedApplications, setSavedApplications] = useState<Tables<'applications'>[]>([]);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (session) {
        if (!isMounted) return;
        setAppState('signedIn');
        await fetchSavedApplications();
      } else {
        if (!isMounted) return;
        setAppState('signedOut');
      }
    };
    init();
    const { data: listener } = supabase.auth.onAuthStateChange((_, session) => {
      if (session) {
        setAppState('signedIn');
        fetchSavedApplications();
      } else {
        setAppState('signedOut');
        setSavedApplications([]);
      }
    });
    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = () => {
    supabase.auth.signOut();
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

    // Use Google Calendar API with access token from Supabase session
    const { data: sessionData } = await supabase.auth.getSession();
    const providerToken = (sessionData.session as any)?.provider_token as string | undefined;
    if (!providerToken) {
      throw new Error('Missing Google access token. Please sign in again.');
    }

    const createEvent = async (summary: string, start: string, end: string) => {
      const body = {
        summary,
        description: baseDescription,
        start: { dateTime: start, timeZone: 'Africa/Lagos' },
        end: { dateTime: end, timeZone: 'Africa/Lagos' },
        reminders
      };
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${providerToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Google Calendar error: ${err}`);
      }
      const json = await res.json();
      return json as { id: string; htmlLink: string };
    };

    const opensEvent = await createEvent(`Opens: ${data.name}`, opensStart, opensEnd);
    const deadlineEvent = await createEvent(`Deadline: ${data.name}`, deadlineStart, deadlineEnd);

    return [
      { type: 'opens', id: opensEvent.id, htmlLink: opensEvent.htmlLink, summary: `Opens: ${data.name}` },
      { type: 'deadline', id: deadlineEvent.id, htmlLink: deadlineEvent.htmlLink, summary: `Deadline: ${data.name}` }
    ];
  };

  const handleFormSubmit = async (data: ApplicationData) => {
    try {
      const events = await createCalendarEvents(data);
      // Persist in Supabase
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData.session;
      if (!session) throw new Error('Not signed in');
      const userId = session.user.id;

      const opens = events.find(e => e.type === 'opens')!;
      const deadline = events.find(e => e.type === 'deadline')!;

      const { error } = await supabase
        .from('applications')
        .insert({
          user_id: userId,
          name: data.name,
          opens_date: data.opensDate,
          deadline_date: data.deadlineDate,
          portal_url: data.url || null,
          notes: data.notes || null,
          opens_event_id: opens.id,
          opens_event_link: opens.htmlLink,
          deadline_event_id: deadline.id,
          deadline_event_link: deadline.htmlLink
        });
      if (error) throw error;
      await fetchSavedApplications();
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

  const fetchSavedApplications = async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData.session;
    if (!session) return;
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setSavedApplications(data as Tables<'applications'>[]);
  };

  if (appState === 'signedOut') {
    return <GoogleSignIn />;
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
    <div className="space-y-6">
      <div className="container max-w-2xl mx-auto px-4">
        <CaptureInstall />
      </div>
      <DeadlineForm
        onSubmit={handleFormSubmit}
        onSignOut={handleSignOut}
      />
      <div className="container max-w-2xl mx-auto px-4">
        <h2 className="text-lg font-semibold mb-2">Your saved reminders</h2>
        <div className="space-y-2">
          {savedApplications.map((app) => (
            <div key={app.id} className="p-4 bg-muted rounded-lg flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{app.name}</p>
                <p className="text-sm text-muted-foreground">Opens: {app.opens_date} • Deadline: {app.deadline_date}</p>
              </div>
              <a className="text-primary text-sm" href={app.deadline_event_link || 'https://calendar.google.com'} target="_blank" rel="noopener noreferrer">View</a>
            </div>
          ))}
          {savedApplications.length === 0 && (
            <p className="text-sm text-muted-foreground">No reminders yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
