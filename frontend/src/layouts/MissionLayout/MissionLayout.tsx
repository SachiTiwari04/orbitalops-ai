import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import MissionHeader from '@/components/MissionHeader/MissionHeader';
import Sidebar from '@/components/Sidebar/Sidebar';
import AIPanel from '@/components/AIPanel/AIPanel';
import BackgroundEffects from '@/components/BackgroundEffects/BackgroundEffects';

import './MissionLayout.css';

const MissionLayout: React.FC = () => {
  const [isAIOpen, setIsAIOpen] = useState(false);

  return (
    <div className="mission-layout">
      <BackgroundEffects />
      
      <div className="layout-content">
        <MissionHeader onToggleAI={() => setIsAIOpen(!isAIOpen)} />
        
        <div className="layout-body">
          <Sidebar />
          
          <main className="layout-main" role="main">
            <Outlet context={{ isAIOpen, setIsAIOpen }} />
            <AIPanel isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
          </main>
        </div>
      </div>
    </div>
  );
};

export default MissionLayout;
