// src/components/dashboard/hospital/NeedAnOrgan.tsx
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

const NeedAnOrgan = () => {
  const { user } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    organ_type: '',
    blood_type: '',
    hla_type: '',
    patient_age: '',
    patient_gender: '',
    urgency_level: 'medium',
    medical_conditions: '',
    additional_notes: '',
    min_donor_age: '',
    max_donor_age: '',
    gender_preference: '',
  });

  const [responseData, setResponseData] = useState(null);

  const handleSubmit = async () => {
    const medicalConditionsArray = form.medical_conditions
      ? form.medical_conditions.split(',').map((cond) => cond.trim())
      : [];

    const matchCriteria: { age_range?: string; gender_preference?: string } = {};
    if (form.min_donor_age && form.max_donor_age) {
      matchCriteria.age_range = `${form.min_donor_age}-${form.max_donor_age}`;
    }
    if (form.gender_preference) {
      matchCriteria.gender_preference = form.gender_preference;
    }

    const body = {
      hospital_id: user?.id || '',
      organ_type: form.organ_type,
      hla_type: form.hla_type,
      blood_type: form.blood_type,
      medical_conditions: medicalConditionsArray,
      urgency_level: form.urgency_level,
      patient_age: parseInt(form.patient_age) || null,
      patient_gender: form.patient_gender,
      additional_notes: form.additional_notes,
      required_match_criteria: matchCriteria,
    };

    try {
      const response = await fetch(`${BASE_URL}/api/auth/organ/create-request/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization if needed, e.g., 'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error('Failed to request organ');
      }

      const data = await response.json();
      setResponseData(data);
      toast.success('Organ request posted successfully!');
    } catch (error) {
      toast.error('Error requesting organ');
      console.error(error);
    }
  };

  if (responseData) {
    const { organ_request, message, action, sos_sent, emergency_matches } = responseData;
    return (
      <div className="p-6 space-y-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">
              Organ Request {action.charAt(0).toUpperCase() + action.slice(1)}
            </CardTitle>
            <p>{message}</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Organ Type</Label>
                <p className="text-lg">{organ_request.organ_type}</p>
              </div>
              <div className="space-y-2">
                <Label>Blood Type</Label>
                <p className="text-lg">{organ_request.blood_type}</p>
              </div>
              <div className="space-y-2">
                <Label>HLA Type</Label>
                <p className="text-lg">{organ_request.hla_type}</p>
              </div>
              <div className="space-y-2">
                <Label>Patient Age</Label>
                <p className="text-lg">{organ_request.patient_age}</p>
              </div>
              <div className="space-y-2">
                <Label>Patient Gender</Label>
                <p className="text-lg">{organ_request.patient_gender}</p>
              </div>
              <div className="space-y-2">
                <Label>Urgency Level</Label>
                <p className="text-lg">{organ_request.urgency_level}</p>
              </div>
              <div className="space-y-2">
                <Label>Medical Conditions</Label>
                <p className="text-lg">{organ_request.medical_conditions.join(', ')}</p>
              </div>
              <div className="space-y-2">
                <Label>Additional Notes</Label>
                <p className="text-lg">{organ_request.additional_notes}</p>
              </div>
              <div className="space-y-2">
                <Label>Required Match Criteria</Label>
                <p className="text-lg">Age Range: {organ_request.required_match_criteria.age_range || 'None'}</p>
                <p className="text-lg">Gender Preference: {organ_request.required_match_criteria.gender_preference || 'None'}</p>
              </div>
              <div className="space-y-2">
                <Label>Updated At</Label>
                <p className="text-lg">{organ_request.updated_at}</p>
              </div>
              <div className="space-y-2">
                <Label>SOS Sent</Label>
                <p className="text-lg">{sos_sent ? 'Yes' : 'No'}</p>
              </div>
              <div className="space-y-2">
                <Label>Emergency Matches</Label>
                {emergency_matches.length > 0 ? (
                  emergency_matches.map((match, index) => (
                    <Card key={index} className="mt-4">
                      <CardHeader>
                        <CardTitle>{match.hospital_name}</CardTitle>
                        <p>{match.hospital_address}</p>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <Label>Compatibility Score</Label>
                          <p>{match.compatibility_score}</p>
                        </div>
                        <div className="space-y-2">
                          <Label>Distance (km)</Label>
                          <p>{match.distance_km}</p>
                        </div>
                        <div className="space-y-2">
                          <Label>Organ Details</Label>
                          <p>Organ Type: {match.organ_details.organ_type}</p>
                          <p>HLA Type: {match.organ_details.hla_type}</p>
                          <p>Blood Type: {match.organ_details.blood_type}</p>
                          <p>Donor Age: {match.organ_details.donor_age}</p>
                          <p>Donor Gender: {match.organ_details.donor_gender}</p>
                          <p>Availability Date: {match.organ_details.availability_date}</p>
                          <p>Medical Conditions: {match.organ_details.medical_conditions.join(', ')}</p>
                          <p>Additional Notes: {match.organ_details.additional_notes}</p>
                          <p>Preferred Recipient Age: {match.organ_details.match_criteria.preferred_recipient_age || 'None'}</p>
                          <p>Updated At: {match.organ_details.updated_at}</p>
                          <p>Created At: {match.organ_details.created_at}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-lg">No emergency matches found.</p>
                )}
              </div>
              <Button onClick={() => navigate('/')} size="lg" className="w-full">
                Go to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Request an Organ</CardTitle>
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
              <Label htmlFor="patient_age">Patient Age</Label>
              <Input
                id="patient_age"
                type="number"
                min="0"
                value={form.patient_age}
                onChange={(e) => setForm({ ...form, patient_age: e.target.value })}
                placeholder="Enter patient's age"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient_gender">Patient Gender</Label>
              <Select onValueChange={(value) => setForm({ ...form, patient_gender: value })}>
                <SelectTrigger id="patient_gender">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="urgency_level">Urgency Level</Label>
              <Select
                value={form.urgency_level}
                onValueChange={(value) => setForm({ ...form, urgency_level: value })}
              >
                <SelectTrigger id="urgency_level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="medical_conditions">Medical Conditions (comma-separated)</Label>
              <Input
                id="medical_conditions"
                value={form.medical_conditions}
                onChange={(e) => setForm({ ...form, medical_conditions: e.target.value })}
                placeholder="e.g., diabetes, hypertension"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="additional_notes">Additional Notes</Label>
              <Textarea
                id="additional_notes"
                value={form.additional_notes}
                onChange={(e) => setForm({ ...form, additional_notes: e.target.value })}
                placeholder="Any additional details (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label>Preferred Donor Age Range</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min_donor_age">Min Age</Label>
                  <Input
                    id="min_donor_age"
                    type="number"
                    value={form.min_donor_age}
                    onChange={(e) => setForm({ ...form, min_donor_age: e.target.value })}
                    placeholder="e.g., 18"
                  />
                </div>
                <div>
                  <Label htmlFor="max_donor_age">Max Age</Label>
                  <Input
                    id="max_donor_age"
                    type="number"
                    value={form.max_donor_age}
                    onChange={(e) => setForm({ ...form, max_donor_age: e.target.value })}
                    placeholder="e.g., 50"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender_preference">Gender Preference</Label>
              <Select onValueChange={(value) => setForm({ ...form, gender_preference: value })}>
                <SelectTrigger id="gender_preference">
                  <SelectValue placeholder="Select preference" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleSubmit} size="lg" className="w-full">
              Request Organ
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NeedAnOrgan;