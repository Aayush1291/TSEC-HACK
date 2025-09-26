import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, Plus, X } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';

interface CreateCampaignDialogProps {
  children?: React.ReactNode;
}

const CreateCampaignDialog: React.FC<CreateCampaignDialogProps> = ({ children }) => {
  const { createCampaign, user } = useApp();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'blood-drive' as const,
    urgencyLevel: 'medium' as const,
    targetDonors: 100,
    targetUnits: 150,
    address: '',
    startDate: '',
    endDate: '',
    points: 50,
    certificates: true
  });
  const [selectedBloodGroups, setSelectedBloodGroups] = useState<string[]>(['O+', 'A+']);
  const [selectedBadges, setSelectedBadges] = useState<string[]>(['Community Hero']);

  const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
  const availableBadges = [
    'Life Saver', 'Community Hero', 'Emergency Hero', 'Season Saver', 
    'Regular Donor', 'First Time Hero', 'Champion Donor', 'Unity Hero'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.startDate || !formData.endDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      toast({
        title: "Invalid Dates",
        description: "End date must be after start date",
        variant: "destructive",
      });
      return;
    }

    if (selectedBloodGroups.length === 0) {
      toast({
        title: "Blood Groups Required",
        description: "Please select at least one blood group",
        variant: "destructive",
      });
      return;
    }

    const campaignData = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      urgencyLevel: formData.urgencyLevel,
      bloodGroups: selectedBloodGroups,
      location: {
        lat: 40.7128 + (Math.random() - 0.5) * 0.1,
        lng: -74.0060 + (Math.random() - 0.5) * 0.1,
        address: formData.address || 'New York, NY',
        radius: 25
      },
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
      status: (new Date(formData.startDate) <= new Date() ? 'active' : 'upcoming') as 'active' | 'upcoming',
      organizer: user?.id || 'admin1',
      organizerName: user?.name || 'System Administrator',
      rewards: {
        points: formData.points,
        badges: selectedBadges,
        certificates: formData.certificates
      },
      goal: {
        targetDonors: formData.targetDonors,
        targetUnits: formData.targetUnits
      }
    };

    createCampaign(campaignData);
    
    toast({
      title: "Campaign Created!",
      description: `"${formData.title}" has been successfully created and published.`,
    });

    // Reset form
    setFormData({
      title: '',
      description: '',
      type: 'blood-drive',
      urgencyLevel: 'medium',
      targetDonors: 100,
      targetUnits: 150,
      address: '',
      startDate: '',
      endDate: '',
      points: 50,
      certificates: true
    });
    setSelectedBloodGroups(['O+', 'A+']);
    setSelectedBadges(['Community Hero']);
    setOpen(false);
  };

  const toggleBloodGroup = (bloodGroup: string) => {
    setSelectedBloodGroups(prev => 
      prev.includes(bloodGroup) 
        ? prev.filter(bg => bg !== bloodGroup)
        : [...prev, bloodGroup]
    );
  };

  const toggleBadge = (badge: string) => {
    setSelectedBadges(prev => 
      prev.includes(badge) 
        ? prev.filter(b => b !== badge)
        : [...prev, badge]
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Campaign
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Create New Campaign
          </DialogTitle>
          <DialogDescription>
            Create a new blood donation campaign to engage your community and save lives.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Campaign Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Summer Blood Drive 2024"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="type">Campaign Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as any }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blood-drive">Blood Drive</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                  <SelectItem value="seasonal">Seasonal</SelectItem>
                  <SelectItem value="community">Community</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the campaign purpose, goals, and why people should participate..."
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required
            />
          </div>

          {/* Dates and Location */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="urgency">Urgency Level</Label>
              <Select 
                value={formData.urgencyLevel} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, urgencyLevel: value as any }))}
              >
                <SelectTrigger>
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
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Location/Address</Label>
            <Input
              id="address"
              placeholder="e.g., Central Park, New York, NY"
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
            />
          </div>

          {/* Goals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetDonors">Target Donors</Label>
              <Input
                id="targetDonors"
                type="number"
                min="1"
                value={formData.targetDonors}
                onChange={(e) => setFormData(prev => ({ ...prev, targetDonors: parseInt(e.target.value) || 100 }))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="targetUnits">Target Blood Units</Label>
              <Input
                id="targetUnits"
                type="number"
                min="1"
                value={formData.targetUnits}
                onChange={(e) => setFormData(prev => ({ ...prev, targetUnits: parseInt(e.target.value) || 150 }))}
              />
            </div>
          </div>

          {/* Blood Groups */}
          <div className="space-y-3">
            <Label>Required Blood Groups *</Label>
            <div className="flex flex-wrap gap-2">
              {bloodGroups.map(bloodGroup => (
                <Badge
                  key={bloodGroup}
                  variant={selectedBloodGroups.includes(bloodGroup) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/10"
                  onClick={() => toggleBloodGroup(bloodGroup)}
                >
                  {bloodGroup}
                  {selectedBloodGroups.includes(bloodGroup) && (
                    <X className="ml-1 h-3 w-3" />
                  )}
                </Badge>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Select the blood groups needed for this campaign
            </p>
          </div>

          {/* Rewards */}
          <div className="space-y-4">
            <Label>Rewards & Incentives</Label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="points">Points Reward</Label>
                <Input
                  id="points"
                  type="number"
                  min="0"
                  value={formData.points}
                  onChange={(e) => setFormData(prev => ({ ...prev, points: parseInt(e.target.value) || 50 }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.certificates}
                    onChange={(e) => setFormData(prev => ({ ...prev, certificates: e.target.checked }))}
                  />
                  Digital Certificates
                </Label>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Available Badges</Label>
              <div className="flex flex-wrap gap-2">
                {availableBadges.map(badge => (
                  <Badge
                    key={badge}
                    variant={selectedBadges.includes(badge) ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => toggleBadge(badge)}
                  >
                    {badge}
                    {selectedBadges.includes(badge) && (
                      <X className="ml-1 h-3 w-3" />
                    )}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Create Campaign
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateCampaignDialog;