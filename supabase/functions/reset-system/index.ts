import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const log: string[] = [];

    // 1. Delete all data from dependent tables first (respecting FK order)
    const tablesToClear = [
      "lesson_ratings",
      "lesson_questions",
      "event_registrations",
      "mentorship_purchases",
      "enrollments",
      "course_views",
      "lessons",
      "course_modules",
      "courses",
      "events",
      "mentorships",
      "mentor_availability",
      "products",
      "creator_profiles",
      "company_profiles",
      "user_subscriptions",
      "user_roles",
      "tenant_members",
      "tenants",
      "profiles",
      "video_provider_settings",
      "platform_docs",
    ];

    for (const table of tablesToClear) {
      const { error, count } = await supabaseAdmin
        .from(table)
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000"); // delete all rows

      if (error) {
        log.push(`❌ ${table}: ${error.message}`);
      } else {
        log.push(`✅ ${table}: limpo`);
      }
    }

    // 2. Delete all auth users
    const { data: usersData } = await supabaseAdmin.auth.admin.listUsers();
    const users = usersData?.users || [];
    let deletedUsers = 0;

    for (const user of users) {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(user.id);
      if (error) {
        log.push(`❌ Auth user ${user.email}: ${error.message}`);
      } else {
        deletedUsers++;
      }
    }
    log.push(`✅ ${deletedUsers} usuário(s) de auth deletado(s)`);

    // 3. Clean storage buckets
    const buckets = ["avatars", "course-assets"];
    for (const bucket of buckets) {
      try {
        const { data: files } = await supabaseAdmin.storage
          .from(bucket)
          .list("", { limit: 1000 });

        if (files && files.length > 0) {
          const paths = files.map((f) => f.name);
          await supabaseAdmin.storage.from(bucket).remove(paths);
          log.push(`✅ Storage ${bucket}: ${paths.length} arquivo(s) removido(s)`);
        } else {
          log.push(`✅ Storage ${bucket}: já vazio`);
        }
      } catch (e) {
        log.push(`⚠️ Storage ${bucket}: ${e.message}`);
      }
    }

    return new Response(
      JSON.stringify({
        message: "🧹 Sistema completamente zerado!",
        details: log,
        nextStep: "Agora envie os e-mails reais para criar os usuários de teste.",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
