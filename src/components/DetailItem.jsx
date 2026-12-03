/**
 * One labelled value in the details grid.
 * Props: icon (emoji/char), label, value, hint (optional small text under the value)
 */
export default function DetailItem({ icon, label, value, hint }) {
  return (
    <div className="detail">
      <span className="detail__icon" aria-hidden="true">{icon}</span>
      <div className="detail__body">
        <span className="detail__label">{label}</span>
        <span className="detail__value">{value}</span>
        {hint && <span className="detail__hint">{hint}</span>}
      </div>
    </div>
  );
}
