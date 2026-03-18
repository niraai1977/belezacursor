import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verify the caller is a tenant_admin or super_admin
    const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user: caller }, error: callerError } = await userClient.auth.getUser()
    if (callerError || !caller) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Use admin client for privileged operations
    const adminClient = createClient(supabaseUrl, serviceRoleKey)

    // Check caller has tenant_admin or super_admin role
    const { data: callerRoles } = await adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', caller.id)
    
    const roles = (callerRoles || []).map(r => r.role)
    if (!roles.includes('tenant_admin') && !roles.includes('super_admin')) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { action, ...params } = await req.json()

    // === LIST USERS (with emails from auth) ===
    if (action === 'list_users') {
      const { tenant_id } = params
      if (!tenant_id) {
        return new Response(JSON.stringify({ error: 'tenant_id required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Get tenant members
      const { data: members, error: membersError } = await adminClient
        .from('tenant_members')
        .select('user_id, is_active, joined_at')
        .eq('tenant_id', tenant_id)
        .order('joined_at', { ascending: false })

      if (membersError) throw membersError
      if (!members?.length) {
        return new Response(JSON.stringify({ users: [] }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const userIds = members.map(m => m.user_id)

      // Get profiles
      const { data: profiles } = await adminClient
        .from('profiles')
        .select('user_id, display_name, avatar_url, phone, bio')
        .in('user_id', userIds)

      // Get roles
      const { data: userRoles } = await adminClient
        .from('user_roles')
        .select('user_id, role')
        .in('user_id', userIds)

      // Get emails from auth.users via admin API
      const { data: { users: authUsers }, error: authError } = await adminClient.auth.admin.listUsers({
        perPage: 1000,
      })
      if (authError) throw authError

      const authMap = new Map(authUsers.map(u => [u.id, u]))

      // Filter out developer_admin users
      const devAdminIds = new Set(
        (userRoles || [])
          .filter(r => r.role === 'developer_admin')
          .map(r => r.user_id)
      )

      const users = members
        .filter(m => !devAdminIds.has(m.user_id))
        .map(m => {
          const profile = profiles?.find(p => p.user_id === m.user_id)
          const authUser = authMap.get(m.user_id)
          const memberRoles = (userRoles || [])
            .filter(r => r.user_id === m.user_id)
            .map(r => r.role)

          return {
            user_id: m.user_id,
            display_name: profile?.display_name || authUser?.email?.split('@')[0] || 'Sem nome',
            email: authUser?.email || '',
            phone: profile?.phone || '',
            avatar_url: profile?.avatar_url || '',
            roles: memberRoles.length > 0 ? memberRoles : ['subscriber'],
            is_active: m.is_active,
            joined_at: m.joined_at,
            created_at: authUser?.created_at || m.joined_at,
            must_change_password: authUser?.user_metadata?.must_change_password || false,
          }
        })

      return new Response(JSON.stringify({ users }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // === RESET PASSWORD (generate temp password) ===
    if (action === 'reset_password') {
      const { user_id } = params
      if (!user_id) {
        return new Response(JSON.stringify({ error: 'user_id required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Check target user is not a developer_admin
      const { data: targetRoles } = await adminClient
        .from('user_roles')
        .select('role')
        .eq('user_id', user_id)
      
      if ((targetRoles || []).some(r => r.role === 'developer_admin' || r.role === 'super_admin')) {
        return new Response(JSON.stringify({ error: 'Cannot reset password for this user' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Generate temporary password
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$'
      let tempPassword = ''
      for (let i = 0; i < 12; i++) {
        tempPassword += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      // Ensure it meets requirements
      tempPassword = 'T' + tempPassword.slice(1, 9) + '1!a'

      // Update user password and set must_change_password flag
      const { error: updateError } = await adminClient.auth.admin.updateUser(user_id, {
        password: tempPassword,
        user_metadata: { must_change_password: true },
      })

      if (updateError) throw updateError

      return new Response(JSON.stringify({ 
        success: true,
        temp_password: tempPassword,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // === INVITE COLLABORATOR (create/reactivate + temp password + tenant link) ===
    if (action === 'invite_collaborator') {
      const { tenant_id, email } = params
      if (!tenant_id || !email) {
        return new Response(JSON.stringify({ error: 'tenant_id and email required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const normalizedEmail = String(email).trim().toLowerCase()
      const emailLocal = normalizedEmail.split('@')[0] || 'usuario'

      // Generate temporary password
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$'
      let tempPassword = ''
      for (let i = 0; i < 12; i++) {
        tempPassword += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      tempPassword = 'T' + tempPassword.slice(1, 9) + '1!a'

      const { data: { users: authUsers }, error: listError } = await adminClient.auth.admin.listUsers({
        perPage: 1000,
      })
      if (listError) throw listError

      const existingUser = authUsers.find(u => (u.email || '').toLowerCase() === normalizedEmail)
      let targetUserId = existingUser?.id
      let created = false

      if (!targetUserId) {
        const { data: createdUser, error: createError } = await adminClient.auth.admin.createUser({
          email: normalizedEmail,
          password: tempPassword,
          email_confirm: true,
          user_metadata: {
            display_name: emailLocal,
            must_change_password: true,
          },
        })
        if (createError) throw createError
        targetUserId = createdUser.user?.id
        created = true
      } else {
        const { error: updateError } = await adminClient.auth.admin.updateUserById(targetUserId, {
          password: tempPassword,
          user_metadata: {
            ...(existingUser?.user_metadata || {}),
            must_change_password: true,
          },
        })
        if (updateError) throw updateError
      }

      if (!targetUserId) {
        throw new Error('Failed to resolve invited user')
      }

      // Protect global admin accounts
      const { data: targetRoles } = await adminClient
        .from('user_roles')
        .select('role')
        .eq('user_id', targetUserId)

      if ((targetRoles || []).some(r => r.role === 'developer_admin' || r.role === 'super_admin')) {
        return new Response(JSON.stringify({ error: 'Cannot invite global admin as collaborator' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Ensure profile exists/updated
      const { data: existingProfile } = await adminClient
        .from('profiles')
        .select('id')
        .eq('user_id', targetUserId)
        .maybeSingle()

      if (!existingProfile) {
        await adminClient.from('profiles').insert({
          user_id: targetUserId,
          display_name: emailLocal,
        })
      }

      // Ensure collaborator role exists for this tenant
      const { data: existingCollaboratorRole } = await adminClient
        .from('user_roles')
        .select('id, tenant_id')
        .eq('user_id', targetUserId)
        .eq('role', 'collaborator')
        .maybeSingle()

      if (!existingCollaboratorRole) {
        await adminClient.from('user_roles').insert({
          user_id: targetUserId,
          role: 'collaborator',
          tenant_id,
          granted_by: caller.id,
        })
      } else if (!existingCollaboratorRole.tenant_id) {
        await adminClient
          .from('user_roles')
          .update({ tenant_id })
          .eq('id', existingCollaboratorRole.id)
      }

      // Ensure tenant membership is active
      const { data: existingMember } = await adminClient
        .from('tenant_members')
        .select('id, is_active')
        .eq('tenant_id', tenant_id)
        .eq('user_id', targetUserId)
        .maybeSingle()

      if (!existingMember) {
        await adminClient.from('tenant_members').insert({
          tenant_id,
          user_id: targetUserId,
          is_active: true,
        })
      } else if (!existingMember.is_active) {
        await adminClient
          .from('tenant_members')
          .update({ is_active: true })
          .eq('id', existingMember.id)
      }

      return new Response(JSON.stringify({
        success: true,
        user_id: targetUserId,
        temp_password: tempPassword,
        created,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // === DEACTIVATE USER ===
    if (action === 'deactivate_user') {
      const { user_id, tenant_id } = params
      if (!user_id || !tenant_id) {
        return new Response(JSON.stringify({ error: 'user_id and tenant_id required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Check target is not developer_admin or super_admin
      const { data: targetRoles } = await adminClient
        .from('user_roles')
        .select('role')
        .eq('user_id', user_id)
      
      if ((targetRoles || []).some(r => r.role === 'developer_admin' || r.role === 'super_admin')) {
        return new Response(JSON.stringify({ error: 'Cannot deactivate this user' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Remove tenant-level roles only for this tenant
      await adminClient
        .from('user_roles')
        .delete()
        .eq('user_id', user_id)
        .eq('tenant_id', tenant_id)
        .in('role', ['subscriber', 'collaborator', 'company', 'tenant_admin'])

      // Deactivate tenant membership
      await adminClient
        .from('tenant_members')
        .update({ is_active: false })
        .eq('user_id', user_id)
        .eq('tenant_id', tenant_id)

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: 'Unknown action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
