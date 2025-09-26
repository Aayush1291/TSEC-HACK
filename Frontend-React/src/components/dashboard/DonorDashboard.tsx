import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Heart, MapPin, Calendar, Bell, Activity, Award, Navigation, Trophy, Star } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import CampaignCard from '@/components/campaigns/CampaignCard';

const DonorDashboard = () => {
  const { user, requests, notifications, addNotification, campaigns, participations } = useApp();
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable || false);

  const eligibleRequests = requests.filter(req => 
    req.bloodGroup === user?.bloodGroup && 
    req.status === 'active'
  );

  const myCampaigns = campaigns.filter(c => user && c.participants.includes(user.id));
  const availableCampaigns = campaigns.filter(c => 
    c.status === 'active' && 
    c.bloodGroups.includes(user?.bloodGroup || '') &&
    (!user || !c.participants.includes(user.id))
  ).slice(0, 2);

  const myParticipations = participations.filter(p => p.donorId === user?.id);
  const totalPoints = myParticipations.reduce((sum, p) => sum + p.pointsEarned, 0);
  const completedCampaigns = myParticipations.filter(p => p.status === 'completed').length;

  const handleToggleAvailability = () => {
    setIsAvailable(!isAvailable);
    addNotification(
      isAvailable ? 'You are now unavailable for donations' : 'You are now available for donations',
      'info'
    );
  };

  const handleRespondToRequest = (requestId: string) => {
    addNotification('Response sent to hospital! They will contact you soon.', 'success');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Welcome back, {user?.name}
          </h1>
          <p className="text-muted-foreground">Your donation dashboard</p>
        </div>
        <div className="flex items-center space-x-2">
          <Heart className="h-5 w-5 text-primary" />
          <span className="font-medium">Blood Type: {user?.bloodGroup}</span>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <CardTitle className="text-lg">Recent Notifications</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications.slice(0, 3).map(notification => (
                <div key={notification.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span className="text-sm">{notification.message}</span>
                  <Badge variant={notification.type === 'emergency' ? 'destructive' : 'secondary'}>
                    {notification.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Availability Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-success" />
              Donation Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Available for Donation</span>
              <Switch 
                checked={isAvailable} 
                onCheckedChange={handleToggleAvailability}
              />
            </div>
            <div className={`p-3 rounded-lg ${isAvailable ? 'bg-success-soft' : 'bg-muted'}`}>
              <p className="text-sm font-medium">
                {isAvailable ? '✅ Ready to help save lives' : '⏸️ Currently unavailable'}
              </p>
            </div>
            <Separator />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Last Donation:</span>
                <span className="font-medium">
                  {user?.lastDonation ? new Date(user.lastDonation).toLocaleDateString() : 'Never'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Next Eligible:</span>
                <span className="font-medium text-success">Available Now</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              Donor Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Blood Group:</span>
                <Badge variant="outline" className="font-bold text-primary">
                  {user?.bloodGroup}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Organ Donor:</span>
                <Badge variant="secondary">
                  {user?.medicalInfo?.organDonor ? 'Yes ✅' : 'No'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Location:</span>
                <span className="text-sm text-right">
                  {user?.location?.address?.split(',')[0] || 'Not set'}
                </span>
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Verified medical information</span>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-warning" />
              Impact Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold text-primary">12</div>
              <p className="text-sm text-muted-foreground">Lives Potentially Saved</p>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-xl font-semibold text-success">4</div>
                <p className="text-xs text-muted-foreground">Blood Donations</p>
              </div>
              <div>
                <div className="text-xl font-semibold text-secondary">{completedCampaigns}</div>
                <p className="text-xs text-muted-foreground">Campaigns Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Campaign Points */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-warning" />
              Rewards & Points
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold text-warning">{totalPoints}</div>
              <p className="text-sm text-muted-foreground">Total Points Earned</p>
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Active Campaigns:</span>
                <span className="font-medium">{myCampaigns.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Badges Earned:</span>
                <span className="font-medium">{myParticipations.flatMap(p => p.badgesEarned).length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* My Active Campaigns */}
      {myCampaigns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-warning" />
              My Active Campaigns ({myCampaigns.length})
            </CardTitle>
            <CardDescription>
              Campaigns you're currently participating in
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {myCampaigns.map(campaign => (
                <CampaignCard key={campaign.id} campaign={campaign} compact={false} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Campaigns */}
      {availableCampaigns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-secondary" />
              Recommended Campaigns
            </CardTitle>
            <CardDescription>
              Campaigns matching your blood type that need your help
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {availableCampaigns.map(campaign => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Requests */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-emergency" />
              Active Requests ({eligibleRequests.length})
            </CardTitle>
            <CardDescription>
              Donation requests matching your blood type
            </CardDescription>
          </CardHeader>
          <CardContent>
                {eligibleRequests.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No active requests for your blood type at the moment.</p>
                    <p className="text-sm mt-2">We'll notify you when help is needed!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {eligibleRequests.map(request => (
                      <div key={request.id} className="border rounded-lg p-4 space-y-3 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold flex items-center gap-2">
                              {request.hospitalName}
                              {request.urgencyLevel === 'critical' && (
                                <Badge variant="destructive" className="animate-pulse">
                                  🚨 CRITICAL
                                </Badge>
                              )}
                            </h4>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {request.location.address}
                            </p>
                          </div>
                          <Badge 
                            variant={
                              request.urgencyLevel === 'critical' ? 'destructive' :
                              request.urgencyLevel === 'high' ? 'secondary' :
                              'outline'
                            }
                          >
                            {request.urgencyLevel.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => handleRespondToRequest(request.id)}
                            className={`flex-1 ${request.urgencyLevel === 'critical' ? 'bg-emergency hover:bg-emergency/90 animate-pulse' : ''}`}
                            variant={request.urgencyLevel === 'critical' ? 'default' : 'outline'}
                          >
                            <Navigation className="mr-2 h-4 w-4" />
                            {request.urgencyLevel === 'critical' ? 'RESPOND NOW' : 'I Can Help'}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
export default DonorDashboard;