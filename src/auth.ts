import { SvelteKitAuth } from '@auth/sveltekit';
import Google from '@auth/sveltekit/providers/google';

export const { handle, signIn, signOut } = SvelteKitAuth({
	providers: [Google],
	callbacks: {
		async session({ session, token }) {
			// Expose user id in session
			if (session.user && token.sub) {
				session.user.id = token.sub;
			}
			return session;
		},
		async jwt({ token, account, profile }) {
			if (account && profile) {
				token.sub = profile.sub;
			}
			return token;
		},
	},
	pages: {
		signIn: '/login',
	},
	trustHost: true,
});
