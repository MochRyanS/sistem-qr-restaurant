import { NextResponse } from "next/server";
import { firestore } from "@/lib/firebase";
import { serializePreventiveLog } from "@/lib/serialize";
import type { PreventiveLogWithMachine } from "@/lib/types";

/**
 * GET /api/preventive-logs — riwayat preventive SEMUA mesin.
 * Menggabungkan setiap log dengan info mesinnya (nama, kode, lokasi)
 * agar halaman riwayat global tidak perlu banyak request.
 */
export async function GET() {
    // Ambil semua log, urut tanggal terbaru
    const logSnap = await firestore
        .collection("preventiveLogs")
        .orderBy("date", "desc")
        .get();

    // Ambil semua mesin sekali untuk lookup cepat
    const machineSnap = await firestore.collection("machines").get();
    const machineMap = new Map<
        string,
        { name: string; code: string; location: string }
    >();
    machineSnap.forEach((doc) => {
        const d = doc.data() as {
            name?: string;
            code?: string;
            location?: string;
        };
        machineMap.set(doc.id, {
            name: d.name ?? "",
            code: d.code ?? "",
            location: d.location ?? "",
        });
    });

    const logs: PreventiveLogWithMachine[] = logSnap.docs.map((doc) => {
        const base = serializePreventiveLog(doc);
        const machine = machineMap.get(base.machineId);

        return {
            ...base,
            machineName: machine?.name ?? "Mesin Terhapus",
            machineCode: machine?.code ?? "-",
            machineLocation: machine?.location ?? "-",
        };
    });

    return NextResponse.json({ logs });
}