import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "https://quantia-aura-app.azurewebsites.net",
});

export const { useSession, signIn, signOut } = authClient;
