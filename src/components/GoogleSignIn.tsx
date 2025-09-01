import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Shield, Clock } from 'lucide-react';

interface GoogleSignInProps {
  onSignIn: (gapi: any) => void;
}

const GoogleSignIn = ({ onSignIn }: GoogleSignInProps) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const initializeGapi = async () => {
      // Load the Google API script
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => {
        if (window.gapi) {
          window.gapi.load('auth2', () => {
            window.gapi.auth2.init({
              client_id: 'demo-client-id', // This would need to be configured
            });
          });
        }
      };
      document.head.appendChild(script);
    };

    initializeGapi();
  }, []);

  const handleSignIn = async () => {
    setIsLoading(true);
    try {
      // For demo purposes, we'll simulate the sign-in flow
      // In a real app, this would use the Google API
      setTimeout(() => {
        onSignIn(window.gapi);
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      console.error('Sign-in failed:', error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl mx-auto flex items-center justify-center shadow-elegant">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">DeadlineSync</h1>
          <p className="text-muted-foreground text-lg">
            Never miss application deadlines. Add opens & deadlines to Google Calendar with smart reminders.
          </p>
        </div>

        <Card className="shadow-soft border-0">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">Get Started</CardTitle>
            <CardDescription>
              Connect your Google Calendar to start tracking application deadlines
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-success" />
                <span>Secure Google Sign-In</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4 text-success" />
                <span>Calendar access only</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                <Clock className="w-4 h-4 text-success" />
                <span>Smart reminders: 1 week, 3 days, 1 day before</span>
              </div>
            </div>

            <Button 
              onClick={handleSignIn}
              disabled={isLoading}
              className="w-full bg-gradient-primary hover:opacity-90 shadow-soft"
              size="lg"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Connecting...</span>
                </div>
              ) : (
                'Sign in with Google'
              )}
            </Button>
            
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              By signing in, you grant permission to create calendar events. 
              No personal data is stored on our servers.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GoogleSignIn;