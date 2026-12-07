import { useEffect, useState } from 'react';
import {
  CellCausalityReport,
  DetailedWeatherReport,
  GeoPosition,
  LivePositionEvent,
  MapLayerToggles,
  Rescue,
  SearchCell,
  TacticalTeam,
  TacticalTeamStatus,
  WeatherScenarioKey,
} from '../types';
import {
  bearingToCardinal,
  DEFAULT_TACTICAL_TEAMS,
  evaluateCellViability,
  formatOsGridRef,
  stepLiveTeamPositions,
  WEATHER_PRESETS,
} from '../core/CausalityModel';
import { areaPrecacheService } from '../core/AreaPrecacheService';

export function useActiveOperationState(
  rescue: Rescue | undefined,
  options: { initialLiveTracking?: boolean } = {}
) {
  const [weather, setWeather] = useState<DetailedWeatherReport>(WEATHER_PRESETS.BASELINE);
  const [tacticalTeams, setTacticalTeams] = useState<TacticalTeam[]>(DEFAULT_TACTICAL_TEAMS);
  const [mapCenter, setMapCenter] = useState<GeoPosition>(
    rescue?.last_known_location || { lat: 51.8685, lon: -3.48 }
  );
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>('team-alpha');
  const [isLiveTracking, setIsLiveTracking] = useState<boolean>(
    options.initialLiveTracking !== undefined ? options.initialLiveTracking : true
  );
  const [trackingSpeed, setTrackingSpeed] = useState<1 | 2 | 5>(1);
  const [isDispatchingWaypoint, setIsDispatchingWaypoint] = useState<boolean>(false);
  const [followSelectedTeam, setFollowSelectedTeam] = useState<boolean>(false);
  const [isSimulatingLowBattery, setIsSimulatingLowBattery] = useState<boolean>(false);
  const [isSimulatingDrift, setIsSimulatingDrift] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [layerToggles, setLayerToggles] = useState<MapLayerToggles>({
    viabilityHeatmap: true,
    hexGrid: true,
    sectors: true,
    wanderContours: true,
    teamPositions: true,
    teamTracks: true,
    uavFlightPath: true,
    terrainHazards: true,
  });

  const [selectedCell, setSelectedCell] = useState<SearchCell | null>(null);
  const [selectedReport, setSelectedReport] = useState<CellCausalityReport | null>(null);

  const [liveEvents, setLiveEvents] = useState<LivePositionEvent[]>([
    {
      id: 'ev-init-1',
      timestampUtc: '12:30:02 UTC',
      callsign: 'Alpha',
      eventType: 'GPS_FIX',
      summary: 'GNSS lock verified (16 sats) · Ascending Corn Du track @ 2.4 km/h',
      coordinates: 'SN 9907 2112 · 51.8745°N, 3.4680°W',
    },
    {
      id: 'ev-init-2',
      timestampUtc: '12:29:45 UTC',
      callsign: 'UAV-01',
      eventType: 'RADIO_PING',
      summary: 'Telemetry downlink active (-62 dBm) · Thermal sweep Sector A/B',
      coordinates: 'SN 9996 2151 · 51.8780°N, 3.4550°W',
    },
    {
      id: 'ev-init-3',
      timestampUtc: '12:29:18 UTC',
      callsign: 'K9-Rex',
      eventType: 'GPS_FIX',
      summary: 'Downwind scent cone sweep in progress · Handler vitals nominal',
      coordinates: 'SN 9839 2073 · 51.8710°N, 3.4780°W',
    },
  ]);

  // Keep map center aligned when rescue changes
  useEffect(() => {
    if (rescue?.last_known_location) {
      setMapCenter(rescue.last_known_location);
    }
  }, [rescue?.id]);

  const nowTimeUtcStr = () => {
    const now = new Date();
    const h = String(now.getUTCHours()).padStart(2, '0');
    const m = String(now.getUTCMinutes()).padStart(2, '0');
    const s = String(now.getUTCSeconds()).padStart(2, '0');
    return `${h}:${m}:${s} UTC`;
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const pushLiveEvent = (
    callsign: TacticalTeam['callsign'],
    eventType: LivePositionEvent['eventType'],
    summary: string,
    pos: GeoPosition
  ) => {
    const grid = formatOsGridRef(pos.lat, pos.lon);
    const ev: LivePositionEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestampUtc: nowTimeUtcStr(),
      callsign,
      eventType,
      summary,
      coordinates: `${grid} · ${pos.lat.toFixed(4)}°N, ${Math.abs(pos.lon).toFixed(4)}°W`,
    };
    setLiveEvents((prev) => [ev, ...prev.slice(0, 24)]);
  };

  // Real-time GPS position stepping loop
  useEffect(() => {
    if (!isLiveTracking) return;
    const intervalMs = Math.max(450, Math.round(2000 / trackingSpeed));

    const timer = setInterval(() => {
      const timeLabel = nowTimeUtcStr().slice(0, 5) + ' UTC';
      setTacticalTeams((prevTeams) => {
        const nextTeams = stepLiveTeamPositions(prevTeams, trackingSpeed, timeLabel);
        if (followSelectedTeam && selectedTeamId) {
          const tracked = nextTeams.find((t) => t.id === selectedTeamId);
          if (tracked) {
            setMapCenter(tracked.position);
          }
        }
        return nextTeams;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isLiveTracking, trackingSpeed, followSelectedTeam, selectedTeamId]);

  const handleStepPositionsOnce = () => {
    const timeLabel = nowTimeUtcStr().slice(0, 5) + ' UTC';
    setTacticalTeams((prev) => stepLiveTeamPositions(prev, 2, timeLabel));
    showToast('Stepped all active team positions forward (+15s).');
  };

  const handleUpdateTeamStatus = (teamId: string, newStatus: TacticalTeamStatus) => {
    setTacticalTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        let nextSpeed = t.speedKmh;
        let nextTask = t.currentTask;

        if (newStatus === 'In progress') {
          nextSpeed =
            t.type === 'AIR_UAV'
              ? 35.0
              : t.type === 'HELO'
              ? 140.0
              : t.type === 'K9_UNIT'
              ? 3.0
              : 2.2;
          nextTask = `Active sweep · ${t.sector}`;
        } else if (newStatus === 'Returning') {
          nextSpeed = t.type === 'AIR_UAV' ? 40.0 : t.type === 'HELO' ? 160.0 : 2.6;
          nextTask = 'RTB: Returning to Storey Arms Command Post';
        } else if (newStatus === 'Holding') {
          nextSpeed = 0.0;
          nextTask = `Holding position in ${t.sector}`;
        } else if (newStatus === 'Ready') {
          nextSpeed = 0.0;
          nextTask = 'Standby ready · equipment and comms checked';
        } else if (newStatus === 'SOS / Assist') {
          nextSpeed = 0.0;
          nextTask = 'SOS EMERGENCY BEACON ACTIVE · Immediate assistance requested';
        }

        pushLiveEvent(
          t.callsign,
          'STATUS_CHANGE',
          `Status set to ${newStatus} · ${nextTask}`,
          t.position
        );

        return {
          ...t,
          status: newStatus,
          speedKmh: nextSpeed,
          currentTask: nextTask,
          lastCheckInUtc: `${nowTimeUtcStr().slice(0, 5)} UTC (Live)`,
        };
      })
    );

    const targetTeam = tacticalTeams.find((t) => t.id === teamId);
    if (targetTeam) {
      showToast(`Team ${targetTeam.callsign} set to "${newStatus}".`);
    }
  };

  const handlePingTeamRadio = (teamId: string) => {
    setTacticalTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const rssi = Math.max(
          -92,
          Math.min(-50, (t.telematics?.radioRssiDb || -74) + (Math.random() > 0.5 ? 2 : -2))
        );
        pushLiveEvent(
          t.callsign,
          'RADIO_PING',
          `Radio ACK on ${t.radioChannel.split('(')[0]} (${rssi} dBm) · Personnel accounted`,
          t.position
        );
        return {
          ...t,
          lastCheckInUtc: `${nowTimeUtcStr().slice(0, 5)} UTC (Verified)`,
          telematics: {
            ...t.telematics!,
            radioRssiDb: rssi,
          },
        };
      })
    );
    const targetTeam = tacticalTeams.find((t) => t.id === teamId);
    if (targetTeam) {
      showToast(`Radio ACK received from Team ${targetTeam.callsign}.`);
    }
  };

  const handleDispatchWaypoint = (pos: GeoPosition) => {
    const activeId = selectedTeamId || tacticalTeams[0]?.id;
    if (!activeId) return;

    const gridRef = formatOsGridRef(pos.lat, pos.lon);

    setTacticalTeams((prev) =>
      prev.map((t) => {
        if (t.id !== activeId) return t;
        const dLat = (pos.lat - t.position.lat) * 111000;
        const dLon = (pos.lon - t.position.lon) * 68500;
        const deg = Math.round(((Math.atan2(dLon, dLat) * 180) / Math.PI + 360) % 360);
        const cardinal = bearingToCardinal(deg);
        const nominalSpeed =
          t.type === 'AIR_UAV'
            ? 36.0
            : t.type === 'HELO'
            ? 150.0
            : t.type === 'K9_UNIT'
            ? 3.2
            : 2.5;
        const distKm = Math.hypot(dLat, dLon) / 1000;
        const eta = Math.max(1, Math.round((distKm / nominalSpeed) * 60));

        pushLiveEvent(
          t.callsign,
          'WAYPOINT_TASK',
          `Vectored to ${gridRef} (${cardinal} ${deg}°, ETA ${eta}m)`,
          pos
        );

        return {
          ...t,
          status: 'In progress',
          speedKmh: nominalSpeed,
          targetWaypoint: pos,
          currentTask: `Vectored to ${gridRef} (${cardinal} ${deg}°) · ETA ${eta}m`,
          lastCheckInUtc: `${nowTimeUtcStr().slice(0, 5)} UTC (Tasked)`,
          telematics: {
            ...t.telematics!,
            headingDeg: deg,
            headingCardinal: cardinal,
            etaMinutes: eta,
          },
        };
      })
    );

    setIsDispatchingWaypoint(false);
    const teamObj = tacticalTeams.find((t) => t.id === activeId);
    showToast(`Waypoint ${gridRef} sent to Team ${teamObj?.callsign || 'Alpha'}.`);
  };

  const handleToggleSimulateBatteryDrain = (teamId: string = 'team-alpha') => {
    const targetTeam = tacticalTeams.find((t) => t.id === teamId) || tacticalTeams[0];
    if (!targetTeam) return;

    const currentBatt =
      targetTeam.batteryPct !== undefined ? targetTeam.batteryPct : targetTeam.endurancePct;
    const nextCritical = !(currentBatt < 20);

    setTacticalTeams((teams) => {
      const updated = teams.map((t) => {
        if (t.id === targetTeam.id) {
          if (nextCritical) {
            const drainedPct = t.type === 'AIR_UAV' ? 14 : 18;
            return {
              ...t,
              batteryPct: drainedPct,
              endurancePct: drainedPct,
              currentTask: `CRITICAL BATTERY (${drainedPct}%): Immediate RTB or pack swap advised`,
              telematics: {
                ...t.telematics!,
                batteryVoltage: t.type === 'AIR_UAV' ? 19.2 : 3.4,
              },
            };
          } else {
            return {
              ...t,
              batteryPct: t.type === 'AIR_UAV' ? 88 : undefined,
              endurancePct: 88,
              currentTask:
                t.type === 'AIR_UAV'
                  ? 'Thermal raster sweep over Craig Cerrig-gleisiad'
                  : 'Hasty path sweep towards Corn Du saddle',
              telematics: {
                ...t.telematics!,
                batteryVoltage: t.type === 'AIR_UAV' ? 24.6 : undefined,
              },
            };
          }
        }
        return t;
      });

      const anyStillCritical = updated.some(
        (u) => (u.batteryPct !== undefined ? u.batteryPct : u.endurancePct) < 20
      );
      setIsSimulatingLowBattery(anyStillCritical);
      return updated;
    });

    if (nextCritical) {
      const drainedVal = targetTeam.type === 'AIR_UAV' ? 14 : 18;
      pushLiveEvent(
        targetTeam.callsign,
        'STATUS_CHANGE',
        `CRITICAL BATTERY WARNING: Reserve dropped to ${drainedVal}% (<20%)`,
        targetTeam.position
      );
      showToast(`Low battery alert: Team ${targetTeam.callsign} at ${drainedVal}%.`);
    } else {
      showToast(`Battery restored: Team ${targetTeam.callsign} at 88%.`);
    }
  };

  const handleToggleLayer = (key: keyof MapLayerToggles) => {
    setLayerToggles((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectScenario = (key: WeatherScenarioKey) => {
    const newWeather = WEATHER_PRESETS[key];
    setWeather(newWeather);
    showToast(`Weather shifted to ${key.replace('_', ' ').toLowerCase()}.`);
    if (selectedCell) {
      setSelectedReport(evaluateCellViability(selectedCell, newWeather, tacticalTeams));
    }
  };

  const handleUpdateWeather = (updated: DetailedWeatherReport) => {
    setWeather(updated);
    if (selectedCell) {
      setSelectedReport(evaluateCellViability(selectedCell, updated, tacticalTeams));
    }
  };

  const handleSelectHex = (cell: SearchCell, report: CellCausalityReport) => {
    setSelectedCell(cell);
    const cachedEntry = areaPrecacheService.getCachedSectorWeather(cell.cell_id);
    const cachedScenarioReport = cachedEntry?.scenarioReports?.[weather.scenario];
    setSelectedReport(cachedScenarioReport || report);
  };

  const handleAssignTeamToCell = (teamCallsign: string, cellId: string) => {
    setTacticalTeams((prev) =>
      prev.map((t) => {
        if (t.callsign === teamCallsign) {
          const targetCentre = selectedCell?.centre || t.targetWaypoint;
          pushLiveEvent(
            t.callsign,
            'WAYPOINT_TASK',
            `Assigned to Hex ${cellId} survey`,
            targetCentre || t.position
          );
          return {
            ...t,
            status: 'In progress',
            speedKmh: t.speedKmh > 0 ? t.speedKmh : 2.2,
            targetWaypoint: targetCentre,
            sector: `Hex ${cellId} Sector`,
            assignedHexId: cellId,
            currentTask: `Re-tasked to survey Hex ${cellId}`,
            lastCheckInUtc: `${nowTimeUtcStr().slice(0, 5)} UTC (Tasked)`,
          };
        }
        return t;
      })
    );
    showToast(`Team ${teamCallsign} tasked to Hex ${cellId}.`);
  };

  const handleSimulateDriftToggle = () => {
    setIsSimulatingDrift((prev) => {
      const next = !prev;
      setTacticalTeams((teams) =>
        teams.map((t) => {
          if (t.callsign === 'Bravo') {
            if (next) {
              const driftPos = { lat: 51.859, lon: -3.4735 };
              pushLiveEvent(
                'Bravo',
                'GEOFENCE_ALERT',
                'BOUNDARY BREACH: +185m outside Sector B into steep scarp (>34°)',
                driftPos
              );
              return {
                ...t,
                isDrifted: true,
                position: driftPos,
                telematics: {
                  ...t.telematics!,
                  driftDistanceM: 185,
                  osGridRef: 'SN 9832 1985',
                  altitudeM: 520,
                  headingDeg: 215,
                  headingCardinal: 'SW',
                  breachHazard: 'Craig Cwm Llwch scarp perimeter (>34° slope)',
                },
              };
            } else {
              return {
                ...t,
                isDrifted: false,
                position: { lat: 51.862, lon: -3.47 },
                telematics: {
                  ...t.telematics!,
                  driftDistanceM: 0,
                  osGridRef: 'SN 9894 1973',
                  altitudeM: 540,
                  headingDeg: 182,
                  headingCardinal: 'S',
                  breachHazard: undefined,
                },
              };
            }
          }
          return t;
        })
      );
      showToast(
        next
          ? 'Boundary breach: Team Bravo +185m outside Sector B.'
          : 'Team Bravo back inside Sector B.'
      );
      return next;
    });
  };

  const handleRevectorTeam = (teamCallsign: string) => {
    setIsSimulatingDrift(false);
    setTacticalTeams((teams) =>
      teams.map((t) => {
        if (t.callsign === teamCallsign) {
          const safePos = { lat: 51.862, lon: -3.47 };
          pushLiveEvent(
            t.callsign,
            'WAYPOINT_TASK',
            'VHF Ch 2 re-vector acknowledged · Returning to Sector B',
            safePos
          );
          return {
            ...t,
            isDrifted: false,
            position: safePos,
            currentTask: 'Re-vectored: Returning to Sector B',
            lastCheckInUtc: `${nowTimeUtcStr().slice(0, 5)} UTC (Re-vectored)`,
            telematics: {
              ...t.telematics!,
              driftDistanceM: 0,
              osGridRef: 'SN 9894 1973',
              altitudeM: 540,
              headingDeg: 0,
              headingCardinal: 'N',
              breachHazard: undefined,
            },
          };
        }
        return t;
      })
    );
    showToast(`Team ${teamCallsign} re-vectored to Sector B.`);
  };

  const handleExpandSector = (teamCallsign: string) => {
    setIsSimulatingDrift(false);
    setTacticalTeams((teams) =>
      teams.map((t) => {
        if (t.callsign === teamCallsign) {
          return {
            ...t,
            isDrifted: false,
            sector: 'Sector B Extended',
            assignedSectorBoundaryLabel: 'Sector B Extended',
            currentTask: 'Surveying expanded southern perimeter',
            telematics: {
              ...t.telematics!,
              driftDistanceM: 0,
              breachHazard: undefined,
            },
          };
        }
        return t;
      })
    );
    showToast(`Sector boundary expanded for Team ${teamCallsign}.`);
  };

  const handleExportAuditLog = () => {
    if (!rescue) return;
    const logData = {
      agency: rescue.agency,
      mission_reference: rescue.mission_reference,
      mission_name: rescue.mission_name,
      incident_commander: rescue.commander_reference,
      audit_standard: '2 C.F.R. § 200.334 / FEMA DRRA Compliance Log',
      exported_at_utc: new Date().toISOString(),
      weather_snapshot: weather,
      teams_telematics: tacticalTeams.map((t) => ({
        callsign: t.callsign,
        personnel: t.personnel,
        sector: t.sector,
        position: t.position,
        target_waypoint: t.targetWaypoint,
        telematics: t.telematics,
        equipment: t.carriedEquipment,
        status: t.status,
      })),
      live_telemetry_packets: liveEvents,
      geofence_status: {
        total_sectors: 18,
        active_breaches: tacticalTeams.filter((t) => t.isDrifted).length,
        h3_resolution: 'Res 8 (0.7 km² aperture)',
      },
    };

    const blob = new Blob([JSON.stringify(logData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rescue.mission_reference}_Telematics_Audit_2CFR200.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('2 C.F.R. § 200 JSON audit manifest downloaded.');
  };

  const driftedTeams = tacticalTeams.filter((t) => t.isDrifted);
  const criticalBatteryCount = tacticalTeams.filter(
    (t) => (t.batteryPct !== undefined ? t.batteryPct : t.endurancePct) < 20
  ).length;
  const activeSelectedTeam =
    tacticalTeams.find((t) => t.id === selectedTeamId) || tacticalTeams[0];

  const resetDemoState = (freshRescue?: Rescue) => {
    setWeather(WEATHER_PRESETS.BASELINE);
    setTacticalTeams(DEFAULT_TACTICAL_TEAMS);
    setMapCenter(freshRescue?.last_known_location || { lat: 51.8685, lon: -3.48 });
    setSelectedTeamId('team-alpha');
    setTrackingSpeed(1);
    setIsDispatchingWaypoint(false);
    setFollowSelectedTeam(false);
    setIsSimulatingLowBattery(false);
    setIsSimulatingDrift(false);
    setSelectedCell(null);
    setSelectedReport(null);
    setLayerToggles({
      viabilityHeatmap: true,
      hexGrid: true,
      sectors: true,
      wanderContours: true,
      teamPositions: true,
      teamTracks: true,
      uavFlightPath: true,
      terrainHazards: true,
    });
    setLiveEvents([
      {
        id: `ev-reset-${Date.now()}`,
        timestampUtc: nowTimeUtcStr(),
        callsign: 'Alpha',
        eventType: 'GPS_FIX',
        summary: 'Demo reset · Fresh Bannau Brycheiniog scenario initialized',
        coordinates: 'SN 9907 2112 · 51.8745°N, 3.4680°W',
      },
    ]);
    showToast('Demo state restored to fresh Bannau Brycheiniog scenario.');
  };

  return {
    weather,
    tacticalTeams,
    mapCenter,
    setMapCenter,
    selectedTeamId,
    setSelectedTeamId,
    activeSelectedTeam,
    isLiveTracking,
    setIsLiveTracking,
    trackingSpeed,
    setTrackingSpeed,
    isDispatchingWaypoint,
    setIsDispatchingWaypoint,
    followSelectedTeam,
    setFollowSelectedTeam,
    isSimulatingLowBattery,
    isSimulatingDrift,
    toastMessage,
    setToastMessage,
    showToast,
    layerToggles,
    handleToggleLayer,
    selectedCell,
    setSelectedCell,
    selectedReport,
    setSelectedReport,
    liveEvents,
    driftedTeams,
    criticalBatteryCount,
    handleStepPositionsOnce,
    handleUpdateTeamStatus,
    handlePingTeamRadio,
    handleDispatchWaypoint,
    handleToggleSimulateBatteryDrain,
    handleSelectScenario,
    handleUpdateWeather,
    handleSelectHex,
    handleAssignTeamToCell,
    handleSimulateDriftToggle,
    handleRevectorTeam,
    handleExpandSector,
    handleExportAuditLog,
    resetDemoState,
  };
}

export type ActiveOperationController = ReturnType<typeof useActiveOperationState>;
