import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Logo, ThemeToggle, LanguageSelector } from '@/components/common';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  User,
  Settings,
  Home,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { getSmartDashboardPath } from '@/types/roles';

export interface NavItem {
  href: string;
  icon: LucideIcon;
  label: string;
  badge?: string | number;
}

export interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  navItems: NavItem[];
  accentColor?: string;
  icon?: LucideIcon;
  roleLabel?: string;
  headerActions?: ReactNode;
}

export function DashboardLayout({
  children,
  title,
  subtitle,
  navItems,
  accentColor = 'primary',
  icon: Icon,
  roleLabel,
  headerActions,
}: DashboardLayoutProps) {
  const { t } = useTranslation();
  const { user, signOut, roles } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem('sidebar-collapsed') === 'true'; } catch { return false; }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string>('');

  useEffect(() => {
    if (!user) return;
    // Fallback name from email
    const emailName = user.email?.split('@')[0] || 'Usuário';
    setDisplayName(emailName);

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

  // Listen for avatar updates from Profile/CreatorSettings pages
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

  const getAccentClasses = () => {
    switch (accentColor) {
      case 'green':
        return {
          bg: 'bg-green-500/10',
          text: 'text-green-500',
          border: 'border-green-500/30',
          hover: 'hover:bg-green-500/20',
          activeBg: 'bg-green-500/20',
        };
      case 'blue':
        return {
          bg: 'bg-blue-500/10',
          text: 'text-blue-500',
          border: 'border-blue-500/30',
          hover: 'hover:bg-blue-500/20',
          activeBg: 'bg-blue-500/20',
        };
      case 'purple':
        return {
          bg: 'bg-purple-500/10',
          text: 'text-purple-500',
          border: 'border-purple-500/30',
          hover: 'hover:bg-purple-500/20',
          activeBg: 'bg-purple-500/20',
        };
      case 'orange':
        return {
          bg: 'bg-orange-500/10',
          text: 'text-orange-500',
          border: 'border-orange-500/30',
          hover: 'hover:bg-orange-500/20',
          activeBg: 'bg-orange-500/20',
        };
      default:
        return {
          bg: 'bg-primary/10',
          text: 'text-primary',
          border: 'border-primary/30',
          hover: 'hover:bg-primary/20',
          activeBg: 'bg-primary/20',
        };
    }
  };

  const accent = getAccentClasses();
  const homePath = navItems[0]?.href || getSmartDashboardPath(roles);
  const settingsPath = navItems.find((item) => item.href.endsWith('/settings'))?.href || '/app/settings';
  const profilePath = navItems.find((item) => item.href.endsWith('/profile'))?.href || '/app/profile';

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col border-r border-border/40 bg-surface-1/50 backdrop-blur-sm transition-all duration-300',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Logo */}
        <div className={cn(
          'h-16 flex items-center border-b border-border/40 px-4',
          sidebarCollapsed ? 'justify-center' : 'gap-3'
        )}>
          {sidebarCollapsed ? (
            <Link to={homePath} className={cn('p-2 rounded-lg', accent.bg)}>
              {Icon ? <Icon className={cn('h-5 w-5', accent.text)} /> : <Logo size="sm" showText={false} />}
            </Link>
          ) : (
            <Link to={homePath} className="flex items-center gap-2">
              <Logo size="sm" />
            </Link>
          )}
        </div>

        {/* Role Badge */}
        {!sidebarCollapsed && roleLabel && (
          <div className="px-4 py-3 border-b border-border/40">
            <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg', accent.bg, accent.border, 'border')}>
              {Icon && <Icon className={cn('h-4 w-4', accent.text)} />}
              <span className={cn('text-xs font-medium', accent.text)}>{roleLabel}</span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <ScrollArea className="flex-1 py-4">
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href || 
                (item.href !== '/' && location.pathname.startsWith(item.href + '/'));
              
              if (sidebarCollapsed) {
                return (
                  <Tooltip key={item.href} delayDuration={0}>
                    <TooltipTrigger asChild>
                      <Link
                        to={item.href}
                        className={cn(
                          'flex items-center justify-center h-10 w-10 mx-auto rounded-lg transition-colors relative',
                          isActive
                            ? cn(accent.activeBg, accent.text)
                            : cn('text-muted-foreground', accent.hover, 'hover:text-foreground')
                        )}
                      >
                        <item.icon className="h-5 w-5" />
                        {item.badge && (
                          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? cn(accent.activeBg, accent.text)
                      : cn('text-muted-foreground', accent.hover, 'hover:text-foreground')
                  )}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto h-5 px-2 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        {/* Collapse Toggle */}
        <div className="p-3 border-t border-border/40">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { const next = !sidebarCollapsed; setSidebarCollapsed(next); try { localStorage.setItem('sidebar-collapsed', String(next)); } catch {} }}
            className="w-full justify-center"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 mr-2" />
                <span>Recolher</span>
              </>
            )}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-40 h-16 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between h-full px-4 lg:px-6">
            {/* Left section */}
            <div className="flex items-center gap-4">
              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>

              {/* Title */}
              <div className="hidden sm:block">
                <h1 className="text-lg font-semibold text-foreground">{title}</h1>
                {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
              </div>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2">
              {headerActions}

              {/* Search */}
              <Button variant="ghost" size="icon" className="hidden sm:flex">
                <Search className="h-5 w-5" />
              </Button>

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
              </Button>

              <LanguageSelector variant="icon" />
              <ThemeToggle />

              {/* User menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-auto gap-2 px-2 py-1.5 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={avatarUrl || ''} className="object-cover" />
                      <AvatarFallback className={cn(accent.bg, accent.text)}>
                        {user?.email?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-sm font-medium text-foreground max-w-[140px] truncate">
                      {displayName}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{displayName}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to={homePath} className="flex items-center">
                      <Home className="mr-2 h-4 w-4" />
                      Meu Painel
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to={profilePath} className="flex items-center">
                      <User className="mr-2 h-4 w-4" />
                      {t('navigation.profile')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to={settingsPath} className="flex items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      {t('navigation.settings')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    {t('common.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-b border-border bg-surface-1/95 backdrop-blur"
            >
              {roleLabel && (
                <div className="px-4 py-3 border-b border-border/40">
                  <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg', accent.bg, accent.border, 'border')}>
                    {Icon && <Icon className={cn('h-4 w-4', accent.text)} />}
                    <span className={cn('text-xs font-medium', accent.text)}>{roleLabel}</span>
                  </div>
                </div>
              )}
              <nav className="p-4 space-y-2">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.href;
                  
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                        isActive
                          ? cn(accent.activeBg, accent.text)
                          : cn('text-muted-foreground', accent.hover, 'hover:text-foreground')
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                      {item.badge && (
                        <span className="ml-auto h-5 px-2 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
