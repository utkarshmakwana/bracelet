import { Ruler, X } from 'lucide-react';

interface SizingGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const SIZE_ROWS = [
  { size: 'Small (S)', wristCm: '14.5 – 15.5 cm', wristIn: '5.7" – 6.1"', fitNote: 'Slim wrist or snug cuff fit' },
  { size: 'Medium (M)', wristCm: '16.0 – 17.5 cm', wristIn: '6.3" – 6.9"', fitNote: 'Standard average wrist fit' },
  { size: 'Large (L)', wristCm: '18.0 – 19.5 cm', wristIn: '7.1" – 7.7"', fitNote: 'Broader wrist or relaxed drape' },
  { size: 'Extra Large (XL)', wristCm: '20.0 – 21.5 cm', wristIn: '7.9" – 8.5"', fitNote: 'Extended chain and leather fit' },
];

export function SizingGuideModal({ open, onClose }: SizingGuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sizing-guide-title"
    >
      <div className="bg-white border border-neutral-200 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-neutral-700" />
            <h2 id="sizing-guide-title" className="font-display text-2xl font-semibold text-neutral-900">
              Bracelet Size Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-2 text-neutral-500 hover:text-neutral-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-neutral-50 border border-neutral-200 p-4">
            <h3 className="text-sm font-semibold text-neutral-900 mb-2">
              How to Measure Your Wrist
            </h3>
            <ol className="text-sm text-neutral-600 space-y-1.5 list-decimal list-inside">
              <li>Wrap a flexible tape measure (or strip of paper) snugly just above your wrist bone.</li>
              <li>Keep your palm open and relaxed while reading the measurement.</li>
              <li>Match your exact wrist measurement to the chart below. Clasp slack is already built in.</li>
            </ol>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-neutral-300 text-xs uppercase tracking-wider text-neutral-500">
                  <th className="py-2.5 pr-4 font-semibold">Size</th>
                  <th className="py-2.5 pr-4 font-semibold">Wrist (cm)</th>
                  <th className="py-2.5 pr-4 font-semibold">Wrist (in)</th>
                  <th className="py-2.5 font-semibold">Fit Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 tabular-nums">
                {SIZE_ROWS.map((row) => (
                  <tr key={row.size}>
                    <td className="py-3 pr-4 font-medium text-neutral-900">{row.size}</td>
                    <td className="py-3 pr-4 text-neutral-600 font-mono text-xs">{row.wristCm}</td>
                    <td className="py-3 pr-4 text-neutral-600 font-mono text-xs">{row.wristIn}</td>
                    <td className="py-3 text-neutral-600">{row.fitNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-neutral-200 text-xs text-neutral-500">
            <span>Between sizes? Pick smaller for open cuffs, larger for rigid bangles.</span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-neutral-900 text-white font-medium hover:bg-neutral-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
