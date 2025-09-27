import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Heart, Building, Droplets, Shield, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useApp } from '@/contexts/AppContext';
import medicalLogo from '@/assets/medical-logo.png';
import { BASE_URL } from '@/config';

const LoginPage = () => {
  const { toast } = useToast();
  const { setUser, setIsAuthenticated, isAuthenticated } = useApp();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [selectedRole, setSelectedRole] = useState('donor');
  const [otpSent, setOtpSent] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    bloodGroup: 'O+',
    address: '',
  });

  // Use relative URL for proxy in development, or ngrok URL for production
  const apiUrl = BASE_URL;

  const roleConfig = {
    donor: {
      icon: Heart,
      color: 'bg-primary',
      title: 'Donor',
      description: 'Save lives through blood and organ donation',
    },
    hospital: {
      icon: Building,
      color: 'bg-secondary',
      title: 'Hospital',
      description: 'Manage patient needs and emergency requests',
    },
    bloodbank: {
      icon: Droplets,
      color: 'bg-emergency',
      title: 'Blood Bank',
      description: 'Maintain inventory and supply management',
    },
    admin: {
      icon: Shield,
      color: 'bg-muted-foreground',
      title: 'Admin',
      description: 'System oversight and compliance management',
    },
  };

  // Restore authentication state from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setIsAuthenticated(true);
    }
  }, [setUser, setIsAuthenticated]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Reset form when role or tab changes
  useEffect(() => {
    setOtpSent(false);
    setFormData({
      email: '',
      password: '',
      name: '',
      phone: '',
      bloodGroup: 'O+',
      address: '',
    });
  }, [selectedRole, activeTab]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let endpoint;
      let body;

      if (selectedRole === 'donor') {
        if (!otpSent) {
          endpoint = 'https://fyregig.app.n8n.cloud/webhook/6aeb7fee-ec8a-41f1-931a-27bdfe39d2e8';
          body = { phone: formData.phone };
        } else {
          endpoint = 'https://fyregig.app.n8n.cloud/webhook/6aeb7fee-ec8a-41f1-931a-27bdfe39d2e8';
          body = { phone: formData.phone, otp: formData.password };
        }
      } else {
        endpoint = `${apiUrl}/api/auth/${selectedRole}/login/`;
        body = { email: formData.email, password: formData.password };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! Status: ${res.status}`);
      }

      let data;
      try {
        data = await res.json();
      } catch (jsonError) {
        if (selectedRole === 'donor' && !otpSent) {
          // Assume success for sending OTP if JSON parse fails (empty response)
          setOtpSent(true);
          toast({
            title: 'OTP Sent',
            description: 'Please check your phone for the verification code.',
          });
          setIsLoading(false);
          return;
        } else {
          throw jsonError;
        }
      }

      if (data.success) {
        // Handle donor OTP flow
        if (selectedRole === 'donor' && !otpSent) {
          setOtpSent(true);
          toast({
            title: 'OTP Sent',
            description: 'Please check your phone for the verification code.',
          });
          setIsLoading(false);
          return;
        }

        // Successful login
        const userData = {
          role: data.role || selectedRole,
          email: data[data.role || selectedRole]?.email || formData.email || formData.phone,
          id: data[data.role || selectedRole]?._id || data.user?._id,
          ...data[data.role || selectedRole],
        };

        // Remove password from userData for security
        delete userData.password;

        // Store in localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);

        toast({
          title: 'Login Successful',
          description: `Welcome back to your ${roleConfig[selectedRole].title} dashboard!`,
        });

        // Redirect after state updates
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 100);
      } else {
        toast({
          title: 'Login Failed',
          description: data.message || 'Invalid credentials',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Error',
        description: `Failed to connect to the server: ${error.message}`,
        variant: 'destructive',
      });
    }

    setIsLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const isRequestRole = ['hospital', 'bloodbank'].includes(selectedRole);
      let endpoint;
      if (selectedRole === 'donor') {
        endpoint = 'https://fyregig.app.n8n.cloud/webhook/6aeb7fee-ec8a-41f1-931a-27bdfe39d2e8';
      } else {
        endpoint = isRequestRole
          ? `${apiUrl}/api/auth/${selectedRole}/request`
          : `${apiUrl}/api/auth/${selectedRole}/register`;
      }

      const body = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        bloodGroup: selectedRole === 'donor' ? formData.bloodGroup : undefined,
        location: {
          lat: 40.7128 + (Math.random() - 0.5) * 0.1,
          lng: -74.0060 + (Math.random() - 0.5) * 0.1,
          address: formData.address || '123 Main St, New York, NY',
        },
        isAvailable: selectedRole === 'donor',
        medicalInfo: selectedRole === 'donor' ? { organDonor: true, conditions: [] } : undefined,
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (data.success) {
        toast({
          title: isRequestRole ? 'Request Submitted' : 'Registration Successful',
          description: isRequestRole
            ? `Your ${roleConfig[selectedRole].title} request has been submitted for approval!`
            : `Your ${roleConfig[selectedRole].title} account has been created!`,
        });

        // Auto-login for donors after registration
        if (!isRequestRole && data.user) {
          const userData = {
            role: selectedRole,
            email: data.user.email || formData.email,
            id: data.user._id,
            ...data.user,
          };

          // Remove password from userData
          delete userData.password;

          localStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);
          setIsAuthenticated(true);

          setTimeout(() => {
            navigate('/', { replace: true });
          }, 100);
        }
      } else {
        toast({
          title: 'Operation Failed',
          description: data.message || 'Something went wrong',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }

    setIsLoading(false);
  };

  const demoCredentials = {
    donor: { phone: '123-456-7890' },
    hospital: { email: 'admin@citygeneral.com', password: 'demo123' },
    bloodbank: { email: 'manager@centralblood.com', password: 'demo123' },
    admin: { email: 'admin@gmail.com', password: 'Password123' },
  };

  const handleDemoLogin = () => {
    const creds = demoCredentials[selectedRole];
    if (selectedRole === 'donor') {
      setFormData((prev) => ({ ...prev, phone: creds.phone, password: '' }));
    } else {
      setFormData((prev) => ({ ...prev, email: creds.email, password: creds.password }));
    }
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
                  onClick={() => setSelectedRole(role)}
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
                  {selectedRole !== 'donor' ? (
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        required
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        value={formData.phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                        required
                      />
                    </div>
                  )}
                  {selectedRole !== 'donor' ? (
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                        required
                      />
                    </div>
                  ) : otpSent ? (
                    <div className="space-y-2">
                      <Label htmlFor="otp">OTP</Label>
                      <Input
                        id="otp"
                        type="text"
                        placeholder="Enter OTP"
                        value={formData.password}
                        onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                        required
                      />
                    </div>
                  ) : null}
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Processing...' : selectedRole === 'donor' && !otpSent ? 'Send OTP' : 'Sign In'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </TabsContent>

            <TabsContent value="register">
              <CardHeader>
                <CardTitle>Create New Account</CardTitle>
                <CardDescription>
                  Register as a {roleConfig[selectedRole].title.toLowerCase()} to get started
                </CardDescription>
              </CardHeader>
              {selectedRole === 'admin' ? (
                <CardContent>
                  <p className="text-center text-muted-foreground">
                    Admin accounts cannot be registered through this form. Please contact support.
                  </p>
                </CardContent>
              ) : (
                <CardContent className="space-y-4">
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          placeholder="Enter your name"
                          value={formData.name}
                          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          placeholder="+1-234-567-8900"
                          value={formData.phone}
                          onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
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
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        required
                      />
                    </div>

                    {selectedRole === 'donor' && (
                      <div className="space-y-2">
                        <Label htmlFor="bloodGroup">Blood Group</Label>
                        <select
                          id="bloodGroup"
                          value={formData.bloodGroup}
                          onChange={(e) => setFormData((prev) => ({ ...prev, bloodGroup: e.target.value }))}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((group) => (
                            <option key={group} value={group}>{group}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading
                        ? 'Processing...'
                        : ['hospital', 'bloodbank'].includes(selectedRole)
                        ? 'Submit Request'
                        : 'Create Account'}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;