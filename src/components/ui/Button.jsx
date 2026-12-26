import { forwardRef } from "react";
import PropTypes from "prop-types";
import { LoaderCircle } from "lucide-react";
import "./ui.css";

/**
 * Reusable, accessible enterprise Button component aligned with Cine-Stream
 * design tokens. Supports four visual variants, three sizes, disabled and
 * loading states, optional icons, and full keyboard accessibility.
 */
const Button = forwardRef(function Button(
  {
    children,
    variant = "primary",
    size = "md",
    disabled = false,
    loading = false,
    loadingText,
    type = "button",
    fullWidth = false,
    leftIcon = null,
    rightIcon = null,
    className = "",
    onClick,
    ...rest
  },
  ref
) {
  const isDisabled = disabled || loading;

  const classes = [
    "ui-btn",
    `ui-btn--${variant}`,
    `ui-btn--${size}`,
    fullWidth ? "ui-btn--full-width" : "",
    loading ? "ui-btn--loading" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleClick = (event) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {loading ? (
        <>
          <LoaderCircle
            className="ui-btn__icon ui-btn__spinner"
            size={size === "sm" ? 14 : size === "lg" ? 18 : 16}
            aria-hidden="true"
          />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        <>
          {leftIcon && (
            <span className="ui-btn__icon" aria-hidden="true">
              {leftIcon}
            </span>
          )}
          <span>{children}</span>
          {rightIcon && (
            <span className="ui-btn__icon" aria-hidden="true">
              {rightIcon}
            </span>
          )}
        </>
      )}
    </button>
  );
});

Button.propTypes = {
  /** Visible button label or content */
  children: PropTypes.node.isRequired,
  /** Visual hierarchy style variant */
  variant: PropTypes.oneOf(["primary", "secondary", "outline", "danger"]),
  /** Control height and padding scale */
  size: PropTypes.oneOf(["sm", "md", "lg"]),
  /** Prevents user interaction and applies disabled styling */
  disabled: PropTypes.bool,
  /** Shows spinner, disables interaction, and marks aria-busy */
  loading: PropTypes.bool,
  /** Optional text displayed while loading */
  loadingText: PropTypes.node,
  /** Native button type attribute */
  type: PropTypes.oneOf(["button", "submit", "reset"]),
  /** Expands button to fill its container width */
  fullWidth: PropTypes.bool,
  /** Optional icon rendered before label */
  leftIcon: PropTypes.node,
  /** Optional icon rendered after label */
  rightIcon: PropTypes.node,
  /** Additional CSS class names */
  className: PropTypes.string,
  /** Click handler invoked when enabled and not loading */
  onClick: PropTypes.func,
};

export default Button;
