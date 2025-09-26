import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Shield, Activity, Users, Building, Droplets, TrendingUp, AlertTriangle, CheckCircle, Clock, BarChart3 } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

const AdminDashboard = () => {
  const { users, requests, inventory, aiActivity, notifications, clearNotifications } = useApp();

  const donors = users.filter(u => u.role === 'donor');
  const hospitals = users.filter(u => u.role === 'hospital');
  const bloodBanks = users.filter(u => u.role === 'bloodbank');
  
  const activeDonors = donors.filter(d => d.isAvailable);
  const criticalRequests = requests.filter(r => r.urgencyLevel === 'critical' && r.status === 'active');
  const criticalInventory = inventory.filter(inv => inv.status === 'critical');

  const recentAIActivity = aiActivity.slice(0, 8);
  const systemAlerts = notifications.filter(n => n.type === 'emergency' || n.type === 'warning');

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'matching': return <Users className="h-4 w-4 text-success" />;
      case 'alert': return <AlertTriangle className="h-4 w-4 text-warning" />;
      case 'shortage': return <TrendingUp className="h-4 w-4 text-emergency" />;
      case 'route': return <Activity className="h-4 w-4 text-secondary" />;
      case 'notification': return <CheckCircle className="h-4 w-4 text-primary" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-emergency';
      case 'medium': return 'text-warning'; 
      case 'low': return 'text-muted-foreground';
      default: return 'text-foreground';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            System Administration
          </h1>
          <p className="text-muted-foreground">Complete ecosystem monitoring and management</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              <span className="text-success font-medium">Operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4" />
              Total Donors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary">{donors.length}</div>
              <div className="text-sm text-success">
                {activeDonors.length} active • {donors.length - activeDonors.length} inactive
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-secondary">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Building className="h-4 w-4" />
              Healthcare Partners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-secondary">{hospitals.length + bloodBanks.length}</div>
              <div className="text-sm text-muted-foreground">
                {hospitals.length} hospitals • {bloodBanks.length} blood banks
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emergency">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-4 w-4" />
              Critical Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-emergency">
                {criticalRequests.length + criticalInventory.length}
              </div>
              <div className="text-sm text-muted-foreground">
                {criticalRequests.length} requests • {criticalInventory.length} inventory
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Activity className="h-4 w-4" />
              AI Operations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-success">{aiActivity.length}</div>
              <div className="text-sm text-muted-foreground">
                Active AI processes running
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Alerts */}
      {systemAlerts.length > 0 && (
        <Card className="border-l-4 border-l-warning bg-warning-soft">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-warning">
                <Shield className="h-5 w-5" />
                System Alerts ({systemAlerts.length})
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={clearNotifications}
              >
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {systemAlerts.slice(0, 5).map(alert => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-background/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <span className="text-sm">{alert.message}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {alert.timestamp.toLocaleTimeString()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Activity Monitor */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-secondary" />
              Live AI Activity Monitor
            </CardTitle>
            <CardDescription>
              Real-time autonomous system operations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recentAIActivity.map(activity => (
                <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getActivityIcon(activity.type)}
                    <div>
                      <p className="text-sm font-medium">{activity.description}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {activity.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="text-xs">
                      {activity.type}
                    </Badge>
                    <p className={`text-xs ${getPriorityColor(activity.priority)} mt-1`}>
                      {activity.priority} priority
                    </p>
                  </div>
                </div>
              ))}
              {aiActivity.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No AI activity recorded yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* System Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-success" />
              System Performance
            </CardTitle>
            <CardDescription>
              Key metrics and compliance overview
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Performance Metrics */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Donor Response Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-muted rounded-full">
                    <div className="w-16 h-2 bg-success rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">84%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Emergency Response Time</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-muted rounded-full">
                    <div className="w-18 h-2 bg-primary rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">12 min</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">AI Matching Accuracy</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-muted rounded-full">
                    <div className="w-19 h-2 bg-secondary rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">96%</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Compliance Status */}
            <div className="space-y-3">
              <h4 className="font-medium">Compliance & Legal</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">HIPAA Compliance</span>
                  <CheckCircle className="h-4 w-4 text-success" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Donor Consent Records</span>
                  <CheckCircle className="h-4 w-4 text-success" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Data Encryption</span>
                  <CheckCircle className="h-4 w-4 text-success" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Audit Trail</span>
                  <CheckCircle className="h-4 w-4 text-success" />
                </div>
              </div>
            </div>

            <Separator />

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="h-auto p-2 flex-col gap-1">
                <Shield className="h-4 w-4" />
                <span className="text-xs">Security Audit</span>
              </Button>
              <Button variant="outline" size="sm" className="h-auto p-2 flex-col gap-1">
                <Users className="h-4 w-4" />
                <span className="text-xs">User Reports</span>
              </Button>
              <Button variant="outline" size="sm" className="h-auto p-2 flex-col gap-1">
                <Activity className="h-4 w-4" />
                <span className="text-xs">System Health</span>
              </Button>
              <Button variant="outline" size="sm" className="h-auto p-2 flex-col gap-1">
                <BarChart3 className="h-4 w-4" />
                <span className="text-xs">Analytics</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent System Events */}
      <Card>
        <CardHeader>
          <CardTitle>Recent System Events</CardTitle>
          <CardDescription>Comprehensive log of all system activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
              <span>Timestamp</span>
              <span>Event Type</span>
              <span>Description</span>
              <span>Status</span>
            </div>
            {[
              { time: '14:23', type: 'Emergency Request', desc: 'O- blood critical request from City General', status: 'Processing' },
              { time: '14:18', type: 'AI Match', desc: '5 compatible donors found for AB+ request', status: 'Completed' },
              { time: '14:15', type: 'Inventory Update', desc: 'Blood Bank restocked A+ inventory', status: 'Completed' },
              { time: '14:12', type: 'Donor Registration', desc: 'New donor registered: John Smith (O+)', status: 'Verified' },
              { time: '14:08', type: 'System Alert', desc: 'B- blood levels dropped to critical', status: 'Active' }
            ].map((event, index) => (
              <div key={index} className="grid grid-cols-4 gap-4 text-sm py-2 border-b border-muted">
                <span className="text-muted-foreground">{event.time}</span>
                <span className="font-medium">{event.type}</span>
                <span>{event.desc}</span>
                <Badge 
                  variant={
                    event.status === 'Completed' ? 'outline' :
                    event.status === 'Processing' ? 'secondary' :
                    event.status === 'Active' ? 'destructive' :
                    'default'
                  }
                  className="w-fit"
                >
                  {event.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;