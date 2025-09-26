import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Droplets, 
  Trophy, 
  Clock,
  AlertTriangle,
  CheckCircle,
  Heart
} from 'lucide-react';
import { Campaign, useApp } from '@/contexts/AppContext';

interface CampaignCardProps {
  campaign: Campaign;
  showActions?: boolean;
  compact?: boolean;
}

const CampaignCard: React.FC<CampaignCardProps> = ({ campaign, showActions = true, compact = false }) => {
  const { user, joinCampaign, leaveCampaign, completeCampaignDonation, participations } = useApp();
  
  const isParticipating = user && campaign.participants.includes(user.id);
  const participation = participations.find(p => p.donorId === user?.id && p.campaignId === campaign.id);
  const canJoin = user?.role === 'donor' && !isParticipating && campaign.status === 'active';
  const canDonate = isParticipating && participation?.status === 'registered';
  
  const progressPercentage = Math.min((campaign.goal.currentDonors / campaign.goal.targetDonors) * 100, 100);
  const unitsProgress = Math.min((campaign.goal.currentUnits / campaign.goal.targetUnits) * 100, 100);
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-success';
      case 'upcoming': return 'text-warning';
      case 'completed': return 'text-muted-foreground';
      case 'cancelled': return 'text-emergency';
      default: return 'text-muted-foreground';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'border-emergency bg-emergency-soft';
      case 'high': return 'border-warning bg-warning-soft';
      case 'medium': return 'border-secondary bg-secondary-soft';
      case 'low': return 'border-primary bg-primary-soft';
      default: return 'border-border bg-card';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'emergency': return <AlertTriangle className="h-4 w-4 text-emergency" />;
      case 'seasonal': return <Calendar className="h-4 w-4 text-warning" />;
      case 'community': return <Users className="h-4 w-4 text-primary" />;
      case 'blood-drive': return <Droplets className="h-4 w-4 text-secondary" />;
      default: return <Heart className="h-4 w-4 text-primary" />;
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const daysRemaining = Math.ceil((new Date(campaign.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));

  if (compact) {
    return (
      <Card className={`hover:shadow-md transition-shadow ${getUrgencyColor(campaign.urgencyLevel)}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getTypeIcon(campaign.type)}
              <h4 className="font-semibold text-sm">{campaign.title}</h4>
            </div>
            <Badge variant={campaign.urgencyLevel === 'critical' ? 'destructive' : 'outline'}>
              {campaign.status}
            </Badge>
          </div>
          <div className="space-y-2">
            <Progress value={progressPercentage} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{campaign.goal.currentDonors}/{campaign.goal.targetDonors} donors</span>
              <span>{daysRemaining > 0 ? `${daysRemaining} days left` : 'Ended'}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`shadow-md hover:shadow-lg transition-all duration-300 ${getUrgencyColor(campaign.urgencyLevel)}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {getTypeIcon(campaign.type)}
              <CardTitle className="text-xl">{campaign.title}</CardTitle>
            </div>
            <CardDescription className="text-base leading-relaxed">
              {campaign.description}
            </CardDescription>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge 
              variant={campaign.status === 'active' ? 'default' : 'outline'}
              className={getStatusColor(campaign.status)}
            >
              {campaign.status.toUpperCase()}
            </Badge>
            {campaign.urgencyLevel === 'critical' && (
              <Badge variant="destructive" className="animate-pulse">
                🚨 CRITICAL
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Progress Section */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Donor Progress</span>
              <span className="text-sm text-muted-foreground">
                {campaign.goal.currentDonors}/{campaign.goal.targetDonors} joined
              </span>
            </div>
            <Progress value={progressPercentage} className="h-3" />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Blood Units Collected</span>
              <span className="text-sm text-muted-foreground">
                {campaign.goal.currentUnits}/{campaign.goal.targetUnits} units
              </span>
            </div>
            <Progress value={unitsProgress} className="h-3" />
          </div>
        </div>

        <Separator />

        {/* Campaign Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>
                {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{campaign.location.address}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>Organized by {campaign.organizerName}</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>
                {daysRemaining > 0 ? `${daysRemaining} days remaining` : 'Campaign ended'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Droplets className="h-4 w-4 text-muted-foreground" />
              <span>Blood groups: {campaign.bloodGroups.join(', ')}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Trophy className="h-4 w-4 text-warning" />
              <span>{campaign.rewards.points} points + badges</span>
            </div>
          </div>
        </div>

        {/* Participation Status */}
        {isParticipating && (
          <div className="p-3 bg-success-soft rounded-lg border border-success">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="font-medium text-success">You're participating in this campaign!</span>
            </div>
            {participation && (
              <div className="mt-2 text-sm text-muted-foreground">
                Status: <span className="capitalize font-medium">{participation.status}</span>
                {participation.status === 'completed' && (
                  <span className="ml-2">• Earned {participation.pointsEarned} points 🎉</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {showActions && (
          <div className="flex gap-2">
            {canJoin && (
              <Button 
                onClick={() => joinCampaign(campaign.id)}
                className="flex-1"
                variant={campaign.urgencyLevel === 'critical' ? 'default' : 'outline'}
              >
                <Heart className="mr-2 h-4 w-4" />
                {campaign.urgencyLevel === 'critical' ? 'HELP NOW' : 'Join Campaign'}
              </Button>
            )}
            
            {canDonate && (
              <Button 
                onClick={() => completeCampaignDonation(campaign.id)}
                className="flex-1 bg-success hover:bg-success/90"
              >
                <Droplets className="mr-2 h-4 w-4" />
                Mark as Donated
              </Button>
            )}
            
            {isParticipating && participation?.status === 'registered' && (
              <Button 
                variant="outline" 
                onClick={() => leaveCampaign(campaign.id)}
                className="px-4"
              >
                Leave
              </Button>
            )}
            
            <Button variant="outline" className="px-4">
              <MapPin className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CampaignCard;