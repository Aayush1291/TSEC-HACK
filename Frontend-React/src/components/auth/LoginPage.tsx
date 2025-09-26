import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Heart, Building, Droplets, Shield, ArrowRight } from 'lucide-react';
import { useApp, UserRole } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import medicalLogo from '@/assets/medical-logo.png';

const LoginPage = () => {
  const { login, register } = useApp();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [selectedRole, setSelectedRole] = useState<UserRole>('donor');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    bloodGroup: 'O+',
    address: ''
  });

  const roleConfig = {
    donor: {
      icon: Heart,
      color: 'bg-primary',
      title: 'Donor',
      description: 'Save lives through blood and organ donation'
    },
    hospital: {
      icon: Building,
      color: 'bg-secondary',
      title: 'Hospital',
      description: 'Manage patient needs and emergency requests'
    },
    bloodbank: {
      icon: Droplets,
      color: 'bg-emergency',
      title: 'Blood Bank',
      description: 'Maintain inventory and supply management'
    },
    admin: {
      icon: Shield,
      color: 'bg-muted-foreground',
      title: 'Admin',
      description: 'System oversight and compliance management'
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const success = await login(formData.email, formData.password, selectedRole);
    
    if (success) {
      toast({
        title: "Login Successful",
        description: `Welcome back to your ${roleConfig[selectedRole].title} dashboard!`,
      });
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid credentials or role mismatch",
        variant: "destructive",
      });
    }
    
    setIsLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const success = await register({
      name: formData.name,
      email: formData.email,
      role: selectedRole,
      phone: formData.phone,
      bloodGroup: selectedRole === 'donor' ? formData.bloodGroup : undefined,
      location: {
        lat: 40.7128 + (Math.random() - 0.5) * 0.1,
        lng: -74.0060 + (Math.random() - 0.5) * 0.1,
        address: formData.address || '123 Main St, New York, NY'
      },
      isAvailable: selectedRole === 'donor',
      medicalInfo: selectedRole === 'donor' ? { organDonor: true, conditions: [] } : undefined
    });
    
    if (success) {
      toast({
        title: "Registration Successful",
        description: `Your ${roleConfig[selectedRole].title} account has been created!`,
      });
    }
    
    setIsLoading(false);
  };

  const demoCredentials = {
    donor: { email: 'sarah@donor.com', password: 'demo123' },
    hospital: { email: 'admin@citygeneral.com', password: 'demo123' },
    bloodbank: { email: 'manager@centralblood.com', password: 'demo123' },
    admin: { email: 'admin@system.com', password: 'demo123' }
  };

  const handleDemoLogin = () => {
    const creds = demoCredentials[selectedRole];
    setFormData(prev => ({ ...prev, email: creds.email, password: creds.password }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft via-background to-secondary-soft flex items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img src={medicalLogo} alt="Medical Logo" className="h-16 w-16 mr-3" />
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Community Blood & Organ Tracker
              </h1>
              <p className="text-muted-foreground">AI-Powered Donation Management Platform</p>
            </div>
          </div>
          
          {/* Role Selection */}
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {Object.entries(roleConfig).map(([role, config]) => {
              const Icon = config.icon;
              return (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role as UserRole)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
                    selectedRole === role 
                      ? 'border-primary bg-primary text-primary-foreground shadow-md' 
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{config.title}</span>
                </button>
              );
            })}
          </div>
          
          <Badge variant="secondary" className="mb-4">
            Selected: {roleConfig[selectedRole].description}
          </Badge>
        </div>

        <Card className="shadow-xl">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary" />
                  Sign In to Your Account
                </CardTitle>
                <CardDescription>
                  Enter your credentials to access your {roleConfig[selectedRole].title.toLowerCase()} dashboard
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Signing in...' : 'Sign In'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
                
                <div className="text-center">
                  <Button 
                    variant="outline" 
                    onClick={handleDemoLogin}
                    className="text-sm"
                  >
                    Load Demo Credentials for {roleConfig[selectedRole].title}
                  </Button>
                </div>
              </CardContent>
            </TabsContent>
            
            <TabsContent value="register">
              <CardHeader>
                <CardTitle>Create New Account</CardTitle>
                <CardDescription>
                  Register as a {roleConfig[selectedRole].title.toLowerCase()} to get started
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        placeholder="+1-234-567-8900"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="reg-email">Email</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  
                  {selectedRole === 'donor' && (
                    <div className="space-y-2">
                      <Label htmlFor="bloodGroup">Blood Group</Label>
                      <select
                        id="bloodGroup"
                        value={formData.bloodGroup}
                        onChange={(e) => setFormData(prev => ({ ...prev, bloodGroup: e.target.value }))}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(group => (
                          <option key={group} value={group}>{group}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Creating account...' : 'Create Account'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;