import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useApp } from '@/contexts/AppContext';
import { Building2, ArrowRight } from 'lucide-react';
import { BASE_URL } from '@/config';

const API_URL = BASE_URL;
// Function to generate random 10-digit phone number starting with 6-9
const generateRandomPhoneNumber = () => {
  const firstDigit = Math.floor(Math.random() * 4) + 6; // 6, 7, 8, or 9
  const remainingDigits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  return `${firstDigit}${remainingDigits}`;
};

const HospitalRequestForm = () => {
  const { addNotification } = useApp();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Kokilaben Dhirubhai Ambani Hospital',
    email: 'contact.kh@reliancefoundation.org',
    phone: generateRandomPhoneNumber(),
    address: 'Rao Saheb, Achutrao Patwardhan Marg, Four Bungalows, Andheri West, Mumbai',
    pincode: '400053',
    contact_person: 'Dr. Vikram Singh',
    license_number: 'MH-HOSP-2024-13579',
    established_year: '2009',
    website: 'https://www.kokilabenhospital.com'
  });

  const apiUrl = `${API_URL}/api/auth/request/hospital/`;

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
          title: 'Hospital Request Submitted',
          description: 'Your request to register as a hospital has been successfully submitted for approval.',
          variant: 'default',
        });
        addNotification('Hospital request submitted successfully', 'success');
        // Reset form to initial values with new random phone number
        setFormData({
          name: 'Kokilaben Dhirubhai Ambani Hospital',
          email: 'contact.kh@reliancefoundation.org',
          phone: generateRandomPhoneNumber(),
          address: 'Rao Saheb, Achutrao Patwardhan Marg, Four Bungalows, Andheri West, Mumbai',
          pincode: '400053',
          contact_person: 'Dr. Vikram Singh',
          license_number: 'MH-HOSP-2024-13579',
          established_year: '2009',
          website: 'https://www.kokilabenhospital.com'
        });
      } else {
        const data = await res.json();
        throw new Error(data.message || 'Failed to submit hospital request');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to connect to the server',
        variant: 'destructive',
      });
      addNotification(`Error submitting hospital request: ${error.message}`, 'emergency');
    }

    setIsLoading(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Hospital Registration
          </h1>
          <p className="text-muted-foreground">Apply to become an authorized hospital</p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Hospital Request Form
          </CardTitle>
          <CardDescription>
            Submit your details to request approval as a hospital
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Hospital Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Kokilaben Dhirubhai Ambani Hospital"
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
                  placeholder="e.g., contact.kh@reliancefoundation.org"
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
                  placeholder="e.g., Dr. Vikram Singh"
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
                placeholder="e.g., Rao Saheb, Achutrao Patwardhan Marg, Four Bungalows, Andheri West, Mumbai"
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
                placeholder="e.g., 400053"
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
                  placeholder="e.g., MH-HOSP-2024-13579"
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
                  placeholder="e.g., 2009"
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
                placeholder="e.g., https://www.kokilabenhospital.com"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit Hospital Request'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default HospitalRequestForm;