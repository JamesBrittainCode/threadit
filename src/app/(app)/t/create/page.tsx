import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/supabase/auth";
import { CreateCommunityForm } from "@/components/community/create-community-form";

export default async function CreateCommunityPage() {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6">
      <h1 className="text-xl font-semibold tracking-tight">Create a community</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Communities are called <span className="font-medium">t/</span> on Threadit.
      </p>
      <div className="mt-6">
        <CreateCommunityForm />
      </div>
    </div>
  );
}

