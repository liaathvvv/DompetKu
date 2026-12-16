import React from 'react';
import {
  Briefcase,
  Car,
  Coffee,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Plane,
  ShoppingBag,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';
import { CategoryIconName } from '../../types/finance';

interface CategoryIconProps {
  name: CategoryIconName;
  className?: string;
  size?: number;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  className = '',
  size = 18,
}) => {
  switch (name) {
    case 'utensils':
      return <Utensils size={size} className={className} />;
    case 'zap':
      return <Zap size={size} className={className} />;
    case 'car':
      return <Car size={size} className={className} />;
    case 'gamepad':
      return <Gamepad2 size={size} className={className} />;
    case 'wallet':
      return <Wallet size={size} className={className} />;
    case 'shopping-bag':
      return <ShoppingBag size={size} className={className} />;
    case 'heart-pulse':
      return <HeartPulse size={size} className={className} />;
    case 'trending-up':
      return <TrendingUp size={size} className={className} />;
    case 'gift':
      return <Gift size={size} className={className} />;
    case 'home':
      return <Home size={size} className={className} />;
    case 'graduation-cap':
      return <GraduationCap size={size} className={className} />;
    case 'briefcase':
      return <Briefcase size={size} className={className} />;
    case 'coffee':
      return <Coffee size={size} className={className} />;
    case 'plane':
      return <Plane size={size} className={className} />;
    case 'tag':
    default:
      return <Tag size={size} className={className} />;
  }
};
