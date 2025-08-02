import { error } from "console";
import { getCachedCoordinates, cacheCoordinates, logApiUsage } from "./mongodb";

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

export class GoogleMapsServices {
    private static instance: GoogleMapsServices

    static getInstance(): GoogleMapsServices {
        if (!GoogleMapsServices.instance) {
            GoogleMapsServices.instance = new GoogleMapsServices();
        }

        return GoogleMapsServices.instance
    }

    async geocodePlace(placeName: string): Promise<[number, number] | null> {
        const startTime = Date.now();

        try {
            // the cache will be checked first
            const cached = await getCachedCoordinates(placeName);

            if (cached) {
                await logApiUsage("geocoding-cache-hit", Date.now() - startTime)
                return cached;
            }

            //check fallback coordinates first 
            const fallbackCoordinates = this.getFallbackCoordinates(placeName);

            if (fallbackCoordinates) {
                await cacheCoordinates(placeName, fallbackCoordinates);
                await logApiUsage("geocoding-fallback", Date.now() - startTime)
                return fallbackCoordinates;
            }

            //call google maps api
            if (!GOOGLE_MAPS_API_KEY) {
                throw new Error("Google maps API key not configured");
            }

            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(placeName)}&region=IN&bounds=26.5,91.5|29.5,97.5&key=${GOOGLE_MAPS_API_KEY}`,
            )

            if (!response.ok) {
                throw new Error(`Google Maps API failed: ${response.status} ${response.statusText}`)
            }

            const data = await response.json();

            if (!data.results || data.results.length == 0) {
                const fallback = this.getFallbackCoordinates(placeName);

                if (fallback) {
                    await cacheCoordinates(placeName, fallback);
                    await logApiUsage("geocoding-fallback-after-api", Date.now() - startTime)
                    return fallback
                }

                throw new Error(`No coordinates found for ${placeName}`);
            }

            const location = data.results[0].geometry.location;
            const coordinates: [number, number] = [location.lng, location.lat];

            await cacheCoordinates(placeName, coordinates)
            await logApiUsage("geocoding-api-call", Date.now() - startTime)

            return coordinates

        } catch (error) {
            await logApiUsage("geocoding-error", Date.now() - startTime)

            // Try fallback coordinates as final attempt
            const fallbackCoords = this.getFallbackCoordinates(placeName)
            if (fallbackCoords) {
                await cacheCoordinates(placeName, fallbackCoords)
                return fallbackCoords
            }

            throw error
        }
    }

    async getDirections(waypoints: [number, number][]): Promise<any> {
        const startTime = Date.now()

        try {
            if (!GOOGLE_MAPS_API_KEY || waypoints.length < 2) {
                return this.createFallbackDirections(waypoints)
            }

            const origin = `${waypoints[0][1]},${waypoints[0][0]}`
            const destination = `${waypoints[waypoints.length - 1][1]},${waypoints[waypoints.length - 1][0]}`
            const waypointsString =
                waypoints.length > 2
                    ? waypoints
                        .slice(1, -1)
                        .map((coord) => `${coord[1]},${coord[0]}`)
                        .join("|")
                    : ""

            let url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&mode=driving&key=${GOOGLE_MAPS_API_KEY}`

            if (waypointsString) {
                url += `&waypoints=${waypointsString}`
            }

            const response = await fetch(url)

            if (!response.ok) {
                throw new Error(`Directions API failed: ${response.statusText}`)
            }

            const data = await response.json()
            await logApiUsage("directions-api-call", Date.now() - startTime)

            return data
        } catch (error) {
            await logApiUsage("directions-error", Date.now() - startTime)
            return this.createFallbackDirections(waypoints)
        }
    }
    async getDistanceMatrix(
        origins: [number, number][],
        destinations: [number, number][],
    ): Promise<{ distances: number[][]; durations: number[][] }> {
        const startTime = Date.now()

        try {
            if (!GOOGLE_MAPS_API_KEY) {
                // Use fallback calculation
                return this.calculateFallbackMatrix(origins, destinations)
            }

            const originsString = origins.map((coord) => `${coord[1]},${coord[0]}`).join("|")
            const destinationsString = destinations.map((coord) => `${coord[1]},${coord[0]}`).join("|")

            const response = await fetch(
                `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${originsString}&destinations=${destinationsString}&mode=driving&units=metric&key=${GOOGLE_MAPS_API_KEY}`,
            )

            if (!response.ok) {
                throw new Error(`Distance Matrix API failed: ${response.statusText}`)
            }

            const data = await response.json()
            await logApiUsage("distance-matrix-api-call", Date.now() - startTime)

            // Parse the response
            const distances: number[][] = []
            const durations: number[][] = []

            for (let i = 0; i < data.rows.length; i++) {
                distances[i] = []
                durations[i] = []
                for (let j = 0; j < data.rows[i].elements.length; j++) {
                    const element = data.rows[i].elements[j]
                    if (element.status === "OK") {
                        distances[i][j] = element.distance.value / 1000 // Convert to km
                        durations[i][j] = element.duration.value // Keep in seconds
                    } else {
                        // Fallback calculation
                        const distance = this.calculateDistance(origins[i], destinations[j])
                        distances[i][j] = distance
                        durations[i][j] = Math.round((distance / 35) * 3600) // 35 km/h average
                    }
                }
            }

            return { distances, durations }
        } catch (error) {
            await logApiUsage("distance-matrix-error", Date.now() - startTime)
            return this.calculateFallbackMatrix(origins, destinations)
        }
    }

    private calculateFallbackMatrix(
        origins: [number, number][],
        destinations: [number, number][],
    ): { distances: number[][], durations: number[][] } {
        const distances: number[][] = [];
        const durations: number[][] = [];

        for (let i = 0; i < origins.length; i++) {
            distances[i] = [];
            durations[i] = []
            for (let j = 0; j < destinations.length; j++) {
                const distance = this.calculateDistance(origins[i], destinations[j]);
                const terrainFactor = this.getTerrainFactor(origins[i], destinations[j]);
                const averageSpeed = 35 / terrainFactor;

                distances[i][j] = distance;
                durations[i][j] = Math.round((distance / averageSpeed) * 3600);
            }
        }

        return { distances, durations };
    }

    private getFallbackCoordinates(placeName: string): [number, number] | null {
        const fallbackCoordinates: { [key: string]: [number, number] } = {
            // Major cities and gateways
            guwahati: [91.7362, 26.1445],
            dibrugarh: [94.912, 27.4728],
            jorhat: [94.2037, 26.7509],
            silchar: [92.7789, 24.8333],
            tezpur: [92.7789, 26.6333],

            // Arunachal Pradesh locations
            itanagar: [93.6053, 27.0844],
            tawang: [91.8932, 27.5856],
            bomdila: [92.4086, 27.2615],
            ziro: [93.8286, 27.5478],
            pasighat: [95.3265, 28.0669],
            along: [94.7679, 28.1751],
            tezu: [96.1711, 27.9167],
            roing: [95.8547, 28.1139],
            anini: [96.5794, 28.8167],
            seppa: [92.9994, 27.2833],
            khonsa: [95.6139, 27.0167],
            changlang: [95.7333, 27.15],
            namsai: [95.7667, 27.3833],
            daporijo: [94.2167, 27.9833],
            bhalukpong: [92.6333, 26.8333],
            dhemaji: [94.5833, 27.4833],
            jonai: [95.1667, 27.9167],
            hayuliang: [96.1167, 28.1167],

            // Alternative spellings
            "guwahati city": [91.7362, 26.1445],
            "tawang monastery": [91.8932, 27.5856],
            "ziro valley": [93.8286, 27.5478],
            "bomdila monastery": [92.4086, 27.2615],
            "itanagar capital": [93.6053, 27.0844],
        }

        const normalizedName = placeName.toLowerCase().trim()
        return fallbackCoordinates[normalizedName] || null
    }

    private createFallbackDirections(waypoints: [number, number][]): any {
        return {
            routes: [
                {
                    overview_polyline: {
                        points: this.encodePolyline(waypoints),
                    },
                    legs: waypoints.slice(0, -1).map((_, index) => ({
                        distance: {
                            value: this.calculateDistance(waypoints[index], waypoints[index + 1]) * 1000,
                        },
                        duration: {
                            value: Math.round((this.calculateDistance(waypoints[index], waypoints[index + 1]) / 35) * 3600),
                        },
                        steps: [
                            {
                                html_instructions: `Drive from ${waypoints[index]} to ${waypoints[index + 1]}`,
                                distance: {
                                    value: this.calculateDistance(waypoints[index], waypoints[index + 1]) * 1000,
                                },
                                duration: {
                                    value: Math.round((this.calculateDistance(waypoints[index], waypoints[index + 1]) / 35) * 3600),
                                },
                            },
                        ],
                    })),
                },
            ],
        }
    }

    private encodePolyline(coordinates: [number, number][]): string {
        // Simple polyline encoding for fallback
        return coordinates.map((coord) => `${coord[1]},${coord[0]}`).join(";")
    }


    private getTerrainFactor(coord1: [number, number], coord2: [number, number]): number {
        const avgLat = (coord1[1] + coord2[1]) / 2

        if (avgLat > 28.5) return 1.8 // Very mountainous
        if (avgLat > 27.5) return 1.5 // Mountainous
        if (avgLat > 26.5) return 1.3 // Hilly
        return 1.1 // Plains
    }

    private calculateDistance(coord1: [number, number], coord2: [number, number]): number {
        {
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
    }
}
