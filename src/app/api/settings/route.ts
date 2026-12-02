import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    try {
        let settings = await prisma.storeSettings.findUnique({
            where: { id: "global" }
        });

        // Initialize defaults if they don't exist yet
        if (!settings) {
            settings = await prisma.storeSettings.create({
                data: {
                    id: "global",
                    freeShippingThreshold: 0,
                    bankTransferDiscount: 15,
                    pointsEnabled: false,
                    pointsRatio: 0.01,
                    instagramUrl: "",
                    facebookUrl: "",
                    xUrl: "",
                    youtubeUrl: "",
                    tiktokUrl: "",
                    whatsappNumber: "",
                    mercadopagoPublicKey: "",
                    mercadopagoAccessToken: "",
                    mercadopagoEnabled: true,
                    bankTransferCbu: "",
                    bankTransferAlias: "",
                    ocaCuit: "",
                    ocaOperativa: "",
                    ocaOperativaSucursal: "",
                    ocaOriginZipCode: "",
                    ocaEnabled: true,
                    maintenanceMode: false
                }
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error fetching settings:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        console.log("Saving settings with body:", body);

        // Helper to parse values safely
        const parseNum = (val: any) => {
            if (val === null || val === undefined) return undefined;
            const num = Number(val);
            return isNaN(num) ? undefined : num;
        };

        const parseStr = (val: any) => {
            if (val === null) return null;
            if (val === undefined) return undefined;
            return String(val);
        };

        // Only http(s) links reach the maintenance page; a bare domain gets https:// added.
        const parseLinkUrl = (val: any) => {
            if (val === null || val === undefined) return val;
            const trimmed = String(val).trim();
            if (!trimmed) return null;
            const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
            try {
                const url = new URL(withScheme);
                return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
            } catch {
                return null;
            }
        };

        const updateData: any = {
            ...(body.freeShippingThreshold !== undefined && { freeShippingThreshold: parseNum(body.freeShippingThreshold) }),
            ...(body.freeShippingEnabled !== undefined && { freeShippingEnabled: !!body.freeShippingEnabled }),
            ...(body.bankTransferDiscount !== undefined && { bankTransferDiscount: parseNum(body.bankTransferDiscount) }),
            ...(body.bankTransferCbu !== undefined && { bankTransferCbu: parseStr(body.bankTransferCbu) }),
            ...(body.bankTransferAlias !== undefined && { bankTransferAlias: parseStr(body.bankTransferAlias) }),
            ...(body.pointsEnabled !== undefined && { pointsEnabled: !!body.pointsEnabled }),
            ...(body.pointsRatio !== undefined && { pointsRatio: parseNum(body.pointsRatio) }),
            ...(body.instagramUrl !== undefined && { instagramUrl: parseStr(body.instagramUrl) }),
            ...(body.facebookUrl !== undefined && { facebookUrl: parseStr(body.facebookUrl) }),
            ...(body.xUrl !== undefined && { xUrl: parseStr(body.xUrl) }),
            ...(body.youtubeUrl !== undefined && { youtubeUrl: parseStr(body.youtubeUrl) }),
            ...(body.tiktokUrl !== undefined && { tiktokUrl: parseStr(body.tiktokUrl) }),
            ...(body.whatsappNumber !== undefined && { whatsappNumber: parseStr(body.whatsappNumber) }),
            ...(body.mercadopagoPublicKey !== undefined && { mercadopagoPublicKey: parseStr(body.mercadopagoPublicKey) }),
            ...(body.mercadopagoAccessToken !== undefined && { mercadopagoAccessToken: parseStr(body.mercadopagoAccessToken) }),
            ...(body.mercadopagoEnabled !== undefined && { mercadopagoEnabled: !!body.mercadopagoEnabled }),
            ...(body.modoPublicKey !== undefined && { modoPublicKey: parseStr(body.modoPublicKey) }),
            ...(body.modoPrivateKey !== undefined && { modoPrivateKey: parseStr(body.modoPrivateKey) }),
            ...(body.modoMerchantId !== undefined && { modoMerchantId: parseStr(body.modoMerchantId) }),
            ...(body.modoMode !== undefined && { modoMode: parseStr(body.modoMode) }),
            ...(body.modoEnabled !== undefined && { modoEnabled: !!body.modoEnabled }),
            ...(body.paypalClientId !== undefined && { paypalClientId: parseStr(body.paypalClientId) }),
            ...(body.paypalSecret !== undefined && { paypalSecret: parseStr(body.paypalSecret) }),
            ...(body.paypalEnabled !== undefined && { paypalEnabled: !!body.paypalEnabled }),
            ...(body.dhlAccountNumber !== undefined && { dhlAccountNumber: parseStr(body.dhlAccountNumber) }),
            ...(body.dhlApiKey !== undefined && { dhlApiKey: parseStr(body.dhlApiKey) }),
            ...(body.dhlSiteId !== undefined && { dhlSiteId: parseStr(body.dhlSiteId) }),
            ...(body.dhlEnabled !== undefined && { dhlEnabled: !!body.dhlEnabled }),
            ...(body.ocaCuit !== undefined && { ocaCuit: parseStr(body.ocaCuit) }),
            ...(body.ocaOperativa !== undefined && { ocaOperativa: parseStr(body.ocaOperativa) }),
            ...(body.ocaOperativaSucursal !== undefined && { ocaOperativaSucursal: parseStr(body.ocaOperativaSucursal) }),
            ...(body.ocaOriginZipCode !== undefined && { ocaOriginZipCode: parseStr(body.ocaOriginZipCode) }),
            ...(body.ocaEnabled !== undefined && { ocaEnabled: !!body.ocaEnabled }),
            ...(body.ocaOriginStreet !== undefined && { ocaOriginStreet: parseStr(body.ocaOriginStreet) }),
            ...(body.ocaOriginNumber !== undefined && { ocaOriginNumber: parseStr(body.ocaOriginNumber) }),
            ...(body.ocaOriginFloor !== undefined && { ocaOriginFloor: parseStr(body.ocaOriginFloor) }),
            ...(body.ocaOriginCity !== undefined && { ocaOriginCity: parseStr(body.ocaOriginCity) }),
            ...(body.ocaOriginProvince !== undefined && { ocaOriginProvince: parseStr(body.ocaOriginProvince) }),
            ...(body.ocaOriginContact !== undefined && { ocaOriginContact: parseStr(body.ocaOriginContact) }),
            ...(body.ocaOriginEmail !== undefined && { ocaOriginEmail: parseStr(body.ocaOriginEmail) }),
            ...(body.ocaFranjaHoraria !== undefined && { ocaFranjaHoraria: parseStr(body.ocaFranjaHoraria) }),
            ...(body.ocaUser !== undefined && { ocaUser: parseStr(body.ocaUser) }),
            ...(body.ocaPassword !== undefined && { ocaPassword: parseStr(body.ocaPassword) }),
            ...(body.ocaNroCliente !== undefined && { ocaNroCliente: parseStr(body.ocaNroCliente) }),
            ...(body.maintenanceMode !== undefined && { maintenanceMode: !!body.maintenanceMode }),
            ...(body.maintenanceTitle !== undefined && { maintenanceTitle: parseStr(body.maintenanceTitle) }),
            ...(body.maintenanceMessage !== undefined && { maintenanceMessage: parseStr(body.maintenanceMessage) }),
            ...(body.maintenanceLinkLabel !== undefined && { maintenanceLinkLabel: parseStr(body.maintenanceLinkLabel) }),
            ...(body.maintenanceLinkUrl !== undefined && { maintenanceLinkUrl: parseLinkUrl(body.maintenanceLinkUrl) }),
            ...(body.metaPixelId !== undefined && { metaPixelId: parseStr(body.metaPixelId) }),
            ...(body.ga4MeasurementId !== undefined && { ga4MeasurementId: parseStr(body.ga4MeasurementId) }),
            ...(body.naveClientId !== undefined && { naveClientId: parseStr(body.naveClientId) }),
            ...(body.naveClientSecret !== undefined && { naveClientSecret: parseStr(body.naveClientSecret) }),
            ...(body.naveAudience !== undefined && { naveAudience: parseStr(body.naveAudience) }),
            ...(body.navePosId !== undefined && { navePosId: parseStr(body.navePosId) }),
            ...(body.naveMode !== undefined && { naveMode: parseStr(body.naveMode) }),
            ...(body.naveEnabled !== undefined && { naveEnabled: !!body.naveEnabled }),
            ...(body.heroImage1 !== undefined && { heroImage1: parseStr(body.heroImage1) }),
            ...(body.heroImage2 !== undefined && { heroImage2: parseStr(body.heroImage2) }),
            ...(body.heroImage3 !== undefined && { heroImage3: parseStr(body.heroImage3) }),
            ...(body.heroImage4 !== undefined && { heroImage4: parseStr(body.heroImage4) }),
            ...(body.franquiciasUrl !== undefined && { franquiciasUrl: parseStr(body.franquiciasUrl) }),
            ...(body.mayoristasUrl !== undefined && { mayoristasUrl: parseStr(body.mayoristasUrl) }),
            ...(body.footerDescription !== undefined && { footerDescription: parseStr(body.footerDescription) }),
            ...(body.footerEmail !== undefined && { footerEmail: parseStr(body.footerEmail) }),
            ...(body.footerLocation !== undefined && { footerLocation: parseStr(body.footerLocation) }),
            ...(body.acordarEnabled !== undefined && { acordarEnabled: !!body.acordarEnabled }),
            ...(body.legalBusinessName !== undefined && { legalBusinessName: parseStr(body.legalBusinessName) }),
            ...(body.legalCuit !== undefined && { legalCuit: parseStr(body.legalCuit) }),
            ...(body.legalAddress !== undefined && { legalAddress: parseStr(body.legalAddress) }),
            ...(body.showReturnsNotice !== undefined && { showReturnsNotice: !!body.showReturnsNotice }),
            ...(body.announcementBarEnabled !== undefined && { announcementBarEnabled: !!body.announcementBarEnabled }),
            ...(body.announcementBarMessages !== undefined && {
                announcementBarMessages: Array.isArray(body.announcementBarMessages)
                    ? JSON.stringify(body.announcementBarMessages.filter((m: any) => typeof m === "string" && m.trim().length > 0))
                    : parseStr(body.announcementBarMessages)
            }),
        };

        // Remove undefined keys to avoid Prisma errors
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

        let settings;
        const exists = await prisma.storeSettings.findUnique({ where: { id: "global" } });

        if (exists) {
            settings = await prisma.storeSettings.update({
                where: { id: "global" },
                data: updateData
            });
        } else {
            settings = await prisma.storeSettings.create({
                data: {
                    id: "global",
                    ...updateData,
                    // Fill required fields with defaults if they were missing in updateData
                    freeShippingThreshold: updateData.freeShippingThreshold ?? 0,
                    bankTransferDiscount: updateData.bankTransferDiscount ?? 15,
                    pointsEnabled: updateData.pointsEnabled ?? false,
                    pointsRatio: updateData.pointsRatio ?? 0.01,
                    mercadopagoEnabled: updateData.mercadopagoEnabled ?? true,
                    ocaEnabled: updateData.ocaEnabled ?? true,
                    maintenanceMode: updateData.maintenanceMode ?? false,
                }
            });
        }

        return NextResponse.json(settings);
    } catch (error: any) {
        console.error("CRITICAL ERROR updating settings:", error);
        return NextResponse.json({ 
            error: "Internal Server Error", 
            details: error.message 
        }, { status: 500 });
    }
}
