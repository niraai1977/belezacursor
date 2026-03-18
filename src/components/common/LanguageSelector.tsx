import { Globe, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTranslation } from 'react-i18next';
import { languages, type LanguageCode } from '@/lib/i18n';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  variant?: 'icon' | 'select';
  className?: string;
  onLanguageChange?: (code: string) => void;
}

export function LanguageSelector({ variant = 'select', className, onLanguageChange }: LanguageSelectorProps) {
  const { i18n, t } = useTranslation();

  const currentLanguage = languages.find((l) => l.code === i18n.language) || languages[0];

  const handleLanguageChange = (code: LanguageCode) => {
    if (onLanguageChange) {
      // Let the parent handle persistence and i18n change
      onLanguageChange(code);
    } else {
      i18n.changeLanguage(code);
      const selectedLang = languages.find(l => l.code === code);
      toast.success(`${t('language.changed')} ${selectedLang?.name}`);
    }
  };

  // Select variant for Settings page
  if (variant === 'select') {
    return (
      <Select value={i18n.language} onValueChange={(value) => handleLanguageChange(value as LanguageCode)}>
        <SelectTrigger className={cn("w-48", className)}>
          <SelectValue>
            <span className="flex items-center gap-2">
              <span>{currentLanguage.flag}</span>
              <span>{currentLanguage.name}</span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {languages.map((language) => (
            <SelectItem key={language.code} value={language.code}>
              <span className="flex items-center gap-2">
                <span>{language.flag}</span>
                <span>{language.name}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  // Icon variant for header/navbar
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={cn("relative", className)}>
          <Globe className="h-5 w-5" />
          <span className="sr-only">{t('language.select')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            className="flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span>{language.flag}</span>
              <span>{language.name}</span>
            </span>
            {i18n.language === language.code && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
