import React from 'react';
import { ExternalLink, RotateCcw, Scale, X } from 'lucide-react';

interface PortfolioEmbedBarProps {
  isPreviewOverride: boolean;
  fullScreenUrl: string;
  onResetDemo: () => void;
  onOpenLegal: () => void;
  onExitPreview?: () => void;
}

export const PortfolioEmbedBar: React.FC<PortfolioEmbedBarProps> = ({
  isPreviewOverride,
  fullScreenUrl,
  onResetDemo,
  onOpenLegal,
  onExitPreview,
}) => {
  return (
    <div className="shrink-0 bg-white/95 backdrop-blur-md border-b border-[#D1D1D6] px-3 py-2 flex items-center justify-between gap-2 z-30">
      <div className="min-w-0 flex items-center gap-2">
        <span className="text-sm font-bold text-[#1C1C1E] truncate">
          AberTech SAR Demo
        </span>
        <span className="hidden sm:inline text-xs text-[#636366] whitespace-nowrap">
          · Interactive Portfolio Embed
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onResetDemo}
          className="min-h-[56px] px-3.5 rounded-2xl bg-[#007AFF] hover:bg-[#0062CC] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw size={18} />
          <span>Reset Demo</span>
        </button>

        <button
          type="button"
          onClick={onOpenLegal}
          className="min-h-[56px] px-3.5 rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] border border-[#D1D1D6] text-[#1C1C1E] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Open Legal and Privacy Notice"
        >
          <Scale size={18} className="text-[#007AFF]" />
          <span className="hidden sm:inline">Legal</span>
        </button>

        {isPreviewOverride && onExitPreview ? (
          <button
            type="button"
            onClick={onExitPreview}
            className="min-h-[56px] px-3.5 rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] border border-[#D1D1D6] text-[#1C1C1E] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <X size={18} />
            <span>Exit Preview</span>
          </button>
        ) : (
          <a
            href={fullScreenUrl}
            target="_top"
            rel="noopener noreferrer"
            className="min-h-[56px] px-3.5 rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] border border-[#D1D1D6] text-[#1C1C1E] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            aria-label="Open Full Screen"
          >
            <ExternalLink size={18} className="text-[#007AFF]" />
            <span className="hidden md:inline">Full Screen</span>
          </a>
        )}
      </div>
    </div>
  );
};
