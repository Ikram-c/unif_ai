import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Edit2,
  Layers,
  Play,
  Sliders,
  X,
} from 'lucide-react';
import {
  AreaPrecacheBanner,
  Card,
  PlanningEstimateNotice,
  PrimaryButton,
  SecondaryButton,
  StepHeader,
} from '../components/Common';
import { OsmMap } from '../components/OsmMap';
import { MapOverlayControls } from '../components/MapOverlayControls';
import { CellCausalityInspector } from '../components/CellCausalityInspector';
import { CellCausalityReport, MapLayerToggles, Rescue, SearchCell } from '../types';
import { WEATHER_PRESETS } from '../core/CausalityModel';
import { areaPrecacheService } from '../core/AreaPrecacheService';

interface SearchPlanScreenProps {
  rescue: Rescue;
  onRevise: () => void;
  onProceedToReview: () => void;
  onLaunchActiveOperation?: () => void;
}

type SearchPlanSubScreen = 'MAP_CONTOURS' | 'ASSUMPTIONS_CACHE';

export const SearchPlanScreen: React.FC<SearchPlanScreenProps> = ({
  rescue,
  onRevise,
  onProceedToReview,
  onLaunchActiveOperation,
}) => {
  const [activeSubScreen, setActiveSubScreen] = useState<SearchPlanSubScreen>('MAP_CONTOURS');
  const [showLayersSheet, setShowLayersSheet] = useState(false);

  const plan = rescue.plan;
  const rings = plan?.rings || [
    { probability: 0.5, radius_m: 3000 },
    { probability: 0.75, radius_m: 5400 },
    { probability: 0.95, radius_m: 12000 },
  ];

  const [layerToggles, setLayerToggles] = useState<MapLayerToggles>({
    viabilityHeatmap: true,
    hexGrid: true,
    sectors: false,
    wanderContours: true,
    teamPositions: false,
    teamTracks: false,
    uavFlightPath: true,
    terrainHazards: true,
  });

  const [selectedCell, setSelectedCell] = useState<SearchCell | null>(null);
  const [selectedReport, setSelectedReport] = useState<CellCausalityReport | null>(null);

  useEffect(() => {
    areaPrecacheService.triggerAreaPrecache(rescue, {
      triggeredFrom: 'Step 05 Search Plan Inspection',
    });
  }, [rescue]);

  const handleToggleLayer = (key: keyof MapLayerToggles) => {
    setLayerToggles((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectHex = (cell: SearchCell, report: CellCausalityReport) => {
    setSelectedCell(cell);
    setSelectedReport(report);
  };

  const handleTransitionWithPrecache = (destination: 'REVIEW' | 'ACTIVE_OP') => {
    areaPrecacheService.triggerAreaPrecache(rescue, {
      triggeredFrom:
        destination === 'ACTIVE_OP'
          ? 'Search Plan → Active Operation Transition'
          : 'Search Plan → Resource Confirmation Transition',
      force: true,
    });
    if (destination === 'ACTIVE_OP' && onLaunchActiveOperation) {
      onLaunchActiveOperation();
    } else {
      onProceedToReview();
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="05"
        stepTitle="Search Plan Area"
        missionRef={rescue.mission_reference}
        onBack={onRevise}
        backLabel="Revise"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-5xl mx-auto w-full space-y-5">
        {/* 2-View 56px Segmented Switcher */}
        <div className="hig-segmented-control" role="tablist" aria-label="Search Plan Views">
          <button
            type="button"
            role="tab"
            aria-selected={activeSubScreen === 'MAP_CONTOURS'}
            onClick={() => setActiveSubScreen('MAP_CONTOURS')}
            className={`hig-segment-btn ${activeSubScreen === 'MAP_CONTOURS' ? 'active' : ''}`}
          >
            <Compass size={19} className={activeSubScreen === 'MAP_CONTOURS' ? 'text-[#007AFF]' : ''} />
            <span>Contour Map</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubScreen === 'ASSUMPTIONS_CACHE'}
            onClick={() => setActiveSubScreen('ASSUMPTIONS_CACHE')}
            className={`hig-segment-btn ${
              activeSubScreen === 'ASSUMPTIONS_CACHE' ? 'active' : ''
            }`}
          >
            <Sliders
              size={19}
              className={activeSubScreen === 'ASSUMPTIONS_CACHE' ? 'text-[#007AFF]' : ''}
            />
            <span>Assumptions &amp; Cache</span>
          </button>
        </div>

        {/* VIEW 1: CLEAN CONTOUR MAP */}
        {activeSubScreen === 'MAP_CONTOURS' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-[#636366] font-mono tabular-nums">
                50% (3.0 km) · 75% (5.4 km) · 95% (12.0 km)
              </div>
              <SecondaryButton
                onClick={() => setShowLayersSheet(true)}
                icon={<Layers size={19} />}
              >
                Layers ({Object.values(layerToggles).filter(Boolean).length})
              </SecondaryButton>
            </div>

            <div className="h-[440px] sm:h-[500px] rounded-2xl overflow-hidden border border-[#D1D1D6] bg-white shadow-xs">
              <OsmMap
                center={rescue.last_known_location}
                zoom={11}
                pin={rescue.last_known_location}
                pinLabel={`${rescue.location_label} (LKP)`}
                rings={rings}
                regions={plan?.regions}
                dataSources={plan?.data_sources}
                layerToggles={layerToggles}
                weather={WEATHER_PRESETS.BASELINE}
                selectedHexId={selectedCell?.cell_id}
                onSelectHex={handleSelectHex}
                showLegend={true}
                className="h-full w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <SecondaryButton
                onClick={() => handleTransitionWithPrecache('REVIEW')}
                icon={<ArrowRight size={20} />}
                className="w-full"
              >
                Review Resources (Step 06)
              </SecondaryButton>
              {onLaunchActiveOperation && (
                <PrimaryButton
                  onClick={() => handleTransitionWithPrecache('ACTIVE_OP')}
                  icon={<Play size={20} />}
                  className="w-full"
                >
                  Launch Active Operation
                </PrimaryButton>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: ASSUMPTIONS & OFFLINE CACHE */}
        {activeSubScreen === 'ASSUMPTIONS_CACHE' && (
          <div className="space-y-5">
            <PlanningEstimateNotice />

            <Card className="space-y-4">
              <h2 className="text-lg font-bold text-[#1C1C1E]">Model Priors &amp; Envelopes</h2>
              <div className="divide-y divide-[#D1D1D6] text-base">
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">LKP Anchor</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    {rescue.last_known_location.lat.toFixed(4)}°N,{' '}
                    {Math.abs(rescue.last_known_location.lon).toFixed(4)}°W
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Mobility &amp; Window</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    {rescue.travel_mode === 'ON_FOOT' ? 'On Foot' : rescue.travel_mode} ·{' '}
                    {plan?.window.elapsed_minutes
                      ? Math.round(plan.window.elapsed_minutes / 60)
                      : 3}
                    h
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Terrain Decay</span>
                  <span className="font-semibold text-[#1C1C1E]">
                    {rescue.terrain_type || 'Moorland paths'}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">50% / 75% / 95% Areas</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    28 · 92 · 452 km²
                  </span>
                </div>
              </div>
            </Card>

            <AreaPrecacheBanner rescue={rescue} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SecondaryButton onClick={onRevise} icon={<Edit2 size={19} />} className="w-full">
                Revise Inputs
              </SecondaryButton>
              <PrimaryButton
                onClick={() => handleTransitionWithPrecache('REVIEW')}
                icon={<ArrowRight size={20} />}
                className="w-full"
              >
                Next: Resource Sign-Off
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>

      {/* Layers Drawer Sheet */}
      {showLayersSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowLayersSheet(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-5 shadow-2xl border border-[#D1D1D6]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#D1D1D6] pb-3">
              <h2 className="text-lg font-bold text-[#1C1C1E]">Search Plan Layers</h2>
              <button
                type="button"
                onClick={() => setShowLayersSheet(false)}
                className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#F2F2F7] inline-flex items-center justify-center cursor-pointer"
                aria-label="Close layers"
              >
                <X size={22} />
              </button>
            </div>
            <MapOverlayControls toggles={layerToggles} onToggle={handleToggleLayer} />
            <SecondaryButton onClick={() => setShowLayersSheet(false)} className="w-full">
              Done
            </SecondaryButton>
          </div>
        </div>
      )}

      {/* Hex Inspector Modal */}
      {selectedCell && selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => {
            setSelectedCell(null);
            setSelectedReport(null);
          }}
        >
          <div
            className="max-w-xl w-full max-h-[88dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <CellCausalityInspector
              cell={selectedCell}
              report={selectedReport}
              onClose={() => {
                setSelectedCell(null);
                setSelectedReport(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
