import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LogOut,
  User,
  Settings,
  ChevronDown,
  HelpCircle,
  CreditCard,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getHighestRole, getSmartDashboardPath, ROLE_DISPLAY_NAMES } from '@/types/roles';

interface UserMenuProps {
  variant?: 'default' | 'minimal';
  className?: string;
}


export function UserMenu({ variant = 'default', className }: UserMenuProps) {
  const { t, i18n } = useTranslation();
  const { user, signOut, roles } = useAuth();
  const navigate = useNavigate();
  
  const homePath = useMemo(() => getSmartDashboardPath(roles), [roles]);
  const roleDisplayName = useMemo(() => {
    const role = roles.length > 0 ? getHighestRole(roles) : 'subscriber';
    const locale = i18n.language === 'pt' || i18n.language === 'pt-BR' ? 'pt-BR' : i18n.language === 'es' ? 'es' : 'en';
    return ROLE_DISPLAY_NAMES[role]?.[locale] || ROLE_DISPLAY_NAMES[role]?.['pt-BR'] || role;
  }, [roles, i18n.language]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('avatar_url, display_name')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.avatar_url) setAvatarUrl(data.avatar_url);
        if (data?.display_name) setDisplayName(data.display_name);
      });
  }, [user?.id]);

  // Listen for avatar updates from Profile page
  useEffect(() => {
    const handler = (e: Event) => {
      const url = (e as CustomEvent).detail;
      setAvatarUrl(url);
    };
    window.addEventListener('avatar-updated', handler);
    return () => window.removeEventListener('avatar-updated', handler);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
    } finally {
      navigate('/', { replace: true });
    }
  };

  const userInitial = user?.email?.charAt(0).toUpperCase() || 'U';

  if (variant === 'minimal') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            className={cn(
              "flex items-center gap-2 cursor-pointer p-1.5 h-auto hover:bg-foreground/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary", 
              className
            )}
          >
            <Avatar className="h-9 w-9 rounded-md">
              <AvatarImage src={avatarUrl || ''} className="object-cover" />
              <AvatarFallback className="rounded-md bg-primary text-primary-foreground font-bold text-sm">
                {userInitial}
              </AvatarFallback>
            </Avatar>
            <ChevronDown className="h-4 w-4 text-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="end" 
          sideOffset={8}
          className="w-60 bg-popover border border-border shadow-xl z-[100]"
        >
          <DropdownMenuLabel className="px-4 py-3">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium text-foreground truncate">{user?.email}</p>
              <p className="text-xs text-muted-foreground">{roleDisplayName}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="cursor-pointer px-4 py-2.5">
            <Link to={homePath} className="flex items-center w-full">
              <Home className="mr-3 h-4 w-4" />
              Meu Painel
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer px-4 py-2.5">
            <Link to="/app/profile" className="flex items-center w-full">
              <User className="mr-3 h-4 w-4" />
              {t('userMenu.myProfile')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer px-4 py-2.5">
            <Link to="/app/settings" className="flex items-center w-full">
              <Settings className="mr-3 h-4 w-4" />
              {t('userMenu.settings')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer px-4 py-2.5">
            <Link to="/app/subscription" className="flex items-center w-full">
              <CreditCard className="mr-3 h-4 w-4" />
              {t('userMenu.subscription')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer px-4 py-2.5">
            <Link to="/app/help" className="flex items-center w-full">
              <HelpCircle className="mr-3 h-4 w-4" />
              {t('userMenu.help')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={handleSignOut} 
            className="text-destructive cursor-pointer focus:text-destructive px-4 py-2.5"
          >
            <LogOut className="mr-3 h-4 w-4" />
            {t('userMenu.signOut')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={cn("flex items-center gap-2 pl-2 pr-3", className)}>
          <Avatar className="h-8 w-8">
            <AvatarImage src={avatarUrl || ''} className="object-cover" />
            <AvatarFallback className="bg-primary/10 text-primary">
              {userInitial}
            </AvatarFallback>
          </Avatar>
          <ChevronDown className="h-4 w-4 hidden sm:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 bg-popover border border-border shadow-lg z-[100]">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-foreground">{user?.email}</p>
            <p className="text-xs text-muted-foreground">{roleDisplayName}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to={homePath} className="flex items-center">
            <Home className="mr-2 h-4 w-4" />
            Meu Painel
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/app/profile" className="flex items-center">
            <User className="mr-2 h-4 w-4" />
            {t('userMenu.myProfile')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/app/settings" className="flex items-center">
            <Settings className="mr-2 h-4 w-4" />
            {t('userMenu.settings')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/app/subscription" className="flex items-center">
            <CreditCard className="mr-2 h-4 w-4" />
            {t('userMenu.subscription')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/app/help" className="flex items-center">
            <HelpCircle className="mr-2 h-4 w-4" />
            {t('userMenu.help')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="text-destructive cursor-pointer focus:text-destructive">
          <LogOut className="mr-2 h-4 w-4" />
          {t('userMenu.signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}