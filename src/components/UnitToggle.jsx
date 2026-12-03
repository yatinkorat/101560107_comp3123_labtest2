/**
 * °C / °F switch. The API returns Kelvin, so changing the unit only
 * re-renders — no new request is made.
 * Props: unit ('C' | 'F'), onChange(unit)
 */
export default function UnitToggle({ unit, onChange }) {
  return (
    <div className="units" role="group" aria-label="Temperature unit">
      {['C', 'F'].map((u) => (
        <button
          key={u}
          type="button"
          className={`units__btn${unit === u ? ' units__btn--active' : ''}`}
          aria-pressed={unit === u}
          onClick={() => onChange(u)}
        >
          °{u}
        </button>
      ))}
    </div>
  );
}
