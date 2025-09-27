import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useApp } from '@/contexts/AppContext';
import { Building2, ArrowRight, Clock, Check, X } from 'lucide-react';
import { BASE_URL } from '@/config';

// Function to generate random 10-digit phone number starting with 6-9
const generateRandomPhoneNumber = () => {
  const firstDigit = Math.floor(Math.random() * 4) + 6; // 6, 7, 8, or 9
  const remainingDigits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  return `${firstDigit}${remainingDigits}`;
};

interface ContractRequest {
  _id: string;
  hospital_email: string;
  agency_id: string;
  requested_at: string;
  status?: 'pending' | 'accept' | 'reject';
}

const BloodAgencyRequestForm = () => {
  const { addNotification, user } = useApp();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [contractRequests, setContractRequests] = useState<ContractRequest[]>([]);
  const [formData, setFormData] = useState({
    name: 'Jeevan Blood Agency',
    email: 'contact@jeevanblood.org',
    phone: generateRandomPhoneNumber(),
    address: 'Andheri East, Mumbai',
    pincode: '400059',
    contact_person: 'Rahul Patil',
    license_number: 'MH/BLOOD/2024/12345',
    established_year: '2015',
    website: 'https://www.jeevanblood.org'
  });

  const apiUrl = `${BASE_URL}/api/auth/request/agency/`;
  const contractRequestsUrl = `${BASE_URL}/api/auth/agency/getAllContractRequests/`;
  const updateContractStatusUrl = `${BASE_URL}/api/auth/agency/udpateContractRequestStatus/`;

  // Fetch contract requests on mount
  useEffect(() => {
    const fetchContractRequests = async () => {
      if (!user || !user.email) {
        toast({
          title: 'Error',
          description: 'User email not found. Please log in again.',
          variant: 'destructive',
        });
        return;
      }

      setIsLoadingRequests(true);
      try {
        const response = await fetch(contractRequestsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            agency_email: user.email || formData.email,
          }),
        });

        if (response.status !== 200) {
          throw new Error('Failed to fetch contract requests');
        }

        const data = await response.json();
        console.log('Contract Requests Response:', data.requests); // Debug log
        if (data.success) {
          setContractRequests(data.requests.map((req: ContractRequest) => ({
            ...req,
            status: req.status || 'pending', // Default to 'pending' if not provided
          })));
          toast({
            title: 'Success',
            description: 'Contract requests loaded successfully.',
            variant: 'default',
          });
        } else {
          throw new Error(data.message || 'Failed to fetch contract requests');
        }
      } catch (error) {
        console.error('Error fetching contract requests:', error);
        toast({
          title: 'Error',
          description: `Failed to fetch contract requests: ${error.message}`,
          variant: 'destructive',
        });
      } finally {
        setIsLoadingRequests(false);
      }
    };

    fetchContractRequests();
  }, [user, formData.email, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const body = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        pincode: parseInt(formData.pincode) || 0,
        contact_person: formData.contact_person,
        license_number: formData.license_number,
        established_year: parseInt(formData.established_year) || 0,
        website: formData.website
      };

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        credentials: 'include',
      });

      if (res.status === 201) {
        const data = await res.json();
        toast({
          title: 'Agency Request Submitted',
          description: 'Your request to become a blood agency has been successfully submitted for approval.',
          variant: 'default',
        });
        addNotification('Blood agency request submitted successfully', 'success');
        // Reset form to initial values with new random phone number
        setFormData({
          name: 'Jeevan Blood Agency',
          email: 'contact@jeevanblood.org',
          phone: generateRandomPhoneNumber(),
          address: 'Andheri East, Mumbai',
          pincode: '400059',
          contact_person: 'Rahul Patil',
          license_number: 'MH/BLOOD/2024/12345',
          established_year: '2015',
          website: 'https://www.jeevanblood.org'
        });
      } else {
        const data = await res.json();
        throw new Error(data.message || 'Failed to submit agency request');
      }
    } catch (error) {
      console.error('Error submitting agency request:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to connect to the server',
        variant: 'destructive',
      });
      addNotification(`Error submitting agency request: ${error.message}`, 'emergency');
    }

    setIsLoading(false);
  };

  const handleUpdateContractStatus = async (requestId: string, status: 'accept' | 'reject') => {
    if (!user || !user.email) {
      toast({
        title: 'Error',
        description: 'User email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(updateContractStatusUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          request_id: requestId,
          status,
        }),
      });

      if (response.status !== 200) {
        throw new Error(`Failed to update contract status to ${status}`);
      }

      const data = await response.json();
      if (data.success) {
        // Update local state to reflect new status
        setContractRequests(prev =>
          prev.map(req =>
            req._id === requestId ? { ...req, status } : req
          )
        );
        toast({
          title: 'Success',
          description: data.message || `Contract request ${status}ed successfully.`,
          variant: 'default',
        });
        addNotification(`Contract request ${status}ed for ${requestId}`, 'success');
      } else {
        throw new Error(data.message || `Failed to update contract status`);
      }
    } catch (error) {
      console.error(`Error updating contract status:`, error);
      toast({
        title: 'Error',
        description: `Failed to update contract status: ${error.message}`,
        variant: 'destructive',
      });
      addNotification(`Error updating contract status: ${error.message}`, 'emergency');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Blood Agency Registration
          </h1>
          <p className="text-muted-foreground">Apply to become an authorized blood agency</p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Agency Request Form
          </CardTitle>
          <CardDescription>
            Submit your details to request approval as a blood agency
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Agency Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Jeevan Blood Agency"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g., contact@jeevanblood.org"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g., 9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_person">Contact Person</Label>
                <Input
                  id="contact_person"
                  placeholder="e.g., Rahul Patil"
                  value={formData.contact_person}
                  onChange={(e) => setFormData((prev) => ({ ...prev, contact_person: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                placeholder="e.g., Andheri East, Mumbai"
                value={formData.address}
                onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode</Label>
              <Input
                id="pincode"
                type="number"
                placeholder="e.g., 400059"
                value={formData.pincode}
                onChange={(e) => setFormData((prev) => ({ ...prev, pincode: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="license_number">License Number</Label>
                <Input
                  id="license_number"
                  placeholder="e.g., MH/BLOOD/2024/12345"
                  value={formData.license_number}
                  onChange={(e) => setFormData((prev) => ({ ...prev, license_number: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="established_year">Established Year</Label>
                <Input
                  id="established_year"
                  type="number"
                  placeholder="e.g., 2015"
                  value={formData.established_year}
                  onChange={(e) => setFormData((prev) => ({ ...prev, established_year: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website (Optional)</Label>
              <Input
                id="website"
                type="url"
                placeholder="e.g., https://www.jeevanblood.org"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit Agency Request'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Hospital Contract Requests */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Hospital Contract Requests
          </CardTitle>
          <CardDescription>
            Manage contract requests from hospitals
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingRequests ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-4 animate-spin" />
              <p>Loading contract requests...</p>
            </div>
          ) : contractRequests.length > 0 ? (
            <div className="space-y-3">
              {contractRequests.map(request => (
                <div key={request._id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{request.hospital_email}</p>
                    <p className="text-sm text-muted-foreground">
                      Requested on: {new Date(request.requested_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        request.status === 'accept' ? 'default' :
                        request.status === 'reject' ? 'destructive' :
                        'outline'
                      }
                    >
                      {request.status.toUpperCase()}
                    </Badge>
                    {request.status === 'pending' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateContractStatus(request._id, 'accept')}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateContractStatus(request._id, 'reject')}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No contract requests available at the moment</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BloodAgencyRequestForm;