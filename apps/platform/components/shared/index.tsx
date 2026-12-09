'use client';

import * as React from 'react';
import {
  IconCircleCheck,
  IconFile,
  IconFileSpreadsheet,
  IconFileTypeDoc,
  IconFileTypePdf,
  IconMaximize,
  IconPhoto,
  IconUpload,
  IconX,
} from '@tabler/icons-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { FilePreviewModal } from './FilePreviewModal';

const getFileKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const parseMaxSizeToBytes = (maxSize: string): number | null => {
  const match = maxSize.trim().match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i);
  if (!match) return null;
  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  const multipliers: Record<string, number> = {
    B: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
  };
  return value * (multipliers[unit] || 1);
};

const isFileAccepted = (file: File, accept: string): boolean => {
  if (!accept || accept === '*') return true;
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith('.')) return fileName.endsWith(rule);
    if (rule.endsWith('/*')) return fileType.startsWith(rule.replace('/*', '/'));
    return fileType === rule;
  });
};

const getFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  const iconClass = 'size-5 sm:size-6 shrink-0';

  switch (ext) {
    case 'pdf':
      return <IconFileTypePdf className={cn(iconClass, 'text-destructive')} stroke={1.75} />;
    case 'xlsx':
    case 'xls':
    case 'csv':
      return <IconFileSpreadsheet className={cn(iconClass, 'text-success')} stroke={1.75} />;
    case 'doc':
    case 'docx':
      return <IconFileTypeDoc className={cn(iconClass, 'text-info')} stroke={1.75} />;
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'webp':
    case 'gif':
      return <IconPhoto className={cn(iconClass, 'text-primary')} stroke={1.75} />;
    default:
      return <IconFile className={cn(iconClass, 'text-muted-foreground')} stroke={1.75} />;
  }
};

interface FileUploadProps {
  value?: File[] | null;
  onChange: (files: File[] | null) => void;
  accept?: string;
  maxSize?: string;
  multiple?: boolean;
  label?: string;
  title?: string;
  error?: string;
}

export function FileUpload({
  value = [],
  onChange,
  accept = 'image/*, .pdf, .xlsx, .docx',
  maxSize = '50 MB',
  multiple = false,
  label,
  title = 'Haz clic o arrastra archivos para subir',
  error,
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const intervalsRef = React.useRef<Record<string, ReturnType<typeof setInterval>>>({});
  const previewsRef = React.useRef<Record<string, string>>({});

  const [isDragging, setIsDragging] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);
  const [previews, setPreviews] = React.useState<Record<string, string>>({});
  const [uploadingStatus, setUploadingStatus] = React.useState<Record<string, number>>({});

  const [previewModal, setPreviewModal] = React.useState<{
    isOpen: boolean;
    url: string;
    name: string;
  }>({
    isOpen: false,
    url: '',
    name: '',
  });

  const currentFiles = React.useMemo(
    () => (Array.isArray(value) ? value.filter((f): f is File => f instanceof File) : []),
    [value],
  );

  const startSimulatedUpload = React.useCallback((key: string) => {
    if (intervalsRef.current[key]) return;

    let progress = 0;
    intervalsRef.current[key] = setInterval(() => {
      progress += Math.random() * 35 + 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(intervalsRef.current[key]);
        delete intervalsRef.current[key];
      }
      setUploadingStatus((prev) => ({ ...prev, [key]: progress }));
    }, 140);
  }, []);

  React.useEffect(() => {
    const activeKeys = new Set(currentFiles.map(getFileKey));
    const nextPreviews = { ...previewsRef.current };
    let changed = false;

    // Generar previews y progreso para archivos nuevos
    currentFiles.forEach((file) => {
      const key = getFileKey(file);
      const isImage = file.type.startsWith('image/');
      const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

      if ((isImage || isPDF) && !nextPreviews[key]) {
        nextPreviews[key] = URL.createObjectURL(file);
        changed = true;
      }

      if (uploadingStatus[key] === undefined && !intervalsRef.current[key]) {
        setUploadingStatus((prev) => ({ ...prev, [key]: 0 }));
        startSimulatedUpload(key);
      }
    });

    // Liberar memoria de archivos eliminados
    Object.keys(nextPreviews).forEach((key) => {
      if (!activeKeys.has(key)) {
        URL.revokeObjectURL(nextPreviews[key]);
        delete nextPreviews[key];
        changed = true;
      }
    });

    if (changed) {
      previewsRef.current = nextPreviews;
      setPreviews(nextPreviews);
    }
  }, [currentFiles, startSimulatedUpload, uploadingStatus]);

  // Limpieza global al desmontar el componente
  React.useEffect(() => {
    return () => {
      Object.values(intervalsRef.current).forEach(clearInterval);
      Object.values(previewsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleFiles = (incomingFiles: FileList | null) => {
    if (!incomingFiles || incomingFiles.length === 0) return;
    setLocalError(null);

    const maxBytes = parseMaxSizeToBytes(maxSize);
    const validFiles: File[] = [];

    for (const file of Array.from(incomingFiles)) {
      if (!isFileAccepted(file, accept)) {
        setLocalError(`Formato no permitido: ${file.name}`);
        continue;
      }
      if (maxBytes && file.size > maxBytes) {
        setLocalError(`"${file.name}" supera el límite de ${maxSize}`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    if (multiple) {
      const existingKeys = new Set(currentFiles.map(getFileKey));
      const deduplicated = validFiles.filter((f) => !existingKeys.has(getFileKey(f)));
      onChange([...currentFiles, ...deduplicated]);
    } else {
      onChange([validFiles[0]]);
    }
  };

  const removeFile = (e: React.MouseEvent, index: number, key: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (intervalsRef.current[key]) {
      clearInterval(intervalsRef.current[key]);
      delete intervalsRef.current[key];
    }

    setUploadingStatus((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

    const updated = currentFiles.filter((_, i) => i !== index);
    onChange(updated.length > 0 ? updated : null);
    setLocalError(null);
  };

  const displayError = error || localError;

  return (
    <div className="w-full min-w-0 space-y-2.5">
      {label && (
        <Label
          className={cn(
            'ml-0.5 text-xs font-medium transition-colors sm:text-sm',
            displayError ? 'text-destructive' : 'text-foreground',
          )}
        >
          {label}
        </Label>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          'group relative flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed bg-background px-4 py-6 transition-all duration-200 sm:px-6 sm:py-8',
          isDragging
            ? 'scale-[0.99] border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-muted/30',
          displayError && 'border-destructive/60 bg-destructive/5',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          className="absolute inset-0 z-20 cursor-pointer opacity-0"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
          accept={accept}
          aria-label={label || title}
        />

        <div
          className={cn(
            'mb-3 rounded-full p-2.5 transition-colors duration-200 sm:p-3',
            displayError ? 'bg-destructive/10' : 'bg-secondary group-hover:bg-primary/10',
          )}
        >
          <IconUpload
            className={cn(
              'size-5 transition-colors sm:size-6',
              displayError
                ? 'text-destructive'
                : 'text-secondary-foreground group-hover:text-primary',
            )}
            stroke={1.75}
          />
        </div>

        <div className="space-y-1 text-center">
          <p className="line-clamp-2 text-xs font-medium text-foreground sm:text-sm">{title}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:text-xs">
            {accept.replace(/\./g, '')} • MÁX {maxSize}
          </p>
        </div>
      </div>

      {displayError && (
        <p className="ml-0.5 text-xs font-medium text-destructive animate-in fade-in slide-in-from-left-1">
          {displayError}
        </p>
      )}

      {currentFiles.length > 0 && (
        <div className="max-h-72 w-full space-y-2 overflow-y-auto pr-0.5">
          {currentFiles.map((file, index) => {
            const key = getFileKey(file);
            const isImage = file.type.startsWith('image/');
            const isPDF =
              file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
            const progress = uploadingStatus[key] ?? 100;
            const isDone = progress >= 100;
            const canPreview = (isImage || isPDF) && isDone && Boolean(previews[key]);

            return (
              <div
                key={key}
                className="flex w-full items-center gap-2.5 rounded-lg border border-border bg-card p-2 transition-colors sm:gap-3 sm:p-2.5"
              >
                {/* Miniatura interactiva para vista previa */}
                <button
                  type="button"
                  disabled={!canPreview}
                  onClick={() => {
                    if (canPreview && previews[key]) {
                      setPreviewModal({
                        isOpen: true,
                        url: previews[key],
                        name: file.name,
                      });
                    }
                  }}
                  aria-label={canPreview ? `Previsualizar ${file.name}` : file.name}
                  className={cn(
                    'relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted sm:size-11',
                    canPreview ? 'group/preview cursor-pointer' : 'cursor-default',
                  )}
                >
                  {isImage && previews[key] ? (
                    <>
                      <img
                        src={previews[key]}
                        alt={file.name}
                        className="size-full object-cover transition-transform duration-200 group-hover/preview:scale-105"
                      />
                      {canPreview && (
                        <div className="absolute inset-0 flex items-center justify-center bg-foreground/40 opacity-0 transition-opacity group-hover/preview:opacity-100">
                          <IconMaximize className="size-4 text-background" stroke={2} />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="relative flex size-full items-center justify-center">
                      {getFileIcon(file.name)}
                      {canPreview && (
                        <div className="absolute inset-0 flex items-center justify-center bg-foreground/15 opacity-0 transition-opacity group-hover/preview:opacity-100">
                          <IconMaximize className="size-4 text-primary" stroke={2} />
                        </div>
                      )}
                    </div>
                  )}
                </button>

                {/* Información y progreso */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium leading-none text-foreground sm:text-sm">
                      {file.name}
                    </p>
                    <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-secondary-foreground">
                      {formatFileSize(file.size)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-200',
                          isDone ? 'bg-success' : 'bg-primary',
                        )}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    {isDone ? (
                      <IconCircleCheck className="size-4 shrink-0 text-success" stroke={2} />
                    ) : (
                      <span className="w-8 text-right font-mono text-[10px] text-muted-foreground">
                        {Math.round(progress)}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Eliminar archivo */}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="z-30 size-8 shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  onClick={(e) => removeFile(e, index, key)}
                  aria-label={`Eliminar ${file.name}`}
                  title="Eliminar archivo"
                >
                  <IconX className="size-4" stroke={1.75} />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <FilePreviewModal
        isOpen={previewModal.isOpen}
        onClose={() => setPreviewModal((prev) => ({ ...prev, isOpen: false }))}
        fileUrl={previewModal.url}
        fileName={previewModal.name}
      />
    </div>
  );
}
