import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: ["/dashboard/:path*", "/ideas/:path*", "/duelo/:path*", "/ranking/:path*", "/perfil/:path*"],
};
