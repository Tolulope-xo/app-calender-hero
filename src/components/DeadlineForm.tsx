import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, ExternalLink, Plus, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ApplicationData {
  name: string;
  opensDate: string;
  deadlineDate: string;
  url: string;
  notes: string;
}

interface DeadlineFormProps {
  onSubmit: (data: ApplicationData) => void;
  onSignOut: () => void;
}

const DeadlineForm = ({ onSubmit, onSignOut }: DeadlineFormProps) => {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const initial: ApplicationData = {
    name: decodeURIComponent(params.get('name') || ''),
    url: decodeURIComponent(params.get('url') || ''),
    opensDate: params.get('opens') || '',
    deadlineDate: params.get('deadline') || '',
    notes: decodeURIComponent(params.get('notes') || ''),
  };
  const [formData, setFormData] = useState<ApplicationData>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasAutoSubmitted = useRef(false);

  const handleInputChange = (field: keyof ApplicationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Application name is required';
    }

    if (!formData.opensDate) {
      newErrors.opensDate = 'Opens date is required';
    }

    if (!formData.deadlineDate) {
      newErrors.deadlineDate = 'Deadline date is required';
    }

    if (formData.opensDate && formData.deadlineDate) {
      const opensDate = new Date(formData.opensDate);
      const deadlineDate = new Date(formData.deadlineDate);
      
      if (deadlineDate < opensDate) {
        newErrors.deadlineDate = 'Deadline must be on or after the opens date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSubmit(formData);
      
      // Reset form after successful submission
      setFormData({
        name: '',
        opensDate: '',
        deadlineDate: '',
        url: '',
        notes: ''
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create calendar events. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const auto = params.get('autosubmit');
    if (auto === '1' && !hasAutoSubmitted.current) {
      // If minimal required fields exist, auto-submit
      if (formData.name && formData.opensDate && formData.deadlineDate) {
        hasAutoSubmitted.current = true;
        // Create a synthetic submit event
        const event = new Event('submit', { bubbles: true, cancelable: true });
        const formEl = document.querySelector('form');
        formEl?.dispatchEvent(event);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

        <Card className="shadow-soft border-0">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Plus className="w-5 h-5 text-primary" />
              <span>Add Application Deadline</span>
            </CardTitle>
            <CardDescription>
              We'll create two events in your Google Calendar with automatic reminders
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Application Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Rhodes Scholarship, MIT Graduate Program"
                  className={errors.name ? 'border-destructive' : ''}
                />
                {errors.name && (
                  <div className="flex items-center space-x-2 text-sm text-destructive">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.name}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="opensDate">Opens On *</Label>
                  <Input
                    id="opensDate"
                    type="date"
                    value={formData.opensDate}
                    onChange={(e) => handleInputChange('opensDate', e.target.value)}
                    className={errors.opensDate ? 'border-destructive' : ''}
                  />
                  {errors.opensDate && (
                    <div className="flex items-center space-x-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4" />
                      <span>{errors.opensDate}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadlineDate">Deadline *</Label>
                  <Input
                    id="deadlineDate"
                    type="date"
                    value={formData.deadlineDate}
                    onChange={(e) => handleInputChange('deadlineDate', e.target.value)}
                    className={errors.deadlineDate ? 'border-destructive' : ''}
                  />
                  {errors.deadlineDate && (
                    <div className="flex items-center space-x-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4" />
                      <span>{errors.deadlineDate}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">Application Portal URL</Label>
                <Input
                  id="url"
                  type="url"
                  value={formData.url}
                  onChange={(e) => handleInputChange('url', e.target.value)}
                  placeholder="https://apply.example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Requirements to prepare, documents needed, etc."
                  rows={3}
                />
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Automatic Reminders</p>
                    <p className="text-sm text-muted-foreground">
                      We'll add popup reminders 1 week, 3 days, and 1 day before each date.
                      All events will be created in Africa/Lagos timezone (09:00-10:00).
                    </p>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-primary hover:opacity-90 shadow-soft"
                size="lg"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Adding to Calendar...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>Add to Calendar</span>
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DeadlineForm;