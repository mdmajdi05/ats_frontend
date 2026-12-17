import { NextRequest, NextResponse } from "next/server";
import type { SiteConfig } from "@/types";
import { SITE_PHONE_PRIMARY, SITE_PHONE_WHATSAPP } from "@/lib/constants";

interface SiteConfigResponse {
    success: boolean;
    data: SiteConfig | null;
    error?: string;
}

// 1. Define a typed fallback/default object matching SiteConfig
const DEFAULT_SITE_CONFIG: SiteConfig = {
    logoHeight: 40,
    logoWidth: 0,
    logoPaddingX: 0,
    logoPaddingY: 0,
    logoMarginX: 0,
    logoMarginY: 0,
    logoText: "AeroTurbineSpare",
    logoSubText: "AeroTurbineSpare",
    logoImageUrl: "./logo.png",
    logoLink: "/",

    heroHeading: "Welcome to Our Platform",
    heroSubheading: "Browse gas turbine components for GE, Siemens & Rolls-Royce platforms. Search by model, part number, or component family and request sourcing information.",
    heroBadgeText: "New Release",
    heroBgType: "gradient",
    heroBgValue: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    heroCta1Label: "Get Started",
    heroCta1Href: "/signup",
    heroCta2Label: "Learn More",
    heroCta2Href: "/about",

    contactPhonePrimary: SITE_PHONE_PRIMARY,
    contactPhoneSecondary: "",

    chat: {
        chatbotEnabled: true,
        botName: "Support Assistant",
        greetingMessage: "Hi! How can I help you today?",
        whatsappEnabled: true,
        whatsappMode: "normal",
        whatsappNumber: SITE_PHONE_WHATSAPP,
        whatsappBusinessPhoneId: "",
        whatsappBusinessAccountId: "",
        whatsappBusinessToken: "",
        whatsappVerifyToken: "",
        aiConfig: {
            provider: "openai",
            apiKey: "",
            model: "gpt-4o-mini",
        },
        inboxNotifyEmail: "support@example.com",
        humanHandoffEnabled: true,
    } as SiteConfig["chat"],

    updatedAt: new Date().toISOString(),
    updatedBy: "system",
};

// 2. Helper to fetch config (can use Next.js "use cache" here if desired)
async function getSiteConfig(): Promise<SiteConfig> {
    // TODO: Replace with your actual DB/CMS query (e.g., Prisma, Drizzle, MongoDB)
    // const dbConfig = await prisma.siteConfig.findFirst();
    // return dbConfig ?? DEFAULT_SITE_CONFIG;

    return DEFAULT_SITE_CONFIG;
}

export const GET = async (
    _request: NextRequest
): Promise<NextResponse<SiteConfigResponse>> => {
    try {
        const config = await getSiteConfig();

        return NextResponse.json(
            {
                success: true,
                data: config,
            },
            { status: 200 }
        );
    } catch (error) {
        console.log("Failed to fetch SiteConfig:", error);

        return NextResponse.json(
            {
                success: false,
                data: null,
                error: "Failed to load site configuration",
            },
            { status: 500 }
        );
    }
};
