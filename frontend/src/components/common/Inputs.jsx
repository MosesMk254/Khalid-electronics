export function Input({
  type = "text",
  label,
  required = false,
  placeholder,
  value,
  onChange,
  className = "",
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-bold text-gray-900 mb-2">
          {label} {required && <span className="text-[#e52e2e]">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 ${className}`}
        {...props}
      />
    </div>
  );
}

export function Select({
  label,
  required = false,
  value,
  onChange,
  options = [],
  className = "",
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-bold text-gray-900 mb-2">
          {label} {required && <span className="text-[#e52e2e]">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 text-gray-600 ${className}`}
        {...props}
      >
        {options.map((option, index) => (
          <option key={index} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Textarea({
  label,
  required = false,
  placeholder,
  value,
  onChange,
  rows = 4,
  className = "",
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-bold text-gray-900 mb-2">
          {label} {required && <span className="text-[#e52e2e]">*</span>}
        </label>
      )}
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        rows={rows}
        className={`w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 ${className}`}
        {...props}
      />
    </div>
  );
}
