import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type UserRole = 'donor' | 'hospital' | 'bloodbank' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  bloodGroup?: string;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  isAvailable?: boolean;
  lastDonation?: Date;
  medicalInfo?: {
    organDonor: boolean;
    conditions: string[];
  };
}

export interface DonationRequest {
  id: string;
  hospitalId: string;
  hospitalName: string;
  bloodGroup: string;
  organ?: string;
  urgencyLevel: 'low' | 'medium' | 'high' | 'critical';
  unitsNeeded: number;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  timestamp: Date;
  status: 'active' | 'fulfilled' | 'expired';
  matchedDonors?: string[];
}

export interface Inventory {
  id: string;
  type: 'blood' | 'organ';
  bloodGroup?: string;
  organType?: string;
  units: number;
  location: string;
  expiryDate?: Date;
  status: 'available' | 'low' | 'critical';
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  type: 'blood-drive' | 'emergency' | 'seasonal' | 'community';
  goal: {
    targetDonors: number;
    targetUnits: number;
    currentDonors: number;
    currentUnits: number;
  };
  bloodGroups: string[];
  location: {
    lat: number;
    lng: number;
    address: string;
    radius: number; // km
  };
  startDate: Date;
  endDate: Date;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  organizer: string; // hospital, blood bank, or admin ID
  organizerName: string;
  participants: string[]; // donor IDs
  rewards: {
    points: number;
    badges: string[];
    certificates: boolean;
  };
  urgencyLevel: 'low' | 'medium' | 'high' | 'critical';
  image?: string;
}

export interface DonorParticipation {
  donorId: string;
  campaignId: string;
  joinedDate: Date;
  donationDate?: Date;
  status: 'registered' | 'completed' | 'missed';
  pointsEarned: number;
  badgesEarned: string[];
}

export interface AIActivity {
  id: string;
  type: 'matching' | 'alert' | 'shortage' | 'route' | 'notification';
  description: string;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high';
}

interface AppContextType {
  user: User | null;
  setIsAuthenticated: (isAuthenticated: boolean) => void; // Add this to interface
  setUser: (user: User | null) => void; // Added setUser to the interface
  users: User[];
  requests: DonationRequest[];
  inventory: Inventory[];
  aiActivity: AIActivity[];
  campaigns: Campaign[];
  participations: DonorParticipation[];
  isAuthenticated: boolean;
  notifications: Array<{ id: string; message: string; type: 'info' | 'success' | 'warning' | 'emergency'; timestamp: Date }>;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  register: (userData: Partial<User>) => Promise<boolean>;
  createRequest: (request: Omit<DonationRequest, 'id' | 'timestamp' | 'status'>) => void;
  updateInventory: (id: string, updates: Partial<Inventory>) => void;
  triggerEmergency: (request: Omit<DonationRequest, 'id' | 'timestamp' | 'status'>) => void;
  createCampaign: (campaign: Omit<Campaign, 'id' | 'participants' | 'goal'> & { goal: { targetDonors: number; targetUnits: number } }) => void;
  joinCampaign: (campaignId: string) => void;
  leaveCampaign: (campaignId: string) => void;
  completeCampaignDonation: (campaignId: string) => void;
  addNotification: (message: string, type: 'info' | 'success' | 'warning' | 'emergency') => void;
  clearNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Mock data
const mockUsers: User[] = [
  {
    id: 'donor1',
    name: 'Sarah Johnson',
    email: 'sarah@donor.com',
    role: 'donor',
    phone: '+1-234-567-8900',
    bloodGroup: 'O+',
    location: { lat: 40.7128, lng: -74.0060, address: '123 Main St, New York, NY' },
    isAvailable: true,
    lastDonation: new Date('2024-08-15'),
    medicalInfo: { organDonor: true, conditions: [] }
  },
  {
    id: 'hospital1',
    name: 'City General Hospital',
    email: 'admin@citygeneral.com',
    role: 'hospital',
    location: { lat: 40.7589, lng: -73.9851, address: '456 Hospital Ave, New York, NY' }
  },
  {
    id: 'bloodbank1',
    name: 'Central Blood Bank',
    email: 'manager@centralblood.com',
    role: 'bloodbank',
    location: { lat: 40.7505, lng: -73.9934, address: '789 Blood St, New York, NY' }
  },
  {
    id: 'admin1',
    name: 'System Administrator',
    email: 'admin@system.com',
    role: 'admin'
  }
];

const mockInventory: Inventory[] = [
  { id: 'inv1', type: 'blood', bloodGroup: 'O+', units: 15, location: 'Central Blood Bank', status: 'available' },
  { id: 'inv2', type: 'blood', bloodGroup: 'A+', units: 8, location: 'Central Blood Bank', status: 'available' },
  { id: 'inv3', type: 'blood', bloodGroup: 'B-', units: 2, location: 'Central Blood Bank', status: 'critical' },
  { id: 'inv4', type: 'blood', bloodGroup: 'AB+', units: 5, location: 'City General Hospital', status: 'low' }
];

const mockCampaigns: Campaign[] = [
  {
    id: 'camp1',
    title: 'Summer Blood Drive 2024',
    description: 'Help us meet the increased demand for blood during summer months when donations typically decrease.',
    type: 'seasonal',
    goal: {
      targetDonors: 500,
      targetUnits: 750,
      currentDonors: 287,
      currentUnits: 431
    },
    bloodGroups: ['O+', 'O-', 'A+', 'B+'],
    location: {
      lat: 40.7128,
      lng: -74.0060,
      address: 'Central Park, New York, NY',
      radius: 15
    },
    startDate: new Date('2024-06-01'),
    endDate: new Date('2024-08-31'),
    status: 'active',
    organizer: 'bloodbank1',
    organizerName: 'Central Blood Bank',
    participants: ['donor1'],
    rewards: {
      points: 50,
      badges: ['Summer Hero', 'Community Champion'],
      certificates: true
    },
    urgencyLevel: 'medium'
  },
  {
    id: 'camp2',
    title: 'Emergency O- Campaign',
    description: 'Critical shortage of O- universal donor blood. Your donation can save multiple lives immediately.',
    type: 'emergency',
    goal: {
      targetDonors: 100,
      targetUnits: 150,
      currentDonors: 23,
      currentUnits: 34
    },
    bloodGroups: ['O-'],
    location: {
      lat: 40.7589,
      lng: -73.9851,
      address: 'City General Hospital, New York, NY',
      radius: 25
    },
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    status: 'active',
    organizer: 'hospital1',
    organizerName: 'City General Hospital',
    participants: [],
    rewards: {
      points: 100,
      badges: ['Life Saver', 'Emergency Hero'],
      certificates: true
    },
    urgencyLevel: 'critical'
  },
  {
    id: 'camp3',
    title: 'Holiday Heroes Campaign',
    description: 'Be a holiday hero! Help maintain blood supply during the holiday season when donations drop.',
    type: 'seasonal',
    goal: {
      targetDonors: 300,
      targetUnits: 400,
      currentDonors: 0,
      currentUnits: 0
    },
    bloodGroups: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
    location: {
      lat: 40.7505,
      lng: -73.9934,
      address: 'Multiple Locations, New York Metro',
      radius: 50
    },
    startDate: new Date('2024-12-01'),
    endDate: new Date('2025-01-15'),
    status: 'upcoming',
    organizer: 'admin1',
    organizerName: 'System Administrator',
    participants: [],
    rewards: {
      points: 75,
      badges: ['Holiday Hero', 'Season Saver'],
      certificates: true
    },
    urgencyLevel: 'high'
  }
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>(mockInventory);
  const [aiActivity, setAiActivity] = useState<AIActivity[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>(mockCampaigns);
  const [participations, setParticipations] = useState<DonorParticipation[]>([]);
  const [notifications, setNotifications] = useState<Array<{ id: string; message: string; type: 'info' | 'success' | 'warning' | 'emergency'; timestamp: Date }>>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Simulate AI activity
  useEffect(() => {
    const interval = setInterval(() => {
      const activities = [
        'Analyzing donor compatibility for O- blood type',
        'Optimizing delivery routes for emergency requests',
        'Monitoring inventory levels across blood banks',
        'Sending automated alerts to nearby donors',
        'Processing AI-powered donor matching algorithm'
      ];
      
      const newActivity: AIActivity = {
        id: Date.now().toString(),
        type: ['matching', 'alert', 'shortage', 'route', 'notification'][Math.floor(Math.random() * 5)] as any,
        description: activities[Math.floor(Math.random() * activities.length)],
        timestamp: new Date(),
        priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any
      };
      
      setAiActivity(prev => [newActivity, ...prev.slice(0, 9)]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    // Simulate authentication with mock users
    const foundUser = users.find(u => u.email === email && u.role === role);
    if (foundUser) {
      setUser(foundUser);
      setIsAuthenticated(true);
      localStorage.setItem('auth', JSON.stringify({ userId: foundUser.id, role }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('auth');
  };

  const register = async (userData: Partial<User>): Promise<boolean> => {
    // Simulate registration
    const newUser: User = {
      id: Date.now().toString(),
      name: userData.name || '',
      email: userData.email || '',
      role: userData.role || 'donor',
      ...userData
    };
    
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('auth', JSON.stringify({ userId: newUser.id, role: newUser.role }));
    return true;
  };

  const createRequest = (requestData: Omit<DonationRequest, 'id' | 'timestamp' | 'status'>) => {
    const newRequest: DonationRequest = {
      ...requestData,
      id: Date.now().toString(),
      timestamp: new Date(),
      status: 'active'
    };
    
    setRequests(prev => [newRequest, ...prev]);
    
    // Simulate AI matching
    setTimeout(() => {
      const compatibleDonors = users.filter(u => 
        u.role === 'donor' && 
        u.bloodGroup === requestData.bloodGroup && 
        u.isAvailable
      ).map(d => d.id);
      
      setRequests(prev => prev.map(r => 
        r.id === newRequest.id 
          ? { ...r, matchedDonors: compatibleDonors }
          : r
      ));
      
      addNotification(
        `AI found ${compatibleDonors.length} compatible donors for ${requestData.bloodGroup} blood`,
        'success'
      );
    }, 2000);
  };

  const triggerEmergency = (requestData: Omit<DonationRequest, 'id' | 'timestamp' | 'status'>) => {
    createRequest({ ...requestData, urgencyLevel: 'critical' });
    addNotification('🚨 EMERGENCY ALERT: Critical blood need activated', 'emergency');
    
    // Simulate emergency AI actions
    setTimeout(() => {
      addNotification('AI dispatched emergency alerts to nearby donors', 'info');
    }, 1000);
  };

  const updateInventory = (id: string, updates: Partial<Inventory>) => {
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const createCampaign = (campaignData: Omit<Campaign, 'id' | 'participants' | 'goal'> & { goal: { targetDonors: number; targetUnits: number } }) => {
    const newCampaign: Campaign = {
      ...campaignData,
      id: Date.now().toString(),
      participants: [],
      goal: {
        targetDonors: campaignData.goal.targetDonors,
        targetUnits: campaignData.goal.targetUnits,
        currentDonors: 0,
        currentUnits: 0
      }
    };
    
    setCampaigns(prev => [newCampaign, ...prev]);
    addNotification(`New campaign "${newCampaign.title}" has been created!`, 'success');
  };

  const joinCampaign = (campaignId: string) => {
    if (!user || user.role !== 'donor') return;
    
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign || campaign.participants.includes(user.id)) return;
    
    // Update campaign participants
    setCampaigns(prev => prev.map(c => 
      c.id === campaignId 
        ? { 
            ...c, 
            participants: [...c.participants, user.id],
            goal: { ...c.goal, currentDonors: c.goal.currentDonors + 1 }
          }
        : c
    ));
    
    // Add participation record
    const participation: DonorParticipation = {
      donorId: user.id,
      campaignId,
      joinedDate: new Date(),
      status: 'registered',
      pointsEarned: 0,
      badgesEarned: []
    };
    
    setParticipations(prev => [...prev, participation]);
    addNotification(`You've joined the "${campaign.title}" campaign!`, 'success');
  };

  const leaveCampaign = (campaignId: string) => {
    if (!user || user.role !== 'donor') return;
    
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) return;
    
    // Update campaign participants
    setCampaigns(prev => prev.map(c => 
      c.id === campaignId 
        ? { 
            ...c, 
            participants: c.participants.filter(id => id !== user.id),
            goal: { ...c.goal, currentDonors: Math.max(0, c.goal.currentDonors - 1) }
          }
        : c
    ));
    
    // Remove participation record
    setParticipations(prev => prev.filter(p => !(p.donorId === user.id && p.campaignId === campaignId)));
    addNotification(`You've left the "${campaign.title}" campaign`, 'info');
  };

  const completeCampaignDonation = (campaignId: string) => {
    if (!user || user.role !== 'donor') return;
    
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) return;
    
    // Update campaign units
    setCampaigns(prev => prev.map(c => 
      c.id === campaignId 
        ? { ...c, goal: { ...c.goal, currentUnits: c.goal.currentUnits + 1 } }
        : c
    ));
    
    // Update participation
    setParticipations(prev => prev.map(p => 
      p.donorId === user.id && p.campaignId === campaignId
        ? { 
            ...p, 
            status: 'completed' as const,
            donationDate: new Date(),
            pointsEarned: campaign.rewards.points,
            badgesEarned: campaign.rewards.badges
          }
        : p
    ));
    
    addNotification(
      `🎉 Donation completed for "${campaign.title}"! You earned ${campaign.rewards.points} points!`, 
      'success'
    );
  };

  const addNotification = (message: string, type: 'info' | 'success' | 'warning' | 'emergency') => {
    const notification = {
      id: Date.now().toString(),
      message,
      type,
      timestamp: new Date()
    };
    setNotifications(prev => [notification, ...prev.slice(0, 9)]);
  };

  const clearNotifications = () => setNotifications([]);

  // Load auth state on mount
  useEffect(() => {
    const auth = localStorage.getItem('auth');
    if (auth) {
      const { userId } = JSON.parse(auth);
      const foundUser = users.find(u => u.id === userId);
      if (foundUser) {
        setUser(foundUser);
        setIsAuthenticated(true);
      }
    }
  }, [users]);

  return (
    <AppContext.Provider value={{
      user,
      setUser,
      setIsAuthenticated, // Include setUser in the context value
      users,
      requests,
      inventory,
      aiActivity,
      campaigns,
      participations,
      isAuthenticated,
      notifications,
      login,
      logout,
      register,
      createRequest,
      updateInventory,
      triggerEmergency,
      createCampaign,
      joinCampaign,
      leaveCampaign,
      completeCampaignDonation,
      addNotification,
      clearNotifications
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};