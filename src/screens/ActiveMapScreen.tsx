import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Layers,
  Navigation,
  Users,
  X,
} from 'lucide-react';
import { Rescue } from '../types';
import { ActiveOperationController } from '../hooks/useActiveOperationState';
import { OsmMap } from '../components/OsmMap';
import { MapOverlayControls } from '../components/MapOverlayControls';
import { CellCausalityInspector } from '../components/CellCausalityInspector';
import { SecondaryButton, StepHeader } from '../components/Common';
import { areaPrecacheService } from '../core/AreaPrecacheService';

interface ActiveMapScreenProps {
  rescue: Rescue;
  op: ActiveOperationController;
  onOpenTeams: () => void;
}

export const ActiveMapScreen: React.FC<ActiveMapScreenProps> = ({
  rescue,
  op,
  onOpenTeams,
}) => {
  const [showLayersSheet, setShowLayersSheet] = useState(false);

  // Trigger background tile & weather pre-cache when entering Active Map
  useEffect(() => {
    areaPrecacheService.triggerAreaPrecache(rescue, {
      triggeredFrom: 'Active Operation Map',
    });
  }, [rescue]);

  const activeLayerCount = Object.values(op.layerToggles).filter(Boolean).length;
  const plan = rescue.plan;

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-hidden">
      <StepHeader
        stepNumber="MAP"
        stepTitle={rescue.mission_name}
        missionRef={rescue.mission_reference}
      />

      <div className="flex-1 min-h-0 flex flex-col p-3 sm:p-5 gap-3 max-w-7xl mx-auto w-full">
        {/* Toast Confirmation */}
        {op.toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="shrink-0 bg-[#1C1C1E] text-white px-4 py-3 rounded-2xl text-sm font-medium flex items-center justify-between gap-3 shadow-md"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 size={18} className="text-[#34C759] shrink-0" />
              <span className="truncate">{op.toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => op.setToastMessage(null)}
              className="min-h-[48px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Waypoint Vector Mode Banner */}
        {op.isDispatchingWaypoint && op.activeSelectedTeam && (
          <div className="shrink-0 tactical-card-yellow rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-base font-bold text-[#1C1C1E]">
              <Crosshair size={22} className="text-[#D97706] shrink-0" />
              <span>
                Tap map to vector Team {op.activeSelectedTeam.callsign}
              </span>
            </div>
            <button
              type="button"
              onClick={() => op.setIsDispatchingWaypoint(false)}
              className="min-h-[56px] px-5 rounded-2xl bg-[#1C1C1E] text-white text-base font-semibold cursor-pointer shrink-0"
            >
              Cancel Vector
            </button>
          </div>
        )}

        {/* Glove-Ready Map Action Bar (All 56px targets, generous gaps) */}
        <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => setShowLayersSheet(true)}
            className="min-h-[56px] px-4 rounded-2xl bg-white hover:bg-[#E5E5EA] text-[#1C1C1E] border border-[#D1D1D6] text-base font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <Layers size={19} className="text-[#007AFF] shrink-0" />
            <span>Layers ({activeLayerCount})</span>
          </button>

          <button
            type="button"
            onClick={() => op.setIsDispatchingWaypoint((prev) => !prev)}
            className={`min-h-[56px] px-4 rounded-2xl border text-base font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
              op.isDispatchingWaypoint
                ? 'bg-[#FF9500] text-white border-[#D97706]'
                : 'bg-white hover:bg-[#E5E5EA] text-[#1C1C1E] border-[#D1D1D6]'
            }`}
          >
            <Crosshair size={19} className={op.isDispatchingWaypoint ? 'text-white' : 'text-[#007AFF]'} />
            <span className="truncate">
              {op.isDispatchingWaypoint
                ? 'Tap Map...'
                : `Vector ${op.activeSelectedTeam?.callsign || 'Unit'}`}
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={op.followSelectedTeam}
            onClick={() => op.setFollowSelectedTeam((prev) => !prev)}
            className={`min-h-[56px] px-4 rounded-2xl border text-base font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
              op.followSelectedTeam
                ? 'bg-[#007AFF] text-white border-[#0062CC]'
                : 'bg-white hover:bg-[#E5E5EA] text-[#1C1C1E] border-[#D1D1D6]'
            }`}
          >
            <Navigation size={19} className={op.followSelectedTeam ? 'text-white' : 'text-[#007AFF]'} />
            <span className="truncate">
              {op.followSelectedTeam
                ? `Following ${op.activeSelectedTeam?.callsign}`
                : 'Follow Unit'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenTeams}
            className="min-h-[56px] px-4 rounded-2xl bg-[#E8F2FF] hover:bg-[#D6E8FF] text-[#007AFF] border border-[#007AFF]/20 text-base font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <Users size={19} />
            <span>Teams ({op.tacticalTeams.length})</span>
          </button>
        </div>

        {/* Full-Bleed Uncluttered Map Canvas */}
        <div className="flex-1 min-h-[340px] rounded-2xl overflow-hidden border border-[#D1D1D6] bg-white shadow-xs">
          <OsmMap
            center={op.mapCenter}
            zoom={13}
            pin={rescue.last_known_location}
            pinLabel={`${rescue.location_label} (LKP)`}
            rings={plan?.rings}
            regions={plan?.regions}
            dataSources={plan?.data_sources}
            tacticalTeams={op.tacticalTeams}
            selectedTeamId={op.selectedTeamId}
            onSelectTeam={(team) => {
              op.setSelectedTeamId(team.id);
              op.setMapCenter(team.position);
              op.showToast(
                `Selected ${team.callsign} · ${team.telematics?.osGridRef || team.sector}`
              );
            }}
            isDispatchingWaypoint={op.isDispatchingWaypoint}
            onDispatchWaypoint={op.handleDispatchWaypoint}
            candidates={rescue.evidence_candidates || []}
            showSectors={op.layerToggles.sectors}
            layerToggles={op.layerToggles}
            weather={op.weather}
            selectedHexId={op.selectedCell?.cell_id}
            onSelectHex={op.handleSelectHex}
            showLegend={true}
            className="h-full w-full min-h-[340px]"
          />
        </div>
      </div>

      {/* Layers Drawer Sheet */}
      {showLayersSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowLayersSheet(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-5 shadow-2xl border border-[#D1D1D6] max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Map Layers"
          >
            <div className="flex items-center justify-between border-b border-[#D1D1D6] pb-3">
              <h2 className="text-lg font-bold text-[#1C1C1E]">Tactical Map Layers</h2>
              <button
                type="button"
                onClick={() => setShowLayersSheet(false)}
                className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#F2F2F7] text-[#1C1C1E] inline-flex items-center justify-center cursor-pointer"
                aria-label="Close layers"
              >
                <X size={22} />
              </button>
            </div>

            <MapOverlayControls
              toggles={op.layerToggles}
              onToggle={op.handleToggleLayer}
            />

            <SecondaryButton onClick={() => setShowLayersSheet(false)} className="w-full">
              Done
            </SecondaryButton>
          </div>
        </div>
      )}

      {/* Hex Cell Inspector Sheet (Opens only when a hex is tapped) */}
      {op.selectedCell && op.selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => {
            op.setSelectedCell(null);
            op.setSelectedReport(null);
          }}
        >
          <div
            className="max-w-xl w-full max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CellCausalityInspector
              cell={op.selectedCell}
              report={op.selectedReport}
              onClose={() => {
                op.setSelectedCell(null);
                op.setSelectedReport(null);
              }}
              onAssignTeam={(callsign, cellId) => {
                op.handleAssignTeamToCell(callsign, cellId);
                op.setSelectedCell(null);
                op.setSelectedReport(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
