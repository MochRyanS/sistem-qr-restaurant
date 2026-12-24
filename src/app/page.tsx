"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { PublicMachineView } from "@/components/public/PublicMachineView";
import { LoginScreen } from "@/components/admin/LoginScreen";
import { PreventiveHistoryPage } from "@/components/admin/PreventiveHistoryPage";
import { AllPreventiveHistoryPage } from "@/components/admin/AllPreventiveHistoryPage";
import { isAuthenticated } from "@/lib/auth";

function AppRouter() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const machineId = searchParams.get("mesin");
    const historyId = searchParams.get("history");
    const [authState, setAuthState] = useState<{ authed: boolean; checked: boolean }>({
        authed: false,
        checked: false,
    });

    useEffect(() => {
        // Check auth on mount — legitimate use of setState in effect for initial auth check
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAuthState({ authed: isAuthenticated(), checked: true });
    }, []);

    const handleBackToAdmin = useCallback(() => {
        router.push("/");
    }, [router]);

    // Public view (QR scan) — no auth needed
    if (machineId) {
        return (
            <PublicMachineView machineId={machineId} onBack={handleBackToAdmin} />
        );
    }

    // Show loading while checking auth
    if (!authState.checked) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                <div className="text-sm text-muted-foreground">Memuat...</div>
            </div>
        );
    }

    // Not logged in → show login screen
    if (!authState.authed) {
        return <LoginScreen onSuccess={() => setAuthState({ authed: true, checked: true })} />;
    }

    // Halaman riwayat preventive global semua mesin (khusus admin, ?history=semua)
    if (historyId === "semua") {
        return <AllPreventiveHistoryPage onBack={handleBackToAdmin} />;
    }

    // Halaman riwayat preventive per mesin (khusus admin, ?history={id})
    if (historyId) {
        return (
            <PreventiveHistoryPage machineId={historyId} onBack={handleBackToAdmin} />
        );
    }

    // Logged in → show admin dashboard
    return <AdminDashboard />;
}

export default function Home() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                    <div className="text-sm text-muted-foreground">Memuat...</div>
                </div>
            }
        >
            <AppRouter />
        </Suspense>
    );
}