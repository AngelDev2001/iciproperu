'use client';

import * as React from 'react';
import {
  IconDownload,
  IconRefresh,
  IconRotateClockwise,
  IconZoomIn,
  IconZoomOut,
} from '@tabler/icons-react';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string;
  fileName: string;
}

export function FilePreviewModal({ isOpen, onClose, fileUrl, fileName }: FilePreviewModalProps) {
  const [scale, setScale] = React.useState(1);
  const [rotation, setRotation] = React.useState(0);
  const [position, setPosition] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });

  const isPDF = fileName.toLowerCase().endsWith('.pdf');
  const isModified = scale !== 1 || rotation !== 0 || position.x !== 0 || position.y !== 0;

  const resetView = React.useCallback(() => {
    setScale(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  }, []);

  React.useEffect(() => {
    if (!isOpen) resetView();
  }, [isOpen, fileUrl, resetView]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));

  const handleZoomOut = () => {
    setScale((prev) => {
      const next = Math.max(prev - 0.25, 0.5);
      if (next <= 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    link.click();
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (isPDF) return;
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  // Soporte de arrastre con mouse
  const onMouseDown = (e: React.MouseEvent) => {
    if (isPDF || scale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const onMouseUp = () => setIsDragging(false);

  // Soporte de arrastre táctil (tablet/celular)
  const onTouchStart = (e: React.TouchEvent) => {
    if (isPDF || scale <= 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX - position.x, y: touch.clientY - position.y });
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || scale <= 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="h-[88dvh] w-[95vw] max-w-5xl overflow-hidden border-border p-0 shadow-xl sm:h-[90vh] [&>button]:top-3.5 [&>button]:right-3.5 [&>button]:z-50">
        <Card className="flex h-full w-full flex-col gap-0 overflow-hidden rounded-none border-none p-0 shadow-none">
          <CardHeader className="flex flex-col gap-2.5 border-b border-border bg-card px-4 py-3 pr-12 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate text-xs font-semibold text-foreground sm:text-sm">
                {fileName}
              </DialogTitle>
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs">
                Vista Previa de Recurso
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {!isPDF && (
                <div className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/60 p-0.5 sm:mr-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 sm:size-8"
                    onClick={handleZoomOut}
                    disabled={scale <= 0.5}
                    aria-label="Alejar"
                    title="Alejar"
                  >
                    <IconZoomOut className="size-4" stroke={1.75} />
                  </Button>

                  <span className="w-10 text-center font-mono text-[11px] font-medium text-foreground">
                    {Math.round(scale * 100)}%
                  </span>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 sm:size-8"
                    onClick={handleZoomIn}
                    disabled={scale >= 3}
                    aria-label="Acercar"
                    title="Acercar"
                  >
                    <IconZoomIn className="size-4" stroke={1.75} />
                  </Button>

                  <div className="mx-0.5 h-4 w-px bg-border" />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 sm:size-8"
                    onClick={handleRotate}
                    aria-label="Rotar 90 grados"
                    title="Rotar"
                  >
                    <IconRotateClockwise className="size-4" stroke={1.75} />
                  </Button>

                  {isModified && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground hover:text-foreground sm:size-8"
                      onClick={resetView}
                      aria-label="Restablecer vista"
                      title="Restablecer vista"
                    >
                      <IconRefresh className="size-3.5" stroke={1.75} />
                    </Button>
                  )}
                </div>
              )}

              <Button
                type="button"
                variant="default"
                size="sm"
                className="h-8 gap-1.5 px-3 text-xs sm:text-sm"
                onClick={handleDownload}
              >
                <IconDownload className="size-4" stroke={2} />
                <span>Descargar</span>
              </Button>
            </div>
          </CardHeader>

          <CardContent
            className={cn(
              'relative flex flex-1 items-center justify-center overflow-hidden bg-muted/40 p-2 sm:p-4',
              !isPDF && scale > 1 && (isDragging ? 'cursor-grabbing' : 'cursor-grab'),
            )}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onMouseUp}
            onWheel={handleWheel}
            onDoubleClick={() => {
              if (!isPDF) scale > 1 ? resetView() : setScale(2);
            }}
          >
            {isPDF ? (
              <iframe
                src={`${fileUrl}#toolbar=0&navpanes=0`}
                className="h-full w-full rounded-md border border-border bg-card"
                title={fileName}
              />
            ) : (
              <div
                className={cn(
                  'flex items-center justify-center select-none',
                  !isDragging && 'transition-transform duration-150 ease-out',
                )}
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
                }}
              >
                <img
                  src={fileUrl}
                  alt={fileName}
                  className="max-h-[62dvh] max-w-[88vw] rounded-md border border-border bg-card object-contain shadow-lg pointer-events-none sm:max-h-[68vh] sm:max-w-full"
                  draggable={false}
                />
              </div>
            )}
          </CardContent>

          <CardFooter className="justify-center border-t border-border bg-card px-4 py-2.5">
            <p className="text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs">
              {isPDF
                ? 'Documento PDF'
                : scale > 1
                  ? 'Arrastra para mover • Doble clic para restablecer'
                  : 'Doble clic o scroll para acercar'}
            </p>
          </CardFooter>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
