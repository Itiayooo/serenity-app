export type Room = {
    _id: string;
    name: string;
    description: string;
    pricePerNight: number;
    capacity: number;
    bedType: string;
    roomSize: string;
    features: string[];
    facilities: string[];
    images: string[];
    rating: number;
    numReviews: number;
};

export const naira = (n: number) =>
    '₦' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');