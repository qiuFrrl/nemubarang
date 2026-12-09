import { Link } from 'react-router-dom';

// komponen tombol serbaguna: jadi <Link> kalau ada prop "to", atau <button> biasa
const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  className = '',
  onClick,
  to,
  ...rest
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none cursor-pointer active:scale-[0.98]';

  const variants = {
    primary:
      'bg-blue-600 text-white shadow-sm hover:bg-blue-700 focus:ring-blue-500',
    orange:
      'bg-orange-700 text-white shadow-sm hover:bg-orange-800 focus:ring-orange-600',
    secondary:
      'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-sm focus:ring-gray-400',
    danger:
      'bg-red-600 text-white shadow-sm hover:bg-red-700 focus:ring-red-500',
    outline:
      'border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-300 hover:shadow-md focus:ring-blue-500',
  };

  const combinedClassName = `${baseStyles} ${variants[variant] ?? variants.primary} ${className}`;

  // Polymorphic: render as <Link> when `to` prop is provided
  if (to) {
    return (
      <Link
        to={to}
        className={combinedClassName}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={combinedClassName}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
