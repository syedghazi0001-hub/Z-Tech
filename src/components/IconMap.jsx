import React from 'react';
import {
  Wind, Droplets, Zap, Hammer, Sparkles, PaintRoller, Wrench, Waves,
  Home, LayoutGrid, Grid3X3, Maximize2, Gem, WashingMachine, Bug, Cpu
} from 'lucide-react';

const MAP = {
  wind: Wind,
  droplets: Droplets,
  zap: Zap,
  hammer: Hammer,
  sparkles: Sparkles,
  'paint-roller': PaintRoller,
  wrench: Wrench,
  waves: Waves,
  home: Home,
  'layout-grid': LayoutGrid,
  'grid-3x3': Grid3X3,
  'maximize-2': Maximize2,
  gem: Gem,
  'washing-machine': WashingMachine,
  bug: Bug,
  cpu: Cpu
};

export default function ServiceIcon({ name, className = 'w-5 h-5' }) {
  const Icon = MAP[name] || Wrench;
  return <Icon className={className} />;
}
