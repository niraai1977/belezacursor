import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

    const body = await req.json();
    const { email, password, accountType, displayName, creatorData, companyData } = body;

    if (!email || !password || !accountType) {
      return new Response(
        JSON.stringify({ error: "Email, senha e tipo de conta são obrigatórios." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Map account type to role
    const roleMap: Record<string, string> = {
      subscriber: "subscriber",
      creator: "collaborator",
      company: "company",
    };
    const role = roleMap[accountType];
    if (!role) {
      return new Response(
        JSON.stringify({ error: "Tipo de conta inválido." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Create user
    const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: false,
      user_metadata: { display_name: displayName || email.split("@")[0] },
    });

    if (createError) {
      const msg = createError.message.includes("already been registered")
        ? "Este email já está cadastrado."
        : createError.message;
      return new Response(
        JSON.stringify({ error: msg }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const userId = userData.user!.id;

    // Resolve tenant for tenant-scoped roles (best effort)
    let targetTenantId: string | null = null;
    if (accountType !== "subscriber") {
      const { data: tenantRow } = await supabaseAdmin
        .from("tenants")
        .select("id")
        .eq("status", "active")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      targetTenantId = tenantRow?.id ?? null;
    }

    // The handle_new_user trigger creates a default subscriber role.
    // To avoid creator/company falling back as subscriber, update that row to the selected role.
    const { data: existingRole, error: roleLookupError } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (roleLookupError) {
      throw new Error(`Erro ao consultar papéis do usuário: ${roleLookupError.message}`);
    }

    if (existingRole?.id) {
      const { error: roleUpdateError } = await supabaseAdmin
        .from("user_roles")
        .update({ role, tenant_id: targetTenantId })
        .eq("id", existingRole.id);

      if (roleUpdateError) {
        throw new Error(`Erro ao atualizar papel do usuário: ${roleUpdateError.message}`);
      }
    } else {
      const { error: roleInsertError } = await supabaseAdmin.from("user_roles").insert({
        user_id: userId,
        role,
        tenant_id: targetTenantId,
      });

      if (roleInsertError) {
        throw new Error(`Erro ao criar papel do usuário: ${roleInsertError.message}`);
      }
    }

    // Ensure tenant membership for creator/company accounts
    if (targetTenantId) {
      await supabaseAdmin
        .from("tenant_members")
        .delete()
        .eq("user_id", userId)
        .eq("tenant_id", targetTenantId);

      await supabaseAdmin.from("tenant_members").insert({
        user_id: userId,
        tenant_id: targetTenantId,
        is_active: true,
      });
    }

    // Update display_name in profile
    if (displayName) {
      await supabaseAdmin
        .from("profiles")
        .update({ display_name: displayName })
        .eq("user_id", userId);
    }

    // Save creator profile
    if (accountType === "creator" && creatorData) {
      await supabaseAdmin.from("creator_profiles").insert({
        user_id: userId,
        full_name: creatorData.fullName || displayName || "",
        cpf: creatorData.cpf || null,
        phone: creatorData.phone || null,
        specialties: creatorData.specialties || [],
        bio: creatorData.bio || null,
        portfolio_urls: creatorData.portfolioUrls || [],
        certifications: creatorData.certifications || [],
        experience_years: creatorData.experienceYears || 0,
        experience_description: creatorData.experienceDescription || null,
        instagram_url: creatorData.instagramUrl || null,
        youtube_url: creatorData.youtubeUrl || null,
        website_url: creatorData.websiteUrl || null,
      });
    }

    // Save company profile
    if (accountType === "company" && companyData) {
      await supabaseAdmin.from("company_profiles").insert({
        user_id: userId,
        company_name: companyData.companyName || "",
        trade_name: companyData.tradeName || null,
        cnpj: companyData.cnpj || null,
        responsible_name: companyData.responsibleName || displayName || "",
        responsible_phone: companyData.responsiblePhone || null,
        commercial_phone: companyData.commercialPhone || null,
        segment: companyData.segment || null,
        website_url: companyData.websiteUrl || null,
        address_street: companyData.addressStreet || null,
        address_number: companyData.addressNumber || null,
        address_complement: companyData.addressComplement || null,
        address_neighborhood: companyData.addressNeighborhood || null,
        address_city: companyData.addressCity || null,
        address_state: companyData.addressState || null,
        address_zip: companyData.addressZip || null,
      });
    }

    return new Response(
      JSON.stringify({
        message: "Conta criada com sucesso! Verifique seu email para confirmar.",
        userId,
        role,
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
