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

export type Booking = {
    _id: string;
    roomType: Room | null;
    physicalRoom?: { roomNumber: string | number } | null;
    checkIn: string;
    checkOut: string;
    guests: number;
    totalPrice: number;
    status: string;
    paymentStatus: string;
    paymentReference: string;
    createdAt?: string;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// dates come as YYYY-MM-DD (or full ISO), so read them as plain text to avoid timezone shifts
export const fmtDate = (s: string) => {
    const [y, m, d] = s.slice(0, 10).split('-');
    return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
};

export const nightsBetween = (a: string, b: string) => {
    const t = (s: string) => {
        const [y, m, d] = s.slice(0, 10).split('-').map(Number);
        return Date.UTC(y, m - 1, d);
    };
    return Math.round((t(b) - t(a)) / 86400000);
};

export const toYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

export const fromYMD = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
};

export type Testimonial = {
    _id: string;
    name: string;
    message: string;
    location?: string;
    role?: string;
};

export const addDays = (ymd: string, n: number) => {
    const d = fromYMD(ymd);
    d.setDate(d.getDate() + n);
    return toYMD(d);
};