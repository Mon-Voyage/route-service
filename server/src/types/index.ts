export interface Place {
    name: string
    coordinates?: [number, number]
    stayDays: number // Can be 0 now
}[] = [];

export interface RoutePreferences {
    maxDailyDriving: number
    startPoint: string
    endPoint: string
    routeType: "fastest" | "scenic" | "balanced"
}

export interface RouteRequest {
    places: Place[]
    preferences: RoutePreferences
}

export interface Coordinates {
    longitude: number
    latitude: number
}

export interface Hotel {
    id: string
    name: string
    category: "budget" | "mid-range" | "luxury"
    rating: number
    priceRange: string
    amenities: string[]
    description: string
    coordinates: [number, number]
    imageUrl?: string
    contactInfo?: {
        phone?: string
        email?: string
    }
}

export interface HotelHub {
    name: string
    coordinates: [number, number]
    description: string
    hotels: Hotel[]
    attractions?: string[]
    bestTimeToVisit?: string
}

export interface DailyLeg {
    day: number
    from: string
    to: string
    drivingTime: number
    distance: number
    stayDays: number
    isAutoAdded: boolean // New field to track auto-added stays
    availableHotels: Hotel[]
    selectedHotel?: Hotel
    directions: DirectionStep[]
    routeType: "travel" | "stay" | "auto-stop"
    estimatedDeparture?: string
    estimatedArrival?: string
}

export interface DirectionStep {
    instruction: string
    distance: number
    duration: number
    maneuver?: string
}

export interface OptimizedRoute {
    summary: {
        totalDistance: number
        totalDrivingTime: number
        totalDays: number
        totalStayDays: number
        autoAddedStops: number
    }
    dailyLegs: DailyLeg[]
    geoJson: any
    warnings?: string[]
    recommendations?: string[]
}

export interface ServiceError extends Error {
    statusCode: number
}

export interface CoordinatesCache {
    placeName: string
    coordinates: [number, number]
    createdAt: Date
}

export interface ApiUsage {
    endpoint: string
    timestamp: Date
    responseTime: number
}
