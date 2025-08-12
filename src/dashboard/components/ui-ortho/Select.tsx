// import React, { forwardRef } from 'react';

// // Classe utilitaire (si pas déjà partagée globalement)
// export function cn(...classes: (string | undefined | null | false)[]): string {
//   return classes.filter(Boolean).join(' ');
// }

// interface SelectOption {
//   value: string;
//   label: string;
// }

// interface SelectProps
//   extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
//   label?: React.ReactNode;
//   options: SelectOption[];
//   placeholder?: string;
//   helperText?: string;
//   error?: string;
//   fullWidth?: boolean;
//   required?: boolean;
//   className?: string;
//   onChange?: (value: string) => void;
// }

// export const Select = forwardRef<HTMLSelectElement, SelectProps>(
//   (
//     {
//       label,
//       options,
//       //placeholder = 'Sélectionner...',
//       placeholder = '',
//       helperText,
//       error,
//       fullWidth = false,
//       required = false,
//       className = '',
//       onChange,
//       id,
//       name,
//       ...props
//     },
//     ref
//   ) => {
//     const hasError = !!error;
//     const selectId = id || name;

//     const selectClass = cn(
//       'block rounded-md border shadow-sm sm:text-sm px-3 py-2',
//       fullWidth && '',
//       hasError
//         ? 'border-red-300 text-red-900 focus:border-red-500 focus:ring-red-500'
//         : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
//       'placeholder-gray-400 focus:outline-none',
//       'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
//       className
//     );

//     const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//       onChange?.(e.target.value);
//     };

//     return (
//       <div className={cn(fullWidth && '')}>
//         {label && (
//           <label
//             htmlFor={selectId}
//             className="block text-sm font-medium text-gray-700 mb-1"
//           >
//             {label} {required && <span className="text-red-500">*</span>}
//           </label>
//         )}
//         <select
//           ref={ref}
//           id={selectId}
//           name={name}
//           className={selectClass}
//           required={required}
//           aria-invalid={hasError}
//           aria-describedby={
//             helperText || error ? `${selectId}-description` : undefined
//           }
//           onChange={handleChange}
//           {...props}
//         >
//           {placeholder && <option value="">{placeholder}</option>}
//           {options.map((option) => (
//             <option key={option.value} value={option.value}>
//               {option.label}
//             </option>
//           ))}
//         </select>
//         {(helperText || error) && (
//           <p
//             id={`${selectId}-description`}
//             className={cn(
//               'mt-1 text-sm',
//               hasError ? 'text-red-600' : 'text-gray-500'
//             )}
//           >
//             {error || helperText}
//           </p>
//         )}
//       </div>
//     );
//   }
// );

// Select.displayName = 'Select';

import React, { forwardRef } from 'react';
import ReactSelect, { StylesConfig } from 'react-select';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: React.ReactNode;
  options: SelectOption[];
  placeholder?: string;
  helperText?: string;
  error?: string;
  fullWidth?: boolean;
  required?: boolean;
  className?: string;
  onChange?: (value: string) => void;
  value?: string;
  name?: string;
  isDisabled?: boolean;
}

// Styles personnalisés pour react-select (peut être adapté selon design)
const customStyles: StylesConfig<SelectOption, false> = {
  control: (provided, state) => ({
    ...provided,
    borderColor: state.isFocused
      ? state.selectProps.menuIsOpen
        ? '#3b82f6' // bleu quand focus (tailwind blue-500)
        : provided.borderColor
      : state.selectProps.error
      ? '#f87171' // rouge si erreur (tailwind red-400)
      : provided.borderColor,
    boxShadow: state.isFocused ? '0 0 0 1px #3b82f6' : provided.boxShadow,
    '&:hover': {
      borderColor: state.isFocused ? '#3b82f6' : provided.borderColor,
    },
    minHeight: '38px',
  }),
  menu: (provided) => ({
    ...provided,
    zIndex: 9999, // au-dessus des autres éléments si besoin
  }),
};

export const Select = forwardRef<any, SelectProps>(({
  label,
  options,
  placeholder = '',
  helperText,
  error,
  fullWidth = false,
  required = false,
  className = '',
  onChange,
  value,
  name,
  isDisabled = false,
}, ref) => {

  // Trouver l'option sélectionnée d'après la valeur
  const selectedOption = options.find((opt) => opt.value === value) || null;

  const handleChange = (selected: SelectOption | null) => {
    onChange?.(selected ? selected.value : '');
  };

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <ReactSelect
        ref={ref}
        options={options}
        value={selectedOption}
        onChange={handleChange}
        placeholder={placeholder}
        isDisabled={isDisabled}
        styles={customStyles}
        name={name}
        menuPortalTarget={document.body} // Pour éviter certains problèmes de z-index (optionnel)
        menuPosition="fixed" // Pour éviter décalage (optionnel)
        classNamePrefix="react-select"
        error={!!error}
      />
      {(helperText || error) && (
        <p className={`mt-1 text-sm ${error ? 'text-red-600' : 'text-gray-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
