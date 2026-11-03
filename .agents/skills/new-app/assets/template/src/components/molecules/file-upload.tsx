"use client";

import { Button } from "@/components/ui/button";
import Container from "@/components/ui/container";
import { cn } from "@/lib/utils";
import { File, ShieldCheck, Trash2, Upload } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

export interface FileUploadProps {
  value: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  supportLabel?: string;
  className?: string;
  hideSecureNotice?: boolean;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUpload({
  value,
  onChange,
  accept = ".pdf,.png,.jpg,.jpeg",
  supportLabel = "Supports PDF, PNG, JPG",
  className,
  hideSecureNotice = false,
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!value) {
      setProgress(0);
      if (progressRef.current) clearInterval(progressRef.current);
      return;
    }

    setProgress(0);
    progressRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (progressRef.current) clearInterval(progressRef.current);
          return 100;
        }
        const step = prev < 80 ? 10 : prev < 95 ? 3 : 1;
        return Math.min(prev + step, 100);
      });
    }, 50);

    return () => {
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, [value]);

  function pickFile(file: File | null) {
    if (!file) return;
    onChange(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    pickFile(e.dataTransfer.files[0] ?? null);
  }

  function handleRemove(e: React.MouseEvent) {
    e.stopPropagation();
    onChange(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className={cn("space-y-4", className)}>
      {!value ? (
        <Container
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "bg-muted/30 p-6 flex flex-col items-center gap-3.5 cursor-pointer transition-colors select-none",
            isDragging && "bg-primary/10 border-primary"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
          />

          <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
            <Upload size={24} />
          </div>

          <div className="text-center text-muted-foreground space-y-1">
            <p className="text-[15px] font-medium text-foreground">
              Drag and drop your file here
            </p>
            <p className="text-[13px]">or</p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="rounded-lg h-8 text-[13px] px-4"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            Browse Files
          </Button>

          <p className="text-muted-foreground text-[12px]">{supportLabel}</p>
        </Container>
      ) : (
        <Container className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <File size={18} className="text-primary" />
            </span>

            <div className="flex-1 min-w-0">
              <p className="text-foreground text-sm font-semibold truncate leading-tight capitalize">
                {value.name}
              </p>
              <p className="text-muted-foreground text-xs mt-0.5">
                {formatBytes(value.size)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRemove}
              aria-label="Remove file"
              className="text-destructive hover:opacity-80 transition-opacity shrink-0"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-foreground tabular-nums shrink-0 w-10 text-right">
              {Math.round(progress)}%
            </span>
          </div>
        </Container>
      )}

      {!hideSecureNotice && (
        <p className="flex items-center justify-center gap-1.5 text-[12px] font-medium text-muted-foreground">
          <ShieldCheck size={14} className="text-primary" />
          Your document is secure and encrypted.
        </p>
      )}
    </div>
  );
}

export default FileUpload;
