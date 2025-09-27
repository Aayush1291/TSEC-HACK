import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Droplets, TrendingDown, TrendingUp, Package, AlertTriangle, RefreshCw, Truck, Settings, Calendar, Users } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { BASE_URL } from '@/config';

interface Event {
  _id: string;
  agency_email: string;
  event_name: string;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  pincode: string;
  contact_person: string;
  contact_phone: string;
  description: string;
  created_at: string;
  status: string;
  geo_location: {
    type: string;
    coordinates: [number, number];
  };
  latitude: number;
  longitude: number;
}

interface InventoryItem {
  id: string;
  bloodGroup: string;
  units: number;
  status: 'available' | 'low' | 'critical';
  location: string;
}

interface DonationRecord {
  _id: string;
  event_id: string;
  donor_name: string;
  donor_phone: string;
  blood_group: string;
  donation_time: string;
  number_of_bags: number;
  created_at: string;
}

interface ContractRequest {
  _id: string;
  hospital_email: string;
  agency_id: string;
  requested_at: string;
  hospital_name: string;
  hospital_address: string;
  hospital_id: string;
}

interface BloodRequest {
  id: string;
  hospitalName: string;
  bloodGroup: string;
  unitsNeeded: number;
  status: string;
  urgencyLevel: 'critical' | 'high' | 'normal';
}

interface SOSBloodRequest {
  hospital_name: string;
  hospital_email: string;
  blood_group: string;
  units_required: number;
}

interface AppContext {
  user: { name: string; email: string; role: string } | null;
  requests: BloodRequest[];
  aiActivity: { id: string; description: string; timestamp: string }[];
  addNotification: (message: string, type: 'success' | 'warning' | 'emergency') => void;
}

const BloodBankDashboard = () => {
  const { user, requests, aiActivity, addNotification } = useApp() as AppContext;
  const { toast } = useToast();
  const [restockForm, setRestockForm] = useState({
    bloodGroup: 'O+',
    units: 5,
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [isEventDetailsDialogOpen, setIsEventDetailsDialogOpen] = useState(false);
  const [isDonationRecordsDialogOpen, setIsDonationRecordsDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [donationRecords, setDonationRecords] = useState<DonationRecord[]>([]);
  const [contractRequests, setContractRequests] = useState<ContractRequest[]>([]);
  const [isContractRequestsLoading, setIsContractRequestsLoading] = useState(false);
  const [sosBloodRequests, setSosBloodRequests] = useState<SOSBloodRequest[]>([]);
  const [isSosRequestsLoading, setIsSosRequestsLoading] = useState(false);
  const [donorForm, setDonorForm] = useState({
    donor_name: '',
    donor_phone: '',
    blood_group: 'O+',
    donation_time: new Date().toISOString().slice(0, 16),
    number_of_bags: 1,
  });
  const [alertLimits, setAlertLimits] = useState({
    'O+': 5,
    'O-': 3,
    'A+': 5,
    'A-': 3,
    'B+': 5,
    'B-': 3,
    'AB+': 3,
    'AB-': 2,
  });
  const [eventForm, setEventForm] = useState({
    event_name: 'Community Blood Donation Camp',
    date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '16:00',
    location: 'Community Center, Bandra West, Mumbai',
    contact_person: 'Dr. Anjali Patel',
    contact_phone: '9876543210',
    pincode: '400050',
    description: 'Join us for a blood donation drive to support local hospitals. Refreshments provided.',
  });
  const [isInventoryLoading, setIsInventoryLoading] = useState(false);
  const [refreshEvents, setRefreshEvents] = useState(0);
  const [localInventory, setLocalInventory] = useState<InventoryItem[]>([]);

  // Memoize bloodBankInventory to prevent unnecessary recalculations
  const bloodBankInventory = useMemo(() => localInventory, [localInventory]);

  const criticalStock = useMemo(() => bloodBankInventory.filter((inv) => inv.status === 'critical'), [bloodBankInventory]);
  const lowStock = useMemo(() => bloodBankInventory.filter((inv) => inv.status === 'low'), [bloodBankInventory]);

  // Track sent notifications to prevent duplicates
  const sentNotifications = useRef(new Set());
  const isInventoryFetching = useRef(false);
  const isContractRequestsFetching = useRef(false);
  const isSosRequestsFetching = useRef(false);

  // Helper function to get email from localStorage
  const getAgencyEmail = useCallback(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        return userData.email;
      }
    } catch (error) {
      console.error('Error parsing localStorage user data:', error);
    }
    return user?.email || null;
  }, [user]);

  // Fetch inventory on mount
  useEffect(() => {
    const fetchInventory = async () => {
      if (isInventoryFetching.current || !user || user.role !== 'bloodbank') {
        if (!user || user.role !== 'bloodbank') {
          toast({
            title: 'Error',
            description: 'Only blood bank users can access inventory.',
            variant: 'destructive',
          });
        }
        return;
      }

      const agencyEmail = getAgencyEmail();
      if (!agencyEmail) {
        toast({
          title: 'Error',
          description: 'User email not found. Please log in again.',
          variant: 'destructive',
        });
        return;
      }

      isInventoryFetching.current = true;
      setIsInventoryLoading(true);
      try {
        const response = await fetch(`${BASE_URL}/api/auth/agency/getInventory/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            agency_email: agencyEmail,
          }),
        });

        if (response.status !== 200) {
          throw new Error('Failed to fetch inventory');
        }

        const data = await response.json();
        console.log('API Inventory Response:', data.inventory);

        if (data.success && data.inventory) {
          const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
          const newInventory: InventoryItem[] = bloodGroups.map((bloodGroup) => {
            const units = data.inventory[bloodGroup] || data.inventory[bloodGroup.toLowerCase()] || 0;
            const status = units > 10 ? 'available' : units > 5 ? 'low' : 'critical';
            return {
              id: `inv-${bloodGroup}`,
              bloodGroup,
              units: Number(units),
              status,
              location: 'Blood Bank',
            };
          });
          setLocalInventory(newInventory);
          console.log('Updated Local Inventory State:', newInventory);
          toast({
            title: 'Success',
            description: 'Inventory loaded successfully.',
            variant: 'default',
          });
        } else {
          throw new Error(data.message || 'Failed to fetch inventory');
        }
      } catch (error: any) {
        console.error('Error fetching inventory:', error);
        toast({
          title: 'Error',
          description: `Failed to fetch inventory: ${error.message}`,
          variant: 'destructive',
        });
      } finally {
        setIsInventoryLoading(false);
        isInventoryFetching.current = false;
      }
    };

    fetchInventory();
  }, [user, getAgencyEmail, toast]);

  // Fetch contract requests on mount
  const fetchContractRequests = useCallback(async () => {
    if (isContractRequestsFetching.current || !user || user.role !== 'bloodbank') {
      if (!user || user.role !== 'bloodbank') {
        toast({
          title: 'Error',
          description: 'Only blood bank users can access contract requests.',
          variant: 'destructive',
        });
        return;
      }
      return;
    }

    const agencyEmail = getAgencyEmail();
    if (!agencyEmail) {
      toast({
        title: 'Error',
        description: 'User email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    isContractRequestsFetching.current = true;
    setIsContractRequestsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/getAllContractRequests/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          agency_email: agencyEmail,
        }),
      });

      if (response.status !== 200) {
        throw new Error('Failed to fetch contract requests');
      }

      const data = await response.json();
      console.log('API Contract Requests Response:', data.requests);

      if (data.success && data.requests) {
        setContractRequests(data.requests);
        toast({
          title: 'Success',
          description: 'Contract requests loaded successfully.',
          variant: 'default',
        });
      } else {
        throw new Error(data.message || 'Failed to fetch contract requests');
      }
    } catch (error: any) {
      console.error('Error fetching contract requests:', error);
      toast({
        title: 'Error',
        description: `Failed to fetch contract requests: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsContractRequestsLoading(false);
      isContractRequestsFetching.current = false;
    }
  }, [user, getAgencyEmail, toast]);

  // Fetch SOS blood requests on mount
  const fetchSOSBloodRequests = useCallback(async () => {
    if (isSosRequestsFetching.current || !user || user.role !== 'bloodbank') {
      if (!user || user.role !== 'bloodbank') {
        toast({
          title: 'Error',
          description: 'Only blood bank users can access SOS blood requests.',
          variant: 'destructive',
        });
        return;
      }
      return;
    }

    const agencyEmail = getAgencyEmail();
    if (!agencyEmail) {
      toast({
        title: 'Error',
        description: 'User email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    isSosRequestsFetching.current = true;
    setIsSosRequestsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/auth/hospital/getAllSOSBloodRequests/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          agency_email: agencyEmail,
        }),
      });

      if (response.status !== 200) {
        throw new Error('Failed to fetch SOS blood requests');
      }

      const data = await response.json();
      console.log('API SOS Blood Requests Response:', data.sos_requests);

      if (data.success && data.sos_requests) {
        setSosBloodRequests(data.sos_requests);
        toast({
          title: 'Success',
          description: 'SOS blood requests loaded successfully.',
          variant: 'default',
        });
      } else {
        throw new Error(data.message || 'Failed to fetch SOS blood requests');
      }
    } catch (error: any) {
      console.error('Error fetching SOS blood requests:', error);
      toast({
        title: 'Error',
        description: `Failed to fetch SOS blood requests: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsSosRequestsLoading(false);
      isSosRequestsFetching.current = false;
    }
  }, [user, getAgencyEmail, toast]);

  useEffect(() => {
    fetchContractRequests();
    fetchSOSBloodRequests();
  }, [fetchContractRequests, fetchSOSBloodRequests, refreshEvents]);

  // Manual refresh inventory function
  const handleRefreshInventory = useCallback(() => {
    const fetchInventory = async () => {
      if (isInventoryFetching.current || !user || user.role !== 'bloodbank') {
        if (!user || user.role !== 'bloodbank') {
          toast({
            title: 'Error',
            description: 'Only blood bank users can access inventory.',
            variant: 'destructive',
          });
        }
        return;
      }

      const agencyEmail = getAgencyEmail();
      if (!agencyEmail) {
        toast({
          title: 'Error',
          description: 'User email not found. Please log in again.',
          variant: 'destructive',
        });
        return;
      }

      isInventoryFetching.current = true;
      setIsInventoryLoading(true);
      try {
        const response = await fetch(`${BASE_URL}/api/auth/agency/getInventory/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            agency_email: agencyEmail,
          }),
        });

        if (response.status !== 200) {
          throw new Error('Failed to fetch inventory');
        }

        const data = await response.json();
        console.log('API Inventory Response (Refresh):', data.inventory);

        if (data.success && data.inventory) {
          const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
          const newInventory: InventoryItem[] = bloodGroups.map((bloodGroup) => {
            const units = data.inventory[bloodGroup] || data.inventory[bloodGroup.toLowerCase()] || 0;
            const status = units > 10 ? 'available' : units > 5 ? 'low' : 'critical';
            return {
              id: `inv-${bloodGroup}`,
              bloodGroup,
              units: Number(units),
              status,
              location: 'Blood Bank',
            };
          });
          setLocalInventory(newInventory);
          console.log('Updated Local Inventory State (Refresh):', newInventory);
          toast({
            title: 'Success',
            description: 'Inventory refreshed successfully.',
            variant: 'default',
          });
        } else {
          throw new Error(data.message || 'Failed to fetch inventory');
        }
      } catch (error: any) {
        console.error('Error fetching inventory:', error);
        toast({
          title: 'Error',
          description: `Failed to fetch inventory: ${error.message}`,
          variant: 'destructive',
        });
      } finally {
        setIsInventoryLoading(false);
        isInventoryFetching.current = false;
      }
    };

    fetchInventory();
  }, [user, getAgencyEmail, toast]);

  // Fetch donation records for a specific event
  const fetchDonationRecords = useCallback(async (eventId: string) => {
    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/getEventDonationRecords/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          event_id: eventId,
        }),
      });

      if (response.status !== 200) {
        throw new Error('Failed to fetch donation records');
      }

      const data = await response.json();
      console.log('API Donation Records Response:', data.records);

      if (data.success && data.records) {
        setDonationRecords(data.records);
        toast({
          title: 'Success',
          description: 'Donation records loaded successfully.',
          variant: 'default',
        });
      } else {
        throw new Error(data.message || 'Failed to fetch donation records');
      }
    } catch (error: any) {
      console.error('Error fetching donation records:', error);
      toast({
        title: 'Error',
        description: `Failed to fetch donation records: ${error.message}`,
        variant: 'destructive',
      });
      setDonationRecords([]);
    }
  }, [toast]);

  // Validate donor form
  const validateDonorForm = () => {
    const { donor_name, donor_phone, blood_group, donation_time, number_of_bags } = donorForm;

    if (!donor_name || !donor_phone || !blood_group || !donation_time || !number_of_bags) {
      return 'All fields are required.';
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(donor_phone)) {
      return 'Donor phone must be a 10-digit number.';
    }

    const validBloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
    if (!validBloodGroups.includes(blood_group)) {
      return 'Invalid blood group.';
    }

    const donationDate = new Date(donation_time);
    const now = new Date();
    if (donationDate > now) {
      return 'Donation time cannot be in the future.';
    }

    if (number_of_bags < 1 || !Number.isInteger(Number(number_of_bags))) {
      return 'Number of bags must be a positive integer.';
    }

    return null;
  };

  // Handle adding a new donation record
  const handleAddDonationRecord = async () => {
    if (!user || user.role !== 'bloodbank') {
      toast({
        title: 'Error',
        description: 'Only blood bank users can add donation records.',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedEvent) {
      toast({
        title: 'Error',
        description: 'No event selected.',
        variant: 'destructive',
      });
      return;
    }

    const validationError = validateDonorForm();
    if (validationError) {
      toast({
        title: 'Error',
        description: validationError,
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/addEventDonationRecord/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          event_id: selectedEvent._id,
          ...donorForm,
        }),
      });

      if (response.status !== 201) {
        throw new Error('Failed to add donation record');
      }

      const data = await response.json();
      if (data.success) {
        addNotification(`Donation record for ${donorForm.donor_name} added successfully`, 'success');
        toast({
          title: 'Success',
          description: data.message,
          variant: 'default',
        });
        // Reset form
        setDonorForm({
          donor_name: '',
          donor_phone: '',
          blood_group: 'O+',
          donation_time: new Date().toISOString().slice(0, 16),
          number_of_bags: 1,
        });
        // Refresh donation records
        fetchDonationRecords(selectedEvent._id);
      } else {
        throw new Error(data.message || 'Failed to add donation record');
      }
    } catch (error: any) {
      console.error('Error adding donation record:', error);
      toast({
        title: 'Error',
        description: `Failed to add donation record: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  // Fetch alert limits on mount
  useEffect(() => {
    const fetchAlertLimits = async () => {
      if (!user || user.role !== 'bloodbank') {
        toast({
          title: 'Error',
          description: 'Only blood bank users can access alert limits.',
          variant: 'destructive',
        });
        return;
      }

      const agencyEmail = getAgencyEmail();
      if (!agencyEmail) {
        toast({
          title: 'Error',
          description: 'User email not found. Please log in again.',
          variant: 'destructive',
        });
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/api/auth/agency/getAlertLimit/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            agency_email: agencyEmail,
          }),
        });
        const data = await response.json();
        if (data.success) {
          setAlertLimits(data.alert_limit);
          toast({
            title: 'Success',
            description: 'Alert limits loaded successfully.',
            variant: 'default',
          });
        } else {
          throw new Error(data.message || 'Failed to fetch alert limits');
        }
      } catch (error: any) {
        console.error('Error fetching alert limits:', error);
        toast({
          title: 'Error',
          description: `Failed to fetch alert limits: ${error.message}`,
          variant: 'destructive',
        });
      }
    };

    fetchAlertLimits();
  }, [user, getAgencyEmail, toast]);

  // Fetch events on mount and after event creation
  useEffect(() => {
    const fetchEvents = async () => {
      if (!user || user.role !== 'bloodbank') {
        toast({
          title: 'Error',
          description: 'Only blood bank users can access events.',
          variant: 'destructive',
        });
        return;
      }

      const agencyEmail = getAgencyEmail();
      if (!agencyEmail) {
        toast({
          title: 'Error',
          description: 'User email not found. Please log in again.',
          variant: 'destructive',
        });
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/api/auth/agency/get-all-events/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            agency_email: agencyEmail,
          }),
        });

        if (response.status !== 200) {
          throw new Error('Failed to fetch events');
        }

        const data = await response.json();
        if (data.success) {
          setEvents(data.events);
          toast({
            title: 'Success',
            description: 'Events loaded successfully.',
            variant: 'default',
          });
        } else {
          throw new Error(data.message || 'Failed to fetch events');
        }
      } catch (error: any) {
        console.error('Error fetching events:', error);
        toast({
          title: 'Error',
          description: `Failed to fetch events: ${error.message}`,
          variant: 'destructive',
        });
      }
    };

    fetchEvents();
  }, [user, getAgencyEmail, toast, refreshEvents]);

  // Check inventory against alert limits and notify if below threshold
  useEffect(() => {
    bloodBankInventory.forEach((item) => {
      const minBags = alertLimits[item.bloodGroup] || 0;
      const currentBags = item.units;
      const notificationKey = `${item.bloodGroup}-${currentBags}`;

      if (currentBags <= minBags && currentBags > 0 && !sentNotifications.current.has(notificationKey)) {
        addNotification(
          `Alert: ${item.bloodGroup} stock is low (${currentBags} bags). Minimum limit is ${minBags} bags. Notify nearby users.`,
          'warning'
        );
        sentNotifications.current.add(notificationKey);
      } else if (currentBags === 0 && !sentNotifications.current.has(notificationKey)) {
        addNotification(
          `Critical: ${item.bloodGroup} stock is depleted. Notify nearby users immediately.`,
          'emergency'
        );
        sentNotifications.current.add(notificationKey);
      }
    });

    // Clean up outdated notifications
    sentNotifications.current.forEach((key) => {
      const [bloodGroup, units] = (key as string).split('-');
      const item = bloodBankInventory.find((inv) => inv.bloodGroup === bloodGroup);
      if (!item || item.units !== parseInt(units)) {
        sentNotifications.current.delete(key);
      }
    });
  }, [bloodBankInventory, alertLimits, addNotification]);

  const handleRestock = async () => {
    if (!user || user.role !== 'bloodbank') {
      toast({
        title: 'Error',
        description: 'Only blood bank users can update inventory.',
        variant: 'destructive',
      });
      return;
    }

    const agencyEmail = getAgencyEmail();
    if (!agencyEmail) {
      toast({
        title: 'Error',
        description: 'User email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/updateInventory/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          agency_email: agencyEmail,
          blood_group: restockForm.bloodGroup,
          units_added: restockForm.units,
        }),
      });

      if (response.status !== 200) {
        throw new Error('Failed to update inventory');
      }

      const data = await response.json();
      console.log('API Restock Response:', data.inventory);
      if (data.success && data.inventory) {
        const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
        const newInventory: InventoryItem[] = bloodGroups.map((bloodGroup) => {
          const units = data.inventory[bloodGroup] || data.inventory[bloodGroup.toLowerCase()] || 0;
          const status = units > 10 ? 'available' : units > 5 ? 'low' : 'critical';
          return {
            id: `inv-${bloodGroup}`,
            bloodGroup,
            units: Number(units),
            status,
            location: 'Blood Bank',
          };
        });
        setLocalInventory(newInventory);
        console.log('Updated Local Inventory State (Restock):', newInventory);
        addNotification(`Added ${restockForm.units} units of ${restockForm.bloodGroup} blood`, 'success');
        toast({
          title: 'Success',
          description: data.message,
          variant: 'default',
        });
        setRestockForm((prev) => ({ ...prev, units: 5 }));
      } else {
        throw new Error(data.message || 'Failed to update inventory');
      }
    } catch (error: any) {
      console.error('Error updating inventory:', error);
      toast({
        title: 'Error',
        description: `Failed to update inventory: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleDispatch = (inventoryId: string, units: number) => {
    const item = localInventory.find((inv) => inv.id === inventoryId);
    if (item && item.units >= units) {
      const newUnits = item.units - units;
      const newStatus = newUnits <= 2 ? 'critical' : newUnits <= 5 ? 'low' : 'available';
      setLocalInventory((prev) =>
        prev.map((inv) =>
          inv.id === inventoryId ? { ...inv, units: newUnits, status: newStatus } : inv
        )
      );
      addNotification(`Dispatched ${units} units of ${item.bloodGroup}`, 'success');
    }
  };

  // Handler for dispatching SOS blood requests
  const handleSOSBloodRequestDispatch = async (request: SOSBloodRequest) => {
    if (!user || user.role !== 'bloodbank') {
      toast({
        title: 'Error',
        description: 'Only blood bank users can dispatch blood.',
        variant: 'destructive',
      });
      return;
    }

    const agencyEmail = getAgencyEmail();
    if (!agencyEmail) {
      toast({
        title: 'Error',
        description: 'User email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    const inventoryItem = localInventory.find((inv) => inv.bloodGroup === request.blood_group);
    if (!inventoryItem || inventoryItem.units < request.units_required) {
      toast({
        title: 'Error',
        description: `Insufficient ${request.blood_group} units in inventory.`,
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/dispatchBlood/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          agency_email: agencyEmail,
          hospital_email: request.hospital_email,
          blood_group: request.blood_group,
          units_dispatched: request.units_required,
        }),
      });

      if (response.status !== 200) {
        throw new Error('Failed to dispatch blood');
      }

      const data = await response.json();
      if (data.success) {
        // Update inventory
        const newUnits = inventoryItem.units - request.units_required;
        const newStatus = newUnits <= 2 ? 'critical' : newUnits <= 5 ? 'low' : 'available';
        setLocalInventory((prev) =>
          prev.map((inv) =>
            inv.id === inventoryItem.id ? { ...inv, units: newUnits, status: newStatus } : inv
          )
        );        
        // Remove the dispatched request from the list
        setSosBloodRequests((prev) => prev.filter((req) => req !== request));
        addNotification(
          `Dispatched ${request.units_required} units of ${request.blood_group} to ${request.hospital_name}`,
          'success'
        );
        toast({
          title: 'Success',
          description: data.message,
          variant: 'default',
        });
      } else {
        throw new Error(data.message || 'Failed to dispatch blood');
      }
    } catch (error: any) {
      console.error('Error dispatching blood:', error);
      toast({
        title: 'Error',
        description: `Failed to dispatch blood: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  // Handler for dispatching blood requests
  const handleBloodRequestDispatch = (requestId: string) => {
    // TODO: Implement API call to dispatch blood units for the request
    toast({
      title: 'Dispatch Initiated',
      description: `Dispatch for request ${requestId} is not yet implemented.`,
      variant: 'default',
    });
  };

  // Handler for updating contract request status
  const handleContractReview = async (requestId: string, status: 'accept' | 'reject') => {
    if (!user || user.role !== 'bloodbank') {
      toast({
        title: 'Error',
        description: 'Only blood bank users can update contract request status.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/udpateContractRequestStatus/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          request_id: requestId,
          status,
        }),
      });

      if (response.status !== 200) {
        throw new Error(`Failed to ${status} contract request`);
      }

      const data = await response.json();
      if (data.success) {
        addNotification(`Contract request ${status}ed successfully`, 'success');
        toast({
          title: 'Success',
          description: data.message,
          variant: 'default',
        });
        // Refresh contract requests
        fetchContractRequests();
      } else {
        throw new Error(data.message || `Failed to ${status} contract request`);
      }
    } catch (error: any) {
      console.error(`Error ${status}ing contract request:`, error);
      toast({
        title: 'Error',
        description: `Failed to ${status} contract request: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  const handleUpdateAlertLimits = async () => {
    if (!user || user.role !== 'bloodbank') {
      toast({
        title: 'Error',
        description: 'Only blood bank users can update alert limits.',
        variant: 'destructive',
      });
      return;
    }

    const agencyEmail = getAgencyEmail();
    if (!agencyEmail) {
      toast({
        title: 'Error',
        description: 'User email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/setAlertLimit/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          agency_email: agencyEmail,
          alert_limit: alertLimits,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setAlertLimits(data.alert_limit || alertLimits);
        addNotification('Auto alert limits updated successfully', 'success');
        toast({
          title: 'Success',
          description: 'Alert limits updated successfully.',
          variant: 'default',
        });
        setIsDialogOpen(false);
      } else {
        throw new Error(data.message || 'Failed to update alert limits');
      }
    } catch (error: any) {
      console.error('Error updating alert limits:', error);
      toast({
        title: 'Error',
        description: `Failed to fetch alert limits: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  const validateEventForm = () => {
    const { event_name, date, start_time, end_time, location, contact_person, contact_phone, pincode, description } = eventForm;

    if (!event_name || !date || !start_time || !end_time || !location || !contact_person || !contact_phone || !pincode || !description) {
      return 'All fields are required.';
    }

    const today = new Date().toISOString().split('T')[0];
    if (date < today) {
      return 'Date must be today or in the future.';
    }

    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(start_time) || !timeRegex.test(end_time)) {
      return 'Start and end times must be in HH:MM format.';
    }

    if (start_time >= end_time) {
      return 'End time must be after start time.';
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(contact_phone)) {
      return 'Contact phone must be a 10-digit number.';
    }

    const pincodeRegex = /^[0-9]{6}$/;
    if (!pincodeRegex.test(pincode)) {
      return 'Pincode must be a 6-digit number.';
    }

    return null;
  };

  const handleCreateEvent = async () => {
    if (!user || user.role !== 'bloodbank') {
      toast({
        title: 'Error',
        description: 'Only blood bank users can create events.',
        variant: 'destructive',
      });
      return;
    }

    const agencyEmail = getAgencyEmail();
    if (!agencyEmail) {
      toast({
        title: 'Error',
        description: 'User email not found. Please log in again.',
        variant: 'destructive',
      });
      return;
    }

    const validationError = validateEventForm();
    if (validationError) {
      toast({
        title: 'Error',
        description: validationError,
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/auth/agency/create-blood-donation-event/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          agency_email: agencyEmail,
          ...eventForm,
        }),
      });

      if (response.status !== 201) {
        throw new Error('Failed to create event');
      }

      const data = await response.json();
      if (data.success) {
        addNotification(`Blood donation event "${eventForm.event_name}" scheduled successfully`, 'success');
        toast({
          title: 'Success',
          description: data.message,
          variant: 'default',
        });
        setIsEventDialogOpen(false);
        setEventForm({
          event_name: 'Community Blood Donation Camp',
          date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          start_time: '10:00',
          end_time: '16:00',
          location: 'Community Center, Bandra West, Mumbai',
          contact_person: 'Dr. Anjali Patel',
          contact_phone: '9876543210',
          pincode: '400050',
          description: 'Join us for a blood donation drive to support local hospitals. Refreshments provided.',
        });
        setRefreshEvents((prev) => prev + 1);
      } else {
        throw new Error(data.message || 'Failed to create event');
      }
    } catch (error: any) {
      console.error('Error creating blood donation event:', error);
      toast({
        title: 'Error',
        description: `Failed to create event: ${error.message}`,
        variant: 'destructive',
      });
    }
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'text-emergency';
      case 'low':
        return 'text-warning';
      case 'available':
        return 'text-success';
      default:
        return 'text-muted-foreground';
    }
  };

  const totalUnits = bloodBankInventory.reduce((sum, item) => sum + item.units, 0);
  const shortageAlerts = aiActivity.filter(
    (activity) => activity.description.toLowerCase().includes('shortage')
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
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(true)}>
              <Settings className="h-4 w-4 mr-2" />
              Update Auto Alert Limits
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsEventDialogOpen(true)}>
              <Calendar className="h-4 w-4 mr-2" />
              Create Blood Donation Camp
            </Button>
          </div>
        </div>
      </div>

      {/* Dialog for Setting Alert Limits */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Auto Alert Limits</DialogTitle>
            <CardDescription>Set minimum bag limits for each blood type (1 bag = 350ml)</CardDescription>
          </DialogHeader>
          <div className="space-y-4">
            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bloodGroup) => (
              <div key={bloodGroup} className="space-y-2">
                <Label htmlFor={`limit-${bloodGroup}`}>{bloodGroup} Minimum Bags</Label>
                <Input
                  id={`limit-${bloodGroup}`}
                  type="number"
                  min="0"
                  step="1"
                  value={alertLimits[bloodGroup] || 0}
                  onChange={(e) =>
                    setAlertLimits((prev) => ({
                      ...prev,
                      [bloodGroup]: Math.max(0, Math.floor(parseInt(e.target.value) || 0)),
                    }))
                  }
                  placeholder="Enter number of bags"
                />
              </div>
            ))}
            <Button onClick={handleUpdateAlertLimits} className="w-full">
              <Settings className="mr-2 h-4 w-4" />
              Save Alert Limits
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog for Creating Blood Donation Event */}
      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Blood Donation Camp</DialogTitle>
            <CardDescription>Schedule a new blood donation event</CardDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="event_name">Event Name</Label>
              <Input
                id="event_name"
                value={eventForm.event_name}
                onChange={(e) => setEventForm((prev) => ({ ...prev, event_name: e.target.value }))}
                placeholder="Enter event name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={eventForm.date}
                onChange={(e) => setEventForm((prev) => ({ ...prev, date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start_time">Start Time</Label>
              <Input
                id="start_time"
                type="time"
                value={eventForm.start_time}
                onChange={(e) => setEventForm((prev) => ({ ...prev, start_time: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_time">End Time</Label>
              <Input
                id="end_time"
                type="time"
                value={eventForm.end_time}
                onChange={(e) => setEventForm((prev) => ({ ...prev, end_time: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={eventForm.location}
                onChange={(e) => setEventForm((prev) => ({ ...prev, location: e.target.value }))}
                placeholder="Enter location"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_person">Contact Person</Label>
              <Input
                id="contact_person"
                value={eventForm.contact_person}
                onChange={(e) => setEventForm((prev) => ({ ...prev, contact_person: e.target.value }))}
                placeholder="Enter contact person name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_phone">Contact Phone</Label>
              <Input
                id="contact_phone"
                type="tel"
                value={eventForm.contact_phone}
                onChange={(e) => setEventForm((prev) => ({ ...prev, contact_phone: e.target.value }))}
                placeholder="Enter 10-digit phone number"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode</Label>
              <Input
                id="pincode"
                type="text"
                value={eventForm.pincode}
                onChange={(e) => setEventForm((prev) => ({ ...prev, pincode: e.target.value }))}
                placeholder="Enter 6-digit pincode"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={eventForm.description}
                onChange={(e) => setEventForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Enter event description"
              />
            </div>
            <Button onClick={handleCreateEvent} className="w-full">
              <Calendar className="mr-2 h-4 w-4" />
              Schedule Event
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog for Viewing Event Details */}
      <Dialog open={isEventDetailsDialogOpen} onOpenChange={setIsEventDetailsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Event Details</DialogTitle>
            <CardDescription>Full details of the selected blood donation event</CardDescription>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Event ID</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent._id}</p>
              </div>
              <div className="space-y-2">
                <Label>Agency Email</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.agency_email}</p>
              </div>
              <div className="space-y-2">
                <Label>Event Name</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.event_name}</p>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <p className="text-sm text-muted-foreground">{new Date(selectedEvent.date).toLocaleDateString()}</p>
              </div>
              <div className="space-y-2">
                <Label>Start Time</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.start_time}</p>
              </div>
              <div className="space-y-2">
                <Label>End Time</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.end_time}</p>
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.location}</p>
              </div>
              <div className="space-y-2">
                <Label>Pincode</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.pincode}</p>
              </div>
              <div className="space-y-2">
                <Label>Contact Person</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.contact_person}</p>
              </div>
              <div className="space-y-2">
                <Label>Contact Phone</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.contact_phone}</p>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
              </div>
              <div className="space-y-2">
                <Label>Created At</Label>
                <p className="text-sm text-muted-foreground">{new Date(selectedEvent.created_at).toLocaleString()}</p>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Badge variant={selectedEvent.status === 'scheduled' ? 'outline' : 'secondary'}>
                  {selectedEvent.status.toUpperCase()}
                </Badge>
              </div>
              <div className="space-y-2">
                <Label>Geo Location</Label>
                <p className="text-sm text-muted-foreground">
                  Latitude: {selectedEvent.latitude}, Longitude: {selectedEvent.longitude}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog for Viewing Donation Records */}
      <Dialog open={isDonationRecordsDialogOpen} onOpenChange={setIsDonationRecordsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Donation Records for {selectedEvent?.event_name}</DialogTitle>
            <CardDescription>Details of all donations made during the selected event</CardDescription>
          </DialogHeader>
          <div className="mt-4">
            {donationRecords.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="bg-muted">
                      <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Record ID</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Donor Name</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Donor Phone</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Blood Group</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Donation Time</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Number of Bags</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Created At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donationRecords.map((record) => (
                      <tr key={record._id} className="border-b">
                        <td className="px-4 py-2 text-sm text-muted-foreground">{record._id}</td>
                        <td className="px-4 py-2 text-sm">{record.donor_name}</td>
                        <td className="px-4 py-2 text-sm">{record.donor_phone}</td>
                        <td className="px-4 py-2 text-sm">{record.blood_group}</td>
                        <td className="px-4 py-2 text-sm">{new Date(record.donation_time).toLocaleString()}</td>
                        <td className="px-4 py-2 text-sm">{record.number_of_bags}</td>
                        <td className="px-4 py-2 text-sm">{new Date(record.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No donation records available for this event</p>
              </div>
            )}
          </div>
          <Separator className="my-6" />
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Add New Donation Record</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="donor_name">Donor Name</Label>
                <Input
                  id="donor_name"
                  value={donorForm.donor_name}
                  onChange={(e) => setDonorForm((prev) => ({ ...prev, donor_name: e.target.value }))}
                  placeholder="Enter donor name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donor_phone">Donor Phone</Label>
                <Input
                  id="donor_phone"
                  type="tel"
                  value={donorForm.donor_phone}
                  onChange={(e) => setDonorForm((prev) => ({ ...prev, donor_phone: e.target.value }))}
                  placeholder="Enter 10-digit phone number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="blood_group">Blood Group</Label>
                <select
                  id="blood_group"
                  value={donorForm.blood_group}
                  onChange={(e) => setDonorForm((prev) => ({ ...prev, blood_group: e.target.value }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((group) => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="donation_time">Donation Time</Label>
                <Input
                  id="donation_time"
                  type="datetime-local"
                  value={donorForm.donation_time}
                  onChange={(e) => setDonorForm((prev) => ({ ...prev, donation_time: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="number_of_bags">Number of Bags</Label>
                <Input
                  id="number_of_bags"
                  type="number"
                  min="1"
                  step="1"
                  value={donorForm.number_of_bags}
                  onChange={(e) =>
                    setDonorForm((prev) => ({
                      ...prev,
                      number_of_bags: Math.max(1, Math.floor(parseInt(e.target.value) || 1)),
                    }))
                  }
                  placeholder="Enter number of bags"
                />
              </div>
            </div>
            <Button onClick={handleAddDonationRecord} className="w-full">
              <Users className="mr-2 h-4 w-4" />
              Add Donation Record
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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
              {shortageAlerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-2 bg-background/50 rounded">
                  <span className="text-sm">{alert.description}</span>
                  <Badge variant="outline" className="text-xs">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* SOS Blood Requests */}
      <Card className="border-l-4 border-l-emergency bg-emergency-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emergency">
            <AlertTriangle className="h-5 w-5" />
            SOS Blood Requests
          </CardTitle>
          <CardDescription>Urgent blood requests from hospitals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {isSosRequestsLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                <RefreshCw className="h-12 w-12 mx-auto mb-4 animate-spin" />
                <p>Loading SOS requests...</p>
              </div>
            ) : sosBloodRequests.length > 0 ? (
              sosBloodRequests.map((request, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{request.hospital_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {request.blood_group} • {request.units_required} units needed
                    </p>
                    <p className="text-sm text-muted-foreground">{request.hospital_email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">Critical</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSOSBloodRequestDispatch(request)}
                      disabled={isInventoryLoading}
                    >
                      <Truck className="h-4 w-4 mr-1" />
                      Dispatch
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No SOS blood requests at the moment</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Events Display Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Blood Donation Events
          </CardTitle>
          <CardDescription>Upcoming and past blood donation events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.length > 0 ? (
              events.map((event) => (
                <div key={event._id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{event.event_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.date).toLocaleDateString()} • {event.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={event.status === 'scheduled' ? 'outline' : 'secondary'}>
                      {event.status.toUpperCase()}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedEvent(event);
                        setIsEventDetailsDialogOpen(true);
                      }}
                    >
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedEvent(event);
                        fetchDonationRecords(event._id);
                        setIsDonationRecordsDialogOpen(true);
                      }}
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Update Donors
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No events scheduled at the moment</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Current Inventory Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-primary" />
              Inventory Details
            </div>
            <Button variant="outline" size="sm" onClick={handleRefreshInventory} disabled={isInventoryLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isInventoryLoading ? 'animate-spin' : ''}`} />
              Refresh Inventory
            </Button>
          </CardTitle>
          <CardDescription>Current stock levels for all blood groups</CardDescription>
        </CardHeader>
        <CardContent>
          {isInventoryLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              <RefreshCw className="h-12 w-12 mx-auto mb-4 animate-spin" />
              <p>Loading inventory data...</p>
            </div>
          ) : bloodBankInventory.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bloodGroup) => {
                const inventoryItem = bloodBankInventory.find((inv) => inv.bloodGroup === bloodGroup) || {
                  id: `inv-${bloodGroup}`,
                  bloodGroup,
                  units: 0,
                  status: 'critical' as const,
                  location: 'Blood Bank',
                };
                const units = inventoryItem.units;
                const status = inventoryItem.status;

                return (
                  <div key={bloodGroup} className="p-4 border rounded-lg space-y-3">
                    <div className="text-center">
                      <h3 className="text-lg font-bold">{bloodGroup}</h3>
                      <div className={`text-2xl font-bold ${getStockStatusColor(status)}`}>{units}</div>
                      <p className="text-xs text-muted-foreground">units</p>
                    </div>
                    <div className="space-y-2">
                      <Badge
                        variant={status === 'critical' ? 'destructive' : status === 'low' ? 'secondary' : 'outline'}
                        className="w-full justify-center"
                      >
                        {status.toUpperCase()}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => handleDispatch(inventoryItem.id, 1)}
                        disabled={units === 0}
                      >
                        <Truck className="h-3 w-3 mr-2" />
                        Dispatch
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Droplets className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No inventory data available</p>
            </div>
          )}
        </CardContent>
      </Card>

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
                onChange={(e) => setRestockForm((prev) => ({ ...prev, bloodGroup: e.target.value }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((group) => (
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
                step="1"
                value={restockForm.units}
                onChange={(e) =>
                  setRestockForm((prev) => ({
                    ...prev,
                    units: Math.max(1, Math.floor(parseInt(e.target.value) || 1)),
                  }))
                }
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

      {/* Active Requests and Contract Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Active Requests and Contract Requests from Hospitals</CardTitle>
          <CardDescription>Blood unit and contract requests from hospitals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {isContractRequestsLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                <RefreshCw className="h-12 w-12 mx-auto mb-4 animate-spin" />
                <p>Loading requests data...</p>
              </div>
            ) : (
              <>
                {requests.filter((req) => req.status === 'active').length > 0 || contractRequests.length > 0 ? (
                  <>
                    {requests
                      .filter((req) => req.status === 'active')
                      .slice(0, 5)
                      .map((request) => (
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
                                request.urgencyLevel === 'critical'
                                  ? 'destructive'
                                  : request.urgencyLevel === 'high'
                                  ? 'secondary'
                                  : 'outline'
                              }
                            >
                              {request.urgencyLevel}
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleBloodRequestDispatch(request.id)}
                            >
                              <Truck className="h-4 w-4 mr-1" />
                              Dispatch
                            </Button>
                          </div>
                        </div>
                      ))}
                    {contractRequests.map((request) => (
                      <div key={request._id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium">{request.hospital_name}</p>
                          <p className="text-sm text-muted-foreground">
                            {request.hospital_email} • {request.hospital_address}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Contract Request • {new Date(request.requested_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleContractReview(request._id, 'accept')}
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleContractReview(request._id, 'reject')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No active requests or contract requests at the moment</p>
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BloodBankDashboard;