import Link from "next/link";
import { Button } from "@/components/ui/Button";

// Stitch screen_1_login — shared entry point before any portal.
export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-container-low p-lg">
      <div className="w-full max-w-[26rem] rounded-xl border border-outline-variant bg-surface-container-lowest p-xl shadow-sm">
        <div className="mb-lg text-center">
          <h1 className="text-headline-md text-primary">Dr. Grace Gavino Medical Clinic</h1>
          <p className="mt-xs text-body-md text-on-surface-variant">Log in</p>
        </div>
        <form className="space-y-md">
          <div className="space-y-xs">
            <label htmlFor="email" className="text-label-md text-on-surface-variant">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="w-full rounded-lg border border-outline-variant px-md py-md text-body-md focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="space-y-xs">
            <label htmlFor="password" className="text-label-md text-on-surface-variant">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="w-full rounded-lg border border-outline-variant px-md py-md text-body-md focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <Link href="#" className="inline-block text-label-sm text-on-surface-variant hover:underline">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" className="w-full">
            Log in
          </Button>
        </form>
        <div className="my-lg flex items-center gap-md text-label-sm text-on-surface-variant">
          <div className="h-px flex-1 bg-outline-variant" />
          New here?
          <div className="h-px flex-1 bg-outline-variant" />
        </div>
        <Link href="#" className="block">
          <Button type="button" variant="secondary" className="w-full">
            Create an account
          </Button>
        </Link>
      </div>
    </div>
  );
}
