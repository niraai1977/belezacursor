import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { GlowInput } from '@/components/common/GlowInput';
import {
  Loader2, Eye, EyeOff, Mail, Lock, ArrowLeft, ArrowRight,
  User, Briefcase, Palette, Building2, Phone, MapPin, Globe, Instagram, Youtube,
  Award, Clock, X,
} from 'lucide-react';
import { getSubscriberFirstDashboardPath } from '@/types/roles';
import { FullPageLoader } from '@/components/common/LoadingSpinner';
import authSideImage from '@/assets/auth-side-image.jpg';
import { useLoginImages } from '@/hooks/useLoginImage';

// === SCHEMAS ===
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

const baseSignupSchema = z.object({
  displayName: z.string().min(2, 'Nome obrigatório').max(100),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Deve conter uma letra maiúscula')
    .regex(/[0-9]/, 'Deve conter um número')
    .regex(/[!@#$%^&*]/, 'Deve conter um caractere especial'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'As senhas não coincidem', path: ['confirmPassword'],
});

type LoginFormData = z.infer<typeof loginSchema>;
type BaseSignupData = z.infer<typeof baseSignupSchema>;
type AccountType = 'subscriber' | 'creator' | 'company';

const specialtyOptions = [
  'Coloração', 'Cortes', 'Penteados', 'Tratamentos', 'Maquiagem', 'Unhas',
  'Skincare', 'Barbearia', 'Extensões', 'Química Capilar', 'Visagismo',
  'Design de Sobrancelhas', 'Cílios', 'Depilação', 'Estética Corporal',
  'Micropigmentação', 'Tricologia',
];

const segmentOptions = [
  'Cosméticos Capilares', 'Skincare', 'Maquiagem', 'Unhas',
  'Ferramentas e Equipamentos', 'Produtos Naturais', 'Estética',
  'Barbearia', 'Fragrâncias', 'Outro',
];

const brazilStates = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO',
];

// Social icons for the login form
const socialButtons = [
  {
    name: 'google',
    label: 'Google',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
    ),
  },
  {
    name: 'apple',
    label: 'Apple',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
      </svg>
    ),
  },
];

// === MAIN COMPONENT ===
export default function Auth() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signIn, isAuthenticated, isLoading, isLoadingRoles, roles, user, rolesVerified } = useAuth();
  const { images: loginImages, currentIndex: loginImageIndex } = useLoginImages();
  const [mode, setMode] = useState<'login' | 'signup' | 'force-reset'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Glow cursor state
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  // Signup multi-step state
  const [signupStep, setSignupStep] = useState(1);
  const [accountType, setAccountType] = useState<AccountType | null>(null);

  // Creator fields
  const [creatorFullName, setCreatorFullName] = useState('');
  const [creatorCpf, setCreatorCpf] = useState('');
  const [creatorPhone, setCreatorPhone] = useState('');
  const [creatorSpecialties, setCreatorSpecialties] = useState<string[]>([]);
  const [creatorBio, setCreatorBio] = useState('');
  const [creatorPortfolio, setCreatorPortfolio] = useState('');
  const [creatorCertifications, setCreatorCertifications] = useState('');
  const [creatorExpYears, setCreatorExpYears] = useState('');
  const [creatorExpDesc, setCreatorExpDesc] = useState('');
  const [creatorInstagram, setCreatorInstagram] = useState('');
  const [creatorYoutube, setCreatorYoutube] = useState('');
  const [creatorWebsite, setCreatorWebsite] = useState('');

  // Company fields
  const [companyName, setCompanyName] = useState('');
  const [companyTradeName, setCompanyTradeName] = useState('');
  const [companyCnpj, setCompanyCnpj] = useState('');
  const [companyResponsible, setCompanyResponsible] = useState('');
  const [companyRespPhone, setCompanyRespPhone] = useState('');
  const [companyCommPhone, setCompanyCommPhone] = useState('');
  const [companySegment, setCompanySegment] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyStreet, setCompanyStreet] = useState('');
  const [companyNumber, setCompanyNumber] = useState('');
  const [companyComplement, setCompanyComplement] = useState('');
  const [companyNeighborhood, setCompanyNeighborhood] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [companyState, setCompanyState] = useState('');
  const [companyZip, setCompanyZip] = useState('');

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const signupForm = useForm<BaseSignupData>({
    resolver: zodResolver(baseSignupSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  });

  useEffect(() => {
    // Only redirect after session is confirmed and roles verified from database
    if (!isLoading && isAuthenticated && rolesVerified && roles.length > 0 && mode !== 'force-reset') {
      // Check if user must change password
      const mustChange = user?.user_metadata?.must_change_password;
      if (mustChange) {
        setMode('force-reset');
        return;
      }
      navigate(getSubscriberFirstDashboardPath(roles), { replace: true });
    }
  }, [isAuthenticated, isLoading, rolesVerified, roles, navigate, mode]);

  // Show loader while checking session
  if (isLoading) return <FullPageLoader text={t('auth.loading')} />;
  // Authenticated but waiting for roles
  if (isAuthenticated && (!rolesVerified || isLoadingRoles)) return <FullPageLoader text={t('auth.loadingPermissions')} />;
  // Authenticated with roles - will redirect via useEffect
  if (isAuthenticated && rolesVerified && roles.length > 0) return <FullPageLoader text={t('auth.redirecting')} />;

  // === HANDLERS ===
  const handleLogin = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const { error } = await signIn(data.email, data.password);
      if (error) {
        if (error.message.includes('Invalid login credentials')) toast.error('Credenciais inválidas.');
        else if (error.message.includes('Email not confirmed')) toast.error('Confirme seu email primeiro.');
        else toast.error(error.message);
      } else {
        toast.success('Login realizado!');
        navigate('/dashboard', { replace: true });
      }
    } catch { toast.error('Erro. Tente novamente.'); }
    finally { setIsSubmitting(false); }
  };

  const handleForcePasswordChange = async () => {
    if (!newPassword || newPassword.length < 8) {
      toast.error('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      toast.error('A senha deve conter uma letra maiúscula.');
      return;
    }
    if (!/[0-9]/.test(newPassword)) {
      toast.error('A senha deve conter um número.');
      return;
    }
    if (!/[!@#$%^&*]/.test(newPassword)) {
      toast.error('A senha deve conter um caractere especial (!@#$%^&*).');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        data: { must_change_password: false },
      });
      if (error) throw error;
      toast.success('Senha alterada com sucesso!');
      setMode('login');
      // Redirect now
      navigate(getSubscriberFirstDashboardPath(roles), { replace: true });
    } catch (err: any) {
      toast.error(err.message || 'Erro ao alterar senha.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (data: BaseSignupData) => {
    if (!accountType) return;
    if (accountType === 'creator' && !creatorFullName.trim()) {
      toast.error('Nome completo é obrigatório para criadores.');
      return;
    }
    if (accountType === 'company' && (!companyName.trim() || !companyResponsible.trim())) {
      toast.error('Nome da empresa e responsável são obrigatórios.');
      return;
    }

    setIsSubmitting(true);
    try {
      const body: any = {
        email: data.email,
        password: data.password,
        accountType,
        displayName: data.displayName,
      };

      if (accountType === 'creator') {
        body.creatorData = {
          fullName: creatorFullName, cpf: creatorCpf, phone: creatorPhone,
          specialties: creatorSpecialties, bio: creatorBio,
          portfolioUrls: creatorPortfolio.split('\n').filter(Boolean),
          certifications: creatorCertifications.split('\n').filter(Boolean),
          experienceYears: parseInt(creatorExpYears) || 0,
          experienceDescription: creatorExpDesc,
          instagramUrl: creatorInstagram, youtubeUrl: creatorYoutube, websiteUrl: creatorWebsite,
        };
      }

      if (accountType === 'company') {
        body.companyData = {
          companyName, tradeName: companyTradeName, cnpj: companyCnpj,
          responsibleName: companyResponsible, responsiblePhone: companyRespPhone,
          commercialPhone: companyCommPhone, segment: companySegment, websiteUrl: companyWebsite,
          addressStreet: companyStreet, addressNumber: companyNumber,
          addressComplement: companyComplement, addressNeighborhood: companyNeighborhood,
          addressCity: companyCity, addressState: companyState, addressZip: companyZip,
        };
      }

      const { data: result, error } = await supabase.functions.invoke('register-user', { body });
      if (error) {
        toast.error('Erro ao criar conta. Tente novamente.');
      } else if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success('Conta criada! Verifique seu email para confirmar o cadastro.');
        setMode('login');
        setSignupStep(1);
        setAccountType(null);
      }
    } catch { toast.error('Erro. Tente novamente.'); }
    finally { setIsSubmitting(false); }
  };

  const handleSocialSignIn = async (provider: 'google' | 'apple') => {
    setIsSubmitting(true);
    try {
      const { error } = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (error) {
        toast.error(`Erro ao conectar com ${provider === 'google' ? 'Google' : 'Apple'}.`);
      }
    } catch {
      toast.error(`Erro ao conectar com ${provider === 'google' ? 'Google' : 'Apple'}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // === FORMATTERS ===
  const formatCpf = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0,3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6)}`;
    return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`;
  };
  const formatCnpj = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 14);
    if (d.length <= 2) return d;
    if (d.length <= 5) return `${d.slice(0,2)}.${d.slice(2)}`;
    if (d.length <= 8) return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5)}`;
    if (d.length <= 12) return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8)}`;
    return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8,12)}-${d.slice(12)}`;
  };
  const formatPhone = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 13);
    if (d.length <= 2) return `+${d}`;
    if (d.length <= 4) return `+${d.slice(0,2)} (${d.slice(2)}`;
    if (d.length <= 9) return `+${d.slice(0,2)} (${d.slice(2,4)}) ${d.slice(4)}`;
    return `+${d.slice(0,2)} (${d.slice(2,4)}) ${d.slice(4,9)}-${d.slice(9)}`;
  };
  const formatCep = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 8);
    if (d.length <= 5) return d;
    return `${d.slice(0,5)}-${d.slice(5)}`;
  };
  const toggleSpecialty = (s: string) => {
    setCreatorSpecialties((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const stepTitles: Record<number, string> = {
    1: 'Escolha o tipo de conta',
    2: 'Dados de acesso',
    3: accountType === 'creator' ? 'Perfil Profissional' : accountType === 'company' ? 'Dados da Empresa' : '',
  };
  const totalSteps = accountType === 'subscriber' ? 2 : 3;

  // === RENDER SECTIONS ===

  const renderSocialButtons = (prefix: string) => (
    <div className="flex items-center justify-center gap-3">
      {socialButtons.map((social) => (
        <button
          key={social.name}
          type="button"
          disabled={isSubmitting}
          onClick={() => handleSocialSignIn(social.name as 'google' | 'apple')}
          className="w-12 h-12 bg-[var(--color-bg-2)] rounded-full flex justify-center items-center relative z-[1] border-2 border-[var(--color-text-primary)] overflow-hidden group transition-all hover:scale-110 disabled:opacity-50"
        >
          <div className="absolute inset-0 w-full h-full bg-[var(--color-bg)] scale-y-0 origin-bottom transition-transform duration-500 ease-in-out group-hover:scale-y-100" />
          <span className="text-[hsl(203,92%,8%)] transition-all duration-500 ease-in-out z-[2] group-hover:text-[var(--color-text-primary)]">
            {social.icon}
          </span>
        </button>
      ))}
    </div>
  );

  const renderLogin = () => (
    <motion.form
      key="login"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      onSubmit={loginForm.handleSubmit(handleLogin)}
      className="text-center py-6 grid gap-3 h-full"
    >
      <div className="grid gap-4 mb-2">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[var(--color-heading)]">{t('auth.login')}</h1>
        {renderSocialButtons('login')}
        <span className="text-sm text-[var(--color-text-secondary)]">{t('auth.orUseAccount')}</span>
      </div>

      <div className="grid gap-3 items-center text-left">
        <GlowInput
          placeholder="Email"
          type="email"
          icon={<Mail className="h-4 w-4" />}
          {...loginForm.register('email')}
          error={loginForm.formState.errors.email?.message}
        />
        <div className="relative">
          <GlowInput
            placeholder="Senha"
            type={showPassword ? 'text' : 'password'}
            icon={<Lock className="h-4 w-4" />}
            {...loginForm.register('password')}
            error={loginForm.formState.errors.password?.message}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <button type="button" className="font-light text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
        {t('auth.forgotPassword')}
      </button>

      <div className="flex gap-4 justify-center items-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group/button relative inline-flex justify-center items-center overflow-hidden rounded-md bg-[var(--color-accent-red)] px-6 py-2.5 text-sm font-semibold text-white transition-all duration-300 ease-in-out hover:scale-105 hover:bg-[var(--color-accent-red-hover)] hover:shadow-lg hover:shadow-red-500/30 cursor-pointer disabled:opacity-50"
        >
          <span className="text-sm px-2 py-1">
            {isSubmitting ? t('auth.signingIn') : t('auth.login')}
          </span>
          <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
            <div className="relative h-full w-8 bg-white/20" />
          </div>
        </button>
      </div>

      <p className="text-sm text-[var(--color-text-secondary)]">
        {t('auth.noAccount')}{' '}
        <button
          type="button"
          onClick={() => { setMode('signup'); setSignupStep(1); }}
          className="text-[var(--color-text-primary)] font-medium hover:underline"
        >
          {t('auth.signUp')}
        </button>
      </p>
    </motion.form>
  );

  const renderStep1 = () => (
    <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4 py-6">
      <h2 className="text-2xl font-bold text-center text-[var(--color-heading)]">Escolha o tipo de conta</h2>
      <div className="grid gap-3">
        {[
          { type: 'subscriber' as AccountType, icon: User, title: 'Assinante', desc: 'Acesse cursos, mentorias e conteúdos exclusivos' },
          { type: 'creator' as AccountType, icon: Palette, title: 'Criador / Mentor', desc: 'Crie cursos, ofereça mentorias e monetize seu conhecimento' },
          { type: 'company' as AccountType, icon: Building2, title: 'Empresa / Marca', desc: 'Venda produtos no marketplace' },
        ].map((opt) => (
          <button
            key={opt.type}
            type="button"
            onClick={() => { setAccountType(opt.type); setSignupStep(2); }}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 hover:border-[var(--color-text-primary)]/50 hover:bg-[var(--color-muted-surface)]
              ${accountType === opt.type ? 'border-[var(--color-text-primary)] bg-[var(--color-muted-surface)]' : 'border-[var(--color-border-login)] bg-[var(--color-surface)]'}`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[var(--color-muted-surface)] flex items-center justify-center flex-shrink-0">
                <opt.icon className="h-5 w-5 text-[var(--color-text-primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--color-heading)]">{opt.title}</h3>
                <p className="text-xs text-[var(--color-text-secondary)]">{opt.desc}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-[var(--color-border-login)]" /></div>
        <div className="relative flex justify-center text-xs uppercase"><span className="bg-[var(--color-bg)] px-2 text-[var(--color-text-secondary)]">ou</span></div>
      </div>

      {renderSocialButtons('signup')}

      <p className="text-center text-sm text-[var(--color-text-secondary)]">
        Já tem conta?{' '}
        <button type="button" onClick={() => setMode('login')} className="text-[var(--color-text-primary)] font-medium hover:underline">Entrar</button>
      </p>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4 py-6">
      <h2 className="text-xl font-bold text-center text-[var(--color-heading)]">Dados de acesso</h2>
      <div className="space-y-3">
        <GlowInput placeholder="Seu nome" icon={<User className="h-4 w-4" />} {...signupForm.register('displayName')} error={signupForm.formState.errors.displayName?.message} />
        <GlowInput placeholder="seu@email.com" type="email" icon={<Mail className="h-4 w-4" />} {...signupForm.register('email')} error={signupForm.formState.errors.email?.message} />
        <GlowInput placeholder="Senha (min. 8, maiúscula, número, especial)" type={showPassword ? 'text' : 'password'} icon={<Lock className="h-4 w-4" />} {...signupForm.register('password')} error={signupForm.formState.errors.password?.message} />
        <GlowInput placeholder="Confirmar senha" type={showPassword ? 'text' : 'password'} icon={<Lock className="h-4 w-4" />} {...signupForm.register('confirmPassword')} error={signupForm.formState.errors.confirmPassword?.message} />
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => setSignupStep(1)} className="flex-1 border-[var(--color-border-login)] text-[var(--color-text-primary)] hover:bg-[var(--color-muted-surface)]">
          <ArrowLeft className="mr-2 h-4 w-4" />Voltar
        </Button>
        {accountType === 'subscriber' ? (
          <button type="button" disabled={isSubmitting}
            className="flex-1 group/button relative inline-flex justify-center items-center overflow-hidden rounded-md bg-[var(--color-accent-red)] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[var(--color-accent-red-hover)] cursor-pointer disabled:opacity-50"
            onClick={async () => {
              const valid = await signupForm.trigger();
              if (valid) handleSignup(signupForm.getValues());
            }}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Criar Conta
            <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
              <div className="relative h-full w-8 bg-white/20" />
            </div>
          </button>
        ) : (
          <Button type="button" className="flex-1" onClick={async () => {
            const valid = await signupForm.trigger();
            if (valid) setSignupStep(3);
          }}>
            Próximo<ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );

  const renderCreatorStep = () => (
    <motion.div key="step3-creator" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      className="space-y-4 max-h-[60vh] overflow-y-auto pr-1 py-4"
    >
      <h2 className="text-xl font-bold text-center text-[var(--color-heading)]">Perfil Profissional</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Nome Completo *</Label>
          <Input value={creatorFullName} onChange={(e) => setCreatorFullName(e.target.value)} placeholder="Nome completo" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">CPF</Label>
          <Input value={creatorCpf} onChange={(e) => setCreatorCpf(formatCpf(e.target.value))} placeholder="000.000.000-00" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-[var(--color-text-primary)]">Telefone</Label>
        <Input value={creatorPhone} onChange={(e) => setCreatorPhone(formatPhone(e.target.value))} placeholder="+55 (11) 99999-9999" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-[var(--color-text-primary)]">Especialidades</Label>
        <div className="flex flex-wrap gap-1.5">
          {specialtyOptions.map((s) => (
            <Badge key={s} variant={creatorSpecialties.includes(s) ? 'default' : 'outline'}
              className="cursor-pointer text-xs" onClick={() => toggleSpecialty(s)}>
              {s}{creatorSpecialties.includes(s) && <X className="h-3 w-3 ml-1" />}
            </Badge>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-[var(--color-text-primary)]">Bio</Label>
        <Textarea value={creatorBio} onChange={(e) => setCreatorBio(e.target.value)} placeholder="Conte sobre sua trajetória..." rows={3} className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Anos de experiência</Label>
          <Input type="number" min="0" value={creatorExpYears} onChange={(e) => setCreatorExpYears(e.target.value)} placeholder="0" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Certificações</Label>
          <Textarea value={creatorCertifications} onChange={(e) => setCreatorCertifications(e.target.value)} placeholder="Ex: L'Oréal" rows={2} className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-[var(--color-text-primary)]">Descrição da experiência</Label>
        <Textarea value={creatorExpDesc} onChange={(e) => setCreatorExpDesc(e.target.value)} placeholder="Descreva sua experiência..." rows={2} className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-[var(--color-text-primary)]">Portfólio</Label>
        <Textarea value={creatorPortfolio} onChange={(e) => setCreatorPortfolio(e.target.value)} placeholder="https://..." rows={2} className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Instagram</Label>
          <Input value={creatorInstagram} onChange={(e) => setCreatorInstagram(e.target.value)} placeholder="@usuario" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">YouTube</Label>
          <Input value={creatorYoutube} onChange={(e) => setCreatorYoutube(e.target.value)} placeholder="URL" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Website</Label>
          <Input value={creatorWebsite} onChange={(e) => setCreatorWebsite(e.target.value)} placeholder="https://..." className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => setSignupStep(2)} className="flex-1 border-[var(--color-border-login)] text-[var(--color-text-primary)]">
          <ArrowLeft className="mr-2 h-4 w-4" />Voltar
        </Button>
        <button type="button" disabled={isSubmitting}
          className="flex-1 group/button relative inline-flex justify-center items-center overflow-hidden rounded-md bg-[var(--color-accent-red)] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[var(--color-accent-red-hover)] cursor-pointer disabled:opacity-50"
          onClick={() => handleSignup(signupForm.getValues())}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Criar Conta
          <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
            <div className="relative h-full w-8 bg-white/20" />
          </div>
        </button>
      </div>
    </motion.div>
  );

  const renderCompanyStep = () => (
    <motion.div key="step3-company" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      className="space-y-4 max-h-[60vh] overflow-y-auto pr-1 py-4"
    >
      <h2 className="text-xl font-bold text-center text-[var(--color-heading)]">Dados da Empresa</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Nome da Empresa *</Label>
          <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Razão Social" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Nome Fantasia</Label>
          <Input value={companyTradeName} onChange={(e) => setCompanyTradeName(e.target.value)} placeholder="Nome comercial" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">CNPJ</Label>
          <Input value={companyCnpj} onChange={(e) => setCompanyCnpj(formatCnpj(e.target.value))} placeholder="00.000.000/0000-00" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Segmento</Label>
          <Select value={companySegment} onValueChange={setCompanySegment}>
            <SelectTrigger className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]"><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>{segmentOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Responsável *</Label>
          <Input value={companyResponsible} onChange={(e) => setCompanyResponsible(e.target.value)} placeholder="Nome" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Tel. Responsável</Label>
          <Input value={companyRespPhone} onChange={(e) => setCompanyRespPhone(formatPhone(e.target.value))} placeholder="+55 (11) 99999-9999" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Tel. Comercial</Label>
          <Input value={companyCommPhone} onChange={(e) => setCompanyCommPhone(formatPhone(e.target.value))} placeholder="+55 (11) 3333-3333" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[var(--color-text-primary)]">Website</Label>
          <Input value={companyWebsite} onChange={(e) => setCompanyWebsite(e.target.value)} placeholder="https://..." className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
        </div>
      </div>
      <div className="border-t border-[var(--color-border-login)] pt-3">
        <Label className="text-sm font-semibold flex items-center gap-1 mb-3 text-[var(--color-text-primary)]"><MapPin className="h-4 w-4" />Endereço</Label>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 space-y-1.5">
            <Label className="text-xs text-[var(--color-text-primary)]">Rua</Label>
            <Input value={companyStreet} onChange={(e) => setCompanyStreet(e.target.value)} placeholder="Rua/Av." className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-[var(--color-text-primary)]">Nº</Label>
            <Input value={companyNumber} onChange={(e) => setCompanyNumber(e.target.value)} placeholder="Nº" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-[var(--color-text-primary)]">Complemento</Label>
            <Input value={companyComplement} onChange={(e) => setCompanyComplement(e.target.value)} placeholder="Sala..." className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-[var(--color-text-primary)]">Bairro</Label>
            <Input value={companyNeighborhood} onChange={(e) => setCompanyNeighborhood(e.target.value)} placeholder="Bairro" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-[var(--color-text-primary)]">Cidade</Label>
            <Input value={companyCity} onChange={(e) => setCompanyCity(e.target.value)} placeholder="Cidade" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-[var(--color-text-primary)]">UF</Label>
            <Select value={companyState} onValueChange={setCompanyState}>
              <SelectTrigger className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]"><SelectValue placeholder="UF" /></SelectTrigger>
              <SelectContent>{brazilStates.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-[var(--color-text-primary)]">CEP</Label>
            <Input value={companyZip} onChange={(e) => setCompanyZip(formatCep(e.target.value))} placeholder="00000-000" className="bg-[var(--color-surface)] border-[var(--color-border-login)] text-[var(--color-text-primary)]" />
          </div>
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => setSignupStep(2)} className="flex-1 border-[var(--color-border-login)] text-[var(--color-text-primary)]">
          <ArrowLeft className="mr-2 h-4 w-4" />Voltar
        </Button>
        <button type="button" disabled={isSubmitting}
          className="flex-1 group/button relative inline-flex justify-center items-center overflow-hidden rounded-md bg-[var(--color-accent-red)] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[var(--color-accent-red-hover)] cursor-pointer disabled:opacity-50"
          onClick={() => handleSignup(signupForm.getValues())}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Criar Conta
          <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
            <div className="relative h-full w-8 bg-white/20" />
          </div>
        </button>
      </div>
    </motion.div>
  );

  const renderForceReset = () => (
    <motion.div
      key="force-reset"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="text-center py-6 grid gap-4 h-full"
    >
      <div className="grid gap-3 mb-2">
        <div className="mx-auto h-16 w-16 rounded-full bg-yellow-500/10 flex items-center justify-center">
          <Lock className="h-8 w-8 text-yellow-500" />
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--color-heading)]">Alterar Senha Obrigatório</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Sua senha é temporária. Por segurança, crie uma nova senha para continuar.
        </p>
      </div>

      <div className="grid gap-3 items-center text-left">
        <div>
          <Label className="text-xs text-[var(--color-text-primary)]">Nova Senha</Label>
          <GlowInput
            placeholder="Nova senha (mín. 8 caracteres)"
            type={showPassword ? 'text' : 'password'}
            icon={<Lock className="h-4 w-4" />}
            value={newPassword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
          />
        </div>
        <div>
          <Label className="text-xs text-[var(--color-text-primary)]">Confirmar Nova Senha</Label>
          <GlowInput
            placeholder="Confirme a nova senha"
            type={showPassword ? 'text' : 'password'}
            icon={<Lock className="h-4 w-4" />}
            value={confirmNewPassword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmNewPassword(e.target.value)}
          />
        </div>
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-left"
        >
          {showPassword ? 'Ocultar senhas' : 'Mostrar senhas'}
        </button>
      </div>

      <div className="text-xs text-[var(--color-text-secondary)] text-left space-y-1">
        <p className={newPassword.length >= 8 ? 'text-green-500' : ''}>• Mínimo 8 caracteres</p>
        <p className={/[A-Z]/.test(newPassword) ? 'text-green-500' : ''}>• Uma letra maiúscula</p>
        <p className={/[0-9]/.test(newPassword) ? 'text-green-500' : ''}>• Um número</p>
        <p className={/[!@#$%^&*]/.test(newPassword) ? 'text-green-500' : ''}>• Um caractere especial (!@#$%^&*)</p>
      </div>

      <button
        type="button"
        disabled={isSubmitting}
        onClick={handleForcePasswordChange}
        className="w-full group/button relative inline-flex justify-center items-center overflow-hidden rounded-md bg-[var(--color-accent-red)] px-6 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-105 hover:bg-[var(--color-accent-red-hover)] hover:shadow-lg hover:shadow-red-500/30 cursor-pointer disabled:opacity-50"
      >
        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Alterar Senha e Continuar
        <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
          <div className="relative h-full w-8 bg-white/20" />
        </div>
      </button>
    </motion.div>
  );

  // === MAIN LAYOUT ===
  return (
    <div className="h-screen w-full bg-[var(--color-bg)] flex items-center justify-center p-4">
      <div className="w-[90%] lg:w-[70%] max-w-5xl flex justify-between h-[600px] rounded-xl overflow-hidden border border-[var(--color-border-login)]">
        {/* Left - Form */}
        <div
          className="w-full lg:w-1/2 px-6 lg:px-12 h-full relative overflow-hidden overflow-y-auto"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setMousePosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
          }}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Glow cursor effect */}
          <div
            className={`absolute pointer-events-none w-[500px] h-[500px] bg-gradient-to-r from-red-500/20 via-red-600/15 to-orange-500/10 rounded-full blur-3xl transition-opacity duration-200 ${
              isHovering ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              transform: `translate(${mousePosition.x - 250}px, ${mousePosition.y - 250}px)`,
              transition: 'transform 0.1s ease-out',
            }}
          />

          <div className="relative z-10 h-full">
            {/* Back button */}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="absolute top-4 left-0 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex items-center gap-1 text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </button>

            {/* Step indicator for signup */}
            {mode === 'signup' && (
              <div className="flex items-center gap-2 pt-14 pb-2">
                {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
                  <div key={step} className="flex items-center gap-2 flex-1">
                    <div className={`h-1.5 flex-1 rounded-full transition-colors ${step <= signupStep ? 'bg-[var(--color-text-primary)]' : 'bg-[var(--color-border-login)]'}`} />
                  </div>
                ))}
              </div>
            )}

            <AnimatePresence mode="wait">
              {mode === 'login' && renderLogin()}
              {mode === 'force-reset' && renderForceReset()}
              {mode === 'signup' && signupStep === 1 && renderStep1()}
              {mode === 'signup' && signupStep === 2 && renderStep2()}
              {mode === 'signup' && signupStep === 3 && accountType === 'creator' && renderCreatorStep()}
              {mode === 'signup' && signupStep === 3 && accountType === 'company' && renderCompanyStep()}
            </AnimatePresence>
          </div>
        </div>

        {/* Right - Image Carousel with fade and no black side bars */}
        <div className="hidden lg:block w-1/2 h-full overflow-hidden relative">
          <AnimatePresence mode="sync">
            <motion.div
              key={loginImages[loginImageIndex] || 'fallback'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
              className="absolute inset-0"
            >
              <img
                src={loginImages[loginImageIndex] || authSideImage}
                alt="Beauty professional background"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45"
                loading="lazy"
              />
              <img
                src={loginImages[loginImageIndex] || authSideImage}
                alt="Beauty professional"
                className="absolute inset-0 w-full h-full object-contain object-center"
                loading="lazy"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
