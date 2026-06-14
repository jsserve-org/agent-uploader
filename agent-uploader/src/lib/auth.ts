import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { genericOAuth } from 'better-auth/plugins';
import { db } from '@/db';
import * as schema from '@/db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
    usePlural: true,
  }),
  secret: process.env.BETTER_AUTH_SECRET || 'dev-secret-change-in-production',
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  plugins: [
    genericOAuth({
      config: [
        {
          providerId: 'authentik',
          clientId: process.env.AUTHENTIK_CLIENT_ID || '',
          clientSecret: process.env.AUTHENTIK_CLIENT_SECRET || '',
          authorizationUrl: `${process.env.AUTHENTIK_ISSUER}/application/o/authorize/`,
          tokenUrl: `${process.env.AUTHENTIK_ISSUER}/application/o/token/`,
          userInfoUrl: `${process.env.AUTHENTIK_ISSUER}/application/o/userinfo/`,
          scopes: ['openid', 'profile', 'email'],
          pkce: true,
          mapProfileToUser: (profile) => {
            return {
              id: profile.sub,
              name: profile.name || profile.preferred_username || profile.given_name || profile.email,
              email: profile.email,
              image: profile.picture || profile.avatar,
            };
          },
        },
      ],
    }),
  ],
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: process.env.NEXT_PUBLIC_APP_URL ? [process.env.NEXT_PUBLIC_APP_URL] : ['http://localhost:3000'],
});
