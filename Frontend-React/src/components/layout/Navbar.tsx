import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, LogOut, User, Settings } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import medicalLogo from '@/assets/medical-logo.png';

const Navbar = () => {
  const { user, logout, notifications } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    localStorage.clear();
    navigate('/login');
  };

  const unreadNotifications = notifications.filter(n =>
    n.type === 'emergency' || n.type === 'warning'
  ).length;

  const getRoleColor = (role) => {
    switch (role) {
      case 'donor':
        return 'bg-primary';
      case 'hospital':
        return 'bg-secondary';
      case 'bloodbank':
        return 'bg-emergency';
      case 'admin':
        return 'bg-muted-foreground';
      default:
        return 'bg-muted';
    }
  };

  const getRoleTitle = (role) => {
    switch (role) {
      case 'donor':
        return 'Donor';
      case 'hospital':
        return 'Hospital';
      case 'bloodbank':
        return 'Blood Bank';
      case 'admin':
        return 'Administrator';
      default:
        return 'User';
    }
  };

  return (
    <nav className="bg-card border-b shadow-sm px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center gap-3">
          <img src={medicalLogo} alt="Medical Logo" className="h-10 w-10" />
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Blood & Organ Tracker
            </h1>
            <p className="text-xs text-muted-foreground">AI-Powered Healthcare Platform</p>
          </div>
        </div>

        {/* User Info and Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center"
                >
                  {unreadNotifications}
                </Badge>
              )}
            </Button>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3 px-3 py-1 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${getRoleColor(user?.role || 'donor')}`}></div>
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name || 'Guest'}</p>
                <p className="text-xs text-muted-foreground">{getRoleTitle(user?.role || 'donor')}</p>
              </div>
            </div>
            <User className="h-8 w-8 p-2 bg-background rounded-full" />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4 mr-1" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;