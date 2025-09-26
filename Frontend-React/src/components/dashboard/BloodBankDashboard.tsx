import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Droplets, TrendingDown, TrendingUp, Package, AlertTriangle, RefreshCw, Truck } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

const BloodBankDashboard = () => {
  const { user, inventory, requests, aiActivity, updateInventory, addNotification } = useApp();
  const [restockForm, setRestockForm] = useState({
    bloodGroup: 'O+',
    units: 5
  });

  const bloodBankInventory = inventory.filter(inv => 
    inv.location.toLowerCase().includes('blood') || inv.location.toLowerCase().includes('bank')
  );

  const criticalStock = bloodBankInventory.filter(inv => inv.status === 'critical');
  const lowStock = bloodBankInventory.filter(inv => inv.status === 'low');

  const handleRestock = () => {
    const existingItem = bloodBankInventory.find(inv => inv.bloodGroup === restockForm.bloodGroup);
    
    if (existingItem) {
      updateInventory(existingItem.id, {
        units: existingItem.units + restockForm.units,
        status: (existingItem.units + restockForm.units) > 10 ? 'available' : 
               (existingItem.units + restockForm.units) > 5 ? 'low' : 'critical'
      });
    }
    
    addNotification(`Added ${restockForm.units} units of ${restockForm.bloodGroup} blood`, 'success');
  };

  const handleDispatch = (inventoryId: string, units: number) => {
    const item = inventory.find(inv => inv.id === inventoryId);
    if (item && item.units >= units) {
      updateInventory(inventoryId, {
        units: item.units - units,
        status: (item.units - units) <= 2 ? 'critical' : 
               (item.units - units) <= 5 ? 'low' : 'available'
      });
      addNotification(`Dispatched ${units} units of ${item.bloodGroup}`, 'success');
    }
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'text-emergency';
      case 'low': return 'text-warning';
      case 'available': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const totalUnits = bloodBankInventory.reduce((sum, item) => sum + item.units, 0);
  const shortageAlerts = aiActivity.filter(activity => 
    activity.type === 'shortage' || activity.description.toLowerCase().includes('shortage')
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {user?.name} Control Center
          </h1>
          <p className="text-muted-foreground">Blood inventory management and distribution</p>
        </div>
        <div className="flex items-center space-x-6">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Total Stock</p>
            <p className="text-2xl font-bold text-primary">{totalUnits} units</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Critical</p>
            <p className="text-2xl font-bold text-emergency">{criticalStock.length}</p>
          </div>
        </div>
      </div>

      {/* AI Shortage Alerts */}
      {shortageAlerts.length > 0 && (
        <Card className="border-l-4 border-l-warning bg-warning-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="h-5 w-5" />
              AI Shortage Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {shortageAlerts.slice(0, 3).map(alert => (
                <div key={alert.id} className="flex items-center justify-between p-2 bg-background/50 rounded">
                  <span className="text-sm">{alert.description}</span>
                  <Badge variant="outline" className="text-xs">
                    {alert.timestamp.toLocaleTimeString()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Quick Restock */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-success" />
              Quick Restock
            </CardTitle>
            <CardDescription>Add new blood units to inventory</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood Group</Label>
              <select
                id="bloodGroup"
                value={restockForm.bloodGroup}
                onChange={(e) => setRestockForm(prev => ({ ...prev, bloodGroup: e.target.value }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(group => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="units">Units to Add</Label>
              <Input
                id="units"
                type="number"
                min="1"
                value={restockForm.units}
                onChange={(e) => setRestockForm(prev => ({ ...prev, units: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <Button onClick={handleRestock} className="w-full">
              <Package className="mr-2 h-4 w-4" />
              Add to Inventory
            </Button>
          </CardContent>
        </Card>

        {/* Distribution Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" />
              Distribution Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-success-soft rounded-lg">
                <div className="text-xl font-bold text-success">24</div>
                <p className="text-xs text-muted-foreground">Units Distributed Today</p>
              </div>
              <div className="text-center p-3 bg-secondary-soft rounded-lg">
                <div className="text-xl font-bold text-secondary">156</div>
                <p className="text-xs text-muted-foreground">This Week</p>
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Hospitals Served:</span>
                <span className="font-medium">8</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Emergency Dispatches:</span>
                <span className="font-medium text-emergency">3</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Response Time:</span>
                <span className="font-medium text-success">12 min avg</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-warning" />
              AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-warning-soft rounded-lg">
                <p className="text-sm font-medium">⚠️ O- Blood Critical</p>
                <p className="text-xs text-muted-foreground">Recommend immediate restock</p>
              </div>
              <div className="p-3 bg-secondary-soft rounded-lg">
                <p className="text-sm font-medium">📊 High A+ Demand</p>
                <p className="text-xs text-muted-foreground">Consider donor outreach</p>
              </div>
              <div className="p-3 bg-success-soft rounded-lg">
                <p className="text-sm font-medium">✅ B+ Well Stocked</p>
                <p className="text-xs text-muted-foreground">Good for next 2 weeks</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Inventory Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-primary" />
            Live Inventory Status
          </CardTitle>
          <CardDescription>
            Real-time blood stock levels across all blood groups
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bloodGroup => {
              const inventoryItem = bloodBankInventory.find(inv => inv.bloodGroup === bloodGroup);
              const units = inventoryItem?.units || 0;
              const status = inventoryItem?.status || 'critical';
              
              return (
                <div key={bloodGroup} className="p-4 border rounded-lg space-y-3">
                  <div className="text-center">
                    <h3 className="text-lg font-bold">{bloodGroup}</h3>
                    <div className={`text-2xl font-bold ${getStockStatusColor(status)}`}>
                      {units}
                    </div>
                    <p className="text-xs text-muted-foreground">units</p>
                  </div>
                  <div className="space-y-2">
                    <Badge 
                      variant={
                        status === 'critical' ? 'destructive' :
                        status === 'low' ? 'secondary' :
                        'outline'
                      }
                      className="w-full justify-center"
                    >
                      {status.toUpperCase()}
                    </Badge>
                    {inventoryItem && (
                      <div className="flex gap-1">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleDispatch(inventoryItem.id, 1)}
                          disabled={units === 0}
                        >
                          <Truck className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Active Requests from Hospitals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {requests.filter(req => req.status === 'active').slice(0, 5).map(request => (
              <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="space-y-1">
                  <p className="font-medium">{request.hospitalName}</p>
                  <p className="text-sm text-muted-foreground">
                    {request.bloodGroup} • {request.unitsNeeded} units needed
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant={
                      request.urgencyLevel === 'critical' ? 'destructive' :
                      request.urgencyLevel === 'high' ? 'secondary' :
                      'outline'
                    }
                  >
                    {request.urgencyLevel}
                  </Badge>
                  <Button size="sm" variant="outline">
                    <Truck className="h-4 w-4 mr-1" />
                    Dispatch
                  </Button>
                </div>
              </div>
            ))}
            {requests.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active requests at the moment</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BloodBankDashboard;