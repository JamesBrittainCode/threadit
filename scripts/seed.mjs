import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

async function ensureUser({ email, password, username, displayName }) {
  const { data: list } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
  const existing = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) return existing;

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username, display_name: displayName }
  });
  if (error) throw error;
  return data.user;
}

function makePath(parentPath, id) {
  const part = id.toString(36).padStart(8, "0");
  return parentPath ? `${parentPath}.${part}` : part;
}

async function createComment({ postId, authorId, body, parentId = null }) {
  let parentPath = null;
  let depth = 0;
  if (parentId) {
    const { data: parent, error } = await supabase.from("comments").select("path,depth").eq("id", parentId).single();
    if (error) throw error;
    parentPath = parent.path;
    depth = parent.depth + 1;
  }

  const { data: inserted, error } = await supabase
    .from("comments")
    .insert({ post_id: postId, author_id: authorId, parent_id: parentId, body, depth, path: "pending" })
    .select("id")
    .single();
  if (error) throw error;

  const path = makePath(parentPath, inserted.id);
  const { error: updateError } = await supabase.from("comments").update({ path }).eq("id", inserted.id);
  if (updateError) throw updateError;
  return inserted.id;
}

async function main() {
  console.log("Seeding Threadit…");

  const alice = await ensureUser({
    email: "alice@threadit.dev",
    password: "password123",
    username: "alice",
    displayName: "Alice"
  });
  const bob = await ensureUser({
    email: "bob@threadit.dev",
    password: "password123",
    username: "bob",
    displayName: "Bob"
  });
  const carol = await ensureUser({
    email: "carol@threadit.dev",
    password: "password123",
    username: "carol",
    displayName: "Carol"
  });

  const users = { alice: alice.id, bob: bob.id, carol: carol.id };

  const { data: existingCommunities } = await supabase.from("communities").select("id,slug").in("slug", ["welcome", "buildinpublic"]);
  const existingBySlug = new Map((existingCommunities ?? []).map((c) => [c.slug, c]));

  const communityRows = [
    { slug: "welcome", name: "Welcome to Threadit", description: "Start here. Introduce yourself and explore the platform.", created_by: users.alice },
    { slug: "buildinpublic", name: "Build in public", description: "Share progress, learnings, and demos.", created_by: users.bob }
  ];

  for (const c of communityRows) {
    if (existingBySlug.has(c.slug)) continue;
    const { error } = await supabase.from("communities").insert(c);
    if (error) throw error;
  }

  const { data: communities } = await supabase.from("communities").select("id,slug").in("slug", ["welcome", "buildinpublic"]);
  const cWelcome = communities.find((c) => c.slug === "welcome");
  const cBip = communities.find((c) => c.slug === "buildinpublic");

  // Memberships + roles
  await supabase.from("community_members").upsert(
    [
      { community_id: cWelcome.id, user_id: users.alice },
      { community_id: cWelcome.id, user_id: users.bob },
      { community_id: cWelcome.id, user_id: users.carol },
      { community_id: cBip.id, user_id: users.alice },
      { community_id: cBip.id, user_id: users.bob }
    ],
    { onConflict: "community_id,user_id" }
  );

  await supabase.from("community_roles").upsert(
    [
      { community_id: cWelcome.id, user_id: users.alice, role: "owner" },
      { community_id: cBip.id, user_id: users.bob, role: "owner" }
    ],
    { onConflict: "community_id,user_id,role" }
  );

  // Rules
  await supabase.from("community_rules").upsert(
    [
      { community_id: cWelcome.id, title: "Be kind", description: "Keep it constructive.", position: 1 },
      { community_id: cWelcome.id, title: "No spam", description: "Self-promo is fine, spam is not.", position: 2 }
    ],
    { onConflict: "id" }
  );

  // Posts
  const { data: post1, error: post1Error } = await supabase
    .from("posts")
    .insert({
      community_id: cWelcome.id,
      author_id: users.alice,
      type: "text",
      title: "Welcome to Threadit",
      body: "This is a demo community. Try creating a post, voting, and replying.\n\nMention someone like @bob to test notifications."
    })
    .select("id")
    .single();
  if (post1Error) throw post1Error;

  const { data: post2, error: post2Error } = await supabase
    .from("posts")
    .insert({
      community_id: cBip.id,
      author_id: users.bob,
      type: "link",
      title: "Shipping Threadit v1",
      url: "https://supabase.com/"
    })
    .select("id")
    .single();
  if (post2Error) throw post2Error;

  // Comments (creates notifications too)
  const c1 = await createComment({ postId: post1.id, authorId: users.bob, body: "Nice! Excited to try this out." });
  await createComment({ postId: post1.id, authorId: users.alice, body: "Thanks! Replying to you here.", parentId: c1 });
  await createComment({ postId: post1.id, authorId: users.carol, body: "Hello everyone 👋" });

  await createComment({ postId: post2.id, authorId: users.alice, body: "Great progress — keep going!" });

  console.log("Seed complete.");
  console.log("Demo accounts:");
  console.log("- alice@threadit.dev / password123");
  console.log("- bob@threadit.dev / password123");
  console.log("- carol@threadit.dev / password123");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

