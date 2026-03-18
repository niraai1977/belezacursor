import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function usePandaVideos() {
  const [loading, setLoading] = useState(false);

  const callPanda = async (action: string, params: Record<string, any> = {}) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('panda-videos', {
        body: { action, ...params },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    checkConnection: () => callPanda('check_connection'),
    listFolders: () => callPanda('list_folders'),
    listVideos: (folderId?: string) => callPanda('list_videos', { folder_id: folderId }),
    createUploadLink: (title: string, folderId?: string, description?: string) =>
      callPanda('create_upload_link', { title, folder_id: folderId, description }),
    getVideo: (videoId: string) => callPanda('get_video', { video_id: videoId }),
    deleteVideo: (videoId: string) => callPanda('delete_video', { video_id: videoId }),
    saveSettings: (isEnabled: boolean, config: any, tenantId?: string) =>
      callPanda('save_settings', { is_enabled: isEnabled, config, tenant_id: tenantId }),
    getSettings: () => callPanda('get_settings'),
  };
}
