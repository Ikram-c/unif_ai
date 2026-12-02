import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Crosshair, Minus, Plus, Search } from 'lucide-react';
import { Card, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';
import { OsmMap } from '../components/OsmMap';
import { GeoPosition, Place } from '../types';
import { rescueRepository } from '../data/RescueRepository';

interface LastKnownLocationScreenProps {
  initialPin: GeoPosition;
  initialLabel: string;
  initialUncertainty: number;
  missionRef: string;
  onBack: () => void;
  onNext: (pin: GeoPosition, label: string, uncertainty: number) => void;
}

export const LastKnownLocationScreen: React.FC<LastKnownLocationScreenProps> = ({
  initialPin,
  initialLabel,
  initialUncertainty,
  missionRef,
  onBack,
  onNext,
}) => {
  const [subView, setSubView] = useState<'DETAILS' | 'MAP'>('DETAILS');
  const [pin, setPin] = useState<GeoPosition>(initialPin);
  const [label, setLabel] = useState(initialLabel || 'Storey Arms, Bannau Brycheiniog');
  const [uncertainty, setUncertainty] = useState(initialUncertainty || 100);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Place[]>([]);

  const handleSearchChange = async (q: string) => {
    setSearchQuery(q);
    if (q.trim().length >= 2) {
      const results = await rescueRepository.geocode(q);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectPlace = (place: Place) => {
    setPin(place.position);
    setLabel(place.name);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleLatChange = (latVal: string) => {
    const lat = parseFloat(latVal);
    if (!isNaN(lat)) setPin((prev) => ({ ...prev, lat }));
  };

  const handleLonChange = (lonVal: string) => {
    const lon = parseFloat(lonVal);
    if (!isNaN(lon)) setPin((prev) => ({ ...prev, lon }));
  };

  const adjustUncertainty = (delta: number) => {
    setUncertainty((prev) => Math.max(25, Math.min(1000, prev + delta)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext(pin, label, uncertainty);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="03 / 04"
        stepTitle="Last Known Location"
        missionRef={missionRef}
        onBack={onBack}
        backLabel="Details"
      />

      <form
        onSubmit={handleSubmit}
        className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#1C1C1E] tracking-tight">
            Last Known Point (LKP)
          </h1>
          <p className="text-sm text-[#636366] mt-1 font-mono tabular-nums">
            {pin.lat.toFixed(4)}°N, {Math.abs(pin.lon).toFixed(4)}°W · ±{uncertainty}m
          </p>
        </div>

        {/* Spread Form vs Map across 2 calm sub-views */}
        <div className="hig-segmented-control" role="tablist" aria-label="Location input mode">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'DETAILS'}
            onClick={() => setSubView('DETAILS')}
            className={`hig-segment-btn ${subView === 'DETAILS' ? 'active' : ''}`}
          >
            Search &amp; Coords
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'MAP'}
            onClick={() => setSubView('MAP')}
            className={`hig-segment-btn ${subView === 'MAP' ? 'active' : ''}`}
          >
            <Crosshair size={18} />
            <span>Drop Map Pin</span>
          </button>
        </div>

        {subView === 'DETAILS' && (
          <Card className="space-y-5">
            <div className="relative">
              <label
                htmlFor="gazetteer-search"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Place Search
              </label>
              <div className="relative">
                <input
                  id="gazetteer-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search Storey Arms, Pen y Fan..."
                  className="w-full pl-12 pr-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                />
                <Search size={20} className="absolute left-4 top-4.5 text-[#636366] pointer-events-none" />
              </div>

              {searchResults.length > 0 && (
                <div className="mt-2 bg-white border border-[#D1D1D6] rounded-2xl shadow-lg overflow-hidden divide-y divide-[#D1D1D6]">
                  {searchResults.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPlace(p)}
                      className="w-full min-h-[64px] text-left px-4 py-3 hover:bg-[#F2F2F7] flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-base text-[#1C1C1E] block truncate">
                          {p.name}
                        </span>
                        <span className="text-xs text-[#636366]">{p.region}</span>
                      </div>
                      <span className="text-xs font-mono text-[#007AFF] shrink-0 tabular-nums">
                        {p.position.lat.toFixed(3)}, {p.position.lon.toFixed(3)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="lkp-label"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Location Label
              </label>
              <input
                id="lkp-label"
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="lkp-lat"
                  className="block text-sm font-semibold text-[#1C1C1E] mb-2"
                >
                  Latitude
                </label>
                <input
                  id="lkp-lat"
                  type="number"
                  step="0.0001"
                  required
                  value={pin.lat}
                  onChange={(e) => handleLatChange(e.target.value)}
                  className="w-full px-4 rounded-2xl border border-[#D1D1D6] font-mono text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="lkp-lon"
                  className="block text-sm font-semibold text-[#1C1C1E] mb-2"
                >
                  Longitude
                </label>
                <input
                  id="lkp-lon"
                  type="number"
                  step="0.0001"
                  required
                  value={pin.lon}
                  onChange={(e) => handleLonChange(e.target.value)}
                  className="w-full px-4 rounded-2xl border border-[#D1D1D6] font-mono text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                />
              </div>
            </div>

            {/* Glove-Ready Uncertainty Stepper */}
            <div className="p-4 rounded-2xl bg-[#F2F2F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-sm font-semibold text-[#636366] block">
                  Witness Uncertainty
                </span>
                <span className="text-xl font-bold font-mono tabular-nums text-[#1C1C1E]">
                  ±{uncertainty} m
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:w-44">
                <button
                  type="button"
                  onClick={() => adjustUncertainty(-50)}
                  className="min-h-[56px] rounded-2xl bg-white hover:bg-[#E5E5EA] border border-[#D1D1D6] flex items-center justify-center cursor-pointer active:scale-[0.97]"
                  aria-label="Decrease uncertainty by 50 meters"
                >
                  <Minus size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => adjustUncertainty(50)}
                  className="min-h-[56px] rounded-2xl bg-white hover:bg-[#E5E5EA] border border-[#D1D1D6] flex items-center justify-center cursor-pointer active:scale-[0.97]"
                  aria-label="Increase uncertainty by 50 meters"
                >
                  <Plus size={22} />
                </button>
              </div>
            </div>
          </Card>
        )}

        {subView === 'MAP' && (
          <Card className="p-3 space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-semibold text-[#1C1C1E]">
                Drag pin or tap map to move anchor
              </span>
              <span className="text-xs font-mono text-[#636366] tabular-nums">
                {pin.lat.toFixed(4)}°N, {Math.abs(pin.lon).toFixed(4)}°W
              </span>
            </div>
            <div className="h-[420px] rounded-xl overflow-hidden">
              <OsmMap
                center={pin}
                zoom={13}
                pin={pin}
                pinLabel={label}
                isPicker={true}
                onPinChange={(pos) => setPin(pos)}
                showLegend={false}
                className="h-full w-full"
              />
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <SecondaryButton onClick={onBack} icon={<ArrowLeft size={20} />} className="w-full">
            Back: Identity
          </SecondaryButton>
          <PrimaryButton type="submit" icon={<ArrowRight size={20} />} className="w-full">
            Next: Subject
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};
