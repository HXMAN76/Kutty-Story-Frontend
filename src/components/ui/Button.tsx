import { motion } from 'framer-motion';
import { forwardRef } from 'react';

interface ButtonProps {
  variant?: 'default' | 'outline' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  // Allow both sync and async onClick handlers
  onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = 'default', size = 'default', isLoading = false, className = '', onClick, disabled, type = 'button', ...props }, ref) => {
    const sizeClass = size === 'default' ? 'btn--default' : `btn--${size}`;
    const classes = `btn btn--variant-${variant} ${sizeClass}${isLoading ? ' btn--loading' : ''} ${className}`.trim();

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || isLoading) return;
      // Wrap async onClick so any rejection doesn't escape to React's error handler
      const result = onClick?.(e);
      if (result instanceof Promise) {
        result.catch((err) => {
          console.error('[Button] unhandled onClick error:', err);
        });
      }
    };

    return (
      <motion.button
        ref={ref}
        type={type}
        className={classes}
        whileTap={disabled ? undefined : { scale: 0.975 }}
        onClick={handleClick}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <span className="btn-spinner" />}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';