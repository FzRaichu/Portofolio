// Compatibility import for existing public consumers. Profile content now lives
// in Supabase; Redis is read only for a one-time import before the first save.
export { getSiteContent } from "@/lib/profile-store";
