/**
 * Today / Week / Month / Year tabs. Per the brief these are UI-only — live
 * data is "Today". The other tabs are disabled-looking but selectable so the
 * layout matches the reference without implying data we don't have.
 */
const TABS = ['Today', 'Week', 'Month', 'Year'];

export default function TimeTabs({ active = 'Today', onChange }) {
  return (
    <div className="inline-flex rounded-lg bg-surface p-1">
      {TABS.map((tab) => {
        const isActive = tab === active;
        return (
          <button
            key={tab}
            onClick={() => onChange?.(tab)}
            className={`rounded-md px-3 py-1 text-xs font-medium transition ${
              isActive ? 'bg-brand-dark text-white' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
