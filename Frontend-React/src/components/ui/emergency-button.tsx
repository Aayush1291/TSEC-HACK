import React from 'react';
import { Button } from './button';
import { AlertTriangle, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmergencyButtonProps {
  onClick: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

export const EmergencyButton: React.FC<EmergencyButtonProps> = ({
  onClick,
  disabled = false,
  size = 'md',
  children,
  className
}) => {
  const sizeClasses = {
    sm: 'h-10 px-4 text-sm',
    md: 'h-12 px-6 text-base',
    lg: 'h-16 px-8 text-lg'
  };

  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'bg-emergency hover:bg-emergency/90 text-emergency-foreground',
        'shadow-lg hover:shadow-xl transition-all duration-200',
        'border-2 border-emergency-foreground/20',
        'animate-pulse hover:animate-none',
        'group relative overflow-hidden',
        sizeClasses[size],
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full group-hover:animate-[shimmer_0.8s_ease-in-out] pointer-events-none" />
      <AlertTriangle className="mr-2 h-5 w-5 animate-bounce" />
      {children}
      <Zap className="ml-2 h-4 w-4" />
    </Button>
  );
};