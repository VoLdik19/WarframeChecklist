import { resolve } from '$app/paths';

/** Where Supabase sends the user back after a magic link or OAuth login (must be in Supabase Redirect URLs). */
export const accountRedirectUrl = () => new URL(resolve('/account'), window.location.origin).href;
