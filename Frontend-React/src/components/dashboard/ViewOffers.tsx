import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Gift, Search, Plus, ArrowLeft } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { BASE_URL } from '@/config';

const ViewOffersPage = () => {
  const { user } = useApp();
  const { addNotification } = useApp();
  const [offers, setOffers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [currentOffer, setCurrentOffer] = useState({
    id: null,
    title: '',
    description: '',
    points: '',
    isActive: true,
  });

  const filteredOffers = offers.filter(offer =>
    offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offer.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    fetchOffers();
  }, []);

  // TODO: Replace this with the actual way you get the hospital ID (e.g., from context, props, or localStorage)
  const hospitalId = user?.id || null;

  const fetchOffers = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/auth/hospital/get-all-offers/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        // Added the request body here
        body: JSON.stringify({
          hospital_id: hospitalId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch offers');
      }

      const data = await response.json();
      if (data.success) {
        const mappedOffers = data.offers.map(offer => ({
          id: offer.id,
          title: offer.title,
          description: offer.description,
          points: parseInt(offer.cost) || 0,
          isActive: offer.is_active ?? true,
          createdDate: new Date(offer.created_at).toISOString().split('T')[0],
        }));
        setOffers(mappedOffers);
      } else {
        addNotification('Failed to load offers', 'warning');
      }
    } catch (error) {
      addNotification('Error fetching offers', 'warning');
      console.error(error);
    }
  };

  const handleToggleStatus = async (offerId) => {
    const offer = offers.find(o => o.id === offerId);
    const newStatus = !offer.isActive;

    try {
      const response = await fetch(`${BASE_URL}/api/auth/hospital/update-offer/${offerId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ is_active: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update offer status');
      }

      addNotification('Offer status updated successfully!', 'success');
      fetchOffers();
    } catch (error) {
      addNotification('Error updating offer status', 'warning');
      console.error(error);
    }
  };

  const handleSave = async () => {
    const offerData = {
      title: currentOffer.title,
      description: currentOffer.description,
      cost: parseInt(currentOffer.points) || 0,
      is_active: currentOffer.isActive,
    };

    try {
      let response;
      if (currentOffer.id) {
        // Update existing offer
        response = await fetch(`${BASE_URL}/api/auth/hospital/update-offer/${currentOffer.id}/`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(offerData),
        });
      } else {
        // Create new offer
        response = await fetch(`${BASE_URL}/api/auth/hospital/create-offer/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ ...offerData, hospital_id: hospitalId }),
        });
      }

      if (!response.ok) {
        throw new Error('Failed to save offer');
      }

      addNotification('Offer saved successfully!', 'success');
      setOpen(false);
      fetchOffers();
    } catch (error) {
      addNotification('Error saving offer', 'warning');
      console.error(error);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Hospital Offers
            </h1>
            <p className="text-muted-foreground">Manage and view all reward offers for donors</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search offers by title or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOffers.map((offer) => (
          <Card key={offer.id} className={`relative ${!offer.isActive ? 'opacity-60' : ''}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Gift className="h-5 w-5 text-primary" />
                    {offer.title}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="font-bold text-primary">
                      {offer.points} Points
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CardDescription className="text-sm leading-relaxed mb-4">
                {offer.description}
              </CardDescription>
              
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                <span>Created: {offer.createdDate}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredOffers.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No offers found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm ? 'Try adjusting your search terms.' : 'Create your first offer to get started.'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Offer Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentOffer.id ? 'Edit Offer' : 'Add New Offer'}</DialogTitle>
            <DialogDescription>
              Fill in the details for the offer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="title" className="text-right">Title</label>
              <Input
                id="title"
                className="col-span-3"
                value={currentOffer.title}
                onChange={(e) => setCurrentOffer(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="description" className="text-right">Description</label>
              <Textarea
                id="description"
                className="col-span-3"
                value={currentOffer.description}
                onChange={(e) => setCurrentOffer(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="points" className="text-right">Points</label>
              <Input
                id="points"
                type="number"
                className="col-span-3"
                value={currentOffer.points}
                onChange={(e) => setCurrentOffer(prev => ({ ...prev, points: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="active" className="text-right">Active</label>
              <Switch
                id="active"
                checked={currentOffer.isActive}
                onCheckedChange={(checked) => setCurrentOffer(prev => ({ ...prev, isActive: checked }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSave}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ViewOffersPage;