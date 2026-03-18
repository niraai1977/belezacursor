import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface TestUser {
  email: string;
  password: string;
  role: string;
  displayName: string;
}

const TEST_USERS: TestUser[] = [
  { email: "mariadesousa@gmail.com", password: "Test@2024!", role: "subscriber", displayName: "Maria de Sousa" },
  { email: "renatamacedo@gmail.com", password: "Test@2024!", role: "collaborator", displayName: "Renata Macedo" },
  { email: "franciscoterra@gmail.com", password: "Test@2024!", role: "company", displayName: "Francisco Terra" },
  { email: "marianasousa@gmail.com", password: "Test@2024!", role: "tenant_admin", displayName: "Mariana Sousa" },
  { email: "ongam.sousa@gmail.com", password: "Test@2024!", role: "super_admin", displayName: "Ongam Sousa" },
  { email: "niraai1977@gmail.com", password: "Test@2024!", role: "developer_admin", displayName: "Nira AI Dev" },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const results: { email: string; role: string; success: boolean; error?: string }[] = [];
    let demoTenantId: string | null = null;

    // Check/create demo tenant
    const { data: existingTenant } = await supabaseAdmin
      .from("tenants")
      .select("id")
      .eq("slug", "beautystream-demo")
      .single();

    if (existingTenant) {
      demoTenantId = existingTenant.id;
    }

    for (const testUser of TEST_USERS) {
      try {
        let userId: string;

        // Try to create user, if exists update password
        const { data: newUser, error: createError } =
          await supabaseAdmin.auth.admin.createUser({
            email: testUser.email,
            password: testUser.password,
            email_confirm: true,
            user_metadata: { display_name: testUser.displayName },
          });

        if (createError) {
          if (createError.message.includes("already been registered")) {
            const { data: { users } } = await supabaseAdmin.auth.admin.listUsers();
            const existing = users?.find(u => u.email === testUser.email);
            if (!existing) {
              results.push({ email: testUser.email, role: testUser.role, success: false, error: "User not found" });
              continue;
            }
            userId = existing.id;
            await supabaseAdmin.auth.admin.updateUserById(userId, {
              password: testUser.password,
              email_confirm: true,
            });
          } else {
            results.push({ email: testUser.email, role: testUser.role, success: false, error: createError.message });
            continue;
          }
        } else {
          userId = newUser.user.id;
        }

        // Create demo tenant if super_admin and no tenant yet
        if (testUser.role === "super_admin" && !demoTenantId) {
          const { data: newTenant } = await supabaseAdmin
            .from("tenants")
            .insert({
              name: "BeautyStream Demo",
              slug: "beautystream-demo",
              status: "active",
              plan: "professional",
              owner_id: userId,
            })
            .select("id")
            .single();
          if (newTenant) demoTenantId = newTenant.id;
        }

        // ---- ROLE ASSIGNMENT ----
        // The trigger `handle_new_user` auto-inserts a 'subscriber' role on user creation.
        // We need to UPDATE that row to the correct role instead of delete+insert,
        // because the trigger fires synchronously during createUser.
        const isGlobalRole = ["super_admin", "developer_admin"].includes(testUser.role);
        const targetTenantId = isGlobalRole ? null : demoTenantId;

        // First, try to update the existing subscriber role created by the trigger
        const { data: existingRole } = await supabaseAdmin
          .from("user_roles")
          .select("id")
          .eq("user_id", userId)
          .limit(1)
          .single();

        if (existingRole) {
          // Update the existing role to the correct one
          await supabaseAdmin
            .from("user_roles")
            .update({
              role: testUser.role,
              tenant_id: targetTenantId,
            })
            .eq("id", existingRole.id);
        } else {
          // No existing role (shouldn't happen with trigger, but just in case)
          await supabaseAdmin
            .from("user_roles")
            .insert({
              user_id: userId,
              role: testUser.role,
              tenant_id: targetTenantId,
            });
        }

        // For subscriber role, it's the default — already assigned above
        // For non-global roles, also add tenant membership
        // Add tenant membership for ALL users so they can access tenant data
        if (demoTenantId) {
          await supabaseAdmin
            .from("tenant_members")
            .delete()
            .eq("user_id", userId)
            .eq("tenant_id", demoTenantId);

          await supabaseAdmin
            .from("tenant_members")
            .insert({
              user_id: userId,
              tenant_id: demoTenantId,
              is_active: true,
            });
        }

        // Profile
        await supabaseAdmin.from("profiles").upsert({
          user_id: userId,
          display_name: testUser.displayName,
        }, { onConflict: "user_id" });

        results.push({ email: testUser.email, role: testUser.role, success: true });
      } catch (error) {
        results.push({ email: testUser.email, role: testUser.role, success: false, error: error.message });
      }
    }

    return new Response(
      JSON.stringify({
        message: "Usuários criados/atualizados com sucesso!",
        results,
        demoTenantId,
        credentials: TEST_USERS.map((u) => ({
          email: u.email,
          password: u.password,
          role: u.role,
        })),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
