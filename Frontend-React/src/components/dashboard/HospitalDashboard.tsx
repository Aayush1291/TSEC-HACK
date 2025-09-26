import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmergencyButton } from '@/components/ui/emergency-button';
import { Building, Users, Droplets, AlertTriangle, TrendingUp, Clock, MapPin, Phone } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { MapSimulation } from '@/components/ui/map-simulation';

const HospitalDashboard = () => {
  const { user, requests, inventory, users, triggerEmergency, createRequest, addNotification } = useApp();
  const [emergencyForm, setEmergencyForm] = useState({
    bloodGroup: 'O+',
    unitsNeeded: 1,
    urgencyLevel: 'high' as 'low' | 'medium' | 'high' | 'critical'
  });

  const hospitalRequests = requests.filter(req => req.hospitalId === user?.id);
  const availableDonors = users.filter(u => u.role === 'donor' && u.isAvailable);
  const hospitalInventory = inventory.filter(inv => inv.location.includes('Hospital'));

  const handleEmergencyRequest = () => {
    triggerEmergency({
      hospitalId: user?.id || 'hospital1',
      hospitalName: user?.name || 'Hospital',
      bloodGroup: emergencyForm.bloodGroup,
      urgencyLevel: 'critical',
      unitsNeeded: emergencyForm.unitsNeeded,
      location: user?.location || { lat: 40.7589, lng: -73.9851, address: '456 Hospital Ave, New York, NY' }
    });
    addNotification('🚨 Emergency alert sent to all compatible donors!', 'emergency');
  };

  const handleRegularRequest = () => {
    createRequest({
      hospitalId: user?.id || 'hospital1', 
      hospitalName: user?.name || 'Hospital',
      bloodGroup: emergencyForm.bloodGroup,
      urgencyLevel: emergencyForm.urgencyLevel,
      unitsNeeded: emergencyForm.unitsNeeded,
      location: user?.location || { lat: 40.7589, lng: -73.9851, address: '456 Hospital Ave, New York, NY' }
    });
    addNotification('Request posted successfully!', 'success');
  };

  const getInventoryStatus = (units: number) => {
    if (units <= 2) return { status: 'critical', color: 'text-emergency' };
    if (units <= 5) return { status: 'low', color: 'text-warning' };
    return { status: 'good', color: 'text-success' };
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {user?.name} Dashboard
          </h1>
          <p className="text-muted-foreground">Hospital management and emergency coordination</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Available Donors</p>
            <p className="text-2xl font-bold text-success">{availableDonors.length}</p>
          </div>
        </div>
      </div>

      {/* Emergency Request Section */}
      <Card className="border-l-4 border-l-emergency shadow-lg">
        <CardHeader className="bg-emergency-soft">
          <CardTitle className="flex items-center gap-2 text-emergency">
            <AlertTriangle className="h-5 w-5" />
            Emergency Blood Request
          </CardTitle>
          <CardDescription>
            Instantly alert all compatible donors in your area
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood Group</Label>
              <select
                id="bloodGroup"
                value={emergencyForm.bloodGroup}
                onChange={(e) => setEmergencyForm(prev => ({ ...prev, bloodGroup: e.target.value }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(group => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="units">Units Needed</Label>
              <Input
                id="units"
                type="number"
                min="1"
                value={emergencyForm.unitsNeeded}
                onChange={(e) => setEmergencyForm(prev => ({ ...prev, unitsNeeded: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="urgency">Urgency Level</Label>
              <select
                id="urgency"
                value={emergencyForm.urgencyLevel}
                onChange={(e) => setEmergencyForm(prev => ({ ...prev, urgencyLevel: e.target.value as any }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <EmergencyButton 
              onClick={handleEmergencyRequest}
              size="lg"
              className="flex-1"
            >
              🚨 EMERGENCY REQUEST
            </EmergencyButton>
            <Button 
              onClick={handleRegularRequest}
              variant="outline" 
              size="lg"
              className="flex-1"
            >
              <Droplets className="mr-2 h-4 w-4" />
              Regular Request
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Live Inventory */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-primary" />
              Live Blood Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {hospitalInventory.map(item => {
                const status = getInventoryStatus(item.units);
                return (
                  <div key={item.id} className="flex items-center justify-between p-2 rounded border">
                    <div>
                      <span className="font-medium">{item.bloodGroup}</span>
                      <p className="text-sm text-muted-foreground">{item.location}</p>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${status.color}`}>
                        {item.units} units
                      </div>
                      <Badge variant={item.status === 'critical' ? 'destructive' : item.status === 'low' ? 'secondary' : 'outline'}>
                        {item.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
              {hospitalInventory.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No inventory data</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* AI Matches */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" />
              AI Donor Matching
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="text-center p-4 bg-secondary-soft rounded-lg">
                <div className="text-2xl font-bold text-secondary">
                  {availableDonors.filter(d => d.bloodGroup === emergencyForm.bloodGroup).length}
                </div>
                <p className="text-sm text-muted-foreground">
                  Compatible donors for {emergencyForm.bloodGroup}
                </p>
              </div>
              <div className="space-y-2">
                {availableDonors.filter(d => d.bloodGroup === emergencyForm.bloodGroup).slice(0, 3).map(donor => (
                  <div key={donor.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                    <div>
                      <p className="font-medium text-sm">{donor.name}</p>
                      <p className="text-xs text-muted-foreground">
                        <MapPin className="inline h-3 w-3 mr-1" />
                        {donor.location?.address?.split(',')[0]}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {donor.bloodGroup}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-warning" />
              Recent Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {hospitalRequests.slice(0, 4).map(request => (
                <div key={request.id} className="p-3 border rounded-lg space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{request.bloodGroup} Blood</p>
                      <p className="text-sm text-muted-foreground">
                        {request.unitsNeeded} units needed
                      </p>
                    </div>
                    <Badge 
                      variant={
                        request.urgencyLevel === 'critical' ? 'destructive' :
                        request.urgencyLevel === 'high' ? 'secondary' :
                        'outline'
                      }
                    >
                      {request.urgencyLevel}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {request.matchedDonors?.length || 0} donors matched
                  </div>
                </div>
              ))}
              {hospitalRequests.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No recent requests</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Users className="h-6 w-6" />
              <span>View Donors</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <MapPin className="h-6 w-6" />
              <span>Nearby Banks</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Phone className="h-6 w-6" />
              <span>Contact Support</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Building className="h-6 w-6" />
              <span>Inventory Report</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Live Route Map */}
      <Card>
        <CardHeader>
          <CardTitle>Live Donor Route Map (Simulation)</CardTitle>
          <CardDescription>AI-optimized route from top donor to your hospital</CardDescription>
        </CardHeader>
        <CardContent>
          <MapSimulation
            points={[
              { id: user?.id || 'hospital', name: user?.name || 'Hospital', type: 'hospital', lat: user?.location?.lat || 40.7589, lng: user?.location?.lng || -73.9851 },
              ...availableDonors.filter(d => d.bloodGroup === emergencyForm.bloodGroup).slice(0, 2).map(d => ({
                id: d.id, name: d.name, type: 'donor' as const, lat: d.location?.lat || 40.72, lng: d.location?.lng || -73.99, distance: '2.3 km', eta: '7 min'
              }))
            ]}
            routes={availableDonors.length > 0 ? [
              { from: (availableDonors.find(d => d.bloodGroup === emergencyForm.bloodGroup)?.id) || 'donor1', to: user?.id || 'hospital', type: 'emergency' as const }
            ] : []}
            className="h-80"
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default HospitalDashboard;