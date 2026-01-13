import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Check, X, Clock, User, Calendar, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';

interface TaskSummary {
  title: string;
  duration: string;
  tools: string[];
}

interface ApprovalSubmission {
  id: string;
  employeeName: string;
  employeeCode: string;
  submissionDate: string;
  totalHours: number;
  productiveHours: number;
  idleHours: number;
  tasks: TaskSummary[];
  status: 'pending' | 'approved' | 'rejected';
}

interface ApprovalCardProps {
  submission: ApprovalSubmission;
  isSelected: boolean;
  onSelect: (id: string, selected: boolean) => void;
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

export default function ApprovalCard({ 
  submission, 
  isSelected, 
  onSelect, 
  onApprove, 
  onReject 
}: ApprovalCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const handleReject = () => {
    if (rejectReason.trim()) {
      onReject(submission.id, rejectReason);
      setShowRejectDialog(false);
      setRejectReason('');
    }
  };

  const statusColors = {
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    approved: 'bg-green-500/20 text-green-400 border-green-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <>
      <Card 
        className={`bg-slate-800/50 border-blue-500/20 transition-all ${
          isSelected ? 'ring-2 ring-blue-500/50' : ''
        }`}
        data-testid={`card-approval-${submission.id}`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Checkbox 
                checked={isSelected}
                onCheckedChange={(checked) => onSelect(submission.id, !!checked)}
                className="border-blue-500/50 data-[state=checked]:bg-blue-600"
                data-testid={`checkbox-select-${submission.id}`}
              />
              <div>
                <CardTitle className="text-base font-medium text-white flex items-center gap-2 flex-wrap">
                  <User className="w-4 h-4 text-blue-400" />
                  {submission.employeeName}
                  <Badge variant="outline" className="text-xs text-blue-300 border-blue-500/30">
                    {submission.employeeCode}
                  </Badge>
                </CardTitle>
                <div className="flex items-center gap-2 mt-1 text-sm text-blue-200/60">
                  <Calendar className="w-3 h-3" />
                  {submission.submissionDate}
                </div>
              </div>
            </div>
            
            <Badge variant="outline" className={statusColors[submission.status]}>
              {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="pb-3">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-3 bg-slate-700/30 rounded-lg">
              <p className="text-xs text-blue-200/60 mb-1">Total Hours</p>
              <p className="text-lg font-bold text-white">{submission.totalHours}h</p>
            </div>
            <div className="text-center p-3 bg-green-500/10 rounded-lg">
              <p className="text-xs text-green-400/60 mb-1">Productive</p>
              <p className="text-lg font-bold text-green-400">{submission.productiveHours}h</p>
            </div>
            <div className="text-center p-3 bg-yellow-500/10 rounded-lg">
              <p className="text-xs text-yellow-400/60 mb-1">Idle</p>
              <p className="text-lg font-bold text-yellow-400">{submission.idleHours}h</p>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full text-blue-300 hover:text-white hover:bg-slate-700/50"
            data-testid={`button-toggle-tasks-${submission.id}`}
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4 mr-2" />
                Hide Tasks ({submission.tasks.length})
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4 mr-2" />
                View Tasks ({submission.tasks.length})
              </>
            )}
          </Button>
          
          {isExpanded && (
            <div className="mt-3 space-y-2">
              {submission.tasks.map((task, i) => (
                <div 
                  key={i} 
                  className="p-3 bg-slate-700/30 rounded-lg border border-blue-500/10"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                    <p className="text-sm font-medium text-white">{task.title}</p>
                    <Badge variant="secondary" className="bg-slate-600 text-white text-xs">
                      {task.duration}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {task.tools.map(tool => (
                      <Badge 
                        key={tool} 
                        variant="outline" 
                        className="text-xs text-blue-300 border-blue-500/30"
                      >
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        
        {submission.status === 'pending' && (
          <CardFooter className="pt-3 border-t border-blue-500/10">
            <div className="flex gap-3 w-full">
              <Button
                onClick={() => onApprove(submission.id)}
                className="flex-1 bg-green-600 hover:bg-green-500"
                data-testid={`button-approve-${submission.id}`}
              >
                <Check className="w-4 h-4 mr-2" />
                Approve
              </Button>
              <Button
                variant="destructive"
                onClick={() => setShowRejectDialog(true)}
                className="flex-1"
                data-testid={`button-reject-${submission.id}`}
              >
                <X className="w-4 h-4 mr-2" />
                Reject
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-slate-900 border-blue-500/20">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              Reject Timesheet
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-sm text-blue-200/60 mb-3">
              Please provide a reason for rejecting {submission.employeeName}'s timesheet:
            </p>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="bg-slate-800 border-blue-500/20 text-white min-h-[100px]"
              data-testid="textarea-reject-reason"
            />
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowRejectDialog(false)}
              className="border-slate-600"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject}
              disabled={!rejectReason.trim()}
              data-testid="button-confirm-reject"
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
