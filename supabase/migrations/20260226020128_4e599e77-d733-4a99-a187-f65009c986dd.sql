-- Fix roles: update each user to their correct role
-- NOTA: Esta migração contém dados de teste específicos.
-- Comentado para evitar erros em bancos de dados vazios.

-- marianasousa = tenant_admin
-- UPDATE public.user_roles SET role = 'tenant_admin', tenant_id = 'bf63c595-65f3-4d9c-ba11-0b2d492e2663' WHERE user_id = '3002f827-b803-448e-9353-b07655651891';

-- ongam.sousa = super_admin  
-- UPDATE public.user_roles SET role = 'super_admin', tenant_id = NULL WHERE user_id = '7174635c-d305-47fd-9706-342805271000';

-- niraai1977 = developer_admin
-- UPDATE public.user_roles SET role = 'developer_admin', tenant_id = NULL WHERE user_id = '6a108a2a-3a1a-414b-8109-d06897eb0242';

-- renatamacedo = collaborator
-- UPDATE public.user_roles SET role = 'collaborator', tenant_id = 'bf63c595-65f3-4d9c-ba11-0b2d492e2663' WHERE user_id = 'e332153a-78c0-4912-9a23-8fd0bef8bda7';

-- franciscoterra = company
-- UPDATE public.user_roles SET role = 'company', tenant_id = 'bf63c595-65f3-4d9c-ba11-0b2d492e2663' WHERE user_id = '5ca61a3e-c652-44ec-b24d-704ccd90e80d';

-- mariadesousa = subscriber (already correct, just ensure tenant_id is null)
-- UPDATE public.user_roles SET role = 'subscriber', tenant_id = NULL WHERE user_id = '72d2765e-8d58-4562-88f4-3882a37810e3';

-- Also ensure tenant memberships for tenant-scoped roles
-- INSERT INTO public.tenant_members (user_id, tenant_id, is_active)
-- VALUES 
--   ('3002f827-b803-448e-9353-b07655651891', 'bf63c595-65f3-4d9c-ba11-0b2d492e2663', true),
--   ('e332153a-78c0-4912-9a23-8fd0bef8bda7', 'bf63c595-65f3-4d9c-ba11-0b2d492e2663', true),
--   ('5ca61a3e-c652-44ec-b24d-704ccd90e80d', 'bf63c595-65f3-4d9c-ba11-0b2d492e2663', true)
-- ON CONFLICT (user_id, tenant_id) DO NOTHING;
