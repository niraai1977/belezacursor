import { useState, useCallback, useRef } from 'react';
import * as tus from 'tus-js-client';
import { supabase } from '@/integrations/supabase/client';

export interface UploadState {
  progress: number; // 0-100
  status: 'idle' | 'uploading' | 'paused' | 'done' | 'error';
  error: string | null;
  publicUrl: string | null;
  localPreview: string | null;
}

interface UseResumableUploadOptions {
  bucket?: string;
  onComplete?: (publicUrl: string) => void;
  onError?: (error: string) => void;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export function useResumableUpload(options: UseResumableUploadOptions = {}) {
  const { bucket = 'media-uploads', onComplete, onError } = options;
  const [state, setState] = useState<UploadState>({
    progress: 0,
    status: 'idle',
    error: null,
    publicUrl: null,
    localPreview: null,
  });
  const uploadRef = useRef<tus.Upload | null>(null);
  const localPreviewRef = useRef<string | null>(null);

  const revokePreview = useCallback(() => {
    if (localPreviewRef.current?.startsWith('blob:')) {
      URL.revokeObjectURL(localPreviewRef.current);
      localPreviewRef.current = null;
    }
  }, []);

  const upload = useCallback(async (file: File, storagePath: string) => {
    revokePreview();

    // Create local preview for images/videos
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    let preview: string | null = null;
    if (isImage || isVideo) {
      preview = URL.createObjectURL(file);
      localPreviewRef.current = preview;
    }

    setState({
      progress: 0,
      status: 'uploading',
      error: null,
      publicUrl: null,
      localPreview: preview,
    });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!token) {
        throw new Error('Sessão expirada. Faça login novamente.');
      }

      return new Promise<string>((resolve, reject) => {
        const tusUpload = new tus.Upload(file, {
          endpoint: `${SUPABASE_URL}/storage/v1/upload/resumable`,
          retryDelays: [0, 1000, 3000, 5000, 10000],
          headers: {
            authorization: `Bearer ${token}`,
            apikey: SUPABASE_ANON_KEY,
          },
          uploadDataDuringCreation: true,
          removeFingerprintOnSuccess: true,
          metadata: {
            bucketName: bucket,
            objectName: storagePath,
            contentType: file.type,
            cacheControl: '3600',
          },
          chunkSize: 6 * 1024 * 1024, // 6MB chunks
          onError: (error) => {
            const msg = error.message || 'Erro no upload';
            setState(prev => ({ ...prev, status: 'error', error: msg }));
            onError?.(msg);
            reject(error);
          },
          onProgress: (bytesUploaded, bytesTotal) => {
            const pct = Math.round((bytesUploaded / bytesTotal) * 100);
            setState(prev => ({ ...prev, progress: pct }));
          },
          onSuccess: () => {
            const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
            const publicUrl = data.publicUrl;
            revokePreview();
            setState({
              progress: 100,
              status: 'done',
              error: null,
              publicUrl,
              localPreview: null,
            });
            onComplete?.(publicUrl);
            resolve(publicUrl);
          },
        });

        uploadRef.current = tusUpload;

        // Check for previous uploads to resume
        tusUpload.findPreviousUploads().then((previousUploads) => {
          if (previousUploads.length > 0) {
            tusUpload.resumeFromPreviousUpload(previousUploads[0]);
          }
          tusUpload.start();
        });
      });
    } catch (err: any) {
      const msg = err.message || 'Erro no upload';
      setState(prev => ({ ...prev, status: 'error', error: msg }));
      onError?.(msg);
      throw err;
    }
  }, [bucket, onComplete, onError, revokePreview]);

  const pause = useCallback(() => {
    uploadRef.current?.abort();
    setState(prev => ({ ...prev, status: 'paused' }));
  }, []);

  const resume = useCallback(() => {
    if (uploadRef.current) {
      setState(prev => ({ ...prev, status: 'uploading' }));
      uploadRef.current.start();
    }
  }, []);

  const cancel = useCallback(() => {
    uploadRef.current?.abort();
    revokePreview();
    setState({ progress: 0, status: 'idle', error: null, publicUrl: null, localPreview: null });
  }, [revokePreview]);

  const reset = useCallback(() => {
    revokePreview();
    setState({ progress: 0, status: 'idle', error: null, publicUrl: null, localPreview: null });
  }, [revokePreview]);

  return { state, upload, pause, resume, cancel, reset };
}
