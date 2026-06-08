import React from 'react';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'error' | 'warning';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'primary', size = 'sm' }) => {
  const variantClasses = {
    primary: 'bg-primary/20 text-primary border-primary/40',
    success: 'bg-success/20 text-success border-success/40',
    error: 'bg-error/20 text-error border-error/40',
    warning: 'bg-warning/20 text-warning border-warning/40',
  };

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-1',
    md: 'text-xs px-3 py-1.5',
  };

  return (
    <span className={`rounded-lg font-bold border inline-block ${variantClasses[variant]} ${sizeClasses[size]}`}>
      {label}
    </span>
  );
};
