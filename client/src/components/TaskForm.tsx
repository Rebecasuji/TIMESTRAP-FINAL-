import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Play, Square, Save, Clock, X, Check, Plus, Search } from 'lucide-react';
import { PROJECT_OPTIONS } from '@shared/schema';

interface Task {
  id?: string;
  project: string;
  title: string;
  subTask?: string;
  description: string;
  problemAndIssues: string;
  quantify: string;
  achievements: string;
  scopeOfImprovements: string;
  toolsUsed: string[];
  startTime: string;
  endTime: string;
  percentageComplete: number;
  isRecording?: boolean;
}

interface TaskFormProps {
  task?: Task;
  onSave: (task: Task) => void;
  onCancel: () => void;
  existingTasks?: Task[];
}

const TOOLS_LIST = [
  'Airtable', 'Android Studio', 'Angular', 'App Store Connect', 'AWS', 'Azure',
  'Bitbucket', 'BrowserStack', 'Calls/Phone', 'Canva', 'ChatGPT', 'Chrome', 
  'Claude', 'Confluence', 'CSS', 'Docker', 'Drizzle', 'Emails', 'ESLint', 
  'Excel', 'Express', 'Figma', 'Firebase', 'Firefox', 'Flutter', 'Gemini', 
  'Git', 'GitHub', 'GitLab', 'Google', 'Google Calendar', 'Google Keep', 
  'Google Play Console', 'Google Tasks', 'Grafana', 'GSAP', 'Heroku', 'HTML', 
  'InVision', 'JavaScript', 'Jenkins', 'Jest', 'Jira', 'Kubernetes', 'Loom', 
  'Lucide Icons', 'Meeting Others', 'Meeting with Teams', 'Miro', 'MongoDB', 
  'MS Office', 'MS Teams', 'MySQL', 'Netlify', 'Next.js', 'Node.js', 'Notes', 
  'Notion', 'OpenAI', 'Others', 'Outlook', 'PostgreSQL', 'Postman', 'PPT', 
  'Prettier', 'Prisma', 'React', 'Redis', 'Redux', 'Safari', 'Sentry', 
  'Shadcn/UI', 'Slack', 'Storybook', 'Supabase', 'Swift', 'Tailwind CSS', 
  'TanStack Query', 'Trello', 'TypeScript', 'Vercel', 'Vite', 'VS Code', 
  'Vue', 'Web Browser', 'Word', 'Wouter', 'XCode', 'Zapier', 'Zeplin', 
  'Zoho Books', 'Zoho Cliq', 'Zoho Expenses'
].sort();

export default function TaskForm({ task, onSave, onCancel, existingTasks = [] }: TaskFormProps) {
  const [formData, setFormData] = useState<Task>({
    project: task?.project || '',
    title: task?.title || '',
    subTask: task?.subTask || '',
    description: task?.description || '',
    problemAndIssues: task?.problemAndIssues || '',
    quantify: task?.quantify || '',
    achievements: task?.achievements || '',
    scopeOfImprovements: task?.scopeOfImprovements || '',
    toolsUsed: task?.toolsUsed || [],
    startTime: task?.startTime || '',
    endTime: task?.endTime || '',
    percentageComplete: task?.percentageComplete || 0,
  });
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isManualProject, setIsManualProject] = useState(!PROJECT_OPTIONS.includes(task?.project as any) && task?.project !== '');
  const [projectSearch, setProjectSearch] = useState('');

  const filteredProjects = PROJECT_OPTIONS.filter(p => 
    p.toLowerCase().includes(projectSearch.toLowerCase())
  );

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording && recordingStartTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - recordingStartTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, recordingStartTime]);

  const formatElapsedTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentISTTime = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset);
    return istTime.toISOString().slice(11, 16);
  };

  const startRecording = () => {
    setIsRecording(true);
    setRecordingStartTime(new Date());
    setFormData({ ...formData, startTime: getCurrentISTTime() });
  };

  const stopRecording = () => {
    setIsRecording(false);
    setFormData({ ...formData, endTime: getCurrentISTTime() });
  };

  const toggleTool = (tool: string) => {
    if (formData.toolsUsed.includes(tool)) {
      setFormData({ ...formData, toolsUsed: formData.toolsUsed.filter(t => t !== tool) });
    } else {
      setFormData({ ...formData, toolsUsed: [...formData.toolsUsed, tool] });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];
    
    if (!formData.project) newErrors.push('Project is required');
    if (!formData.title) newErrors.push('Task is required');
    if (!formData.subTask) newErrors.push('Sub Task is required');
    if (!formData.quantify) newErrors.push('Quantify Your Result is required');
    if (!formData.startTime) newErrors.push('Start time is required');
    if (!formData.endTime) newErrors.push('End time is required');
    
    if (formData.startTime && formData.endTime) {
      const start = formData.startTime.split(':').map(Number);
      const end = formData.endTime.split(':').map(Number);
      const startMinutes = start[0] * 60 + start[1];
      const endMinutes = end[0] * 60 + end[1];
      
      if (endMinutes <= startMinutes) {
        newErrors.push('End time must be after start time');
      }
    }
    
    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    if (validateForm()) {
      setIsSubmitting(true);
      try {
        onSave(formData);
      } finally {
        // We don't necessarily reset isSubmitting here because 
        // the parent might unmount the component
      }
    }
  };

  return (
    <Card className="bg-slate-800/50 border-blue-500/20">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg text-white flex items-center justify-between gap-2 flex-wrap">
          <span>{task?.id ? 'Edit Task' : 'Add New Task'}</span>
          
          <div className="flex items-center gap-2">
            {isRecording ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/20 rounded-md border border-red-500/30">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-red-400 font-mono text-sm">{formatElapsedTime(elapsedTime)}</span>
                </div>
                <Button 
                  size="sm" 
                  variant="destructive" 
                  onClick={stopRecording}
                  data-testid="button-stop-recording"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop
                </Button>
              </>
            ) : (
              <Button 
                size="sm" 
                onClick={startRecording}
                className="bg-green-600 hover:bg-green-500"
                data-testid="button-start-recording"
              >
                <Play className="w-4 h-4 mr-2" />
                Start Recording
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.length > 0 && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20">
              {errors.map((error, i) => (
                <p key={i} className="text-sm text-red-400">{error}</p>
              ))}
            </div>
          )}
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="project" className="text-blue-100">Project *</Label>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="h-7 text-[10px] text-blue-400 hover:text-blue-300"
                onClick={() => {
                  setIsManualProject(!isManualProject);
                  setFormData({ ...formData, project: '' });
                }}
              >
                {isManualProject ? (
                  <><Check className="w-3 h-3 mr-1" /> Use Selection</>
                ) : (
                  <><Plus className="w-3 h-3 mr-1" /> Write Manually</>
                )}
              </Button>
            </div>
            
            {isManualProject ? (
              <Input
                id="project"
                placeholder="Enter project name manually"
                value={formData.project}
                onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                className="bg-slate-700/50 border-blue-500/20 text-white"
                data-testid="input-project-manual"
              />
            ) : (
              <Select 
                value={formData.project} 
                onValueChange={(v) => setFormData({ ...formData, project: v })}
              >
                <SelectTrigger className="bg-slate-700/50 border-blue-500/20 text-white" data-testid="select-project">
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <div className="flex items-center px-3 pb-2 pt-1 border-b border-blue-500/10">
                    <Search className="w-3.5 h-3.5 text-blue-400/50 mr-2" />
                    <input 
                      className="flex-1 bg-transparent border-none outline-none text-xs text-white placeholder:text-blue-400/30"
                      placeholder="Search projects..."
                      value={projectSearch}
                      onChange={(e) => setProjectSearch(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>
                  {filteredProjects.length > 0 ? (
                    filteredProjects.map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))
                  ) : (
                    <div className="py-2 px-8 text-xs text-blue-400/40 italic">No projects found</div>
                  )}
                </SelectContent>
              </Select>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-blue-100">Task *</Label>
              <Input
                id="title"
                placeholder="Enter main task"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="bg-slate-700/50 border-blue-500/20 text-white"
                data-testid="input-title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="subTask" className="text-blue-100">Sub Task *</Label>
              <Input
                id="subTask"
                placeholder="Enter sub task"
                value={formData.subTask}
                onChange={(e) => setFormData({ ...formData, subTask: e.target.value })}
                className="bg-slate-700/50 border-blue-500/20 text-white"
                data-testid="input-subtask"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description" className="text-blue-100">
              Description * <span className="text-blue-400/60 text-xs">(max 35 words)</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the task (max 35 words)..."
              value={formData.description}
              onChange={(e) => {
                const words = e.target.value.trim().split(/\s+/).filter(w => w.length > 0);
                if (words.length <= 35) {
                  setFormData({ ...formData, description: e.target.value });
                }
              }}
              className="bg-slate-700/50 border-blue-500/20 text-white resize-none"
              rows={3}
              data-testid="input-description"
            />
            <p className="text-xs text-blue-400/60">
              {formData.description.trim().split(/\s+/).filter(w => w.length > 0).length}/35 words
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="problemAndIssues" className="text-blue-100">Problems & Issues</Label>
            <Input
              id="problemAndIssues"
              placeholder="Enter any problems or issues faced"
              value={formData.problemAndIssues}
              onChange={(e) => setFormData({ ...formData, problemAndIssues: e.target.value })}
              className="bg-slate-700/50 border-blue-500/20 text-white"
              data-testid="input-problem-issues"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantify" className="text-blue-100">Quantify Your Result *</Label>
              <Input
                id="quantify"
                placeholder="Enter quantify (e.g., 5 reports, 10 calls)"
                value={formData.quantify}
                onChange={(e) => setFormData({ ...formData, quantify: e.target.value })}
                className="bg-slate-700/50 border-blue-500/20 text-white"
                data-testid="input-quantify"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="achievements" className="text-blue-100">Achievements</Label>
              <Input
                id="achievements"
                placeholder="What did you accomplish?"
                value={formData.achievements}
                onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                className="bg-slate-700/50 border-blue-500/20 text-white"
                data-testid="input-achievements"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="scopeOfImprovements" className="text-blue-100">Scope of Improvements</Label>
              <Input
                id="scopeOfImprovements"
                placeholder="Areas for improvement"
                value={formData.scopeOfImprovements}
                onChange={(e) => setFormData({ ...formData, scopeOfImprovements: e.target.value })}
                className="bg-slate-700/50 border-blue-500/20 text-white"
                data-testid="input-scope-improvements"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime" className="text-blue-100">Start Time (IST) *</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="pl-10 bg-slate-700/50 border-blue-500/20 text-white"
                  data-testid="input-start-time"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="endTime" className="text-blue-100">End Time (IST) *</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                <Input
                  id="endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="pl-10 bg-slate-700/50 border-blue-500/20 text-white"
                  data-testid="input-end-time"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="percentage" className="text-blue-100">Completion %</Label>
              <Select 
                value={formData.percentageComplete.toString()} 
                onValueChange={(v) => setFormData({ ...formData, percentageComplete: parseInt(v) })}
              >
                <SelectTrigger className="bg-slate-700/50 border-blue-500/20 text-white" data-testid="select-percentage">
                  <SelectValue placeholder="0%" />
                </SelectTrigger>
                <SelectContent>
                  {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(p => (
                    <SelectItem key={p} value={p.toString()}>{p}%</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="text-blue-100">Tools Used</Label>
            <div className="flex flex-wrap gap-2 p-3 bg-slate-700/30 rounded-md border border-blue-500/10 max-h-40 overflow-y-auto">
              {TOOLS_LIST.map(tool => (
                <Badge
                  key={tool}
                  variant="outline"
                  className={`cursor-pointer transition-colors ${
                    formData.toolsUsed.includes(tool)
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/50'
                      : 'text-slate-400 border-slate-600 hover:border-blue-500/30'
                  }`}
                  onClick={() => toggleTool(tool)}
                  data-testid={`badge-tool-${tool.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {formData.toolsUsed.includes(tool) && <Check className="w-3 h-3 mr-1" />}
                  {tool}
                </Badge>
              ))}
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              className="border-slate-600 text-slate-300"
              data-testid="button-cancel"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-gradient-to-r from-blue-600 to-cyan-600"
              data-testid="button-save-task"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Task
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
