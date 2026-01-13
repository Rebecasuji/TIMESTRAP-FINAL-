import TaskTable from '../TaskTable';

// todo: remove mock functionality
const mockTasks = [
  {
    id: '1',
    project: 'Website Redesign',
    title: 'Update homepage layout',
    description: 'Redesign the hero section with new branding',
    toolsUsed: ['Canva', 'Chrome', 'Notion'],
    startTime: '09:00',
    endTime: '10:30',
    durationMinutes: 90,
    percentageComplete: 100,
    isComplete: true,
  },
  {
    id: '2',
    project: 'API Integration',
    title: 'Implement payment gateway',
    description: 'Integrate Razorpay for Indian payments',
    toolsUsed: ['VS Code', 'Chrome', 'ChatGPT', 'Zoho Books'],
    startTime: '11:00',
    endTime: '13:00',
    durationMinutes: 120,
    percentageComplete: 60,
    isComplete: false,
  },
  {
    id: '3',
    project: 'Team Sync',
    title: 'Weekly standup meeting',
    description: 'Team status update and planning',
    toolsUsed: ['MS Teams', 'Google Calendar'],
    startTime: '14:00',
    endTime: '14:30',
    durationMinutes: 30,
    percentageComplete: 100,
    isComplete: true,
  },
];

export default function TaskTableExample() {
  return (
    <div className="bg-slate-950 min-h-screen p-6">
      <TaskTable 
        tasks={mockTasks}
        onEdit={(task) => console.log('Edit:', task)}
        onDelete={(id) => console.log('Delete:', id)}
        onComplete={(id) => console.log('Complete:', id)}
      />
    </div>
  );
}
