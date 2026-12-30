import { authenticate } from "./actions";

const messages: Record<string, string> = {
  setup: "Supabase is not connected yet. Follow the README.",
  age: "Confirm that you are 18 or older to create an account.",
  signupfail: "Could not create the account. Use a valid email and a password of 8 or more characters.",
  check: "Check your email and confirm your address, then sign in here.",
  loginfail: "Could not sign in. Check your email and password, and confirm your email first.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m = "" } = await searchParams;
  return (
    <form action={authenticate} className="panel narrow">
      <h1 className="text-4xl">Come in</h1>
      <p className="hint">Sign in, or create an account to save your first dream.</p>
      {messages[m] && <p role="status">{messages[m]}</p>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" minLength={8} required /></label>
      <button className="btn" name="intent" value="login">Sign in</button>
      <label className="!flex items-center gap-2"><input type="checkbox" name="adult" />I am 18 or older (for new accounts)</label>
      <button className="quiet" name="intent" value="signup">Create account</button>
    </form>
  );
}
