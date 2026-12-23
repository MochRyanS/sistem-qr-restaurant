"use client";

import { useCallback, useEffect, useState } from "react";
import {
    ArrowLeft,
    Loader2,
    MapPin,
    ImageOff,
    AlertCircle,
    ShieldCheck,
    ShieldX,
    ClipboardCheck,
    User,
    Calendar,
    FileText,
    History as HistoryIcon,
    LogOut,
    QrCode as QrIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { fetchMachine, fetchPreventiveLogs } from "@/lib/api-client";
import { formatDateID } from "@/lib/serialize";
import { logout } from "@/lib/auth";
import type { Machine, PreventiveLog } from "@/lib/types";

interface PreventiveHistoryPageProps {
    machineId: string;
    onBack: () => void;
}

export function PreventiveHistoryPage({
    machineId,
    onBack,
}: PreventiveHistoryPageProps) {
    const [machine, setMachine] = useState<Machine | null>(null);
    const [logs, setLogs] = useState<PreventiveLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [machineData, logData] = await Promise.all([
                fetchMachine(machineId),
                fetchPreventiveLogs(machineId),
            ]);
            setMachine(machineData);
            setLogs(logData);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gagal memuat riwayat preventive."
            );
        } finally {
            setLoading(false);
        }
    }, [machineId]);

    useEffect(() => {
        load();
    }, [load]);

    const handleLogout = () => {
        logout();
        window.location.reload();
    };

    if (loading) {
        return (
            <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
                <HistoryHeader machine={null} onBack={onBack} onLogout={handleLogout} />
                <div className="flex flex-1 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
                </div>
                <footer className="mt-auto border-t border-zinc-200 bg-white py-3 dark:border-zinc-800 dark:bg-zinc-900">
                    <FooterText />
                </footer>
            </div>
        );
    }

    if (error || !machine) {
        return (
            <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
                <HistoryHeader machine={null} onBack={onBack} onLogout={handleLogout} />
                <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                    <AlertCircle className="h-12 w-12 text-red-400" />
                    <div>
                        <p className="text-base font-semibold">Riwayat tidak dapat dimuat</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {error ?? "Mesin tidak ditemukan."}
                        </p>
                    </div>
                    <Button variant="outline" onClick={onBack}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Kembali ke Dashboard
                    </Button>
                </div>
                <footer className="mt-auto border-t border-zinc-200 bg-white py-3 dark:border-zinc-800 dark:bg-zinc-900">
                    <FooterText />
                </footer>
            </div>
        );
    }

    const latest = logs.length > 0 ? logs[0] : null;

    return (
        <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
            <HistoryHeader machine={machine} onBack={onBack} onLogout={handleLogout} />

            <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 py-6 sm:px-6">
                {/* Kartu identitas mesin */}
                <Card className="overflow-hidden">
                    <CardContent className="flex items-start gap-4 p-4 sm:p-5">
                        <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border bg-muted sm:h-24 sm:w-24">
                            {machine.imageUrl ? (
                                <img
                                    src={machine.imageUrl}
                                    alt={machine.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                    <ImageOff className="h-8 w-8" />
                                </div>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="font-mono text-xs font-semibold text-amber-600">
                                {machine.code}
                            </p>
                            <h1 className="mt-0.5 text-lg font-bold leading-tight text-zinc-900 dark:text-zinc-50 sm:text-xl">
                                {machine.name}
                            </h1>
                            <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                                <MapPin className="h-3.5 w-3.5 text-amber-500" />
                                {machine.location}
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                <StatusBadge status={machine.status} />
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${machine.preventiveDone
                                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                                            : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                                        }`}
                                >
                                    {machine.preventiveDone ? (
                                        <ShieldCheck className="h-3 w-3" />
                                    ) : (
                                        <ShieldX className="h-3 w-3" />
                                    )}
                                    {machine.preventiveDone ? "Sudah Preventive" : "Belum Preventive"}
                                </span>
                                {machine.description && (
                                    <p className="mt-2 line-clamp-2 w-full text-xs leading-relaxed text-muted-foreground">
                                        {machine.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Info QR: hanya entry terbaru yang tampil di scan */}
                <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/40 dark:bg-amber-950/20">
                    <QrIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
                    <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                        Halaman ini hanya tampil di dashboard admin. Saat QR di-scan,{" "}
                        <strong>hanya entry preventive terbaru</strong> yang ditampilkan —
                        bukan seluruh riwayat.
                    </p>
                </div>

                {/* Ringkasan preventive terbaru (yang tampil di QR) */}
                <Card>
                    <CardContent className="p-4 sm:p-5">
                        <div className="mb-3 flex items-center gap-2">
                            <ClipboardCheck className="h-4 w-4 text-amber-500" />
                            <h2 className="text-sm font-semibold">Preventive Terbaru (Tampil di QR)</h2>
                        </div>
                        {latest ? (
                            <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b pb-2">
                                    <span className="inline-flex items-center gap-1 text-sm font-semibold">
                                        <User className="h-4 w-4 text-amber-500" />
                                        {latest.technicianName}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {formatDateID(latest.date)}
                                    </span>
                                    <Badge
                                        variant="secondary"
                                        className="ml-auto text-[9px] text-emerald-600"
                                    >
                                        TERBARU
                                    </Badge>
                                </div>
                                {latest.notes ? (
                                    <div className="flex items-start gap-2">
                                        <FileText className="mt-0.5 h-3 w-3 flex-shrink-0 text-muted-foreground" />
                                        <p className="text-xs leading-relaxed text-foreground">
                                            {latest.notes}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-xs text-muted-foreground">Tanpa catatan.</p>
                                )}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                                Mesin ini belum pernah di-preventive.
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Riwayat lengkap */}
                <Card>
                    <CardContent className="p-4 sm:p-5">
                        <div className="mb-3 flex items-center gap-2">
                            <HistoryIcon className="h-4 w-4 text-amber-500" />
                            <h2 className="text-sm font-semibold">
                                Riwayat Preventive Lengkap
                            </h2>
                            <Badge variant="secondary" className="ml-auto">
                                {logs.length} entri
                            </Badge>
                        </div>

                        {logs.length === 0 ? (
                            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                Belum ada riwayat preventive untuk mesin ini.
                            </div>
                        ) : (
                            <>
                                {/* Desktop: tabel */}
                                <div className="hidden overflow-hidden rounded-lg border md:block">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-muted/50">
                                                <TableHead className="w-[60px]">No</TableHead>
                                                <TableHead>Teknisi</TableHead>
                                                <TableHead>Tanggal</TableHead>
                                                <TableHead>Catatan</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {logs.map((log, idx) => (
                                                <TableRow
                                                    key={log.id}
                                                    className={
                                                        idx === 0
                                                            ? "bg-emerald-50 dark:bg-emerald-950/20"
                                                            : ""
                                                    }
                                                >
                                                    <TableCell className="text-xs text-muted-foreground">
                                                        {logs.length - idx}
                                                    </TableCell>
                                                    <TableCell className="text-xs font-medium">
                                                        {idx === 0 && (
                                                            <span className="mr-1 text-[9px] text-emerald-600">
                                                                TERBARU
                                                            </span>
                                                        )}
                                                        {log.technicianName}
                                                    </TableCell>
                                                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                        {formatDateID(log.date)}
                                                    </TableCell>
                                                    <TableCell className="text-xs text-muted-foreground">
                                                        {log.notes || "-"}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Mobile: kartu */}
                                <div className="max-h-[28rem] space-y-2 overflow-y-auto md:hidden">
                                    {logs.map((log, idx) => (
                                        <div
                                            key={log.id}
                                            className={`rounded-lg border p-3 ${idx === 0
                                                    ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/10"
                                                    : ""
                                                }`}
                                        >
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b pb-2">
                                                <span className="text-[10px] font-medium text-muted-foreground">
                                                    #{logs.length - idx}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold">
                                                    <User className="h-3.5 w-3.5 text-amber-500" />
                                                    {log.technicianName}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    {formatDateID(log.date)}
                                                </span>
                                                {idx === 0 && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="ml-auto text-[9px] text-emerald-600"
                                                    >
                                                        TERBARU
                                                    </Badge>
                                                )}
                                            </div>
                                            {log.notes && (
                                                <div className="mt-2 flex items-start gap-2">
                                                    <FileText className="mt-0.5 h-3 w-3 flex-shrink-0 text-muted-foreground" />
                                                    <p className="text-xs leading-relaxed text-foreground">
                                                        {log.notes}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {logs.length > 0 && (
                                    <p className="mt-2 text-[10px] text-muted-foreground">
                                        Baris hijau = entry terbaru (satu-satunya yang tampil saat
                                        QR di-scan).
                                    </p>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            </main>

            <footer className="mt-auto border-t border-zinc-200 bg-white py-3 dark:border-zinc-800 dark:bg-zinc-900">
                <FooterText />
            </footer>
        </div>
    );
}

function HistoryHeader({
    machine,
    onBack,
    onLogout,
}: {
    machine: Machine | null;
    onBack: () => void;
    onLogout: () => void;
}) {
    return (
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mx-auto flex max-w-4xl items-center gap-2 px-4 py-3 sm:px-6">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onBack}
                    className="-ml-2 shrink-0 px-2"
                    aria-label="Kembali ke dashboard"
                >
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex min-w-0 items-center gap-2">
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded-md">
                        <img
                            src="/logo.png"
                            alt="Logo"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold leading-tight">
                            Riwayat Preventive
                        </p>
                        <p className="truncate text-[10px] text-muted-foreground">
                            {machine ? machine.name : "Memuat..."}
                        </p>
                    </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onLogout}
                    className="ml-auto shrink-0"
                >
                    <LogOut className="mr-1 h-4 w-4" />
                    <span className="hidden sm:inline">Keluar</span>
                </Button>
            </div>
        </header>
    );
}

function FooterText() {
    return (
        <div className="mx-auto max-w-4xl px-4 text-center text-[10px] text-muted-foreground sm:px-6">
            Sistem Manajemen Aset &amp; Inspeksi Mesin &middot; Riwayat Preventive
            hanya dapat diakses admin
        </div>
    );
}