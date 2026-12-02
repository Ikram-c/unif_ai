import React, { useState, useEffect } from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { Card, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';
import { SubjectProfile, TravelMode } from '../types';

interface SubjectLastSeenScreenProps {
  initialMode: TravelMode;
  initialDate: string;
  initialTime: string;
  initialSubject: SubjectProfile;
  initialTerrain: string;
  initialContext: string;
  missionRef: string;
  onBack: () => void;
  onBuildPlan: (params: {
    travelMode: TravelMode;
    date: string;
    time: string;
    subject: SubjectProfile;
    terrain_type: string;
    subject_context: string;
  }) => void;
  isBuilding?: boolean;
}

export const SubjectLastSeenScreen: React.FC<SubjectLastSeenScreenProps> = ({
  initialMode,
  initialDate,
  initialTime,
  initialSubject,
  initialTerrain,
  initialContext,
  missionRef,
  onBack,
  onBuildPlan,
  isBuilding = false,
}) => {
  const [travelMode, setTravelMode] = useState<TravelMode>(initialMode || 'ON_FOOT');
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [terrain, setTerrain] = useState(initialTerrain || 'Moorland / upland paths');
  const [contextNotes, setContextNotes] = useState(
    initialContext || 'S-01 · intended route unknown'
  );
  const [subject] = useState<SubjectProfile>(initialSubject);
  const [elapsedHours, setElapsedHours] = useState<number>(3.0);

  useEffect(() => {
    try {
      const [year, month, day] = date.split('-').map((v) => parseInt(v, 10));
      const [hour, min] = time.split(':').map((v) => parseInt(v, 10));
      const lastSeen = new Date(Date.UTC(year, month - 1, day, hour, min));
      const now = new Date();
      const diffMs = now.getTime() - lastSeen.getTime();
      const diffHours = Math.max(0.5, Math.round((diffMs / (3600 * 1000)) * 10) / 10);
      setElapsedHours(diffHours);
    } catch {
      setElapsedHours(3.0);
    }
  }, [date, time]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBuildPlan({
      travelMode,
      date,
      time,
      subject,
      terrain_type: terrain,
      subject_context: contextNotes,
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="04 / 04"
        stepTitle="Subject & Window"
        missionRef={missionRef}
        onBack={onBack}
        backLabel="Location"
      />

      <form
        onSubmit={handleSubmit}
        className="p-4 sm:p-6 pb-10 hig-safe-area max-w-2xl mx-auto w-full space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#1C1C1E] tracking-tight">
            Subject &amp; Last Seen
          </h1>
          <p className="text-sm text-[#636366] mt-1 font-mono tabular-nums">
            Step 3 of 3 · {elapsedHours} hours elapsed
          </p>
        </div>

        <Card className="space-y-5">
          <div>
            <span className="block text-sm font-semibold text-[#1C1C1E] mb-2.5">
              Mobility Mode
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { mode: 'ON_FOOT', label: 'On Foot', sub: 'd50 = 3 km' },
                  { mode: 'VEHICLE', label: 'Vehicle', sub: 'Road bounds' },
                  { mode: 'UNKNOWN', label: 'Unknown', sub: 'Blended model' },
                ] as const
              ).map((m) => {
                const isSelected = travelMode === m.mode;
                return (
                  <button
                    key={m.mode}
                    type="button"
                    onClick={() => setTravelMode(m.mode)}
                    className={`min-h-[64px] px-4 py-3 rounded-2xl border text-center transition-all active:scale-[0.98] cursor-pointer ${
                      isSelected
                        ? 'border-[#007AFF] bg-[#007AFF] text-white font-bold'
                        : 'border-[#D1D1D6] bg-[#F2F2F7] text-[#1C1C1E] hover:bg-[#E5E5EA] font-semibold'
                    }`}
                  >
                    <div className="text-base">{m.label}</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        isSelected ? 'text-white/85' : 'text-[#636366]'
                      }`}
                    >
                      {m.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="last-seen-date"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Last Seen Date
              </label>
              <input
                id="last-seen-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 rounded-2xl border border-[#D1D1D6] font-mono text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="last-seen-time"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Time (UTC)
              </label>
              <input
                id="last-seen-time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 rounded-2xl border border-[#D1D1D6] font-mono text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="terrain-select"
              className="block text-sm font-semibold text-[#1C1C1E] mb-2"
            >
              Terrain Type
            </label>
            <select
              id="terrain-select"
              value={terrain}
              onChange={(e) => setTerrain(e.target.value)}
              className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
            >
              <option value="Moorland / upland paths">Moorland / upland paths</option>
              <option value="Forest / dense woodland">Forest / dense woodland</option>
              <option value="Mountain scree & ridge">Mountain scree &amp; steep ridge</option>
              <option value="Open pastoral farmland">Open pastoral farmland</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="subject-notes"
              className="block text-sm font-semibold text-[#1C1C1E] mb-2"
            >
              Subject Context Notes
            </label>
            <input
              id="subject-notes"
              type="text"
              value={contextNotes}
              onChange={(e) => setContextNotes(e.target.value)}
              placeholder="e.g. Red waterproof jacket, no bivvy"
              className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
            />
          </div>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <SecondaryButton onClick={onBack} icon={<ArrowLeft size={20} />} className="w-full">
            Back: Location
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            disabled={isBuilding}
            icon={<Compass size={20} />}
            className="w-full"
          >
            {isBuilding ? 'Building Plan...' : 'Build Search Area'}
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};
