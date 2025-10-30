import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useState } from "react";
import { Upload, X, CheckCircle } from "lucide-react";
const FileUpload = ({ onFileSelect, onFileRemove, accept = ".pdf,.doc,.docx", maxSize = 10, uploadedFileName, isUploading = false, error, }) => {
    const [isDragging, setIsDragging] = useState(false);
    const validateFile = (file) => {
        // Check file size
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > maxSize) {
            return `文件大小不能超过 ${maxSize}MB`;
        }
        // Check file type
        const acceptedTypes = accept.split(",").map((type) => type.trim());
        const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
        if (!acceptedTypes.includes(fileExtension)) {
            return `只支持 ${accept} 格式的文件`;
        }
        return null;
    };
    const handleFile = (file) => {
        const validationError = validateFile(file);
        if (validationError) {
            alert(validationError);
            return;
        }
        onFileSelect(file);
    };
    const handleDragEnter = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);
    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);
    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);
    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    }, [onFileSelect]);
    const handleFileInput = (e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    };
    return (_jsxs("div", { className: "w-full", children: [!uploadedFileName ? (_jsxs("div", { onDragEnter: handleDragEnter, onDragOver: handleDragOver, onDragLeave: handleDragLeave, onDrop: handleDrop, className: `relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 transition-colors ${isDragging
                    ? "border-accent-purple bg-accent-purple/10"
                    : "border-border-primary bg-bg-surface hover:border-accent-purple/50"}`, children: [_jsx("input", { type: "file", accept: accept, onChange: handleFileInput, className: "absolute inset-0 h-full w-full cursor-pointer opacity-0", disabled: isUploading }), _jsx(Upload, { className: `mb-3 h-10 w-10 ${isDragging ? "text-accent-purple" : "text-text-muted"}` }), _jsx("p", { className: "mb-1 text-sm font-medium text-text-body", children: isUploading ? "上传中..." : "点击上传或拖拽文件到此处" }), _jsxs("p", { className: "text-xs text-text-muted", children: ["\u652F\u6301 ", accept, " \u683C\u5F0F\uFF0C\u6700\u5927 ", maxSize, "MB"] })] })) : (_jsxs("div", { className: "flex items-center justify-between rounded-lg border border-border-primary bg-bg-surface px-4 py-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-lg bg-success-green/10", children: _jsx(CheckCircle, { className: "h-5 w-5 text-success-green" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-text-body", children: uploadedFileName }), _jsx("p", { className: "text-xs text-text-muted", children: "\u4E0A\u4F20\u6210\u529F" })] })] }), _jsx("button", { type: "button", onClick: onFileRemove, className: "flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-primary hover:text-error-red", disabled: isUploading, children: _jsx(X, { className: "h-5 w-5" }) })] })), error && _jsx("p", { className: "mt-2 text-sm text-error-red", children: error })] }));
};
export default FileUpload;
