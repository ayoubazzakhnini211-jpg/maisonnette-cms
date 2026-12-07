export default function QtyStepper({ value, onChange, min = 0 }) {
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Diminuer">−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(20, value + 1))} aria-label="Augmenter">+</button>
    </div>
  );
}
