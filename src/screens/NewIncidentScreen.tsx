import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  Card,
  PrimaryButton,
  PrivateByDefaultNotice,
  SecondaryButton,
  StepHeader,
} from '../components/Common';

interface NewIncidentScreenProps {
  initialValues: {
    mission_name: string;
    mission_reference: string;
    agency: string;
    commander_reference: string;
    subject_reference: string;
  };
  onCancel: () => void;
  onNext: (values: {
    mission_name: string;
    mission_reference: string;
    agency: string;
    commander_reference: string;
    subject_reference: string;
  }) => void;
}

export const NewIncidentScreen: React.FC<NewIncidentScreenProps> = ({
  initialValues,
  onCancel,
  onNext,
}) => {
  const [missionName, setMissionName] = useState(
    initialValues.mission_name || 'Bannau Brycheiniog'
  );
  const [missionRef, setMissionRef] = useState(initialValues.mission_reference || 'SAR-027');
  const [agency, setAgency] = useState(initialValues.agency || 'Upland SAR');
  const [commanderRef, setCommanderRef] = useState(initialValues.commander_reference || 'C-01');
  const [subjectRef, setSubjectRef] = useState(initialValues.subject_reference || 'Subject S-01');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({
      mission_name: missionName,
      mission_reference: missionRef,
      agency,
      commander_reference: commanderRef,
      subject_reference: subjectRef,
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="02 / 04"
        stepTitle="Incident Identity"
        missionRef={missionRef}
        onBack={onCancel}
        backLabel="Missions"
      />

      <form
        onSubmit={handleSubmit}
        className="p-4 sm:p-6 pb-10 hig-safe-area max-w-2xl mx-auto w-full space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#1C1C1E] tracking-tight">New Incident Setup</h1>
          <p className="text-sm text-[#636366] mt-1">
            Step 1 of 3 · Enter mission and dispatch references.
          </p>
        </div>

        <Card className="space-y-5">
          <div>
            <label
              htmlFor="mission-name-input"
              className="block text-sm font-semibold text-[#1C1C1E] mb-2"
            >
              Mission Name
            </label>
            <input
              id="mission-name-input"
              type="text"
              required
              value={missionName}
              onChange={(e) => setMissionName(e.target.value)}
              placeholder="e.g. Bannau Brycheiniog"
              className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="mission-ref-input"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Mission Reference
              </label>
              <input
                id="mission-ref-input"
                type="text"
                required
                value={missionRef}
                onChange={(e) => setMissionRef(e.target.value)}
                className="w-full px-4 rounded-2xl border border-[#D1D1D6] font-mono text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="agency-input"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Dispatch Agency
              </label>
              <input
                id="agency-input"
                type="text"
                required
                value={agency}
                onChange={(e) => setAgency(e.target.value)}
                className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="commander-input"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Commander ID
              </label>
              <input
                id="commander-input"
                type="text"
                required
                value={commanderRef}
                onChange={(e) => setCommanderRef(e.target.value)}
                className="w-full px-4 rounded-2xl border border-[#D1D1D6] font-mono text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="subject-input"
                className="block text-sm font-semibold text-[#1C1C1E] mb-2"
              >
                Subject Tag
              </label>
              <input
                id="subject-input"
                type="text"
                required
                value={subjectRef}
                onChange={(e) => setSubjectRef(e.target.value)}
                className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
              />
            </div>
          </div>
        </Card>

        <PrivateByDefaultNotice />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <SecondaryButton onClick={onCancel} icon={<ArrowLeft size={20} />} className="w-full">
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" icon={<ArrowRight size={20} />} className="w-full">
            Next: Location
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};
