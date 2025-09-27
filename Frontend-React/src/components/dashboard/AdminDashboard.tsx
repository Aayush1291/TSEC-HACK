import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Shield, Activity, Users, Building, AlertTriangle, CheckCircle, Clock, BarChart3, TrendingUp } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { BASE_URL } from '@/config';

const AdminDashboard = () => {
  const { users, requests, inventory, aiActivity, notifications, clearNotifications } = useApp();
  const { toast } = useToast();
  const [agencyRequests, setAgencyRequests] = useState([]);
  const [hospitalRequests, setHospitalRequests] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [agencySearch, setAgencySearch] = useState('');
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isLoadingAgencyRequests, setIsLoadingAgencyRequests] = useState(true);
  const [isLoadingHospitalRequests, setIsLoadingHospitalRequests] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  const fetchAgencyRequests = async () => {
    setIsLoadingAgencyRequests(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/admin/get-all-agency-requests/`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      if (data.success) {
        setAgencyRequests(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch agency requests');
      }
    } catch (error) {
      toast({
        title: 'Error fetching agency requests',
        description: error.message || 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAgencyRequests(false);
    }
  };

  const fetchHospitalRequests = async () => {
    setIsLoadingHospitalRequests(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/admin/get-all-hospital-requests/`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      if (data.success) {
        setHospitalRequests(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch hospital requests');
      }
    } catch (error) {
      toast({
        title: 'Error fetching hospital requests',
        description: error.message || 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingHospitalRequests(false);
    }
  };

  const fetchAllUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const [agenciesRes, hospitalsRes, donorsRes] = await Promise.all([
        fetch(`${BASE_URL}/api/auth/admin/get-all-agencies/`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
        fetch(`${BASE_URL}/api/auth/admin/get-all-hospitals/`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
        fetch(`${BASE_URL}/api/auth/admin/get-all-donors/`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
      ]);

      if (!agenciesRes.ok || !hospitalsRes.ok || !donorsRes.ok) {
        throw new Error('One or more requests failed');
      }

      const [agenciesData, hospitalsData, donorsData] = await Promise.all([
        agenciesRes.json(),
        hospitalsRes.json(),
        donorsRes.json(),
      ]);

      const combinedUsers = [
        ...(agenciesData.success ? agenciesData.data.map(u => ({ ...u, role: 'agency' })) : []),
        ...(hospitalsData.success ? hospitalsData.data.map(u => ({ ...u, role: 'hospital' })) : []),
        ...(donorsData.success ? donorsData.data.map(u => ({ ...u, role: 'donor' })) : []),
      ];
      setAllUsers(combinedUsers);
    } catch (error) {
      toast({
        title: 'Error fetching users',
        description: error.message || 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchAgencyRequests();
  }, [toast]);

  useEffect(() => {
    fetchHospitalRequests();
  }, [toast]);

  useEffect(() => {
    fetchAllUsers();
  }, [toast]);

  // Handle accept/reject agency or hospital request
  const handleRequestAction = async (id, type, action, email) => {
    try {
      let res;
      if (action === 'approve') {
        const registerUrl = type === 'agency' ? `${BASE_URL}/api/auth/agency/register/` : `${BASE_URL}/api/auth/hospital/register/`;
        res = await fetch(registerUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
          credentials: 'include',
        });
      } else {
        // Assume reject endpoint
        res = await fetch(`${BASE_URL}/api/auth/admin/${type}-request/${id}/reject`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
      }

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        toast({
          title: `${type.charAt(0).toUpperCase() + type.slice(1)} Request ${action.charAt(0).toUpperCase() + action.slice(1)}ed`,
          description: action === 'approve' ? (
            <div>
              <p>The {type} has been registered successfully.</p>
              <p><strong>Email:</strong> {data.email}</p>
              <p><strong>Generated Password:</strong> {data.password}</p>
              <p>Please securely share this password with the {type}.</p>
            </div>
          ) : `The ${type} request has been rejected successfully.`,
          variant: 'default',
          duration: 10000, // Longer duration for password info
        });
        // Refresh requests
        if (type === 'agency') {
          await fetchAgencyRequests();
        } else {
          await fetchHospitalRequests();
        }
        // Refresh users if approved (since a new user is added)
        if (action === 'approve') {
          await fetchAllUsers();
        }
      } else {
        throw new Error(data.message || `Failed to ${action} ${type} request`);
      }
    } catch (error) {
      toast({
        title: `Error ${action}ing ${type} request`,
        description: error.message || 'An unexpected error occurred',
        variant: 'destructive',
      });
    }
  };

  // Filter users based on search term and role
  const filteredUsers = allUsers.filter(user => 
    (roleFilter === 'all' || user.role === roleFilter) &&
    (user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Filter agency requests
  const filteredAgencyRequests = agencyRequests.filter(request =>
    request.name.toLowerCase().includes(agencySearch.toLowerCase()) ||
    request.email.toLowerCase().includes(agencySearch.toLowerCase())
  );

  // Filter hospital requests
  const filteredHospitalRequests = hospitalRequests.filter(request =>
    request.name.toLowerCase().includes(hospitalSearch.toLowerCase()) ||
    request.email.toLowerCase().includes(hospitalSearch.toLowerCase())
  );

  const donors = allUsers.filter(u => u.role === 'donor');
  const agencies = allUsers.filter(u => u.role === 'agency');
  const hospitalsList = allUsers.filter(u => u.role === 'hospital'); // Renamed to avoid conflict
  const activeDonors = donors.filter(d => d.isAvailable); // Assuming isAvailable exists; otherwise remove
  const criticalRequests = requests.filter(r => r.urgencyLevel === 'critical' && r.status === 'active');
  const criticalInventory = inventory.filter(inv => inv.status === 'critical');
  const recentAIActivity = aiActivity.slice(0, 8);
  const systemAlerts = notifications.filter(n => n.type === 'emergency' || n.type === 'warning');

  const getActivityIcon = (type) => {
    switch (type) {
      case 'matching': return <Users className="h-4 w-4 text-success" />;
      case 'alert': return <AlertTriangle className="h-4 w-4 text-warning" />;
      case 'shortage': return <TrendingUp className="h-4 w-4 text-emergency" />;
      case 'route': return <Activity className="h-4 w-4 text-secondary" />;
      case 'notification': return <CheckCircle className="h-4 w-4 text-primary" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority) => {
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
              Total Agencies (Blood Banks)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-secondary">{agencies.length}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-secondary">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Building className="h-4 w-4" />
              Total Hospitals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-secondary">{hospitalsList.length}</div>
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

      {/* Agency Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Agency Requests</CardTitle>
          <CardDescription>Manage pending and approved agency requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="agency-search">Search Agency Requests</Label>
              <Input
                id="agency-search"
                placeholder="Search by name or email..."
                value={agencySearch}
                onChange={(e) => setAgencySearch(e.target.value)}
              />
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
                <span>Name</span>
                <span>Email</span>
                <span>Requested At</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              {isLoadingAgencyRequests ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="grid grid-cols-5 gap-4 py-2">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                  </div>
                ))
              ) : (
                filteredAgencyRequests.map(request => (
                  <div key={request._id} className="grid grid-cols-5 gap-4 text-sm py-2 border-b border-muted">
                    <span>{request.name}</span>
                    <span>{request.email}</span>
                    <span>{new Date(request.requested_at).toLocaleString()}</span>
                    <Badge
                      variant={request.status === 'approved' ? 'outline' : request.status === 'pending' ? 'secondary' : 'destructive'}
                      className="w-fit"
                    >
                      {request.status}
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          toast({
                            title: 'Agency Details',
                            description: (
                              <div className="space-y-2">
                                <p><strong>Name:</strong> {request.name}</p>
                                <p><strong>Email:</strong> {request.email}</p>
                                <p><strong>Phone:</strong> {request.phone}</p>
                                <p><strong>Address:</strong> {request.address}</p>
                                <p><strong>Contact Person:</strong> {request.contact_person}</p>
                                <p><strong>License Number:</strong> {request.license_number}</p>
                                <p><strong>Established Year:</strong> {request.established_year}</p>
                                <p><strong>Website:</strong> {request.website || 'N/A'}</p>
                                <p><strong>Requested At:</strong> {new Date(request.requested_at).toLocaleString()}</p>
                                {request.approved_at && <p><strong>Approved At:</strong> {new Date(request.approved_at).toLocaleString()}</p>}
                              </div>
                            ),
                            variant: 'default',
                          });
                        }}
                      >
                        View Details
                      </Button>
                      {request.status === 'pending' && (
                        <>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleRequestAction(request._id, 'agency', 'approve', request.email)}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRequestAction(request._id, 'agency', 'reject', request.email)}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
              {!isLoadingAgencyRequests && filteredAgencyRequests.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No agency requests found</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hospital Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Hospital Requests</CardTitle>
          <CardDescription>Manage pending and approved hospital requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hospital-search">Search Hospital Requests</Label>
              <Input
                id="hospital-search"
                placeholder="Search by name or email..."
                value={hospitalSearch}
                onChange={(e) => setHospitalSearch(e.target.value)}
              />
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
                <span>Name</span>
                <span>Email</span>
                <span>Requested At</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              {isLoadingHospitalRequests ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="grid grid-cols-5 gap-4 py-2">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                  </div>
                ))
              ) : (
                filteredHospitalRequests.map(request => (
                  <div key={request._id} className="grid grid-cols-5 gap-4 text-sm py-2 border-b border-muted">
                    <span>{request.name}</span>
                    <span>{request.email}</span>
                    <span>{new Date(request.requested_at).toLocaleString()}</span>
                    <Badge
                      variant={request.status === 'approved' ? 'outline' : request.status === 'pending' ? 'secondary' : 'destructive'}
                      className="w-fit"
                    >
                      {request.status}
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          toast({
                            title: 'Hospital Details',
                            description: (
                              <div className="space-y-2">
                                <p><strong>Name:</strong> {request.name}</p>
                                <p><strong>Email:</strong> {request.email}</p>
                                <p><strong>Phone:</strong> {request.phone}</p>
                                <p><strong>Address:</strong> {request.address}</p>
                                <p><strong>Contact Person:</strong> {request.contact_person}</p>
                                <p><strong>License Number:</strong> {request.license_number}</p>
                                <p><strong>Established Year:</strong> {request.established_year}</p>
                                <p><strong>Website:</strong> {request.website || 'N/A'}</p>
                                <p><strong>Requested At:</strong> {new Date(request.requested_at).toLocaleString()}</p>
                                {request.approved_at && <p><strong>Approved At:</strong> {new Date(request.approved_at).toLocaleString()}</p>}
                              </div>
                            ),
                            variant: 'default',
                          });
                        }}
                      >
                        View Details
                      </Button>
                      {request.status === 'pending' && (
                        <>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleRequestAction(request._id, 'hospital', 'approve', request.email)}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRequestAction(request._id, 'hospital', 'reject', request.email)}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
              {!isLoadingHospitalRequests && filteredHospitalRequests.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No hospital requests found</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* All Users */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>Search and view all registered users by role</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role-filter">Filter by Role</Label>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger id="role-filter">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="donor">Donor</SelectItem>
                    <SelectItem value="agency">Agency</SelectItem>
                    <SelectItem value="hospital">Hospital</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-search">Search Users</Label>
                <Input
                  id="user-search"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
                <span>Name</span>
                <span>Email</span>
                <span>Phone</span>
                <span>Role</span>
                <span>Created At</span>
              </div>
              {isLoadingUsers ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="grid grid-cols-5 gap-4 py-2">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                  </div>
                ))
              ) : (
                filteredUsers.map(user => (
                  <div key={user._id} className="grid grid-cols-5 gap-4 text-sm py-2 border-b border-muted">
                    <span>{user.role === 'donor' ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : user.name}</span>
                    <span>{user.email || 'N/A'}</span>
                    <span>{user.phone || 'N/A'}</span>
                    <span>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
                    <span>{user.created_at ? new Date(user.created_at).toLocaleString() : user.verified_at ? new Date(user.verified_at).toLocaleString() : 'N/A'}</span>
                  </div>
                ))
              )}
              {!isLoadingUsers && filteredUsers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No users found</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Alerts */}
      {systemAlerts.length > 0 && (
        <Card className="border-l-4 border-l-warning bg-warning/10">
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
                <div key={alert.id} className="flex items-center justify-between p-3 bg-background rounded-lg">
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
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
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
                    <div className="w-[80%] h-2 bg-success rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">84%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Emergency Response Time</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-muted rounded-full">
                    <div className="w-[90%] h-2 bg-primary rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">12 min</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">AI Matching Accuracy</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-muted rounded-full">
                    <div className="w-[96%] h-2 bg-secondary rounded-full"></div>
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
              <Button variant="outline" className="h-auto py-2 flex-col gap-1">
                <Shield className="h-4 w-4" />
                <span className="text-xs">Security Audit</span>
              </Button>
              <Button variant="outline" className="h-auto py-2 flex-col gap-1">
                <Users className="h-4 w-4" />
                <span className="text-xs">User Reports</span>
              </Button>
              <Button variant="outline" className="h-auto py-2 flex-col gap-1">
                <Activity className="h-4 w-4" />
                <span className="text-xs">System Health</span>
              </Button>
              <Button variant="outline" className="h-auto py-2 flex-col gap-1">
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