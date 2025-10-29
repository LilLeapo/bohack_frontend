import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import cn from "../../utils/cn";
const Textarea = forwardRef(({ className, ...props }, ref) => {
    return (_jsx("textarea", { ref: ref, className: cn("w-full rounded-md border border-border-main bg-bg-surface px-4 py-3 text-sm text-text-body placeholder:text-text-muted transition focus:border-accent-purple focus:outline-none focus:ring-0", className), ...props }));
});
Textarea.displayName = "Textarea";
export default Textarea;
