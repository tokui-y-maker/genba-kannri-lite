import { signIn } from "@/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  return (
    <main className="container-page max-w-md">
      <h1 className="mb-4 text-2xl font-bold">ログイン</h1>
      <form
        action={async (formData) => {
          "use server";
          await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            redirectTo: "/dashboard"
          });
        }}
        className="space-y-3 rounded-lg bg-white p-4 shadow"
      >
        <Input type="email" name="email" placeholder="email" required />
        <Input type="password" name="password" placeholder="password" required />
        <Button type="submit">ログイン</Button>
      </form>
    </main>
  );
}
