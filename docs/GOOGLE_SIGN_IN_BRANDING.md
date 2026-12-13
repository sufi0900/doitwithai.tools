# Do It With AI Tools Google sign-in branding

Google renders the account chooser shown during OAuth. The project's OAuth app branding in Google Cloud controls the name and logo on that screen.

1. Open **Google Auth Platform → Branding** in the Google Cloud project whose OAuth client is configured in Supabase under **Authentication → Sign In / Providers → Google**.
2. Set the app name to **Do It With AI Tools**. Upload the square logo from `public/doitwithai-logo-square.png` and set the homepage, privacy, and terms URLs to the site's published pages. Use the domain verified under this project. Keep the redirect URIs for the existing Supabase OAuth client.
3. Submit the brand for Google's verification if the external production app requires it. Verify the result using a test Google account after the branding is approved.
4. If the chooser still identifies the Supabase hostname before consent, evaluate a custom Supabase auth domain such as `auth.doitwithai.tools`. Configure the custom domain and register the new callback with Google before switching environment values. This is independent of the app name and logo.

[Google Auth Platform branding](https://support.google.com/cloud/answer/15549049) · [Supabase Google OAuth setup](https://supabase.com/docs/guides/auth/social-login/auth-google)
