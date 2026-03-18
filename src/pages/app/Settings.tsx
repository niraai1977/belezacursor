import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
// Layout provided by SubscriberLayoutOutlet
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bell, Globe, Moon, Shield, Volume2, Loader2, Type } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UserPreferences {
  autoplay: boolean;
  video_quality: string;
  notifications_email: boolean;
  notifications_push: boolean;
  notifications_newsletter: boolean;
  save_history: boolean;
  public_profile: boolean;
  theme: string;
  language: string;
}

const defaultPreferences: UserPreferences = {
  autoplay: true,
  video_quality: 'auto',
  notifications_email: true,
  notifications_push: true,
  notifications_newsletter: false,
  save_history: true,
  public_profile: false,
  theme: 'dark',
  language: 'pt-BR',
};

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem('app-font-size') || '16px';
  });

  // Load font size on mount
  useEffect(() => {
    const savedSize = localStorage.getItem('app-font-size');
    if (savedSize) {
      document.documentElement.style.fontSize = savedSize;
      setFontSize(savedSize);
    }
  }, []);

  useEffect(() => {
    const loadPreferences = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('autoplay, video_quality, notifications_email, notifications_push, notifications_newsletter, save_history, public_profile, theme, language')
          .eq('user_id', user.id)
          .single();

        if (error) throw error;

        if (data) {
          setPreferences({
            autoplay: data.autoplay ?? defaultPreferences.autoplay,
            video_quality: data.video_quality ?? defaultPreferences.video_quality,
            notifications_email: data.notifications_email ?? defaultPreferences.notifications_email,
            notifications_push: data.notifications_push ?? defaultPreferences.notifications_push,
            notifications_newsletter: data.notifications_newsletter ?? defaultPreferences.notifications_newsletter,
            save_history: data.save_history ?? defaultPreferences.save_history,
            public_profile: data.public_profile ?? defaultPreferences.public_profile,
            theme: data.theme ?? defaultPreferences.theme,
            language: data.language ?? defaultPreferences.language,
          });

          // Apply saved theme from DB
          if (data.theme && data.theme !== theme) {
            setTheme(data.theme as 'light' | 'dark' | 'system');
          }

          // Apply saved language from DB
          if (data.language && data.language !== i18n.language) {
            i18n.changeLanguage(data.language);
          }
        }
      } catch (error) {
        console.error('Error loading preferences:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPreferences();
  }, [user?.id]);

  const savePreference = async (key: keyof UserPreferences, value: boolean | string) => {
    if (!user?.id) return;

    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: user.id,
          [key]: value,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;

      setPreferences(prev => ({ ...prev, [key]: value }));
      toast.success(t('settings.preferenceSaved'));
    } catch (error) {
      console.error('Error saving preference:', error);
      toast.error(t('settings.preferenceError'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = (key: keyof UserPreferences) => {
    const newValue = !preferences[key];
    savePreference(key, newValue as boolean);
  };

  const handleThemeChange = (value: 'light' | 'dark' | 'system') => {
    setTheme(value);
    savePreference('theme', value);
  };

  const handleLanguageChange = (code: string) => {
    i18n.changeLanguage(code);
    savePreference('language', code);
  };

  const handleFontSizeChange = (value: string) => {
    document.documentElement.style.fontSize = value;
    localStorage.setItem('app-font-size', value);
    setFontSize(value);
    toast.success(t('settings.preferenceSaved'));
  };

  const handleSelect = (key: keyof UserPreferences, value: string) => {
    savePreference(key, value);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {isSaving && (
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('common.saving')}
            </div>
          )}

          {/* Appearance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Moon className="h-5 w-5" />
                {t('settings.appearance')}
              </CardTitle>
              <CardDescription>{t('settings.appearanceDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.theme')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.themeDescription')}</p>
                </div>
                <Select value={theme} onValueChange={handleThemeChange}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">{t('theme.light')}</SelectItem>
                    <SelectItem value="dark">{t('theme.dark')}</SelectItem>
                    <SelectItem value="system">{t('theme.system')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.fontSize')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.fontSizeDescription')}</p>
                </div>
                <Select value={fontSize} onValueChange={handleFontSizeChange}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="14px">{t('settings.fontSmall')}</SelectItem>
                    <SelectItem value="16px">{t('settings.fontDefault')}</SelectItem>
                    <SelectItem value="18px">{t('settings.fontLarge')}</SelectItem>
                    <SelectItem value="20px">{t('settings.fontExtraLarge')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Language */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                {t('settings.language')}
              </CardTitle>
              <CardDescription>{t('settings.languageDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.preferredLanguage')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.changeLanguage')}</p>
                </div>
                <LanguageSelector variant="select" onLanguageChange={handleLanguageChange} />
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                {t('settings.notifications')}
              </CardTitle>
              <CardDescription>{t('settings.notificationsDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.emailNotifications')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.emailNotificationsDescription')}</p>
                </div>
                <Switch checked={preferences.notifications_email} onCheckedChange={() => handleToggle('notifications_email')} disabled={isSaving} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.pushNotifications')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.pushNotificationsDescription')}</p>
                </div>
                <Switch checked={preferences.notifications_push} onCheckedChange={() => handleToggle('notifications_push')} disabled={isSaving} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.newsletter')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.newsletterDescription')}</p>
                </div>
                <Switch checked={preferences.notifications_newsletter} onCheckedChange={() => handleToggle('notifications_newsletter')} disabled={isSaving} />
              </div>
            </CardContent>
          </Card>

          {/* Playback */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                {t('settings.playback')}
              </CardTitle>
              <CardDescription>{t('settings.playbackDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.autoplay')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.autoplayDescription')}</p>
                </div>
                <Switch checked={preferences.autoplay} onCheckedChange={() => handleToggle('autoplay')} disabled={isSaving} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.quality')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.qualityDescription')}</p>
                </div>
                <Select value={preferences.video_quality} onValueChange={(value) => handleSelect('video_quality', value)} disabled={isSaving}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto</SelectItem>
                    <SelectItem value="1080p">1080p</SelectItem>
                    <SelectItem value="720p">720p</SelectItem>
                    <SelectItem value="480p">480p</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Privacy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                {t('settings.privacy')}
              </CardTitle>
              <CardDescription>{t('settings.privacyDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.viewHistory')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.viewHistoryDescription')}</p>
                </div>
                <Switch checked={preferences.save_history} onCheckedChange={() => handleToggle('save_history')} disabled={isSaving} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t('settings.publicProfile')}</Label>
                  <p className="text-sm text-muted-foreground">{t('settings.publicProfileDescription')}</p>
                </div>
                <Switch checked={preferences.public_profile} onCheckedChange={() => handleToggle('public_profile')} disabled={isSaving} />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
}
