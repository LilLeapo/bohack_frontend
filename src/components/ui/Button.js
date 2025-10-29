import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import cn from "../../utils/cn";
const baseStyles = "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-transform duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const variantStyles = {
    primary: "bg-accent-purple text-white hover:bg-purple-dark focus-visible:outline-accent-purple",
    secondary: "bg-bg-surface text-text-body border border-border-main hover:bg-bg-secondary hover:border-accent-purple focus-visible:outline-accent-purple",
    ghost: "bg-transparent text-text-body hover:bg-bg-secondary/70 hover:text-text-head focus-visible:outline-accent-purple"
};
const sizeStyles = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
};
const Button = forwardRef(({ className, variant = "primary", size = "md", isLoading = false, disabled, children, asChild = false, type, ...props }, ref) => {
    const isDisabled = disabled || isLoading;
    const Component = asChild ? Slot : "button";
    return (_jsx(Component, { ref: ref, className: cn(baseStyles, variantStyles[variant], sizeStyles[size], isLoading ? "cursor-wait opacity-80" : "hover:-translate-y-0.5", isDisabled && "pointer-events-none opacity-60", className), disabled: isDisabled, type: type ?? (asChild ? undefined : "button"), ...props, children: children }));
});
Button.displayName = "Button";
export default Button;
