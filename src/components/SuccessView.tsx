import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, ExternalLink, CheckCircle, Plus } from 'lucide-react';

interface CreatedEvent {
  type: 'opens' | 'deadline';
  id: string;
  htmlLink: string;
  summary: string;
}

interface SuccessViewProps {
  events: CreatedEvent[];
  applicationName: string;
  onAddAnother: () => void;
  onSignOut: () => void;
}

const SuccessView = ({ events, applicationName, onAddAnother, onSignOut }: SuccessViewProps) => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">DeadlineSync</h1>
          </div>
          <Button variant="outline" onClick={onSignOut} size="sm">
            Sign Out
          </Button>
        </div>

        {/* Success Card */}
        <Card className="shadow-soft border-0 mb-6">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-success rounded-full mx-auto flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-success-foreground" />
            </div>
            <CardTitle className="text-xl text-foreground">Successfully Added!</CardTitle>
            <CardDescription>
              Created 2 events for <span className="font-semibold text-foreground">{applicationName}</span> in your Google Calendar
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-4 bg-muted rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <Calendar className={`w-5 h-5 ${
                      event.type === 'opens' ? 'text-accent' : 'text-primary'
                    }`} />
                    <div>
                      <p className="font-medium text-foreground">{event.summary}</p>
                      <p className="text-sm text-muted-foreground">
                        {event.type === 'opens' ? 'Application opens' : 'Application deadline'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                    className="text-primary hover:text-primary"
                  >
                    <a
                      href={event.htmlLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-1"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>

            <div className="bg-card p-4 rounded-lg border">
              <div className="flex items-start space-x-3">
                <Calendar className="w-5 h-5 text-success mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Reminders Set</p>
                  <p className="text-sm text-muted-foreground">
                    You'll get popup notifications 1 week, 3 days, and 1 day before each date.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={onAddAnother}
            className="flex-1 bg-gradient-primary hover:opacity-90 shadow-soft"
            size="lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Another Application
          </Button>
          <Button
            variant="outline"
            asChild
            className="flex-1"
            size="lg"
          >
            <a
              href="https://calendar.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Open Google Calendar
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SuccessView;