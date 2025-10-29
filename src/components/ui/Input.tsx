import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import cn from "../../utils/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "h-12 w-full rounded-md border border-border-main px-4 text-sm text-text-body shadow-none transition focus:border-accent-purple focus:outline-none focus:ring-0",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export default Input;
