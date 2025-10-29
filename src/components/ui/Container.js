import { jsx as _jsx } from "react/jsx-runtime";
import cn from "../../utils/cn";
const sizes = {
    default: "max-w-container",
    wide: "max-w-container-lg",
    narrow: "max-w-prose"
};
const Container = ({ children, className, size = "default" }) => {
    return (_jsx("div", { className: cn("mx-auto w-full px-6 sm:px-10 lg:px-12", sizes[size], className), children: children }));
};
export default Container;
