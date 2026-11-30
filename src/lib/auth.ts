/** Simple auth helper — localStorage based. */

const AUTH_KEY = "sqr_admin_auth";
const ADMIN_USERNAME = "adminengineeringTSIB";
const ADMIN_PASSWORD = "Admin.TSIB1";

export function login(username: string, password: string): boolean {
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        if (typeof window !== "undefined") {
            localStorage.setItem(AUTH_KEY, "true");
            localStorage.setItem(AUTH_KEY + "_time", Date.now().toString());
        }
        return true;
    }
    return false;
}

export function logout(): void {
    if (typeof window !== "undefined") {
        localStorage.removeItem(AUTH_KEY);
        localStorage.removeItem(AUTH_KEY + "_time");
    }
}

export function isAuthenticated(): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(AUTH_KEY) === "true";
}