const Field = ({ label, name, required = false, ...inputProps }) => (
  <>
    <label htmlFor={name} className="form-label">
      {label}
      {required && <span className="text-danger"> *</span>}
    </label>
    <input id={name} name={name} className="form-control" {...inputProps} />
  </>
);

export default Field;