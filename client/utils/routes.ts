// signed-out pages: full screen, without the app sidebar and header
export const isAuthRoute = (pathname: string) =>
  ["/login", "/register", "/forgot-password", "/reset-password", "/verify-email"].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
