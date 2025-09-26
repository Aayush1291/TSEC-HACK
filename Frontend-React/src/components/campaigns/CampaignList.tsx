import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Filter, Calendar, MapPin, AlertTriangle, Trophy } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import CampaignCard from './CampaignCard';

interface CampaignListProps {
  showCreateButton?: boolean;
  compact?: boolean;
  limit?: number;
}

const CampaignList: React.FC<CampaignListProps> = ({ 
  showCreateButton = false, 
  compact = false, 
  limit 
}) => {
  const { campaigns, user } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'upcoming' | 'my-campaigns'>('all');

  const filteredCampaigns = campaigns
    .filter(campaign => {
      // Search filter
      const matchesSearch = campaign.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          campaign.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          campaign.organizerName.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!matchesSearch) return false;

      // Status filter
      switch (selectedFilter) {
        case 'active':
          return campaign.status === 'active';
        case 'upcoming':
          return campaign.status === 'upcoming';
        case 'my-campaigns':
          return user && campaign.participants.includes(user.id);
        default:
          return true;
      }
    })
    .slice(0, limit);

  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const myCampaigns = campaigns.filter(c => user && c.participants.includes(user.id)).length;
  const urgentCampaigns = campaigns.filter(c => c.urgencyLevel === 'critical' && c.status === 'active').length;

  if (compact) {
    return (
      <div className="space-y-4">
        {filteredCampaigns.slice(0, 3).map(campaign => (
          <CampaignCard key={campaign.id} campaign={campaign} compact={true} />
        ))}
        {campaigns.length > 3 && (
          <div className="text-center">
            <Button variant="outline" size="sm">
              View All Campaigns ({campaigns.length})
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Blood Donation Campaigns</h2>
          <p className="text-muted-foreground">Join campaigns and make a difference in your community</p>
        </div>
        {showCreateButton && user?.role === 'admin' && (
          <Button>
            <Calendar className="mr-2 h-4 w-4" />
            Create Campaign
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-success-soft rounded-lg">
                <Calendar className="h-4 w-4 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-success">{activeCampaigns}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {user?.role === 'donor' && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary-soft rounded-lg">
                  <Trophy className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">My Campaigns</p>
                  <p className="text-2xl font-bold text-primary">{myCampaigns}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emergency-soft rounded-lg">
                <AlertTriangle className="h-4 w-4 text-emergency" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Urgent</p>
                <p className="text-2xl font-bold text-emergency">{urgentCampaigns}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-secondary-soft rounded-lg">
                <MapPin className="h-4 w-4 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Locations</p>
                <p className="text-2xl font-bold text-secondary">{new Set(campaigns.map(c => c.location.address)).size}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search campaigns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Campaign Tabs */}
      <Tabs value={selectedFilter} onValueChange={(value) => setSelectedFilter(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Campaigns</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          {user?.role === 'donor' && (
            <TabsTrigger value="my-campaigns">My Campaigns</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value={selectedFilter} className="mt-6">
          {filteredCampaigns.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No campaigns found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? 
                    `No campaigns match "${searchTerm}"` : 
                    selectedFilter === 'my-campaigns' ?
                      'You haven\'t joined any campaigns yet' :
                      'No campaigns available in this category'
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredCampaigns.map(campaign => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Emergency Campaigns Highlight */}
      {urgentCampaigns > 0 && selectedFilter !== 'upcoming' && (
        <Card className="border-emergency bg-emergency-soft">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-emergency animate-pulse" />
              <CardTitle className="text-emergency">Urgent Campaigns Need Your Help!</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              There {urgentCampaigns === 1 ? 'is' : 'are'} {urgentCampaigns} critical campaign{urgentCampaigns !== 1 ? 's' : ''} that need immediate attention.
            </p>
            <div className="grid gap-4">
              {campaigns
                .filter(c => c.urgencyLevel === 'critical' && c.status === 'active')
                .slice(0, 2)
                .map(campaign => (
                  <CampaignCard key={campaign.id} campaign={campaign} compact={true} />
                ))
              }
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CampaignList;