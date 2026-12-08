import { login } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/AuthForm";

export default function LoginPage() {
  return <AuthForm mode="login" action={login} />;
}
