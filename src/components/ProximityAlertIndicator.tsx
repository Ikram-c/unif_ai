import React, { useState, useEffect } from 'react';
import {
  Radio,
  ShieldAlert,
  Volume2,
  VolumeX,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { TacticalTeam } from '../types';

interface ProximityAlertIndicatorProps {
  driftedTeams: TacticalTeam[];
  onRevectorTeam: (teamCallsign: string) => void;
  onExpandSector: (teamCallsign: string) => void;
  onSimulateDriftToggle: () => void;
  isSimulatingDrift: boolean;
}

export const ProximityAlertIndicator: React.FC<ProximityAlertIndicatorProps> = ({
  driftedTeams,
  onRevectorTeam,
  onExpandSector,
  onSimulateDriftToggle,
  isSimulatingDrift,
}) => {
  const [audioBeaconEnabled, setAudioBeaconEnabled] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [secondsBreached, setSecondsBreached] = useState(134);

  useEffect(() => {
    if (driftedTeams.length === 0) {
      setIsMuted(false);
      return;
    }
    const timer = setInterval(() => {
      setSecondsBreached((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [driftedTeams.length]);

  const playTacticalBeep = () => {
    try {
      const audioCtx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch {
      // AudioContext unavailable
    }
  };

  const handleToggleAudio = () => {
    if (!audioBeaconEnabled) {
      playTacticalBeep();
    }
    setAudioBeaconEnabled(!audioBeaconEnabled);
  };

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const hasBreach = driftedTeams.length > 0;
  const primaryDrifted = driftedTeams[0];

  return (
    <div className="space-y-4">
      <div className="tactical-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-base font-bold text-[#1C1C1E]">
            <ShieldAlert
              size={20}
              className={hasBreach ? 'text-[#FF3B30] shrink-0' : 'text-[#34C759] shrink-0'}
            />
            <span>
              {hasBreach
                ? `Boundary Breach · ${driftedTeams.length} Unit Outside Sector`
                : 'All 6 Units Inside Assigned Sectors'}
            </span>
          </div>
          <p className="text-sm text-[#636366]">
            {hasBreach
              ? 'Immediate radio check or sector authorization required.'
              : 'H3 sector geofence monitoring active.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onSimulateDriftToggle}
          className={`min-h-[56px] px-5 py-3 rounded-2xl text-base font-semibold transition-all inline-flex items-center justify-center gap-2 cursor-pointer border active:scale-[0.98] shrink-0 whitespace-nowrap ${
            isSimulatingDrift
              ? 'bg-[#FF3B30] hover:bg-[#D70015] text-white border-[#D70015]'
              : 'bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#1C1C1E] border-[#D1D1D6]'
          }`}
        >
          <Zap size={18} />
          <span>{isSimulatingDrift ? 'Clear Test Breach' : 'Test Boundary Breach'}</span>
        </button>
      </div>

      {hasBreach && !isMuted && (
        <div className="bg-[#FEF2F2] border-2 border-[#FF3B30] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 hig-app-icon bg-[#FF3B30] text-white flex items-center justify-center shrink-0">
              <ShieldAlert size={24} />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="font-bold text-lg text-[#991B1B]">
                Team {primaryDrifted.callsign} +{primaryDrifted.telematics?.driftDistanceM || 185}m
                Outside {primaryDrifted.sector}
              </div>
              <p className="text-sm text-[#7F1D1D] leading-relaxed">
                Drifted into steep terrain (&gt;34° slope towards Craig Cwm Llwch). Elapsed:{' '}
                <strong className="font-mono tabular-nums">{formatElapsed(secondsBreached)}</strong>
              </p>
              <div className="text-xs text-[#7F1D1D] font-mono tabular-nums">
                OS Grid {primaryDrifted.telematics?.osGridRef || 'SN 9841 2012'} ·{' '}
                {primaryDrifted.telematics?.altitudeM || 540}m ASL · {primaryDrifted.radioChannel}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onRevectorTeam(primaryDrifted.callsign)}
              className="min-h-[60px] px-5 py-3.5 bg-[#FF3B30] hover:bg-[#D70015] text-white text-base font-semibold rounded-2xl flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <Radio size={19} />
              <span>Re-vector on VHF Ch 2</span>
            </button>

            <button
              type="button"
              onClick={() => onExpandSector(primaryDrifted.callsign)}
              className="min-h-[60px] px-5 py-3.5 bg-white hover:bg-red-50 text-[#991B1B] border-2 border-[#FF3B30] text-base font-semibold rounded-2xl flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <CheckCircle2 size={19} />
              <span>Expand Sector Boundary</span>
            </button>

            <button
              type="button"
              onClick={handleToggleAudio}
              className={`min-h-[56px] px-4 py-3 rounded-2xl border text-base font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                audioBeaconEnabled
                  ? 'bg-[#991B1B] text-white border-[#991B1B]'
                  : 'bg-white text-[#991B1B] border-[#FCA5A5] hover:bg-red-50'
              }`}
            >
              {audioBeaconEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              <span>{audioBeaconEnabled ? 'Audio Tone On' : 'Play Audio Tone'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMuted(true)}
              className="min-h-[56px] px-4 py-3 rounded-2xl bg-white text-[#7F1D1D] border border-[#FCA5A5] hover:bg-red-50 text-base font-semibold cursor-pointer"
            >
              Dismiss Alert
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
