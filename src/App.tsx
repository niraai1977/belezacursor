import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider, AuthProvider, TenantProvider } from "@/contexts";
import { PWAUpdatePrompt } from "@/components/common/PWAUpdatePrompt";
import { ContentUpdateBanner } from "@/components/common/ContentUpdateBanner";
import { NavigationPersistenceProvider } from "@/components/common/NavigationPersistenceProvider";
import '@/lib/i18n';

// Route Guards
import { ProtectedRoute, PublicRoute, RoleBasedRedirect } from "@/components/auth/RouteGuards";

// Layout Outlets
import {
  SubscriberLayoutOutlet,
  CreatorLayoutOutlet,
  TenantLayoutOutlet,
  BrandLayoutOutlet,
  PlatformLayoutOutlet,
  DevOpsLayoutOutlet,
} from "@/components/layouts/LayoutOutlets";

// Public Pages
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Pricing from "./pages/Pricing";
import NotFound from "./pages/NotFound";

// Dashboard Pages
import AppHome from "./pages/app/Home";
import Profile from "./pages/app/Profile";
import Settings from "./pages/app/Settings";
import Subscription from "./pages/app/Subscription";
import Help from "./pages/app/Help";
import CoursePlayer from "./pages/app/CoursePlayer";
import MyCourses from "./pages/app/MyCourses";
import MyMentorships from "./pages/app/MyMentorships";
import CreatorHub from "./pages/app/CreatorHub";
import CreatorCourses from "./pages/app/creator/CreatorCourses";
import CreatorContent from "./pages/app/creator/CreatorContent";
import CreatorLives from "./pages/app/creator/CreatorLives";
import CreatorStudents from "./pages/app/creator/CreatorStudents";
import CreatorAnalytics from "./pages/app/creator/CreatorAnalytics";
import CreatorCommunity from "./pages/app/creator/CreatorCommunity";
import CreatorEarnings from "./pages/app/creator/CreatorEarnings";
import CreatorMentoring from "./pages/app/creator/CreatorMentoring";
import CreatorSettings from "./pages/app/creator/CreatorSettings";
import BrandMarket from "./pages/app/BrandMarket";
import Marketplace from "./pages/app/Marketplace";
import TenantControl from "./pages/app/TenantControl";
import TenantUsers from "./pages/app/tenant/TenantUsers";
import TenantCollaborators from "./pages/app/tenant/TenantCollaborators";
import TenantCompanies from "./pages/app/tenant/TenantCompanies";
import TenantPermissions from "./pages/app/tenant/TenantPermissions";
import TenantMentors from "./pages/app/tenant/TenantMentors";
import TenantAnalytics from "./pages/app/tenant/TenantAnalytics";
import TenantBilling from "./pages/app/tenant/TenantBilling";
import TenantBranding from "./pages/app/tenant/TenantBranding";
import TenantDesignSystem from "./pages/app/tenant/TenantDesignSystem";
import TenantReports from "./pages/app/tenant/TenantReports";
import TenantNotifications from "./pages/app/tenant/TenantNotifications";
import TenantSettingsPage from "./pages/app/tenant/TenantSettings";
import TenantContentApproval from "./pages/app/tenant/TenantContentApproval";
import TenantCourses from "./pages/app/tenant/TenantCourses";
import PlatformCore from "./pages/app/PlatformCore";
import DevOps from "./pages/app/DevOps";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't refetch on window focus — prevents "restart" feeling when switching tabs
      refetchOnWindowFocus: false,
      // Keep data for 5 minutes before considering stale
      staleTime: 5 * 60 * 1000,
      // Cache data for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Don't retry aggressively
      retry: 1,
    },
  },
});

const SUBSCRIBER_AREA_ROLES = ['super_admin', 'tenant_admin', 'collaborator', 'company', 'subscriber'] as const;

const AppRoutes = () => (
  <Routes>
    {/* Public routes */}
    <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
    <Route path="/pricing" element={<Pricing />} />
    <Route path="/auth" element={<PublicRoute><Auth /></PublicRoute>} />
    
    {/* Role-based redirect after login */}
    <Route path="/dashboard" element={<RoleBasedRedirect />} />
    
    {/* Subscriber area — shared layout via Outlet */}
    <Route element={<ProtectedRoute requiredRoles={[...SUBSCRIBER_AREA_ROLES]}><SubscriberLayoutOutlet /></ProtectedRoute>}>
      <Route path="/app" element={<AppHome />} />
      <Route path="/app/profile" element={<Profile />} />
      <Route path="/app/settings" element={<Settings />} />
      <Route path="/app/subscription" element={<Subscription />} />
      <Route path="/app/help" element={<Help />} />
      <Route path="/app/my-courses" element={<MyCourses />} />
      <Route path="/app/my-mentorships" element={<MyMentorships />} />
      <Route path="/app/marketplace" element={<Marketplace />} />
    </Route>

    {/* CoursePlayer has its own layout */}
    <Route path="/app/course/:courseId" element={<ProtectedRoute requiredRoles={[...SUBSCRIBER_AREA_ROLES]}><CoursePlayer /></ProtectedRoute>} />
    
    {/* Creator Hub — shared layout */}
    <Route element={<ProtectedRoute requiredRoles={['super_admin', 'tenant_admin', 'collaborator']}><CreatorLayoutOutlet /></ProtectedRoute>}>
      <Route path="/creator" element={<CreatorHub />} />
      <Route path="/creator/courses" element={<CreatorCourses />} />
      <Route path="/creator/content" element={<CreatorContent />} />
      <Route path="/creator/live" element={<CreatorLives />} />
      <Route path="/creator/students" element={<CreatorStudents />} />
      <Route path="/creator/analytics" element={<CreatorAnalytics />} />
      <Route path="/creator/community" element={<CreatorCommunity />} />
      <Route path="/creator/earnings" element={<CreatorEarnings />} />
      <Route path="/creator/mentoring" element={<CreatorMentoring />} />
      <Route path="/creator/settings" element={<CreatorSettings />} />
    </Route>
    
    {/* Brand Market — shared layout */}
    <Route element={<ProtectedRoute requiredRoles={['super_admin', 'tenant_admin', 'company']}><BrandLayoutOutlet /></ProtectedRoute>}>
      <Route path="/brand" element={<BrandMarket />} />
      <Route path="/brand/*" element={<BrandMarket />} />
    </Route>
    
    {/* Tenant Control Center — shared layout */}
    <Route element={<ProtectedRoute requiredRoles={['super_admin', 'tenant_admin']}><TenantLayoutOutlet /></ProtectedRoute>}>
      <Route path="/tenant" element={<TenantControl />} />
      <Route path="/tenant/users" element={<TenantUsers />} />
      <Route path="/tenant/collaborators" element={<TenantCollaborators />} />
      <Route path="/tenant/companies" element={<TenantCompanies />} />
      <Route path="/tenant/permissions" element={<TenantPermissions />} />
      <Route path="/tenant/mentors" element={<TenantMentors />} />
      <Route path="/tenant/analytics" element={<TenantAnalytics />} />
      <Route path="/tenant/billing" element={<TenantBilling />} />
      <Route path="/tenant/branding" element={<TenantBranding />} />
      <Route path="/tenant/design-system" element={<TenantDesignSystem />} />
      <Route path="/tenant/reports" element={<TenantReports />} />
      <Route path="/tenant/notifications" element={<TenantNotifications />} />
      <Route path="/tenant/settings" element={<TenantSettingsPage />} />
      <Route path="/tenant/content-approval" element={<TenantContentApproval />} />
      <Route path="/tenant/courses" element={<TenantCourses />} />
    </Route>
    
    {/* Platform Core — shared layout */}
    <Route element={<ProtectedRoute requiredRoles={['super_admin']}><PlatformLayoutOutlet /></ProtectedRoute>}>
      <Route path="/platform" element={<PlatformCore />} />
      <Route path="/platform/*" element={<PlatformCore />} />
    </Route>
    
    {/* Dev Operations — shared layout */}
    <Route element={<ProtectedRoute requiredRoles={['super_admin', 'developer_admin']}><DevOpsLayoutOutlet /></ProtectedRoute>}>
      <Route path="/dev-ops" element={<DevOps />} />
      <Route path="/dev-ops/*" element={<DevOps />} />
    </Route>
    
    {/* Catch-all */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark">
      <AuthProvider>
        <TenantProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <PWAUpdatePrompt />
            <ContentUpdateBanner />
            <BrowserRouter>
              <NavigationPersistenceProvider />
              <AppRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </TenantProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
