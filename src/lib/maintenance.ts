import { prisma } from "@/lib/prisma";

export const MAINTENANCE_LOGIN_ERROR = "La tienda está en mantenimiento. Por ahora solo pueden ingresar administradores.";

export async function isMaintenanceOn(): Promise<boolean> {
    const settings = await prisma.storeSettings.findUnique({
        where: { id: "global" },
        select: { maintenanceMode: true },
    });
    return settings?.maintenanceMode ?? false;
}

/** While the store is in maintenance, only admins may sign in or create accounts. */
export async function canSignInDuringMaintenance(role: string | null | undefined): Promise<boolean> {
    if (role === "ADMIN") return true;
    return !(await isMaintenanceOn());
}
