import { authenticate } from "./actions";
import { google } from "./google";
import Submit from "./submit";

const messages: Record<string, string> = {
  setup: "The database is not connected yet. Follow the README.",
  age: "Tick the box to confirm you are 18 or older.",
  short: "Enter a password of 8 or more characters.",
  wait: "Too many attempts. Wait a few minutes, then try again.",
  signupfail: "Could not create the account. Check the email address or try a stronger password.",
  mailfail: "We could not send the email. Check the address and try again later.",
  check: "Check your email to confirm your address, then sign in. If you already have an account, just sign in.",
  unconfirmed: "Confirm your email first. You can use “Resend confirmation” below.",
  resetsent: "If that address has an account, a password reset link is on its way.",
  loginfail: "Email or password is incorrect.",
  linkfail: "That link could not sign you in. It may be expired or opened on another device. If you just confirmed your email, sign in below.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m = "" } = await searchParams;
  return (
    <div className="panel narrow">
      <form action={authenticate} className="grid gap-4">
        <h1 className="text-4xl">Come in to Hucation</h1>
        {messages[m] && <p role="status">{messages[m]}</p>}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" /></label>
        <Submit intent="login" className="btn" label="Sign in" />
        <label className="!flex items-center gap-2"><input type="checkbox" name="adult" />I am 18 or older (for new accounts)</label>
        <Submit intent="signup" className="quiet" label="Create account" />
        <div className="flex flex-wrap gap-4 text-sm underline">
          <Submit intent="forgot" className="cursor-pointer underline" label="Forgot password?" />
          <Submit intent="resend" className="cursor-pointer underline" label="Resend confirmation" />
        </div>
      </form>
      <form action={google} className="grid gap-2">
        <button className="quiet">Continue with Google</button>
        <p className="hint text-sm">By continuing with Google, you confirm you are 18 or older.</p>
      </form>
    </div>
  );
}
