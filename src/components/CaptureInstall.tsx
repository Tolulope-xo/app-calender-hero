import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link as LinkIcon, Rocket, MousePointerClick } from 'lucide-react';

const APP_ORIGIN = 'https://deadly-buddy.lovable.app';

const CaptureInstall = () => {
  const bookmarklet = `javascript:(()=>{try{const t=document.title||'';const h=location.href;const sel=(window.getSelection&&window.getSelection().toString())||'';const text=document.body?document.body.innerText:'';const dateRegex=/(\\d{4}-\\d{2}-\\d{2})|(\\d{1,2}\\/\\d{1,2}\\/\\d{2,4})/g;const dates=(text.match(dateRegex)||[]).slice(0,2);const toISO=(s)=>{if(!s)return'';if(/\\d{4}-\\d{2}-\\d{2}/.test(s))return s;const m=s.match(/(\\d{1,2})\\/(\\d{1,2})\\/(\\d{2,4})/);if(!m)return'';const mm=m[1].padStart(2,'0');const dd=m[2].padStart(2,'0');let yy=m[3];if(yy.length===2)yy='20'+yy;return yy+'-'+mm+'-'+dd};const opens=toISO(dates[0]||'');const deadline=toISO(dates[1]||'');const name=encodeURIComponent(t.slice(0,120));const url=encodeURIComponent(h);const notes=encodeURIComponent(sel.slice(0,500));const qs=`+"'"+`?name=${name}&url=${url}${opens?`&opens=${opens}`:''}${deadline?`&deadline=${deadline}`:''}${notes?`&notes=${notes}`:''}&autosubmit=0`+"'"+`;window.open(${JSON.stringify(APP_ORIGIN)}+`+"'"+`/${qs}`+"'"+`, '_blank');}catch(e){alert('Could not capture this page');}})();`;

  return (
    <Card className="shadow-soft border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="w-5 h-5 text-primary" />
          1‑click capture for application pages
        </CardTitle>
        <CardDescription>
          Drag the button to your bookmarks bar. When on an application page, click it to send the page title, link, selected requirements, and detected dates here.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3 flex-wrap">
        <a href={bookmarklet} className="inline-flex">
          <Button variant="default" className="bg-gradient-primary">
            <MousePointerClick className="w-4 h-4 mr-2" />
            Save to DeadlineSync
          </Button>
        </a>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="uppercase">Captures</Badge>
          <span className="flex items-center gap-1"><LinkIcon className="w-3 h-3" /> URL</span>
          <span>Title</span>
          <span>Selected text → Notes</span>
          <span>Dates (auto-detected if present)</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default CaptureInstall;

