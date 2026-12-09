import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// komponen input form standar, sudah ada tombol intip password dan pesan error
const Input = ({
  label,
  id,
  type = 'text',
  error,
  register,
  showPasswordToggle = false,
  className = '',
  ...rest
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordType = type === 'password' || showPasswordToggle;
  const computedType = isPasswordType ? (showPassword ? 'text' : 'password') : type;
  const errorId = id ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-gray-700">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type={computedType}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-base sm:text-sm shadow-sm transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:border-transparent ${
            isPasswordType ? 'pr-11' : ''
          } ${
            error
              ? 'border-red-400 focus:ring-red-500/40 bg-red-50/50'
              : 'border-gray-200 focus:ring-blue-500/40 hover:border-gray-300'
          } ${className}`}
          {...(register ?? {})}
          {...rest}
        />
        {isPasswordType && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 focus:outline-none focus:text-blue-600"
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      <div
        className="grid transition-[grid-template-rows] duration-200 ease-out"
        style={{ gridTemplateRows: error ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          {error && (
            <p
              id={errorId}
              role="alert"
              className="text-xs font-medium text-red-500 flex items-center gap-1 pt-0.5"
            >
              <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Input;
