import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Heart, MapPin, Calendar, Bell, Activity, Award, Navigation, Trophy, Star, Phone, Clock, User, Gift } from 'lucide-react';

const DonorDashboard = () => {
  const [donorPhone] = useState("9702989762"); // In real app, get from auth context
  const [isAvailable, setIsAvailable] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // State for API data
  const [profile, setProfile] = useState(null);
  const [nearbyEvents, setNearbyEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [donationHistory, setDonationHistory] = useState([]);
  const [offers, setOffers] = useState([]);
  const [redeemedOffers, setRedeemedOffers] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const baseUrl = 'https://ee5a704f8d2b.ngrok-free.app/';

  // API Functions
  const fetchProfile = async () => {
    try {
      const response = await fetch(`${baseUrl}api/auth/donor/get-profile/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donor_phone: donorPhone })
      });
      const data = await response.json();
      if (data.success) {
        setProfile(data.donor);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchNearbyEvents = async () => {
    try {
      const response = await fetch(`${baseUrl}api/auth/donor/nearby-events/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donor_phone: donorPhone })
      });
      const data = await response.json();
      if (data.success) {
        setNearbyEvents(data.events);
      }
    } catch (error) {
      console.error('Error fetching nearby events:', error);
    }
  };

  const fetchRegisteredEvents = async () => {
    try {
      const response = await fetch(`${baseUrl}api/auth/donor/view-all-registered-events/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donor_phone: donorPhone })
      });
      const data = await response.json();
      if (data.success) {
        setRegisteredEvents(data.registered_events);
      }
    } catch (error) {
      console.error('Error fetching registered events:', error);
    }
  };

  const fetchDonationHistory = async () => {
    try {
      const response = await fetch(`${baseUrl}api/auth/donor/blood-donate-history/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donor_phone: donorPhone })
      });
      const data = await response.json();
      if (data.success) {
        setDonationHistory(data.records);
      }
    } catch (error) {
      console.error('Error fetching donation history:', error);
    }
  };

  const fetchOffers = async () => {
    try {
      const response = await fetch(`${baseUrl}api/auth/donor/get-all-offers/`);
      const data = await response.json();
      if (data.success) {
        setOffers(data.offers);
      }
    } catch (error) {
      console.error('Error fetching offers:', error);
    }
  };

  const fetchRedeemedOffers = async () => {
    try {
      const response = await fetch(`${baseUrl}api/auth/donor/get-redeemed-offers/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donor_phone: donorPhone })
      });
      const data = await response.json();
      if (data.success) {
        setRedeemedOffers(data.redeemed_offers);
      }
    } catch (error) {
      console.error('Error fetching redeemed offers:', error);
    }
  };

  const redeemOffer = async (offerId, hospitalId) => {
    try {
      setLoading(true);
      const response = await fetch(`${baseUrl}api/auth/donor/apply-redeem-offer/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          donor_phone: donorPhone,
          hospital_id: hospitalId,
          offer_id: offerId
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          message: 'Offer redeemed successfully!',
          type: 'success',
          timestamp: new Date()
        }]);
        fetchRedeemedOffers(); // Refresh redeemed offers
        fetchProfile(); // Refresh points if they were deducted
      } else {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          message: data.message || 'Failed to redeem offer',
          type: 'error',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: 'Error redeeming offer',
        type: 'error',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const registerForEvent = async (eventId) => {
    try {
      setLoading(true);
      const response = await fetch(`${baseUrl}api/auth/donor/register-event/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          donor_phone: donorPhone,
          event_id: eventId 
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          message: 'Successfully registered for the event!',
          type: 'success',
          timestamp: new Date()
        }]);
        fetchRegisteredEvents(); // Refresh registered events
      } else {
        setNotifications(prev => [...prev, {
          id: Date.now(),
          message: data.message || 'Registration failed',
          type: 'error',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: 'Error registering for event',
        type: 'error',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Load all data on component mount
  useEffect(() => {
    const loadAllData = async () => {
      await Promise.all([
        fetchProfile(),
        fetchNearbyEvents(),
        fetchRegisteredEvents(),
        fetchDonationHistory(),
        fetchOffers(),
        fetchRedeemedOffers()
      ]);
    };
    loadAllData();
  }, []);

  const handleToggleAvailability = () => {
    setIsAvailable(!isAvailable);
    setNotifications(prev => [...prev, {
      id: Date.now(),
      message: isAvailable ? 'You are now unavailable for donations' : 'You are now available for donations',
      type: 'info',
      timestamp: new Date()
    }]);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getNextEligibleDate = () => {
    if (donationHistory.length === 0) return 'Available Now';
    
    const lastDonation = new Date(donationHistory[0].donation_time);
    const nextEligible = new Date(lastDonation);
    nextEligible.setDate(nextEligible.getDate() + 84); // 12 weeks
    
    const today = new Date();
    if (nextEligible <= today) return 'Available Now';
    
    return formatDate(nextEligible.toISOString());
  };

  const todaysEvents = nearbyEvents.filter(event => {
    const eventDate = new Date(event.date).toDateString();
    const today = new Date().toDateString();
    return eventDate === today;
  });

  const upcomingEvents = nearbyEvents.filter(event => {
    const eventDate = new Date(event.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return eventDate > today;
  });

  const availableOffers = offers.filter(offer => 
    !redeemedOffers.some(redeemed => redeemed.offer_id === offer.offer_id)
  );

  const isOfferRedeemed = (offerId) => {
    return redeemedOffers.some(redeemed => redeemed.offer_id === offerId);
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-red-50 to-pink-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
            Welcome back, {profile?.first_name || 'Donor'}
          </h1>
          <p className="text-muted-foreground">Your donation dashboard</p>
        </div>
        <div className="flex items-center space-x-2">
          <Heart className="h-5 w-5 text-red-500" />
          <span className="font-medium">Blood Type: {profile?.blood_group || 'Loading...'}</span>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card className="border-l-4 border-l-red-500 bg-red-50/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <CardTitle className="text-lg">Recent Notifications</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications.slice(-3).map(notification => (
                <div key={notification.id} className="flex items-center justify-between p-2 bg-white/70 rounded">
                  <span className="text-sm">{notification.message}</span>
                  <Badge variant={notification.type === 'error' ? 'destructive' : notification.type === 'success' ? 'default' : 'secondary'}>
                    {notification.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Availability Status */}
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-500" />
              Donation Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Available for Donation</span>
              <Switch 
                checked={isAvailable} 
                onCheckedChange={handleToggleAvailability}
              />
            </div>
            <div className={`p-3 rounded-lg ${isAvailable ? 'bg-green-100' : 'bg-gray-100'}`}>
              <p className="text-sm font-medium">
                {isAvailable ? '✅ Ready to help save lives' : '⏸️ Currently unavailable'}
              </p>
            </div>
            <Separator />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Last Donation:</span>
                <span className="font-medium">
                  {donationHistory.length > 0 ? formatDate(donationHistory[0].donation_time) : 'Never'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Next Eligible:</span>
                <span className="font-medium text-green-600">{getNextEligibleDate()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Summary */}
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" />
              Donor Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile && (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Blood Group:</span>
                  <Badge variant="outline" className="font-bold text-red-600">
                    {profile.blood_group}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Points:</span>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                    {profile.points} pts
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>City:</span>
                  <span className="text-sm">{profile.city}</span>
                </div>
                <div className="flex justify-between">
                  <span>Verified:</span>
                  <Badge variant={profile.is_verified ? "default" : "secondary"}>
                    {profile.is_verified ? '✅ Yes' : '❌ No'}
                  </Badge>
                </div>
              </div>
            )}
            <Separator />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Aadhaar verified profile</span>
            </div>
          </CardContent>
        </Card>

        {/* Donation Statistics */}
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Impact Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold text-red-600">
                {donationHistory.reduce((sum, record) => sum + record.number_of_bags, 0) * 3}
              </div>
              <p className="text-sm text-muted-foreground">Lives Potentially Saved</p>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-xl font-semibold text-green-600">{donationHistory.length}</div>
                <p className="text-xs text-muted-foreground">Blood Donations</p>
              </div>
              <div>
                <div className="text-xl font-semibold text-blue-600">{registeredEvents.length}</div>
                <p className="text-xs text-muted-foreground">Events Registered</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Available Offers */}
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-purple-500" />
              Available Offers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold text-purple-600">{availableOffers.length}</div>
              <p className="text-sm text-muted-foreground">Available Offers</p>
            </div>
            <Separator />
            <div className="text-center space-y-1">
              <div className="text-lg font-semibold text-green-600">{redeemedOffers.length}</div>
              <p className="text-xs text-muted-foreground">Offers Redeemed</p>
            </div>
            {availableOffers.slice(0, 1).map(offer => (
              <div key={offer.offer_id} className="p-2 bg-purple-50 rounded text-xs">
                <div className="font-semibold">{offer.title}</div>
                <div className="text-muted-foreground">{offer.hospital_name}</div>
                <div className="text-green-600 font-semibold">₹{offer.cost} savings</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Today's Events - Removed to avoid duplication */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Nearby Events */}
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-500" />
              Nearby Events ({nearbyEvents.length})
            </CardTitle>
            <CardDescription>
              Blood donation camps in your area (including today's events)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {nearbyEvents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No events found.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {nearbyEvents.map(event => {
                  const isToday = new Date(event.date).toDateString() === new Date().toDateString();
                  const isPast = new Date(event.date) < new Date().setHours(0, 0, 0, 0);
                  
                  return (
                    <div key={event._id} className={`border rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow ${
                      isToday ? 'bg-green-50 border-green-200' : 
                      isPast ? 'bg-gray-50 opacity-60' : 'bg-white'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{event.event_name}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </p>
                          <p className={`text-sm flex items-center gap-1 ${
                            isToday ? 'text-green-700 font-semibold' : 'text-blue-600'
                          }`}>
                            <Calendar className="h-3 w-3" />
                            {formatDate(event.date)} • {formatTime(event.start_time)}
                          </p>
                        </div>
                        <Badge variant={isToday ? "default" : "outline"} className={
                          isToday ? "bg-green-100 text-green-800 animate-pulse" : ""
                        }>
                          {isToday ? "TODAY" : formatDate(event.date)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4" />
                          <span>{event.contact_person}</span>
                        </div>
                        <Button 
                          onClick={() => registerForEvent(event._id)}
                          disabled={loading || registeredEvents.some(re => re._id === event._id) || isPast}
                          variant={registeredEvents.some(re => re._id === event._id) ? "secondary" : isToday ? "default" : "outline"}
                          size="sm"
                          className={isToday ? "bg-green-600 hover:bg-green-700" : ""}
                        >
                          {registeredEvents.some(re => re._id === event._id) ? '✅ Registered' : 
                           isPast ? '❌ Past Event' :
                           isToday ? 'Register Now' : 'Register'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Registered Events */}
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              My Registered Events ({registeredEvents.length})
            </CardTitle>
            <CardDescription>
              Events you're registered to attend
            </CardDescription>
          </CardHeader>
          <CardContent>
            {registeredEvents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>You haven't registered for any events yet.</p>
                <p className="text-sm mt-2">Register for nearby events to start helping!</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {registeredEvents.map(event => (
                  <div key={event._id} className="border rounded-lg p-4 space-y-3 bg-yellow-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">{event.event_name}</h4>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {event.location}
                        </p>
                        <p className="text-sm text-yellow-700 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(event.date)} • {formatTime(event.start_time)}
                        </p>
                      </div>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        Registered
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4" />
                      <span>{event.contact_person}</span>
                      <Phone className="h-4 w-4 ml-2" />
                      <span>{event.contact_phone}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Donation History */}
      <Card className="bg-white/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-red-500" />
            Donation History ({donationHistory.length})
          </CardTitle>
          <CardDescription>
            Your blood donation record
          </CardDescription>
        </CardHeader>
        <CardContent>
          {donationHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No donation history yet.</p>
              <p className="text-sm mt-2">Your first donation will appear here!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {donationHistory.map(record => (
                <div key={record._id} className="border rounded-lg p-4 flex items-center justify-between bg-red-50">
                  <div>
                    <h4 className="font-semibold">Blood Donation</h4>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(record.donation_time)} • {record.number_of_bags} bag(s)
                    </p>
                    <p className="text-sm text-red-600">
                      Blood Group: {record.blood_group}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="mb-2">
                      Completed
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      Event: {record.event_id}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Offers Detail */}
      {availableOffers.length > 0 && (
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-purple-500" />
              Available Offers & Rewards ({availableOffers.length})
            </CardTitle>
            <CardDescription>
              Special offers for blood donors - Redeem with your points
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableOffers.map(offer => (
                <div key={offer.offer_id} className="border rounded-lg p-4 space-y-3 bg-purple-50 hover:bg-purple-100 transition-colors">
                  <div>
                    <h4 className="font-semibold text-purple-800">{offer.title}</h4>
                    <p className="text-sm text-muted-foreground">{offer.description}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-green-600">
                      Save ₹{offer.cost}
                    </p>
                    <div className="text-sm">
                      <p className="font-medium">{offer.hospital_name}</p>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {offer.hospital_phone}
                      </p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => redeemOffer(offer.offer_id, offer.hospital_id)}
                    disabled={loading}
                    variant="outline" 
                    size="sm" 
                    className="w-full border-purple-300 text-purple-700 hover:bg-purple-200"
                  >
                    {loading ? 'Redeeming...' : 'Redeem Offer'}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Redeemed Offers */}
      {redeemedOffers.length > 0 && (
        <Card className="bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-green-500" />
              Redeemed Offers ({redeemedOffers.length})
            </CardTitle>
            <CardDescription>
              Offers you have successfully redeemed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {redeemedOffers.map(offer => (
                <div key={offer.offer_id} className="border rounded-lg p-4 space-y-3 bg-green-50 border-green-200">
                  <div>
                    <h4 className="font-semibold text-green-800">{offer.title}</h4>
                    <p className="text-sm text-muted-foreground">{offer.description}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-green-600">
                      ✅ Saved ₹{offer.cost}
                    </p>
                    <div className="text-sm">
                      <p className="font-medium">{offer.hospital_name}</p>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {offer.hospital_phone}
                      </p>
                      <p className="text-xs text-green-700">
                        Redeemed: {formatDate(offer.redeemed_at)}
                      </p>
                    </div>
                  </div>
                  <Badge className="w-full justify-center bg-green-100 text-green-800">
                    ✅ Redeemed
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DonorDashboard;