import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// Admin emails array (for admin dashboard access)
const adminEmails = ["hatemrihan100@gmail.com", "Janaselyamani@gmail.com"];

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "missing-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "missing-client-secret",
    }),
  ],
  callbacks: {
    // ✅ OPTIMIZED: Simplified signIn callback
    async signIn({ user }) {
      return !!user.email; // Simple boolean check - FAST
    },
    // ✅ OPTIMIZED: Fast JWT token creation
    async jwt({ token, user }) {
      if (user?.email) {
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        token.isAdmin = adminEmails.includes(user.email);
      }
      return token;
    },
    // ✅ OPTIMIZED: Fast session creation
    async session({ session, token }) {
      session.user.email = token.email;
      session.user.name = token.name;
      session.user.image = token.picture;
      session.user.isAdmin = token.isAdmin as boolean;
      return session;
    },
    // ✅ OPTIMIZED: Simplified redirect
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (url.startsWith(baseUrl)) return url;
      return baseUrl;
    },
  },
 
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // ✅ 30 days session
  },
  // ✅ OPTIMIZED: Disable debug mode in production for speed
  debug: process.env.NODE_ENV === 'development',
  // ✅ OPTIMIZED: Add secret for faster JWT operations
  secret: process.env.NEXTAUTH_SECRET,
};