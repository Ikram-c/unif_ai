import React from 'react';
import {
  Layers,
  Hexagon,
  Compass,
  Users,
  Footprints,
  Radio,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { MapLayerToggles } from '../types';

interface MapOverlayControlsProps {
  toggles: MapLayerToggles;
  onToggle: (key: keyof MapLayerToggles) => void;
  className?: string;
  isCompact?: boolean;
}

export const MapOverlayControls: React.FC<MapOverlayControlsProps> = ({
  toggles,
  onToggle,
  className = '',
}) => {
  const layerButtons: Array<{
    key: keyof MapLayerToggles;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: 'viabilityHeatmap', label: 'Viability Map', icon: <Flame size={19} /> },
    { key: 'hexGrid', label: 'Hex Grid', icon: <Hexagon size={19} /> },
    { key: 'sectors', label: 'Search Sectors', icon: <Compass size={19} /> },
    { key: 'wanderContours', label: 'Reach Rings', icon: <Layers size={19} /> },
    { key: 'teamPositions', label: 'Team GPS', icon: <Users size={19} /> },
    { key: 'teamTracks', label: 'Team Tracks', icon: <Footprints size={19} /> },
    { key: 'uavFlightPath', label: 'UAV Swath', icon: <Radio size={19} /> },
    { key: 'terrainHazards', label: 'Terrain Hazards', icon: <AlertTriangle size={19} /> },
  ];

  const activeCount = Object.values(toggles).filter(Boolean).length;

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-base font-bold text-[#1C1C1E]">Map Layers</span>
        <span className="text-sm font-mono text-[#636366] tabular-nums">
          {activeCount} of {layerButtons.length} active
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {layerButtons.map((btn) => {
          const isActive = toggles[btn.key];
          return (
            <button
              key={btn.key}
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => onToggle(btn.key)}
              className={`min-h-[60px] px-4 py-3 rounded-2xl text-left text-base transition-all flex items-center justify-between gap-3 border cursor-pointer active:scale-[0.98] ${
                isActive
                  ? 'bg-[#E8F2FF] border-[#007AFF] text-[#0062CC] font-semibold'
                  : 'bg-[#F2F2F7] border-[#D1D1D6] text-[#1C1C1E] font-medium hover:bg-[#E5E5EA]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={isActive ? 'text-[#007AFF]' : 'text-[#636366]'}>
                  {btn.icon}
                </span>
                <span className="truncate">{btn.label}</span>
              </div>
              <span
                className={`text-sm font-mono font-bold shrink-0 ${
                  isActive ? 'text-[#007AFF]' : 'text-[#636366]'
                }`}
              >
                {isActive ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
