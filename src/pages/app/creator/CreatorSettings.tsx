import { useState, useEffect, useRef } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Palette, Bell, Shield, Loader2, Camera, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

const MAX_AVATAR_SIZE = 200 * 1024 * 1024; // 200MB

export default function CreatorSettings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(true);
  const [notifNewsletter, setNotifNewsletter] = useState(false);
  const [publicProfile, setPublicProfile] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      if (data) {
        setDisplayName(data.display_name || '');
        setBio(data.bio || '');
        setPhone(data.phone || '');
        setAvatarUrl(data.avatar_url || null);
        setNotifEmail(data.notifications_email ?? true);
        setNotifPush(data.notifications_push ?? true);
        setNotifNewsletter(data.notifications_newsletter ?? false);
        setPublicProfile(data.public_profile ?? false);
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user]);

  const updateField = async (fields: Record<string, any>) => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update(fields).eq('user_id', user.id);
    if (error) toast.error('Erro ao salvar.');
    else toast.success('Salvo!');
  };

  const handleToggle = (field: string, value: boolean, setter: (v: boolean) => void) => {
    setter(value);
    updateField({ [field]: value });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione um arquivo de imagem.'); return; }
    if (file.size > MAX_AVATAR_SIZE) { toast.error('A imagem deve ter no máximo 200MB.'); return; }

    setUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
      const newUrl = urlData.publicUrl;

      const { error: updateErr } = await supabase.from('profiles').update({ avatar_url: newUrl }).eq('user_id', user.id);
      if (updateErr) throw updateErr;

      setAvatarUrl(newUrl);
      window.dispatchEvent(new CustomEvent('avatar-updated', { detail: newUrl }));
      toast.success('Foto atualizada!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao enviar foto.');
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    if (!user) return;
    setUploadingAvatar(true);
    try {
      const { error } = await supabase.from('profiles').update({ avatar_url: null }).eq('user_id', user.id);
      if (error) throw error;
      setAvatarUrl(null);
      window.dispatchEvent(new CustomEvent('avatar-updated', { detail: null }));
      toast.success('Foto removida!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao remover foto.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      display_name: displayName.trim() || null,
      bio: bio.trim() || null,
      phone: phone.trim() || null,
    }).eq('user_id', user.id);

    if (error) toast.error('Erro ao salvar configurações.');
    else toast.success('Configurações salvas!');
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    );
  }

  return (
    <>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Configurações do Criador</h1>
          <p className="text-muted-foreground">Personalize seu perfil e preferências de criador.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><Palette className="h-4 w-4 text-primary" />Perfil do Criador</CardTitle>
              <CardDescription>Informações exibidas publicamente para alunos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <Avatar className="h-20 w-20 border-2 border-border">
                    {avatarUrl ? (
                      <AvatarImage src={avatarUrl} alt="Foto do criador" />
                    ) : null}
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      <User className="h-8 w-8" />
                    </AvatarFallback>
                  </Avatar>
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    {uploadingAvatar ? (
                      <Loader2 className="h-5 w-5 text-white animate-spin" />
                    ) : (
                      <Camera className="h-5 w-5 text-white" />
                    )}
                  </button>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">Foto do Perfil</p>
                  <p className="text-xs text-muted-foreground">JPG, PNG ou WEBP até 200MB</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => avatarInputRef.current?.click()} disabled={uploadingAvatar}>
                      {uploadingAvatar ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Camera className="h-3 w-3 mr-1" />}
                      Enviar
                    </Button>
                    {avatarUrl && (
                      <Button size="sm" variant="ghost" onClick={handleRemoveAvatar} disabled={uploadingAvatar}>
                        <Trash2 className="h-3 w-3 mr-1" />Remover
                      </Button>
                    )}
                  </div>
                </div>
                <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </div>

              <div className="space-y-2">
                <Label>Nome de Exibição</Label>
                <Input placeholder="Seu nome artístico" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea placeholder="Conte sobre sua experiência..." rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input placeholder="(00) 00000-0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <Button onClick={handleSave} disabled={saving} className="gap-2">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Bell className="h-4 w-4 text-primary" />Notificações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Notificações por e-mail</span>
                  <Switch checked={notifEmail} onCheckedChange={(v) => handleToggle('notifications_email', v, setNotifEmail)} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Notificações push</span>
                  <Switch checked={notifPush} onCheckedChange={(v) => handleToggle('notifications_push', v, setNotifPush)} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Newsletter</span>
                  <Switch checked={notifNewsletter} onCheckedChange={(v) => handleToggle('notifications_newsletter', v, setNotifNewsletter)} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-primary" />Privacidade</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Perfil público</span>
                  <Switch checked={publicProfile} onCheckedChange={(v) => handleToggle('public_profile', v, setPublicProfile)} />
                </div>
              </CardContent>
            </Card>

            <Button onClick={handleSave} disabled={saving} className="w-full gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Salvar Todas as Configurações
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
