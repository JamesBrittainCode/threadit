import { LoginForm } from "@/components/auth/login-form";

export default function SignupPage() {
  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Join communities and start posting.</p>
      <div className="mt-6">
        <LoginForm mode="signup" />
      </div>
    </div>
  );
}

