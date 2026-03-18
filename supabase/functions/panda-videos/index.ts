import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PANDA_API_BASE = "https://api-v2.pandavideo.com.br";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Verify user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = user.id;

    // Check user roles - allow global admins, tenant admins, and collaborators
    const { data: roles } = await supabase.rpc("get_user_roles", { _user_id: userId });
    const allowedRoles = ["super_admin", "developer_admin", "tenant_admin", "collaborator"];
    const hasAccess = roles?.some((r: any) => allowedRoles.includes(r.role));

    if (!hasAccess) {
      return new Response(JSON.stringify({ error: "Insufficient permissions" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Determine if user is admin (can configure) or creator (can only upload)
    const isAdmin = roles?.some((r: any) =>
      ["super_admin", "developer_admin", "tenant_admin"].includes(r.role)
    );

    const body = await req.json();
    const { action, ...params } = body;

    // Get Panda Videos API key from secrets
    const pandaApiKey = Deno.env.get("PANDA_VIDEOS_API_KEY");

    switch (action) {
      // ---- Admin actions ----
      case "check_connection": {
        if (!pandaApiKey) {
          return new Response(
            JSON.stringify({ connected: false, message: "API key not configured" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        // Test connection to Panda Videos
        const res = await fetch(`${PANDA_API_BASE}/folders`, {
          headers: { Authorization: pandaApiKey, accept: "application/json" },
        });
        return new Response(
          JSON.stringify({ connected: res.ok, status: res.status }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "list_folders": {
        if (!pandaApiKey) throw new Error("Panda Videos API key not configured");
        const res = await fetch(`${PANDA_API_BASE}/folders`, {
          headers: { Authorization: pandaApiKey, accept: "application/json" },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(`Panda API error [${res.status}]: ${JSON.stringify(data)}`);
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "list_videos": {
        if (!pandaApiKey) throw new Error("Panda Videos API key not configured");
        const folderId = params.folder_id ? `?folder_id=${params.folder_id}` : "";
        const res = await fetch(`${PANDA_API_BASE}/videos${folderId}`, {
          headers: { Authorization: pandaApiKey, accept: "application/json" },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(`Panda API error [${res.status}]: ${JSON.stringify(data)}`);
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ---- Creator actions (upload) ----
      case "create_upload_link": {
        if (!pandaApiKey) throw new Error("Panda Videos API key not configured");
        const { title, folder_id, description } = params;
        if (!title) throw new Error("Video title is required");

        const payload: any = { title };
        if (folder_id) payload.folder_id = folder_id;
        if (description) payload.description = description;

        const res = await fetch(`${PANDA_API_BASE}/videos`, {
          method: "POST",
          headers: {
            Authorization: pandaApiKey,
            "Content-Type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(`Panda API error [${res.status}]: ${JSON.stringify(data)}`);

        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_video": {
        if (!pandaApiKey) throw new Error("Panda Videos API key not configured");
        const { video_id } = params;
        if (!video_id) throw new Error("Video ID is required");

        const res = await fetch(`${PANDA_API_BASE}/videos/${video_id}`, {
          headers: { Authorization: pandaApiKey, accept: "application/json" },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(`Panda API error [${res.status}]: ${JSON.stringify(data)}`);

        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "delete_video": {
        if (!isAdmin) {
          return new Response(JSON.stringify({ error: "Only admins can delete videos" }), {
            status: 403,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (!pandaApiKey) throw new Error("Panda Videos API key not configured");
        const { video_id } = params;
        if (!video_id) throw new Error("Video ID is required");

        const res = await fetch(`${PANDA_API_BASE}/videos/${video_id}`, {
          method: "DELETE",
          headers: { Authorization: pandaApiKey, accept: "application/json" },
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(`Panda API error [${res.status}]: ${JSON.stringify(data)}`);
        }

        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ---- Admin-only: manage settings ----
      case "save_settings": {
        if (!isAdmin) {
          return new Response(JSON.stringify({ error: "Only admins can manage settings" }), {
            status: 403,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const { tenant_id, is_enabled, config } = params;
        const { data: existing } = await supabase
          .from("video_provider_settings")
          .select("id")
          .eq("provider", "panda_videos")
          .maybeSingle();

        if (existing) {
          const { error } = await supabase
            .from("video_provider_settings")
            .update({ is_enabled, config, configured_by: userId })
            .eq("id", existing.id);
          if (error) throw error;
        } else {
          const { error } = await supabase.from("video_provider_settings").insert({
            provider: "panda_videos",
            tenant_id: tenant_id || null,
            is_enabled,
            config: config || {},
            configured_by: userId,
          });
          if (error) throw error;
        }

        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_settings": {
        const { data } = await supabase
          .from("video_provider_settings")
          .select("*")
          .eq("provider", "panda_videos")
          .maybeSingle();

        return new Response(JSON.stringify(data || { is_enabled: false, config: {} }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      default:
        return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
  } catch (error: unknown) {
    console.error("Panda Videos edge function error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
