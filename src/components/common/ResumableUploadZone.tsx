import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, X, Pause, Play, Loader2, CheckCircle2, AlertCircle, Image as ImageIcon, Video } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResumableUpload, type UploadState } from '@/hooks/useResumableUpload';

interface ResumableUploadZoneProps {
  bucket?: string;
  storagePath: string;
  accept?: string;
  label?: string;
  hint?: string;
  maxSizeGB?: number;
  previewUrl?: string | null;
  onComplete: (publicUrl: string) => void;
  onRemove?: () => void;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 ** 3)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 ** 2)).toFixed(0)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

export function ResumableUploadZone({
  bucket = 'media-uploads',
  storagePath,
  accept = 'image/*,video/*',
  label = 'Arraste ou clique para enviar',
  hint = 'Suporte a arquivos grandes com upload resumível',
  maxSizeGB = 50,
  previewUrl,
  onComplete,
  onRemove,
  className,
}: ResumableUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const { state, upload, pause, resume, cancel, reset } = useResumableUpload({
    bucket,
    onComplete,
  });

  const currentPreview = state.localPreview || (state.status === 'done' ? state.publicUrl : previewUrl);
  const isImage = currentPreview && !currentPreview.match(/\.(mp4|webm|mov|avi|mkv)/i);

  const handleFile = async (file: File) => {
    const maxBytes = maxSizeGB * 1024 ** 3;
    if (file.size > maxBytes) {
      return;
    }
    setFileName(file.name);
    
    // Build path with file extension
    const ext = file.name.split('.').pop() || 'bin';
    const fullPath = `${storagePath}.${ext}`;
    
    await upload(file, fullPath);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  // Show existing preview with hover overlay
  if (currentPreview && state.status !== 'uploading' && state.status !== 'paused') {
    return (
      <div className={cn('relative rounded-xl overflow-hidden border border-border/40 group', className)}>
        {isImage ? (
          <img src={currentPreview} alt="" className="w-full h-44 object-cover" />
        ) : (
          <video src={currentPreview} className="w-full h-44 object-cover" muted autoPlay loop playsInline />
        )}
        {state.status === 'done' && (
          <div className="absolute top-2 right-2">
            <CheckCircle2 className="h-5 w-5 text-green-500 drop-shadow" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleInputChange} />
          <Button size="sm" variant="secondary" onClick={() => { reset(); inputRef.current?.click(); }}>
            <Upload className="h-4 w-4 mr-1" />Trocar
          </Button>
          {onRemove && (
            <Button size="sm" variant="destructive" onClick={() => { reset(); onRemove(); }}>
              <X className="h-4 w-4 mr-1" />Remover
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Upload in progress
  if (state.status === 'uploading' || state.status === 'paused') {
    return (
      <div className={cn('rounded-xl border border-border/40 p-4 space-y-3', className)}>
        <div className="flex items-center gap-3">
          {state.localPreview ? (
            isImage ? (
              <img src={state.localPreview} alt="" className="h-12 w-12 rounded-lg object-cover" />
            ) : (
              <video src={state.localPreview} className="h-12 w-12 rounded-lg object-cover" muted />
            )
          ) : (
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Video className="h-5 w-5 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{fileName || 'Enviando...'}</p>
            <p className="text-xs text-muted-foreground">
              {state.status === 'paused' ? 'Pausado' : `${state.progress}% enviado`}
            </p>
          </div>
        </div>
        <Progress value={state.progress} className="h-2" />
        <div className="flex gap-2 justify-end">
          {state.status === 'uploading' ? (
            <Button size="sm" variant="outline" onClick={pause}>
              <Pause className="h-3 w-3 mr-1" />Pausar
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={resume}>
              <Play className="h-3 w-3 mr-1" />Retomar
            </Button>
          )}
          <Button size="sm" variant="destructive" onClick={cancel}>
            <X className="h-3 w-3 mr-1" />Cancelar
          </Button>
        </div>
      </div>
    );
  }

  // Error state
  if (state.status === 'error') {
    return (
      <div className={cn('rounded-xl border border-destructive/40 p-4 space-y-2', className)}>
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <p className="text-sm font-medium">Erro no upload</p>
        </div>
        <p className="text-xs text-muted-foreground">{state.error}</p>
        <Button size="sm" variant="outline" onClick={() => { reset(); inputRef.current?.click(); }}>
          <Upload className="h-3 w-3 mr-1" />Tentar novamente
        </Button>
        <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleInputChange} />
      </div>
    );
  }

  // Empty / Drop zone
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        'w-full h-36 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all',
        isDragging
          ? 'border-primary bg-primary/5 text-primary scale-[1.02]'
          : 'border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5',
        className,
      )}
    >
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleInputChange} />
      <Upload className="h-8 w-8" />
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs text-muted-foreground/70">{hint}</span>
    </div>
  );
}
