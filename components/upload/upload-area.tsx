"use client";

import { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";
import { cn, formatFileSize } from "@/lib/utils";
import { MAX_FILE_SIZE_BYTES } from "@/types";

const ACCEPT = {
  "application/pdf": [".pdf"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
};

interface UploadAreaProps {
  onFileSelected: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  disabled?: boolean;
}

export function UploadArea({ onFileSelected, selectedFile, onClear, disabled }: UploadAreaProps) {
  const [dragDepth, setDragDepth] = useState(0);

  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      if (rejected.length > 0) {
        const reason = rejected[0].errors[0];
        if (reason?.code === "file-too-large") {
          toast.error("That file is too large", {
            description: `The limit is ${formatFileSize(MAX_FILE_SIZE_BYTES)}.`,
          });
        } else if (reason?.code === "file-invalid-type") {
          toast.error("Unsupported file type", {
            description: "Upload a PDF, PNG, JPEG, or WEBP file.",
          });
        } else {
          toast.error("This file couldn't be added", { description: reason?.message });
        }
        return;
      }
      if (accepted[0]) onFileSelected(accepted[0]);
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: false,
    disabled: disabled || !!selectedFile,
    onDragEnter: () => setDragDepth((d) => d + 1),
    onDragLeave: () => setDragDepth((d) => Math.max(0, d - 1)),
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={cn(
          "glass group relative flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-[var(--radius-glass)] border-2 border-dashed p-8 text-center transition-colors",
          isDragActive || dragDepth > 0
            ? "border-[var(--accent-indigo)] bg-[rgb(94_92_230/0.06)]"
            : "border-[rgb(var(--border-rgb)/0.14)] hover:border-[rgb(var(--border-rgb)/0.24)]",
          (disabled || selectedFile) && "cursor-default"
        )}
      >
        <input {...getInputProps()} aria-label="Upload a document" />

        <AnimatePresence mode="wait">
          {selectedFile ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="flex w-full max-w-sm flex-col items-center gap-4"
            >
              <div className="glass-inset flex h-16 w-16 items-center justify-center rounded-2xl">
                {selectedFile.type === "application/pdf" ? (
                  <FileText className="h-7 w-7 text-[var(--accent-indigo)]" strokeWidth={1.75} />
                ) : (
                  <ImageIcon className="h-7 w-7 text-[var(--accent-teal)]" strokeWidth={1.75} />
                )}
              </div>
              <div className="w-full space-y-0.5">
                <p className="truncate font-medium">{selectedFile.name}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              {!disabled && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onClear();
                  }}
                  className="glass-inset flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                  Choose a different file
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="dropzone"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div
                className={cn(
                  "glass-inset flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-300",
                  isDragActive && "scale-110"
                )}
              >
                <UploadCloud className="h-7 w-7 text-[var(--accent-indigo)]" strokeWidth={1.75} />
              </div>
              <div className="space-y-1.5">
                <p className="font-display text-lg font-medium">
                  {isDragActive ? "Drop it here" : "Drag a file here, or click to browse"}
                </p>
                <p className="text-sm text-muted-foreground">
                  PDF, PNG, JPEG, or WEBP — up to {formatFileSize(MAX_FILE_SIZE_BYTES)}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
