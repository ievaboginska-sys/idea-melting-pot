/* eslint-disable @next/next/no-html-link-for-pages -- full page loads on purpose, see comment below */
import { getCurrentUser } from "@/lib/supabase/server";

// The header lives in the root layout, above the client-navigation scope, so
// the client router never re-renders it. Plain <a> links and a plain form POST
// do full page loads: they always work and the header always shows the
// current login state.
export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="relative z-10 border-b border-orange-200 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className="text-lg font-extrabold text-orange-600">
          🫕 Idea Melting Pot
        </a>
        <nav className="flex items-center gap-4 text-sm">
          <a href="/" className="hover:text-orange-600">
            Feed
          </a>
          {user ? (
            <>
              <a href="/leaderboard" className="hover:text-orange-600">
                Leaderboard
              </a>
              <span className="hidden text-gray-500 sm:inline">{user.email}</span>
              <form action="/auth/logout" method="post">
                <button className="rounded-lg border border-gray-300 px-3 py-1 hover:bg-gray-50">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <a href="/login" className="hover:text-orange-600">
                Log in
              </a>
              <a
                href="/signup"
                className="rounded-lg bg-orange-500 px-3 py-1 font-semibold text-white hover:bg-orange-600"
              >
                Sign up
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
