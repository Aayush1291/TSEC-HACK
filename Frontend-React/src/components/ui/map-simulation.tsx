import React from 'react';
import { MapPin, Navigation, Clock } from 'lucide-react';
import { Badge } from './badge';

interface MapPoint {
  id: string;
  name: string;
  type: 'donor' | 'hospital' | 'bloodbank';
  lat: number;
  lng: number;
  distance?: string;
  eta?: string;
}

interface MapSimulationProps {
  points: MapPoint[];
  routes?: Array<{
    from: string;
    to: string;
    type: 'emergency' | 'regular';
  }>;
  className?: string;
}

export const MapSimulation: React.FC<MapSimulationProps> = ({
  points,
  routes = [],
  className = ''
}) => {
  const getPointColor = (type: string) => {
    switch (type) {
      case 'donor': return 'bg-primary';
      case 'hospital': return 'bg-secondary';
      case 'bloodbank': return 'bg-emergency';
      default: return 'bg-muted';
    }
  };

  const getPointIcon = (type: string) => {
    switch (type) {
      case 'donor': return '👤';
      case 'hospital': return '🏥';
      case 'bloodbank': return '🏪';
      default: return '📍';
    }
  };

  return (
    <div className={`relative bg-muted/30 rounded-lg border-2 border-dashed border-muted-foreground/30 p-6 min-h-80 ${className}`}>
      {/* Mock Map Grid */}
      <div className="absolute inset-4 opacity-10">
        <svg className="w-full h-full">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Map Title */}
      <div className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm rounded-lg p-2">
        <h4 className="text-sm font-medium flex items-center gap-2">
          <Navigation className="h-4 w-4 text-primary" />
          Live Location & Route Mapping
        </h4>
      </div>

      {/* Legend */}
      <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm rounded-lg p-2 space-y-1">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full bg-primary"></div>
          <span>Donors</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full bg-secondary"></div>
          <span>Hospitals</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full bg-emergency"></div>
          <span>Blood Banks</span>
        </div>
      </div>

      {/* Route Lines (Emergency Routes) */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {routes.map((route, index) => {
          const fromPoint = points.find(p => p.id === route.from);
          const toPoint = points.find(p => p.id === route.to);
          if (!fromPoint || !toPoint) return null;

          // Convert lat/lng to relative positions (mock conversion)
          const x1 = ((fromPoint.lng + 74.1) * 200) % 300 + 50;
          const y1 = ((fromPoint.lat - 40.5) * 400) % 200 + 50;
          const x2 = ((toPoint.lng + 74.1) * 200) % 300 + 50;
          const y2 = ((toPoint.lat - 40.5) * 400) % 200 + 50;

          return (
            <g key={index}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={route.type === 'emergency' ? 'hsl(var(--emergency))' : 'hsl(var(--primary))'}
                strokeWidth={route.type === 'emergency' ? 3 : 2}
                strokeDasharray={route.type === 'emergency' ? '5,5' : 'none'}
                className={route.type === 'emergency' ? 'animate-pulse' : ''}
              />
              {/* Arrow */}
              <polygon
                points={`${x2-5},${y2-5} ${x2+5},${y2} ${x2-5},${y2+5}`}
                fill={route.type === 'emergency' ? 'hsl(var(--emergency))' : 'hsl(var(--primary))'}
              />
            </g>
          );
        })}
      </svg>

      {/* Map Points */}
      {points.map((point, index) => {
        // Convert lat/lng to relative positions (mock conversion for demo)
        const x = ((point.lng + 74.1) * 200) % 300 + 30;
        const y = ((point.lat - 40.5) * 400) % 200 + 30;

        return (
          <div
            key={point.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
            style={{ left: `${x}px`, top: `${y}px` }}
          >
            {/* Point Marker */}
            <div className={`w-6 h-6 ${getPointColor(point.type)} rounded-full border-2 border-background shadow-lg flex items-center justify-center text-xs animate-pulse`}>
              <MapPin className="h-3 w-3 text-white" />
            </div>

            {/* Hover Info Card */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-background/95 backdrop-blur-sm rounded-lg p-3 shadow-xl border opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getPointIcon(point.type)}</span>
                  <span className="font-medium text-sm">{point.name}</span>
                </div>
                {point.distance && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Navigation className="h-3 w-3" />
                    <span>{point.distance}</span>
                  </div>
                )}
                {point.eta && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>ETA: {point.eta}</span>
                  </div>
                )}
                <Badge variant="outline" className="text-xs">
                  {point.type}
                </Badge>
              </div>
            </div>
          </div>
        );
      })}

      {/* Emergency Route Info */}
      {routes.some(r => r.type === 'emergency') && (
        <div className="absolute bottom-2 left-2 bg-emergency/90 backdrop-blur-sm rounded-lg p-2">
          <div className="text-xs text-emergency-foreground font-medium flex items-center gap-2">
            <div className="w-2 h-2 bg-emergency-foreground rounded-full animate-pulse"></div>
            Emergency Route Active
          </div>
        </div>
      )}

      {/* AI Route Optimization Notice */}
      <div className="absolute bottom-2 right-2 bg-secondary/90 backdrop-blur-sm rounded-lg p-2">
        <div className="text-xs text-secondary-foreground font-medium">
          🤖 AI-Optimized Routes
        </div>
      </div>
    </div>
  );
};