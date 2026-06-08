import React from 'react';

interface IconProps {
  icon: React.ComponentType<{ size: number; className?: string }>;
  size?: number;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ icon: IconComponent, size = 24, className }) => {
  return <IconComponent size={size} className={className} />;
};
