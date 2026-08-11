export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/welcome/:path*", "/pair/:path*", "/dashboard/:path*"],
};
