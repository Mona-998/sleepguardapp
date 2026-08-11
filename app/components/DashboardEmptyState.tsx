import { AlertCircle, Pencil, Wifi } from "lucide-react";

const Y_TICKS = [25, 20, 15, 10, 5];
const X_TICKS = ["10PM", "12AM", "2AM", "4AM", "6AM"];

export default function DashboardEmptyState({
  serial,
  pairedAt,
}: {
  serial: string;
  pairedAt: Date;
}) {
  return (
    <div>
      {/* Status banner — mirrors the "signal loss" style banner but with
          copy that actually fits a brand-new, never-yet-used device */}
      <div className="bg-gray-100 px-5 py-6 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 mb-1">
          <AlertCircle size={16} className="text-gray-500" />
          <span className="text-sm font-bold tracking-wide text-gray-700">
            AWAITING FIRST NIGHT
          </span>
        </div>
        <p className="text-xs text-gray-500 max-w-[240px] mt-1">
          Your device is paired and ready. Wear it tonight and your breathing
          data will appear here in the morning.
        </p>
      </div>

      {/* Chart frame — real axis + target range, but no data line since
          there are no readings yet. This is intentional: showing a fake
          line here would be misleading right after pairing. */}
      <div className="px-5 pt-6">
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
          <span className="w-2 h-2 rounded-full bg-brand-navy" /> mg... breaths/min
        </div>

        <div className="relative h-64 flex">
          {/* Y axis labels */}
          <div className="flex flex-col justify-between text-[10px] text-gray-400 pr-2 pb-5">
            {Y_TICKS.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          {/* Plot area */}
          <div className="relative flex-1 border-l border-gray-200">
            {/* Horizontal grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pb-5">
              {Y_TICKS.map((t) => (
                <div key={t} className="border-t border-gray-100 w-full" />
              ))}
            </div>

            {/* Target range band (15-20 breaths/min), same visual language
                as the reference — shaded band + dashed target line, no
                actual patient line drawn through it */}
            <div
              className="absolute left-0 right-0 bg-green-50 border-t border-b border-dashed border-brand-yellow"
              style={{ top: "20%", height: "20%" }}
            />

            {/* X axis labels */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-between text-[10px] text-gray-400 translate-y-5">
              {X_TICKS.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        <button className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-500 text-sm py-3 rounded-xl mt-8 mb-6">
          <Pencil size={14} /> Add a note about tonight
        </button>
      </div>

      {/* Device status strip */}
      <div className="flex items-center justify-center gap-2 bg-brand-navy text-white text-xs font-medium py-3">
        <Wifi size={14} className="text-brand-yellow" />
        <span>
          {serial} connected · paired{" "}
          {pairedAt.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </span>
      </div>
    </div>
  );
}
