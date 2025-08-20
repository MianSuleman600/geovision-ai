import { middleware as supabaseMiddleware } from '@/lib/supabase/middleware';

export async function middleware(request) {
  return await supabaseMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)', // exclude static and image files
  ],
};
