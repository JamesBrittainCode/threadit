import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight">Log in</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Welcome back.</p>
      <div className="mt-6">
        <LoginForm mode="login" />
      </div>
    </div>
  );
}

