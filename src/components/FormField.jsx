export default function FormField({ id, label, error, children, fullWidth = false }) {
  return (
    <div className={`form-group ${fullWidth ? 'full-width' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      <p className="form-error" id={`${id}-error`}>{error || ''}</p>
    </div>
  );
}