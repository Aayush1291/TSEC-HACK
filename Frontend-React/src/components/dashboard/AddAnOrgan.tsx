// src/components/dashboard/hospital/AddAnOrgan.tsx
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useApp } from '@/contexts/AppContext';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '@/config'; // Replace with actual base URL or import from config
import { toast } from 'sonner';

const AddAnOrgan = () => {
  const { user } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    organ_type: '',
    blood_type: '',
    hla_type: '',
    donor_age: '',
    donor_gender: '',
    availability_date: '',
    medical_conditions: '',
    additional_notes: '',
    min_recipient_age: '',
    max_recipient_age: '',
    organ_size: '',
  });

  const handleSubmit = async () => {
    const medicalConditionsArray = form.medical_conditions
      ? form.medical_conditions.split(',').map((cond) => cond.trim())
      : [];

    const matchCriteria: { [key: string]: string } = {};
    if (form.min_recipient_age && form.max_recipient_age) {
      matchCriteria.preferred_recipient_age = `${form.min_recipient_age}-${form.max_recipient_age}`;
    }
    if (form.organ_size) {
      matchCriteria.organ_size = form.organ_size;
    }

    const body = {
      hospital_id: user?.id || '',
      organ_type: form.organ_type,
      hla_type: form.hla_type,
      blood_type: form.blood_type,
      donor_age: parseInt(form.donor_age) || null,
      donor_gender: form.donor_gender,
      availability_date: form.availability_date,
      medical_conditions: medicalConditionsArray,
      additional_notes: form.additional_notes,
      match_criteria: matchCriteria,
    };

    try {
      const response = await fetch(`${BASE_URL}/api/auth/organ/create-available/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization if needed, e.g., 'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error('Failed to add organ');
      }

      toast.success('Organ added successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Error adding organ');
      console.error(error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Add an Available Organ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organ_type">Organ Type</Label>
              <Select onValueChange={(value) => setForm({ ...form, organ_type: value })}>
                <SelectTrigger id="organ_type">
                  <SelectValue placeholder="Select organ type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kidney">Kidney</SelectItem>
                  <SelectItem value="liver">Liver</SelectItem>
                  <SelectItem value="heart">Heart</SelectItem>
                  <SelectItem value="lung">Lung</SelectItem>
                  <SelectItem value="pancreas">Pancreas</SelectItem>
                  <SelectItem value="cornea">Cornea</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="blood_type">Blood Type</Label>
              <Select onValueChange={(value) => setForm({ ...form, blood_type: value })}>
                <SelectTrigger id="blood_type">
                  <SelectValue placeholder="Select blood type" />
                </SelectTrigger>
                <SelectContent>
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((group) => (
                    <SelectItem key={group} value={group}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hla_type">HLA Type</Label>
              <Input
                id="hla_type"
                value={form.hla_type}
                onChange={(e) => setForm({ ...form, hla_type: e.target.value })}
                placeholder="e.g., A2,A3,B44,B51"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="donor_age">Donor Age</Label>
              <Input
                id="donor_age"
                type="number"
                value={form.donor_age}
                onChange={(e) => setForm({ ...form, donor_age: e.target.value })}
                placeholder="e.g., 35"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="donor_gender">Donor Gender</Label>
              <Select onValueChange={(value) => setForm({ ...form, donor_gender: value })}>
                <SelectTrigger id="donor_gender">
                  <SelectValue placeholder="Select donor gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="availability_date">Availability Date</Label>
              <Input
                id="availability_date"
                type="date"
                value={form.availability_date}
                onChange={(e) => setForm({ ...form, availability_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="medical_conditions">Medical Conditions (comma-separated)</Label>
              <Input
                id="medical_conditions"
                value={form.medical_conditions}
                onChange={(e) => setForm({ ...form, medical_conditions: e.target.value })}
                placeholder="e.g., healthy, no issues"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="additional_notes">Additional Notes</Label>
              <Textarea
                id="additional_notes"
                value={form.additional_notes}
                onChange={(e) => setForm({ ...form, additional_notes: e.target.value })}
                placeholder="e.g., Organ from deceased donor, immediate availability."
              />
            </div>

            <div className="space-y-2">
              <Label>Preferred Recipient Age Range</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min_recipient_age">Min Age</Label>
                  <Input
                    id="min_recipient_age"
                    type="number"
                    value={form.min_recipient_age}
                    onChange={(e) => setForm({ ...form, min_recipient_age: e.target.value })}
                    placeholder="e.g., 20"
                  />
                </div>
                <div>
                  <Label htmlFor="max_recipient_age">Max Age</Label>
                  <Input
                    id="max_recipient_age"
                    type="number"
                    value={form.max_recipient_age}
                    onChange={(e) => setForm({ ...form, max_recipient_age: e.target.value })}
                    placeholder="e.g., 60"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="organ_size">Organ Size</Label>
              <Input
                id="organ_size"
                value={form.organ_size}
                onChange={(e) => setForm({ ...form, organ_size: e.target.value })}
                placeholder="e.g., Standard"
              />
            </div>

            <Button onClick={handleSubmit} size="lg" className="w-full">
              Add Organ
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddAnOrgan;