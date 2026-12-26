import { forwardRef, useId, useState } from "react";
import PropTypes from "prop-types";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import "./ui.css";

/**
 * Reusable, accessible form Input component supporting labels, required
 * indicators, helper text, validation errors, disabled state, size variants,
 * and password visibility toggling.
 */
const Input = forwardRef(function Input(
  {
    id,
    name,
    label,
    type = "text",
    value,
    defaultValue,
    placeholder = "",
    helperText,
    error,
    required = false,
    disabled = false,
    size = "md",
    className = "",
    inputClassName = "",
    onChange,
    onFocus,
    onBlur,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;

  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;
  const hasError = Boolean(error);

  const describedBy = hasError ? errorId : helperText ? helperId : "";

  const groupClasses = ["ui-input-group", className].filter(Boolean).join(" ");

  const wrapperClasses = [
    "ui-input-wrapper",
    `ui-input-wrapper--${size}`,
    hasError ? "ui-input-wrapper--error" : "",
    disabled ? "ui-input-wrapper--disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const inputClasses = ["ui-input", inputClassName].filter(Boolean).join(" ");

  return (
    <div className={groupClasses}>
      {label && (
        <label htmlFor={inputId} className="ui-input-label">
          <span>{label}</span>
          {required && (
            <span className="ui-input-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className={wrapperClasses}>
        <input
          ref={ref}
          id={inputId}
          name={name}
          type={resolvedType}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy || undefined}
          className={inputClasses}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            className="ui-input-toggle"
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {hasError ? (
        <span id={errorId} className="ui-input-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </span>
      ) : (
        helperText && (
          <span id={helperId} className="ui-input-helper">
            {helperText}
          </span>
        )
      )}
    </div>
  );
});

Input.propTypes = {
  /** Custom DOM id for associating the label and messages */
  id: PropTypes.string,
  /** Native input name attribute */
  name: PropTypes.string,
  /** Visible text label linked to the input */
  label: PropTypes.string,
  /** HTML input type (enables visibility toggle when set to "password") */
  type: PropTypes.oneOf([
    "text",
    "email",
    "password",
    "number",
    "search",
    "tel",
    "url",
  ]),
  /** Controlled value */
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  /** Uncontrolled initial value */
  defaultValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  /** Placeholder text displayed when empty */
  placeholder: PropTypes.string,
  /** Supplemental hint text shown beneath the input */
  helperText: PropTypes.string,
  /** Validation error message; activates error styling and role="alert" */
  error: PropTypes.string,
  /** Marks input as required and displays an asterisk indicator */
  required: PropTypes.bool,
  /** Disables user input and password toggle */
  disabled: PropTypes.bool,
  /** Control height and padding scale */
  size: PropTypes.oneOf(["sm", "md", "lg"]),
  /** Additional CSS class on wrapper group */
  className: PropTypes.string,
  /** Additional CSS class on native input */
  inputClassName: PropTypes.string,
  /** Change event handler */
  onChange: PropTypes.func,
  /** Focus event handler */
  onFocus: PropTypes.func,
  /** Blur event handler */
  onBlur: PropTypes.func,
};

export default Input;
