import { Outlet } from 'react-router-dom';
import { SubscriberLayout } from './SubscriberLayout';
import { CreatorLayout } from './CreatorLayout';
import { TenantLayout } from './TenantLayout';
import { BrandLayout } from './BrandLayout';
import { PlatformLayout } from './PlatformLayout';
import { DevOpsLayout } from './DevOpsLayout';

export function SubscriberLayoutOutlet() {
  return (
    <SubscriberLayout>
      <Outlet />
    </SubscriberLayout>
  );
}

export function CreatorLayoutOutlet() {
  return (
    <CreatorLayout>
      <Outlet />
    </CreatorLayout>
  );
}

export function TenantLayoutOutlet() {
  return (
    <TenantLayout>
      <Outlet />
    </TenantLayout>
  );
}

export function BrandLayoutOutlet() {
  return (
    <BrandLayout>
      <Outlet />
    </BrandLayout>
  );
}

export function PlatformLayoutOutlet() {
  return (
    <PlatformLayout>
      <Outlet />
    </PlatformLayout>
  );
}

export function DevOpsLayoutOutlet() {
  return (
    <DevOpsLayout>
      <Outlet />
    </DevOpsLayout>
  );
}
