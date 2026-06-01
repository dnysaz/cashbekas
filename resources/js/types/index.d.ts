export interface User {
    id: number;
    name: string;
    username?: string;
    email: string;
    phone?: string;
    phone_2?: string;
    avatar?: string;
    location?: string;
    province?: string;
    city?: string;
    address?: string;
    bio?: string;
    role: string;
    status?: string;
    banned_at?: string | null;
    ban_reason?: string | null;
    email_verified_at?: string;
    member_since?: string;
    listings_count?: number;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    children?: Category[];
}

export interface ListingImage {
    id?: number;
    path: string;
    thumbnail_path?: string;
    alt_text?: string;
}

export interface Listing {
    id: number;
    title: string;
    slug: string;
    price: number;
    condition: string;
    location: string;
    city?: string | null;
    province?: string | null;
    is_negotiable: boolean;
    created_at: string;
    user: {
        id?: number;
        name: string;
        username?: string;
        avatar?: string;
        location?: string;
        member_since?: string;
        listings_count?: number;
        status?: string;
    };
    category: {
        id?: number;
        name: string;
        slug: string;
    };
    primary_image: ListingImage | null;
    status: string;
    moderation_status?: string;
    moderation_note?: string | null;
    views_count: number;
    image_count: number;
}

export interface ListingDetail {
    id: number;
    listing_code: string;
    title: string;
    slug: string;
    price: number;
    status: string;
    description: string;
    condition: string;
    location: string;
    city?: string | null;
    province?: string | null;
    is_negotiable: boolean;
    whatsapp_link?: string;
    views_count: number;
    created_at: string;
    category: {
        id: number;
        name: string;
        slug: string;
        parent?: {
            id: number;
            name: string;
            slug: string;
        } | null;
    };
    user: {
        id: number;
        name: string;
        username?: string;
        avatar?: string;
        phone?: string;
        phone_2?: string;
        location?: string;
        address?: string;
        city?: string | null;
        province?: string | null;
        member_since: string;
        listings_count: number;
    };
    images: ListingImage[];
    relatedListings: Listing[];
    moderation_status?: string;
    moderation_note?: string | null;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
};
