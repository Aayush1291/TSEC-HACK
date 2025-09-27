import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmergencyButton } from '@/components/ui/emergency-button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Building, Users, Droplets, AlertTriangle, TrendingUp, Clock, MapPin, Phone, Plus, Search, Gift, Eye, CheckCircle, Handshake } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { MapSimulation } from '@/components/ui/map-simulation';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { BASE_URL } from '@/config';

interface Agency {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
  password: string;
  role?: 'donor' | 'bloodbank'; // Optional, inferred if not present
  isAvailable?: boolean; // Optional, for donors
}

const HospitalDashboard = () => {
  const { user, triggerEmergency, createRequest, addNotification } = useApp();
  const { toast } = useToast();
  const [emergencyForm, setEmergencyForm] = useState({
    bloodGroup: 'O+',
    unitsNeeded: 1,
  });

  // Dialog states
  const [createOfferOpen, setCreateOfferOpen] = useState(false);
  const [validateRedeemOpen, setValidateRedeemOpen] = useState(false);
  const [bloodBankContractsOpen, setBloodBankContractsOpen] = useState(false);

  // Create offer form state
  const [offerForm, setOfferForm] = useState({
    title: '',
    description: '',
    points: 0
  });

  // Validate redeem form state
  const [redeemForm, setRedeemForm] = useState({
    redeemCode: ''
  });

  // State for fetched agencies
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [isLoadingAgencies, setIsLoadingAgencies] = useState(false);
  // State for tracking loading state of send request buttons
  const [sendingRequests, setSendingRequests] = useState<{ [key: string]: boolean }>({});

  // Filter donors and blood banks
  const availableDonors = agencies.filter(
    agency => 
      (!agency.role && !agency.name.toLowerCase().includes('blood') && !agency.name.toLowerCase().includes('agency')) ||
      agency.role === 'donor'
  );
  const bloodBanks = agencies.filter(
    agency => 
      (!agency.role && (agency.name.toLowerCase().includes('blood') || agency.name.toLowerCase().includes('agency'))) ||
      agency.role === 'bloodbank'
  );

  const navigate = useNavigate();

  // Fetch agencies on mount
  useEffect(() => {
    const fetchAgencies = async () => {
      if (!user || user.role !== 'hospital') {
        toast({
          title: 'Error',
          description: 'Only hospital users can access this dashboard.',
          variant: 'destructive',
        });
        return;
      }

      setIsLoadingAgencies(true);
      try {
        const response = await fetch(`${BASE_URL}/api/auth/admin/get-all-agencies/`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });

        if (response.status !== 200) {
          throw new Error('Failed to fetch agencies');
        }

        const data = await response.json();
        console.log('API Agencies Response:', data.data); // Debug log
        if (data.success) {
          setAgencies(data.data);
          
        } else {
          throw new Error(data.message || 'Failed to fetch agencies');
        }
      } catch (error) {
        console.error('Error fetching agencies:', error);
        toast({
          title: 'Error',
          description: `Failed to fetch agencies: ${error.message}`,
          variant: 'destructive',
        });
      } finally {
        setIsLoadingAgencies(false);
      }
    };

    fetchAgencies();
  }, [user, toast]);

  const handleSendSOSRequest = async () => {
    if (!user || user.role !== 'hospital') {
      toast({
        title: 'Error',
        description: 'Only hospital users can send SOS blood requests.',
        variant: 'destructive',
      });
      return;
    }

    if (!user.email) {
      toast({
        title: 'Error',
        description: 'Hospital email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    if (emergencyForm.unitsNeeded < 1) {
      toast({
        title: 'Error',
        description: 'Units required must be a positive number.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/hospital/sendSOSBloodRequest/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          hospital_email: user.email,
          blood_group: emergencyForm.bloodGroup,
          units_required: emergencyForm.unitsNeeded
        }),
      });

      if (response.status !== 201) {
        throw new Error('Failed to send SOS blood request');
      }

      const data = await response.json();
      if (data.success) {
        addNotification(`SOS blood request for ${emergencyForm.unitsNeeded} units of ${emergencyForm.bloodGroup} sent successfully!`, 'success');
        toast({
          title: 'Success',
          description: data.message,
          variant: 'default',
        });
        setEmergencyForm({ bloodGroup: 'O+', unitsNeeded: 1 });
      } else {
        throw new Error(data.message || 'Failed to send SOS blood request');
      }
    } catch (error) {
      console.error('Error sending SOS blood request:', error);
      toast({
        title: 'Error',
        description: `Failed to send SOS blood request: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleCreateOffer = async () => {
    if (!user || user.role !== 'hospital') {
      toast({
        title: 'Error',
        description: 'Only hospital users can create offers.',
        variant: 'destructive',
      });
      return;
    }

    if (!offerForm.title || !offerForm.description || offerForm.points <= 0) {
      toast({
        title: 'Error',
        description: 'Please fill all offer fields with valid values.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/hospital/create-offer/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          hospital_id: user?.id || '',
          title: offerForm.title,
          description: offerForm.description,
          cost: offerForm.points,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create offer');
      }

      const data = await response.json();
      if (data.success) {
        addNotification('Offer created successfully!', 'success');
        setCreateOfferOpen(false);
        setOfferForm({ title: '', description: '', points: 0 });
      } else {
        throw new Error(data.message || 'Failed to create offer');
      }
    } catch (error) {
      console.error('Error creating offer:', error);
      toast({
        title: 'Error',
        description: `Failed to create offer: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleValidateRedeem = async () => {
    if (!user || user.role !== 'hospital') {
      toast({
        title: 'Error',
        description: 'Only hospital users can validate redeem codes.',
        variant: 'destructive',
      });
      return;
    }

    if (!redeemForm.redeemCode.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a valid redeem code.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/hospital/redeem-offer/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          hospital_id: user?.id || '',
          redeem_id: redeemForm.redeemCode,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to validate redeem code');
      }

      const data = await response.json();
      if (data.success) {
        addNotification('Redeem code validated successfully!', 'success');
      } else {
        addNotification('Invalid or already used redeem code!', 'warning');
      }
    } catch (error) {
      console.error('Error validating redeem code:', error);
      toast({
        title: 'Error',
        description: `Failed to validate redeem code: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setValidateRedeemOpen(false);
      setRedeemForm({ redeemCode: '' });
    }
  };

  const handleSendRequest = async (bloodBankEmail: string, bloodBankName: string) => {
    if (!user || user.role !== 'hospital') {
      toast({
        title: 'Error',
        description: 'Only hospital users can send requests to blood banks.',
        variant: 'destructive',
      });
      return;
    }

    if (!user.email) {
      toast({
        title: 'Error',
        description: 'Hospital email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    setSendingRequests(prev => ({ ...prev, [bloodBankEmail]: true }));
    try {
      const response = await fetch(`${BASE_URL}/api/auth/hospital/sendContractRequest/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          hospital_email: user.email,
          agency_id: bloodBankEmail
        }),
      });

      if (response.status !== 201) {
        throw new Error('Failed to send contract request');
      }

      const data = await response.json();
      if (data.success) {
        addNotification(`Request sent to ${bloodBankName} successfully! Request ID: ${data.request_id}`, 'success');
        toast({
          title: 'Success',
          description: data.message,
          variant: 'default',
        });
      } else {
        throw new Error(data.message || 'Failed to send contract request');
      }
    } catch (error) {
      console.error('Error sending contract request:', error);
      toast({
        title: 'Error',
        description: `Failed to send contract request: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setSendingRequests(prev => ({ ...prev, [bloodBankEmail]: false }));
    }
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
      </div>

      {/* SOS Blood Request Section */}
      <Card className="border-l-4 border-l-emergency shadow-lg">
        <CardHeader className="bg-emergency-soft">
          <CardTitle className="flex items-center gap-2 text-emergency">
            <AlertTriangle className="h-5 w-5" />
            SOS Blood Request
          </CardTitle>
          <CardDescription>
            Send an urgent blood request to blood banks
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
          </div>
          <div className="flex gap-3">
            <EmergencyButton 
              onClick={handleSendSOSRequest}
              size="lg"
              className="flex-1"
            >
              🚨 SEND SOS REQUEST
            </EmergencyButton>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Add an Organ */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-success" />
              Add an Organ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate('/hospital/addorgan')}
              size="lg"
              className="w-full"
            >
              Add Organ
            </Button>
          </CardContent>
        </Card>

        {/* Need an Organ */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-warning" />
              Need an Organ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate('/hospital/needanorgan')}
              size="lg"
              className="w-full"
            >
              Request Organ
            </Button>
          </CardContent>
        </Card>

        {/* Create Offer */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-purple-500" />
              Create Offer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Dialog open={createOfferOpen} onOpenChange={setCreateOfferOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full">
                  Create Offer
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Offer</DialogTitle>
                  <DialogDescription>
                    Create rewards and incentives for donors to redeem with their points.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="offer-title">Title</Label>
                    <Input
                      id="offer-title"
                      placeholder="e.g., Full body checkout"
                      value={offerForm.title}
                      onChange={(e) => setOfferForm(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="offer-description">Description</Label>
                    <Textarea
                      id="offer-description"
                      placeholder="e.g., Complete health screening including blood tests, X-ray, and consultation"
                      value={offerForm.description}
                      onChange={(e) => setOfferForm(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="offer-points">Points Required</Label>
                    <Input
                      id="offer-points"
                      type="number"
                      min="1"
                      placeholder="e.g., 50"
                      value={offerForm.points}
                      onChange={(e) => setOfferForm(prev => ({ ...prev, points: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setCreateOfferOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateOffer}
                    disabled={!offerForm.title || !offerForm.description || offerForm.points <= 0}
                  >
                    Create Offer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* View Offers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-500" />
              View Offers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate('/hospital/view-offers')}
              size="lg"
              className="w-full"
            >
              View All Offers
            </Button>
          </CardContent>
        </Card>

        {/* Validate Redeems */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Validate Redeems
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Dialog open={validateRedeemOpen} onOpenChange={setValidateRedeemOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full">
                  Validate Redeem
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Validate Redeem Code</DialogTitle>
                  <DialogDescription>
                    Enter the redeem code provided by the donor to validate and process their reward.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="redeem-code">Redeem Code</Label>
                    <Input
                      id="redeem-code"
                      placeholder="Enter redeem code"
                      value={redeemForm.redeemCode}
                      onChange={(e) => setRedeemForm(prev => ({ ...prev, redeemCode: e.target.value }))}
                      className="font-mono text-center text-lg"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setValidateRedeemOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleValidateRedeem}
                    disabled={!redeemForm.redeemCode.trim()}
                  >
                    Validate Code
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Manage Blood Bank Contracts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Handshake className="h-5 w-5 text-teal-500" />
              Manage Blood Bank Contracts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Dialog open={bloodBankContractsOpen} onOpenChange={setBloodBankContractsOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full">
                  Manage Contracts
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-3xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Manage Blood Bank Contracts</DialogTitle>
                  <DialogDescription>
                    View available blood banks and send contract requests.
                  </DialogDescription>
                </DialogHeader>
                <div className="mt-4">
                  {isLoadingAgencies ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Clock className="h-12 w-12 mx-auto mb-4 animate-spin" />
                      <p>Loading blood banks...</p>
                    </div>
                  ) : bloodBanks.length > 0 ? (
                    <div className="space-y-3">
                      {bloodBanks.map(bloodBank => (
                        <div key={bloodBank._id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="space-y-1">
                            <p className="font-medium">{bloodBank.name}</p>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {bloodBank.address || 'Location not available'}
                            </p>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleSendRequest(bloodBank.email, bloodBank.name)}
                            disabled={sendingRequests[bloodBank.email]}
                          >
                            {sendingRequests[bloodBank.email] ? (
                              <>
                                <Clock className="h-4 w-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              'Send Request'
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No blood banks available at the moment</p>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setBloodBankContractsOpen(false)}>
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HospitalDashboard;