import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Heart, 
  Building, 
  Droplets, 
  Shield, 
  Activity, 
  Users, 
  MapPin, 
  Clock, 
  ArrowRight, 
  CheckCircle,
  Zap,
  BarChart3,
  AlertTriangle,
  Star
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import medicalLogo from '@/assets/medical-logo.png';

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Activity,
      title: 'AI-Powered Matching',
      description: 'Advanced algorithms instantly match donors with urgent medical needs based on compatibility and proximity.',
      color: 'text-secondary'
    },
    {
      icon: MapPin,
      title: 'Real-Time Location Services',
      description: 'GPS-enabled emergency routing ensures the fastest response times during critical situations.',
      color: 'text-primary'
    },
    {
      icon: Clock,
      title: '24/7 Emergency Response',
      description: 'Round-the-clock monitoring and instant alert system for life-threatening emergencies.',
      color: 'text-emergency'
    },
    {
      icon: BarChart3,
      title: 'Smart Inventory Management',
      description: 'Predictive analytics for blood bank inventory optimization and shortage prevention.',
      color: 'text-warning'
    }
  ];

  const stats = [
    { label: 'Lives Saved', value: '2,847+', color: 'text-success' },
    { label: 'Active Donors', value: '12,500+', color: 'text-primary' },
    { label: 'Partner Hospitals', value: '245', color: 'text-secondary' },
    { label: 'Blood Banks', value: '89', color: 'text-warning' }
  ];

  const roleCards = [
    {
      role: 'donor',
      icon: Heart,
      title: 'Become a Donor',
      description: 'Join our life-saving community and help patients in need. Every donation can save up to 3 lives.',
      features: ['AI-matched requests', 'Flexible scheduling', 'Impact tracking', 'Emergency alerts'],
      color: 'border-primary bg-primary-soft',
      buttonColor: 'bg-primary hover:bg-primary/90'
    },
    {
      role: 'hospital',
      icon: Building,
      title: 'Hospital Partnership',
      description: 'Streamline your blood request process with instant donor matching and emergency coordination.',
      features: ['Emergency requests', 'Donor matching AI', 'Inventory integration', 'Route optimization'],
      color: 'border-secondary bg-secondary-soft',
      buttonColor: 'bg-secondary hover:bg-secondary/90'
    },
    {
      role: 'bloodbank',
      icon: Droplets,
      title: 'Blood Bank Management',
      description: 'Optimize your inventory management with predictive analytics and automated alerts.',
      features: ['Smart inventory', 'Shortage predictions', 'Distribution tracking', 'Quality assurance'],
      color: 'border-emergency bg-emergency-soft',
      buttonColor: 'bg-emergency hover:bg-emergency/90'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-soft via-background to-secondary-soft py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center mb-8">
              <img src={medicalLogo} alt="Medical Logo" className="h-20 w-20 mr-4" />
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Community Blood & Organ Tracker
                </h1>
                <p className="text-xl text-muted-foreground mt-2">AI-Powered Donation Management Platform</p>
              </div>
            </div>
            
            <p className="text-lg text-foreground mb-8 leading-relaxed">
              Revolutionizing healthcare through intelligent donor matching, real-time emergency response, 
              and predictive inventory management. Save lives with the power of artificial intelligence.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <Button 
                size="lg" 
                onClick={() => navigate('/login')}
                className="bg-primary hover:bg-primary/90 shadow-lg"
              >
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="shadow-lg"
              >
                Learn More
                <Activity className="ml-2 h-5 w-5" />
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className={`text-3xl font-bold ${stat.color} mb-1`}>
                    {stat.value}
                  </div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Revolutionary Healthcare Technology</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our AI-powered platform transforms how blood donations are managed, 
              creating a seamless ecosystem for donors, hospitals, and blood banks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="shadow-card border-l-4 border-l-primary">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-muted ${feature.color}`}>
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Role-based CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Choose Your Role</h2>
            <p className="text-lg text-muted-foreground">
              Join our healthcare ecosystem and make a difference in saving lives
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {roleCards.map((card, index) => (
              <Card key={index} className={`shadow-lg hover:shadow-xl transition-all duration-300 ${card.color}`}>
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 p-4 bg-background rounded-full w-fit">
                    <card.icon className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{card.title}</CardTitle>
                  <CardDescription className="text-base mt-2">
                    {card.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {card.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-success" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <Separator />
                  <Button 
                    className={`w-full ${card.buttonColor} text-white shadow-md`}
                    onClick={() => navigate('/login')}
                  >
                    Join as {card.title.split(' ')[card.title.split(' ').length - 1]}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency Section */}
      <section className="py-20 bg-gradient-to-r from-emergency-soft to-warning-soft">
        <div className="container mx-auto px-4">
          <Card className="max-w-4xl mx-auto border-2 border-emergency shadow-emergency">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="p-3 bg-emergency text-white rounded-full animate-pulse">
                  <AlertTriangle className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-2xl text-emergency">Emergency Blood Needs</CardTitle>
              <CardDescription className="text-base">
                Critical situations require immediate response. Our AI system ensures rapid donor mobilization.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-emergency mb-2">&lt; 7 min</div>
                  <p className="text-sm text-muted-foreground">Average Response Time</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-success mb-2">98.5%</div>
                  <p className="text-sm text-muted-foreground">Emergency Success Rate</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-secondary mb-2">24/7</div>
                  <p className="text-sm text-muted-foreground">Monitoring & Alerts</p>
                </div>
              </div>
              <Separator />
              <div className="text-center">
                <Button 
                  size="lg" 
                  className="bg-emergency hover:bg-emergency/90 text-white shadow-lg"
                  onClick={() => navigate('/login')}
                >
                  <Zap className="mr-2 h-5 w-5" />
                  Enable Emergency Alerts
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Trusted by Healthcare Professionals</h2>
            <p className="text-lg text-muted-foreground">
              See what our partners say about the platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Dr. Sarah Mitchell",
                title: "Chief Medical Officer, City General Hospital",
                quote: "The AI matching system has reduced our emergency response time by 60%. It's revolutionary for critical care.",
                rating: 5
              },
              {
                name: "Mike Rodriguez",
                title: "Blood Bank Director, Central Medical Center",
                quote: "Predictive inventory management has eliminated shortage surprises. We're always prepared now.",
                rating: 5
              },
              {
                name: "Emily Chen",
                title: "Regular Blood Donor",
                quote: "The app makes donating so easy. I know exactly when and where I'm needed most. Very rewarding!",
                rating: 5
              }
            ].map((testimonial, index) => (
              <Card key={index} className="shadow-md">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-warning text-warning" />
                    ))}
                  </div>
                  <blockquote className="text-muted-foreground mb-4 italic">
                    "{testimonial.quote}"
                  </blockquote>
                  <div className="border-t pt-4">
                    <p className="font-medium">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Save Lives?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of donors, hospitals, and blood banks already making a difference 
            through our AI-powered platform.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => navigate('/login')}
              className="shadow-lg"
            >
              <Heart className="mr-2 h-5 w-5" />
              Start Saving Lives Today
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-primary shadow-lg"
            >
              <Users className="mr-2 h-5 w-5" />
              Contact Our Team
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
