import { useRouter } from 'expo-router';
import PageHero from '@/components/PageHero';
import SearchCard from '@/components/SearchCard';

export default function Hero() {
    const router = useRouter();
    return (
        <PageHero
            source={require('../../../assets/images/hero-image.jpg')}
            title={'Experience\nComfort, Luxury,\nand Serenity'}
            description="Escape the ordinary and indulge in a refined stay where world-class amenities, exceptional service, and breathtaking surroundings come together to create unforgettable memories whether you're here for business, romance, or relaxation."
        >
            <SearchCard
                onSearch={(checkIn, checkOut, guests) =>
                    router.push({
                        pathname: '/search',
                        params: { checkIn, checkOut, ...(guests ? { guests: String(guests) } : {}) },
                    })
                }
            />
        </PageHero>
    );
}