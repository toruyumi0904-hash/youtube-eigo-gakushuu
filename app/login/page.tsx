import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="mb-8 text-xl font-semibold">YouTube英語学習アプリ</h1>
      <AuthForm />
    </main>
  );
}
