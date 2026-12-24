"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    Loader2,
    AlertCircle,
    History as HistoryIcon,
    LogOut,
    User,
    Calendar,
    FileText,
    MapPin,
    Factory,
    Search,
    ClipboardCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { fetchAllPreventiveLogs } from "@/lib/api-client";
import { formatDateID } from "@/lib/serialize";
import { logout } from "@/lib/auth";
import type { PreventiveLogWithMachine } from "@/lib/types";

interface AllPreventiveHistoryPageProps {
    onBack: () => void;
}

export function AllPreventiveHistoryPage({
    onBack,
}: AllPreventiveHistoryPageProps) {
    const [logs, setLogs] = useState<PreventiveLogWithMachine[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter
    const [machineFilter, setMachineFilter] = useState<string>("all");
    const [search, setSearch] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchAllPreventiveLogs();
            setLogs(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal memuat riwayat preventive."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const handleLogout = () => {
        logout();
        window.location.reload();
    };

    // Daftar mesin unik dari log (untuk dropdown filter)
    const machineOptions = useMemo(() => {
        const map = new Map<
            string,
            { id: string; name: string; code: string; count: number }
        >();
        for (const log of logs) {
            const existing = map.get(log.machineId);
            if (existing) {
                existing.count += 1;
            } else {
                map.set(log.machineId, {
                    id: log.machineId,
                    name: log.machineName,
                    code: log.machineCode,
                    count: 1,
                });
            }
        }
        return Array.from(map.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }, [logs]);

    // ID log terbaru per mesin (log sudah urut tanggal desc)
    const latestPerMachine = useMemo(() => {
        const map: Record<string, string> = {};
        for (const log of logs) {
            if (!map[log.machineId]) map[log.machineId] = log.id;
        }
        return map;
    }, [logs]);

    // Terapkan filter
    const filtered = useMemo(() => {
        return logs.filter((log) => {
            if (machineFilter !== "all" && log.machineId !== machineFilter) {
                return false;
            }
            const q = search.trim().toLowerCase();
            if (!q) return true;
            return (
                log.machineName.toLowerCase().includes(q) ||
                log.machineCode.toLowerCase().includes(q) ||
                log.technicianName.toLowerCase().includes(q) ||
                (log.notes ?? "").toLowerCase().includes(q)
            );
        });
    }, [logs, machineFilter, search]);

    return (
        <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
            {/* Header */}
            <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
                <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 sm:px-6">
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
                                Riwayat Preventive Semua Mesin
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                                Khusus admin — tidak tampil saat QR di-scan
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleLogout}
                        className="ml-auto shrink-0"
                    >
                        <LogOut className="mr-1 h-4 w-4" />
                        <span className="hidden sm:inline">Keluar</span>
                    </Button>
                </div>
            </header>

            <main className="mx-auto w-full max-w-5xl flex-1 space-y-4 px-4 py-6 sm:px-6">
                {loading ? (
                    <div className="flex h-64 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center">
                        <AlertCircle className="h-12 w-12 text-red-400" />
                        <div>
                            <p className="text-base font-semibold">
                                Riwayat tidak dapat dimuat
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
                        </div>
                        <Button variant="outline" onClick={onBack}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali ke Dashboard
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Ringkasan */}
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <Card>
                                <CardContent className="flex items-center gap-3 p-3 sm:p-4">
                                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                                        <HistoryIcon className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-lg font-bold leading-none sm:text-xl">
                                            {logs.length}
                                        </p>
                                        <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">
                                            Total Entri Preventive
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="flex items-center gap-3 p-3 sm:p-4">
                                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                                        <Factory className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-lg font-bold leading-none sm:text-xl">
                                            {machineOptions.length}
                                        </p>
                                        <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">
                                            Mesin Pernah Preventive
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="col-span-2 sm:col-span-1">
                                <CardContent className="flex items-center gap-3 p-3 sm:p-4">
                                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                        <ClipboardCheck className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-lg font-bold leading-none sm:text-xl">
                                            {filtered.length}
                                        </p>
                                        <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">
                                            Hasil Filter Saat Ini
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Filter */}
                        <Card>
                            <CardContent className="grid gap-3 p-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="filter-machine">Filter Mesin</Label>
                                    <Select
                                        value={machineFilter}
                                        onValueChange={(v) => setMachineFilter(v)}
                                    >
                                        <SelectTrigger id="filter-machine" aria-label="Filter mesin">
                                            <SelectValue placeholder="Semua Mesin" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Mesin</SelectItem>
                                            {machineOptions.map((m) => (
                                                <SelectItem key={m.id} value={m.id}>
                                                    {m.name} ({m.count} entri)
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="filter-search">Cari</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="filter-search"
                                            placeholder="Nama mesin, teknisi, atau catatan..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Daftar riwayat */}
                        {logs.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
                                <HistoryIcon className="mb-2 h-10 w-10 text-muted-foreground" />
                                <p className="text-sm font-medium text-muted-foreground">
                                    Belum ada riwayat preventive sama sekali.
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Tambahkan log preventive lewat tombol Log di daftar mesin.
                                </p>
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
                                <Search className="mb-2 h-10 w-10 text-muted-foreground" />
                                <p className="text-sm font-medium text-muted-foreground">
                                    Tidak ada entri yang cocok dengan filter/pencarian.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Desktop: tabel */}
                                <div className="hidden overflow-hidden rounded-lg border bg-white md:block dark:bg-zinc-900">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-muted/50">
                                                <TableHead className="w-[60px]">No</TableHead>
                                                <TableHead>Mesin</TableHead>
                                                <TableHead>Teknisi</TableHead>
                                                <TableHead>Tanggal</TableHead>
                                                <TableHead>Catatan</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filtered.map((log, idx) => {
                                                const isLatestPerMachine =
                                                    latestPerMachine[log.machineId] === log.id;
                                                return (
                                                    <TableRow
                                                        key={log.id}
                                                        className={
                                                            isLatestPerMachine
                                                                ? "bg-emerald-50 dark:bg-emerald-950/20"
                                                                : ""
                                                        }
                                                    >
                                                        <TableCell className="text-xs text-muted-foreground">
                                                            {filtered.length - idx}
                                                        </TableCell>
                                                        <TableCell>
                                                            <p className="text-xs font-semibold leading-tight">
                                                                {log.machineName}
                                                            </p>
                                                            <p className="font-mono text-[10px] font-medium text-amber-600">
                                                                {log.machineCode}
                                                            </p>
                                                        </TableCell>
                                                        <TableCell className="text-xs font-medium">
                                                            {isLatestPerMachine && (
                                                                <span className="mr-1 text-[9px] text-emerald-600">
                                                                    TERBARU
                                                                </span>
                                                            )}
                                                            {log.technicianName}
                                                        </TableCell>
                                                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                                            {formatDateID(log.date)}
                                                        </TableCell>
                                                        <TableCell className="max-w-[280px] text-xs text-muted-foreground">
                                                            <span className="line-clamp-2">
                                                                {log.notes || "-"}
                                                            </span>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Mobile: kartu */}
                                <div className="max-h-[32rem] space-y-2 overflow-y-auto rounded-lg border bg-white p-2 md:hidden dark:bg-zinc-900">
                                    {filtered.map((log, idx) => {
                                        const isLatestPerMachine =
                                            latestPerMachine[log.machineId] === log.id;
                                        return (
                                            <div
                                                key={log.id}
                                                className={`rounded-lg border p-3 ${isLatestPerMachine
                                                        ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/10"
                                                        : ""
                                                    }`}
                                            >
                                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b pb-2">
                                                    <span className="text-[10px] font-medium text-muted-foreground">
                                                        #{filtered.length - idx}
                                                    </span>
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-[9px] font-semibold text-amber-700 dark:text-amber-400"
                                                    >
                                                        {log.machineCode}
                                                    </Badge>
                                                    <span className="truncate text-xs font-semibold">
                                                        {log.machineName}
                                                    </span>
                                                    {isLatestPerMachine && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="ml-auto text-[9px] text-emerald-600"
                                                        >
                                                            TERBARU
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="mt-2 space-y-1.5">
                                                    <div className="flex items-center gap-1.5 text-xs">
                                                        <User className="h-3.5 w-3.5 flex-shrink-0 text-amber-500" />
                                                        <span className="font-medium">
                                                            {log.technicianName}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                                                            <Calendar className="h-3.5 w-3.5" />
                                                            {formatDateID(log.date)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                                                        {log.machineLocation}
                                                    </div>
                                                    {log.notes && (
                                                        <div className="flex items-start gap-1.5">
                                                            <FileText className="mt-0.5 h-3 w-3 flex-shrink-0 text-muted-foreground" />
                                                            <p className="text-xs leading-relaxed text-foreground">
                                                                {log.notes}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {logs.length > 0 && (
                                    <p className="text-[10px] text-muted-foreground">
                                        Baris hijau = preventive terbaru untuk mesin tersebut
                                        (satu-satunya yang tampil saat QR mesin di-scan).
                                    </p>
                                )}
                            </>
                        )}
                    </>
                )}
            </main>

            <footer className="mt-auto border-t border-zinc-200 bg-white py-3 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mx-auto max-w-5xl px-4 text-center text-[10px] text-muted-foreground sm:px-6">
                    Sistem Manajemen Aset &amp; Inspeksi Mesin &middot; Riwayat Preventive
                    hanya dapat diakses admin
                </div>
            </footer>
        </div>
    );
}