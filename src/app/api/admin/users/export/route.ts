import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import ExcelJS from "exceljs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Customer list as an .xlsx file. Authorized from the server session, not from query params.
export async function GET() {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const admin = await prisma.user.findUnique({ where: { email }, select: { role: true } });
    if (admin?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const [users, subscribers] = await Promise.all([
        prisma.user.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                name: true,
                lastName: true,
                email: true,
                phone: true,
                dni: true,
                role: true,
                points: true,
                createdAt: true,
                addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }], take: 1 },
                orders: { select: { total: true, status: true, createdAt: true } },
            },
        }),
        prisma.subscriber.findMany({ where: { isActive: true }, select: { email: true } }),
    ]);
    const subscribed = new Set(subscribers.map((s) => s.email.toLowerCase()));

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Clientes");
    sheet.columns = [
        { header: "Nombre", key: "name", width: 18 },
        { header: "Apellido", key: "lastName", width: 18 },
        { header: "Email", key: "email", width: 32 },
        { header: "Teléfono", key: "phone", width: 16 },
        { header: "DNI", key: "dni", width: 12 },
        { header: "Rol", key: "role", width: 10 },
        { header: "Newsletter", key: "newsletter", width: 11 },
        { header: "Pedidos", key: "orders", width: 9 },
        { header: "Total comprado", key: "spent", width: 15, style: { numFmt: '"$"#,##0.00' } },
        { header: "Último pedido", key: "lastOrder", width: 14, style: { numFmt: "dd/mm/yyyy" } },
        { header: "Puntos", key: "points", width: 9 },
        { header: "Dirección", key: "address", width: 32 },
        { header: "Ciudad", key: "city", width: 16 },
        { header: "Provincia", key: "province", width: 16 },
        { header: "CP", key: "zipCode", width: 8 },
        { header: "Registrado", key: "createdAt", width: 12, style: { numFmt: "dd/mm/yyyy" } },
    ];

    for (const u of users) {
        const validOrders = u.orders.filter((o) => o.status !== "CANCELLED");
        const last = u.orders.reduce<Date | null>((acc, o) => (!acc || o.createdAt > acc ? o.createdAt : acc), null);
        const a = u.addresses[0];
        sheet.addRow({
            name: u.name ?? "",
            lastName: u.lastName ?? "",
            email: u.email,
            // Text, so Excel keeps leading zeros and the + of international numbers
            phone: u.phone ?? a?.phone ?? "",
            dni: u.dni ?? a?.dni ?? "",
            role: u.role === "ADMIN" ? "Admin" : u.role === "TEST" ? "Tester" : "Cliente",
            newsletter: subscribed.has(u.email.toLowerCase()) ? "Sí" : "No",
            orders: u.orders.length,
            spent: validOrders.reduce((sum, o) => sum + o.total, 0),
            lastOrder: last,
            points: u.points,
            address: a ? [a.street, a.number].filter(Boolean).join(" ") + (a.apartment ? ` ${a.apartment}` : "") : "",
            city: a?.city ?? "",
            province: a?.province ?? "",
            zipCode: a?.zipCode ?? "",
            createdAt: u.createdAt,
        });
    }

    const header = sheet.getRow(1);
    header.font = { bold: true };
    header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFEFEF" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columns.length } };

    const buffer = await workbook.xlsx.writeBuffer();
    const date = new Date().toISOString().slice(0, 10);
    return new NextResponse(Buffer.from(buffer), {
        headers: {
            "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "Content-Disposition": `attachment; filename="clientes-arai-${date}.xlsx"`,
            "Cache-Control": "no-store",
        },
    });
}
