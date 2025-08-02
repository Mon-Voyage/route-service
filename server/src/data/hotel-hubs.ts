import type { Hotel, HotelHub } from "../types";

const createHotel = (
    id: string,
    name: string,
    category: "budget" | "mid-range" | "luxury",
    rating: number,
    priceRange: string,
    amenities: string[],
    description: string,
    coordinates: [number, number],
): Hotel => ({
    id,
    name,
    category,
    rating,
    priceRange,
    amenities,
    description,
    coordinates,
})

export const HOTEL_HUBS: HotelHub[] = [
    {
        name: "Guwahati",
        coordinates: [91.7362, 26.1445],
        description: "Gateway to Northeast India with excellent connectivity",
        hotels: [
            createHotel(
                "guw_1",
                "Radisson Blu Hotel Guwahati",
                "luxury",
                4.5,
                "₹8,000-12,000",
                ["WiFi", "Pool", "Spa", "Restaurant", "Gym"],
                "Premium business hotel with modern amenities",
                [91.7362, 26.1445],
            ),
            createHotel(
                "guw_2",
                "Hotel Dynasty",
                "mid-range",
                4.0,
                "₹3,500-5,500",
                ["WiFi", "Restaurant", "AC", "Room Service"],
                "Comfortable mid-range option in city center",
                [91.7365, 26.1448],
            ),
            createHotel(
                "guw_3",
                "Hotel Brahmaputra Ashok",
                "budget",
                3.5,
                "₹2,000-3,000",
                ["WiFi", "Restaurant", "AC"],
                "Government hotel with basic amenities",
                [91.736, 26.1442],
            ),
        ],
    },
    {
        name: "Tezpur",
        coordinates: [92.7789, 26.6333],
        description: "Strategic stop between Guwahati and Arunachal Pradesh",
        hotels: [
            createHotel(
                "tez_1",
                "Hotel KRC Palace",
                "mid-range",
                3.8,
                "₹2,800-4,200",
                ["WiFi", "Restaurant", "AC", "Garden"],
                "Comfortable hotel with garden views",
                [92.7789, 26.6333],
            ),
            createHotel(
                "tez_2",
                "Hotel Centre Point",
                "budget",
                3.4,
                "₹1,800-2,800",
                ["WiFi", "Restaurant", "AC"],
                "Budget accommodation in town center",
                [92.7791, 26.6335],
            ),
        ],
    },
    {
        name: "Bhalukpong",
        coordinates: [92.6333, 26.8333],
        description: "Entry point to Arunachal Pradesh with river views",
        hotels: [
            createHotel(
                "bha_1",
                "Bhalukpong Tourist Lodge",
                "budget",
                3.2,
                "₹1,500-2,500",
                ["WiFi", "Restaurant", "River View"],
                "Basic accommodation at Arunachal entry point",
                [92.6333, 26.8333],
            ),
            createHotel(
                "bha_2",
                "Kameng River Resort",
                "mid-range",
                3.9,
                "₹3,200-4,800",
                ["WiFi", "Restaurant", "River View", "Adventure Sports"],
                "Riverside resort with adventure activities",
                [92.6335, 26.8335],
            ),
        ],
    },
    {
        name: "Itanagar",
        coordinates: [93.6053, 27.0844],
        description: "Capital city with museums and government facilities",
        hotels: [
            createHotel(
                "ita_1",
                "Hotel Kameng",
                "mid-range",
                4.1,
                "₹3,500-5,000",
                ["WiFi", "Restaurant", "Conference Hall", "AC"],
                "Business hotel in capital city",
                [93.6053, 27.0844],
            ),
            createHotel(
                "ita_2",
                "Arun Subansiri Hotel",
                "budget",
                3.7,
                "₹2,200-3,200",
                ["WiFi", "Restaurant", "AC"],
                "Government guest house with basic facilities",
                [93.6055, 27.0846],
            ),
        ],
    },
    {
        name: "Bomdila",
        coordinates: [92.4086, 27.2615],
        description: "Hill station with apple orchards and monasteries",
        hotels: [
            createHotel(
                "bom_1",
                "Hotel Siphiyang",
                "mid-range",
                4.0,
                "₹3,000-4,500",
                ["WiFi", "Restaurant", "Heater", "Garden"],
                "Peaceful location with garden views",
                [92.4086, 27.2615],
            ),
            createHotel(
                "bom_2",
                "Bomdila Resort",
                "budget",
                3.6,
                "₹1,800-2,800",
                ["WiFi", "Restaurant", "Heater"],
                "Simple accommodation with mountain views",
                [92.4088, 27.2618],
            ),
        ],
    },
    {
        name: "Tawang",
        coordinates: [91.8932, 27.5856],
        description: "Popular tourist destination with monastery views",
        hotels: [
            createHotel(
                "taw_1",
                "Hotel Tawang Heights",
                "mid-range",
                4.2,
                "₹4,000-6,000",
                ["WiFi", "Restaurant", "Heater", "Mountain View"],
                "Best views of Tawang Monastery",
                [91.8932, 27.5856],
            ),
            createHotel(
                "taw_2",
                "Dragon Hotel",
                "budget",
                3.8,
                "₹2,500-3,500",
                ["WiFi", "Restaurant", "Heater"],
                "Clean budget option near main market",
                [91.8935, 27.5858],
            ),
            createHotel(
                "taw_3",
                "Tawang Inn",
                "luxury",
                4.6,
                "₹7,000-10,000",
                ["WiFi", "Spa", "Restaurant", "Heater", "Valley View"],
                "Premium resort with panoramic valley views",
                [91.8928, 27.5852],
            ),
        ],
    },
    {
        name: "Seppa",
        coordinates: [92.9994, 27.2833],
        description: "District center with orchid research station",
        hotels: [
            createHotel(
                "sep_1",
                "Hotel Orchid",
                "mid-range",
                3.5,
                "₹2,200-3,400",
                ["WiFi", "Restaurant", "AC", "Garden"],
                "Named after famous local orchids",
                [92.9994, 27.2833],
            ),
            createHotel(
                "sep_2",
                "Seppa Guest House",
                "budget",
                3.1,
                "₹1,400-2,200",
                ["WiFi", "Restaurant", "Fan"],
                "Basic government accommodation",
                [92.9996, 27.2835],
            ),
        ],
    },
    {
        name: "Ziro",
        coordinates: [93.8286, 27.5478],
        description: "UNESCO World Heritage site with Apatani culture",
        hotels: [
            createHotel(
                "zir_1",
                "Blue Pine Resort",
                "luxury",
                4.4,
                "₹6,000-9,000",
                ["WiFi", "Restaurant", "Spa", "Cultural Tours", "Organic Garden"],
                "Eco-friendly resort showcasing local culture",
                [93.8286, 27.5478],
            ),
            createHotel(
                "zir_2",
                "Hotel Ziro Valley",
                "mid-range",
                3.9,
                "₹2,800-4,200",
                ["WiFi", "Restaurant", "Cultural Programs"],
                "Traditional architecture with modern comfort",
                [93.8288, 27.548],
            ),
            createHotel(
                "zir_3",
                "Siiro Resort",
                "budget",
                3.5,
                "₹1,500-2,500",
                ["WiFi", "Restaurant", "Local Cuisine"],
                "Budget-friendly with authentic local food",
                [93.8284, 27.5476],
            ),
        ],
    },
    {
        name: "Daporijo",
        coordinates: [94.2167, 27.9833],
        description: "Strategic stop in Upper Subansiri district",
        hotels: [
            createHotel(
                "dap_1",
                "Subansiri Guest House",
                "budget",
                3.0,
                "₹1,600-2,400",
                ["WiFi", "Restaurant", "Heater"],
                "Basic accommodation in remote location",
                [94.2167, 27.9833],
            ),
            createHotel(
                "dap_2",
                "Daporijo Circuit House",
                "mid-range",
                3.4,
                "₹2,400-3,600",
                ["WiFi", "Restaurant", "Heater", "Government Facility"],
                "Government accommodation with better facilities",
                [94.2169, 27.9835],
            ),
        ],
    },
    {
        name: "Along",
        coordinates: [94.7679, 28.1751],
        description: "District headquarters with tribal culture",
        hotels: [
            createHotel(
                "alo_1",
                "Hotel Abor Country",
                "mid-range",
                3.9,
                "₹3,200-4,800",
                ["WiFi", "Restaurant", "Cultural Shows", "AC"],
                "Experience Adi tribal culture",
                [94.7679, 28.1751],
            ),
            createHotel(
                "alo_2",
                "Siang Guest House",
                "budget",
                3.3,
                "₹1,600-2,400",
                ["WiFi", "Restaurant", "Fan"],
                "Basic government accommodation",
                [94.7681, 28.1753],
            ),
        ],
    },
    {
        name: "Pasighat",
        coordinates: [95.3265, 28.0669],
        description: "Gateway to eastern Arunachal with river views",
        hotels: [
            createHotel(
                "pas_1",
                "Hotel Siang",
                "mid-range",
                3.8,
                "₹2,800-4,000",
                ["WiFi", "Restaurant", "River View", "AC"],
                "Riverside location with scenic views",
                [95.3265, 28.0669],
            ),
            createHotel(
                "pas_2",
                "Donyi Hango Inn",
                "budget",
                3.4,
                "₹1,800-2,600",
                ["WiFi", "Restaurant", "Fan"],
                "Simple accommodation near town center",
                [95.3267, 28.0671],
            ),
        ],
    },
    {
        name: "Dhemaji",
        coordinates: [94.5833, 27.4833],
        description: "Important stop between central and eastern Arunachal",
        hotels: [
            createHotel(
                "dhe_1",
                "Dhemaji Tourist Lodge",
                "budget",
                3.1,
                "₹1,400-2,200",
                ["WiFi", "Restaurant", "Fan"],
                "Basic accommodation for travelers",
                [94.5833, 27.4833],
            ),
            createHotel(
                "dhe_2",
                "Brahmaputra View Hotel",
                "mid-range",
                3.5,
                "₹2,200-3,400",
                ["WiFi", "Restaurant", "River View", "AC"],
                "Hotel with Brahmaputra river views",
                [94.5835, 27.4835],
            ),
        ],
    },
    {
        name: "Jonai",
        coordinates: [95.1667, 27.9167],
        description: "River town connecting central and eastern routes",
        hotels: [
            createHotel(
                "jon_1",
                "Jonai River Lodge",
                "budget",
                3.0,
                "₹1,300-2,100",
                ["WiFi", "Restaurant", "River View"],
                "Simple riverside accommodation",
                [95.1667, 27.9167],
            ),
        ],
    },
    {
        name: "Roing",
        coordinates: [95.8547, 28.1139],
        description: "Town with archaeological sites and natural beauty",
        hotels: [
            createHotel(
                "roi_1",
                "Hotel Dibang Valley",
                "mid-range",
                3.6,
                "₹2,400-3,600",
                ["WiFi", "Restaurant", "AC", "Valley View"],
                "Comfortable stay with valley views",
                [95.8547, 28.1139],
            ),
            createHotel(
                "roi_2",
                "Tourist Lodge Roing",
                "budget",
                3.1,
                "₹1,200-2,000",
                ["WiFi", "Restaurant", "Fan"],
                "Basic tourist accommodation",
                [95.8549, 28.1141],
            ),
        ],
    },
    {
        name: "Tezu",
        coordinates: [96.1711, 27.9167],
        description: "Commercial center near Myanmar border",
        hotels: [
            createHotel(
                "tez_1",
                "Hotel Mishmi Hills",
                "mid-range",
                3.7,
                "₹2,600-3,800",
                ["WiFi", "Restaurant", "AC", "Border Views"],
                "Strategic location near international border",
                [96.1711, 27.9167],
            ),
            createHotel(
                "tez_2",
                "Circuit House Tezu",
                "budget",
                3.2,
                "₹1,400-2,200",
                ["WiFi", "Restaurant", "Fan"],
                "Government accommodation with basic facilities",
                [96.1713, 27.9169],
            ),
        ],
    },
    {
        name: "Anini",
        coordinates: [96.5794, 28.8167],
        description: "Remote location with pristine natural beauty",
        hotels: [
            createHotel(
                "ani_1",
                "Anini Guest House",
                "budget",
                3.0,
                "₹1,800-2,800",
                ["WiFi", "Restaurant", "Heater", "Mountain View"],
                "Remote mountain accommodation",
                [96.5794, 28.8167],
            ),
            createHotel(
                "ani_2",
                "Dibang Wildlife Lodge",
                "mid-range",
                3.8,
                "₹3,500-5,000",
                ["WiFi", "Restaurant", "Wildlife Tours", "Heater"],
                "Eco-lodge for wildlife enthusiasts",
                [96.5796, 28.8169],
            ),
        ],
    },
    {
        name: "Khonsa",
        coordinates: [95.6139, 27.0167],
        description: "Border town with tribal heritage",
        hotels: [
            createHotel(
                "kho_1",
                "Tirap Guest House",
                "budget",
                3.2,
                "₹1,600-2,400",
                ["WiFi", "Restaurant", "Fan"],
                "Simple border town accommodation",
                [95.6139, 27.0167],
            ),
        ],
    },
    {
        name: "Changlang",
        coordinates: [95.7333, 27.15],
        description: "Strategic location with lodging facilities",
        hotels: [
            createHotel(
                "cha_1",
                "Changlang Circuit House",
                "budget",
                3.1,
                "₹1,400-2,200",
                ["WiFi", "Restaurant", "Fan"],
                "Government accommodation",
                [95.7333, 27.15],
            ),
        ],
    },
    {
        name: "Namsai",
        coordinates: [95.7667, 27.3833],
        description: "Growing town with Buddhist heritage",
        hotels: [
            createHotel(
                "nam_1",
                "Golden Pagoda Hotel",
                "mid-range",
                3.6,
                "₹2,400-3,600",
                ["WiFi", "Restaurant", "AC", "Temple View"],
                "Hotel near famous Golden Pagoda",
                [95.7667, 27.3833],
            ),
            createHotel(
                "nam_2",
                "Namsai Lodge",
                "budget",
                3.2,
                "₹1,500-2,300",
                ["WiFi", "Restaurant", "Fan"],
                "Budget accommodation in town center",
                [95.7669, 27.3835],
            ),
        ],
    },
    {
        name: "Hayuliang",
        coordinates: [96.1167, 28.1167],
        description: "Remote border town with basic facilities",
        hotels: [
            createHotel(
                "hay_1",
                "Hayuliang Guest House",
                "budget",
                2.8,
                "₹1,200-1,800",
                ["WiFi", "Restaurant", "Heater"],
                "Basic accommodation in remote border area",
                [96.1167, 28.1167],
            ),
        ],
    },
    {
        name: "Mechuka",
        coordinates: [94.4667, 28.7833],
        description: "Hidden valley with pristine beauty",
        hotels: [
            createHotel(
                "mec_1",
                "Mechuka Valley Resort",
                "mid-range",
                3.7,
                "₹3,000-4,500",
                ["WiFi", "Restaurant", "Heater", "Valley View"],
                "Beautiful valley resort with mountain views",
                [94.4667, 28.7833],
            ),
        ],
    },
    {
        name: "Yingkiong",
        coordinates: [94.5833, 28.2833],
        description: "Remote town in Upper Siang district",
        hotels: [
            createHotel(
                "yin_1",
                "Yingkiong Guest House",
                "budget",
                3.0,
                "₹1,500-2,300",
                ["WiFi", "Restaurant", "Heater"],
                "Basic accommodation in remote area",
                [94.5833, 28.2833],
            ),
        ],
    },
    {
        name: "Basar",
        coordinates: [94.6667, 28.0833],
        description: "Town known for orange cultivation",
        hotels: [
            createHotel(
                "bas_1",
                "Basar Orange Resort",
                "mid-range",
                3.5,
                "₹2,500-3,800",
                ["WiFi", "Restaurant", "Garden", "Orange Orchard"],
                "Resort surrounded by orange orchards",
                [94.6667, 28.0833],
            ),
        ],
    },
    {
        name: "Koloriang",
        coordinates: [93.4167, 27.8833],
        description: "District headquarters of Kurung Kumey",
        hotels: [
            createHotel(
                "kol_1",
                "Koloriang Circuit House",
                "budget",
                3.1,
                "₹1,400-2,100",
                ["WiFi", "Restaurant", "Heater"],
                "Government accommodation with basic facilities",
                [93.4167, 27.8833],
            ),
        ],
    },
    {
        name: "Naharlagun",
        coordinates: [93.7, 27.1],
        description: "Twin city of Itanagar with modern facilities",
        hotels: [
            createHotel(
                "nah_1",
                "Hotel Arun",
                "mid-range",
                3.8,
                "₹2,800-4,200",
                ["WiFi", "Restaurant", "AC", "Conference Hall"],
                "Modern hotel with business facilities",
                [93.7, 27.1],
            ),
        ],
    },
    {
        name: "Banderdewa",
        coordinates: [93.6667, 27.0333],
        description: "Entry checkpoint to Arunachal Pradesh",
        hotels: [
            createHotel(
                "ban_1",
                "Banderdewa Lodge",
                "budget",
                3.2,
                "₹1,600-2,400",
                ["WiFi", "Restaurant", "AC"],
                "Convenient stop at state entry point",
                [93.6667, 27.0333],
            ),
        ],
    },
]

//helper functions 
export function getHotelsForLocation(locationName: string): Hotel[] {
    const hub = HOTEL_HUBS.find((hub) => hub.name.toLowerCase() === locationName.toLowerCase())
    return hub?.hotels || []
}


export function getAllLocations(): string[] {
    return HOTEL_HUBS.map((hub) => hub.name).sort();
}

//get a specific locatio hotel
export function getLocationInfo(locationName: string): HotelHub | null {
    return HOTEL_HUBS.find((hub) => hub.name.toLowerCase() === locationName.toLowerCase()) || null;
}

//find strategic stops
export function findStrategicStops(
    fromCoords: [number, number],
    toCoords: [number, number],
    maxSegmentHours = 6
): HotelHub[] {
    const totalDistance = calculateDistance(fromCoords, toCoords);
    const estimatedDrivingHours = (totalDistance * 1.2) / 30 // 1.2 is the terrain factor and 30 km/hr is the average speed

    if (estimatedDrivingHours <= maxSegmentHours) {
        return [];
    }

    const numberOfStops = Math.ceil(estimatedDrivingHours / maxSegmentHours) - 1;
    console.log(`Need ${numberOfStops} intermediate stops`)

    const stops: HotelHub[] = []

    const [fromLon, fromLat] = fromCoords;
    const [toLon, toLat] = toCoords;

    for (let i = 1; i < numberOfStops; i++) {
        const ratio = i / (numberOfStops + 1);
        const intermediateLon = fromLon + (toLon - fromLon) * ratio;
        const intermediateLat = fromLat + (toLat - fromLat) * ratio;

        const intermediatePoint: [number, number] = [intermediateLon, intermediateLat];

        let nearestHub = HOTEL_HUBS[0];
        let minDistance = calculateDistance(intermediatePoint, nearestHub.coordinates);

        for (const hub of HOTEL_HUBS) {
            const distance = calculateDistance(intermediatePoint, hub.coordinates)

            if (distance < minDistance) {
                minDistance = distance;
                nearestHub = hub;
            }
        }

        if (!stops.some((stop) => stop.name === nearestHub.name)) {
            stops.push(nearestHub)
            console.log(`Added strategic stop: ${nearestHub.name}`)
        }
    }

    return stops;

}

function calculateDistance(coord1: [number, number], coord2: [number, number]): number {
    const [lon1, lat1] = coord1
    const [lon2, lat2] = coord2

    const R = 6371
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}
