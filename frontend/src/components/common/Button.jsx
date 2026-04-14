import { Link } from "react-router-dom";

export default function Button({
  children,
  variant = "dark",
  to,
  onClick,
  className = "",
  icon = null,
  ...props
}) {
  const baseStyle =
    "inline-flex items-center justify-center font-medium transition-colors duration-300 rounded-sm";

  const variants = {
    dark: "bg-gray-900 text-white hover:bg-accent-500",
    primary: "bg-accent-500 text-white hover:bg-gray-900",
    outline:
      "border-2 border-accent-500 text-accent-500 hover:bg-accent-500 hover:text-white",
  };

  const combinedClassName = `${baseStyle} ${variants[variant]} px-8 py-3.5 text-sm ${className}`;

  if (to) {
    return (
      <Link to={to} className={combinedClassName} {...props}>
        {children}
        {icon && <span className="ml-2">{icon}</span>}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={combinedClassName} {...props}>
      {children}
      {icon && <span className="ml-2">{icon}</span>}
    </button>
  );
}
