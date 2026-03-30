import { normalizePaymentPlans } from "@/helpers/common";

export interface OlivaPropertyDTO {
    external_id: string;
    name: string | null;
    description: string | null;
    type: "OFF_PLAN" | "RESALE";
    latitude?: number;
    longitude?: number;
    city?: string;
    country?: string;
    created_platform_id?: string;
    updated_platform_id?: string;
    developer_id?: string;
    promotion_id?: string;
    area_id?: string;
    address?: string;
    sales_date?: string;
    numeric_id?: string
    beds?: string;
    built_up_area?: number;
    floor_plan?: string[];
    asking_price?: number;
    district?: string;

}

export interface OlivaDeveloperDTO {
    name: string | null;
    description: string | null;
    email: string | null;
    phone_number: string | null;
    website_url: string | null;
    numeric_id: string | null;
    created_platform_id?: string;
    updated_platform_id?: string;
    image_url?: string;

}

export interface OlivaAreaDTO {
    name: string | null;
    description: string | null;
    created_platform_id?: string;
    updated_platform_id?: string;
    latitude?: string;
    longitude?: string;

}

export interface OlivaPromotionDTO {
    external_id: string;
    name: string;
    sales_date: string;
    created_platform_id?: string;
    updated_platform_id?: string;
    developer_id?: string;
    area_id?: string;
    payment_plans?: Object;
    overview?: string;
    type?: string;
    latitude?: number;
    longitude?: number;
    address?: string;
    photos?: string[];
    video_links?: string[];
    investment_memo?: any;
    city?: string;
    country?: string;
    value_propositions?: Object;
    numeric_id?: string;
}

export function transformBehomesToOliva(item: any, mainItem: any): OlivaPropertyDTO {
    return {
        external_id: item._id,
        numeric_id: item.numeric_id,
        name: (mainItem.LongName || mainItem.ShortName || "") + " - " + item.layoutName,
        description: mainItem.Description || null,
        type: item.OffplanOrSecondary === "Off-plan" ? "OFF_PLAN" : "RESALE",
        latitude: mainItem.Location?.lat ? Number(mainItem.Location.lat) : null,
        longitude: mainItem.Location?.lng ? Number(mainItem.Location.lng) : null,
        city: item.Location?.city?.name || null,
        country: item.Location?.country?.name || null,
        address: mainItem.Location?.address || null,
        district: item.Location?.district || null,
        sales_date: mainItem.SaleStart ? new Date(mainItem.SaleStart).toISOString() : null,
        beds: item.layoutBedRoomCount ? item.layoutBedRoomCount.toString() : null,
        built_up_area: item.layoutAreaTotal || null,
        floor_plan: item.LayoutFloorPlan ? item.LayoutFloorPlan : null,
        asking_price: item.layoutPriceSelling || null,
    };
}


export function transformBehomesToOlivaDeveloper(item: any): OlivaDeveloperDTO {
    return {
        name: item.organizationName || null,
        description: item.organizationDescription || null,
        email: item.organizationEmail || null,
        phone_number: item.organizationPhoneNumber || null,
        website_url: item.organizationWebsite || null,
        numeric_id: item.numeric_id || null,
        image_url: item.organizationLogo || null
    };
}

export function transformBehomesToOlivaArea(item: any): OlivaAreaDTO {
    return {
        name: item.DistrictDistrict || null,
        description: item.DistrictDescription || null,
        latitude: item?.DistrictCenter?.lat || null,
        longitude: item?.DistrictCenter?.lng || null,
    };
}

export function transformBehomesToOlivaPromotion(item: any): OlivaPromotionDTO {
    return {
        external_id: item.project_id,
        name: item.LongName || item.ShortName || null,
        overview: item.Description || null,
        value_propositions: item.Features ? item.Features.map(element => element.name) : null,
        payment_plans: item.paymentPlan ? normalizePaymentPlans(item.paymentPlan) : null,
        sales_date: item.SaleStart ? new Date(item.SaleStart).toISOString() : null,
        city: item.Location?.city?.name || null,
        country: item.Location?.country?.name || null,
        numeric_id: item.numeric_id || null,
    };
}