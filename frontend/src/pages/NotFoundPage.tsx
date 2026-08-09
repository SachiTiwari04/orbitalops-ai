import React from 'react';
import { WorkspaceShell, EmptyState, Button } from '@/components/ui';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <WorkspaceShell>
      <EmptyState 
        icon={<AlertTriangle size={64} style={{ color: 'var(--color-accent-amber)' }} />}
        title="404 - Not Found"
        description="The requested orbital coordinates are out of bounds. The workspace you're looking for doesn't exist."
        primaryAction={
          <Button onClick={() => navigate('/')}>
            Return to Dashboard
          </Button>
        }
      />
    </WorkspaceShell>
  );
};

export default NotFoundPage;
