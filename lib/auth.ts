import { supabase } from "./supabase";

let pending: Promise<string> | null = null;

export function getGuestUserId(): Promise<string> {
    if (!pending) {
        pending = (async () => {
            const { data, error } = await supabase.auth.getSession();

            if (error) throw error;

            if (data.session) {
                return data.session.user.id;
            }

            const result = await supabase.auth.signInAnonymously();

            if (result.error) throw result.error;
            if (!result.data.user) throw new Error("Guest login failed");

            return result.data.user.id;
        
        })().finally(() => {
            pending = null;
        });
    }

    return pending;
}