import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import cn from "../../utils/cn";
const Input = forwardRef(({ className, type = "text", ...props }, ref) => {
    return (_jsx("input", { ref: ref, type: type, className: cn("h-12 w-full rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body placeholder:text-text-muted shadow-none transition focus:border-accent-purple focus:outline-none focus:ring-0", className), ...props }));
});
Input.displayName = "Input";
export default Input;
