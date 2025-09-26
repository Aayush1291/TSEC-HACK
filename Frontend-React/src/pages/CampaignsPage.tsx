import React from 'react';
import CampaignList from '@/components/campaigns/CampaignList';
import CreateCampaignDialog from '@/components/campaigns/CreateCampaignDialog';
import { useApp } from '@/contexts/AppContext';

const CampaignsPage: React.FC = () => {
  const { user } = useApp();
  
  return (
    <div className="container mx-auto p-6">
      <CampaignList 
        showCreateButton={user?.role === 'admin' || user?.role === 'hospital' || user?.role === 'bloodbank'} 
      />
    </div>
  );
};

export default CampaignsPage;