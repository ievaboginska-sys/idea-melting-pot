import { signup } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/AuthForm";

export default function SignupPage() {
  return <AuthForm mode="signup" action={signup} />;
}
