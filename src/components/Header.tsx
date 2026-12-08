import Link from "next/link";
import { logout } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/supabase/server";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-orange-200 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-extrabold text-orange-600">
          🫕 Idea Melting Pot
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="hover:text-orange-600">
            Feed
          </Link>
          {user ? (
            <>
              <Link href="/leaderboard" className="hover:text-orange-600">
                Leaderboard
              </Link>
              <span className="hidden text-gray-500 sm:inline">{user.email}</span>
              <form action={logout}>
                <button className="rounded-lg border border-gray-300 px-3 py-1 hover:bg-gray-50">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-orange-600">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-orange-500 px-3 py-1 font-semibold text-white hover:bg-orange-600"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
