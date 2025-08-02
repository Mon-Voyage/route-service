import { GoogleMapsServices } from "./google-maps";
import { getHotelsForLocation, findStrategicStops } from "../data/hotel-hubs";
import type { OptimizedRoute, DailyLeg, Place } from "../types";

export class RouteOptimizationService {
    private googleMapsService: GoogleMapsServices

    constructor() {
        this.googleMapsService = GoogleMapsServices.getInstance();
    }

    async optimizeRoute(
        places: Place[],
        startPoint: string,
        endPoint: string,
        maxDailyDriving = 7,
        routeType: "fastest" | "scenic" | "balanced" = "balanced",
    ): Promise<OptimizedRoute> {
        console.log("=== ROUTE OPTIMIZATION START ===")
        console.log("Input:", { places, startPoint, endPoint, maxDailyDriving, routeType })

        //Step 1 : Geocode all points
        const startCoordinates = await this.googleMapsService.geocodePlace(startPoint);
        const endCoordinates = await this.googleMapsService.geocodePlace(endPoint);

        const placeCoordinates = [];

        for (const place of places) {
            try {
                const coordinates = await this.googleMapsService.geocodePlace(place.name);
                placeCoordinates.push({
                    name: place.name,
                    coordinates,
                    stayDays: place.stayDays
                });
            } catch (error) {
                throw new Error(`Failed to find coordinates for "${place.name}". Please check the location name.`);
            }
        }

        // Step 2: Create route points
        const routePoints = [
            { name: startPoint, coordinates: startCoordinates as [number, number], stayDays: 0 },
            ...placeCoordinates.map(p => ({
                name: p.name,
                coordinates: p.coordinates as [number, number],
                stayDays: p.stayDays
            })),
            { name: endPoint, coordinates: endCoordinates as [number, number], stayDays: 0 },
        ];

        // Step 3: Get distance and duration matrices
        const coordinates = routePoints.map((point) => {
            if (!point.coordinates) throw new Error(`Missing coordinates for ${point.name}`);
            return point.coordinates;
        });

        const { distances, durations } = await this.googleMapsService.getDistanceMatrix(coordinates, coordinates);

        // Step 4: Optimize route order (keeping start and end fixed)
        const optimizedOrder = this.solveTSPWithFixedPoints(durations, routePoints.length)
        console.log(
            "Optimized order:",
            optimizedOrder.map((i) => routePoints[i].name),
        )

        // Step 5: Create daily legs with proper daily driving limit enforcement
        const dailyLegs = await this.createDailyLegsWithStrictLimits(
            optimizedOrder,
            routePoints,
            distances,
            durations,
            maxDailyDriving,
        )

        // Step 6: Get directions
        const routeCoordinates = this.extractRouteCoordinates(dailyLegs, routePoints)
        const directions = await this.googleMapsService.getDirections(routeCoordinates)

        // Step 7: Generate warnings and recommendations
        const warnings = this.generateWarnings(dailyLegs, maxDailyDriving)
        const recommendations = this.generateRecommendations(dailyLegs, routeType)

        // Step 8: Calculate summary
        const autoAddedStops = dailyLegs.filter((leg) => leg.isAutoAdded).length
        const summary = {
            totalDistance: dailyLegs.reduce((sum, leg) => sum + leg.distance, 0),
            totalDrivingTime: dailyLegs.reduce((sum, leg) => sum + leg.drivingTime, 0),
            totalDays: dailyLegs.length,
            totalStayDays: dailyLegs.reduce((sum, leg) => sum + leg.stayDays, 0),
            autoAddedStops,
        }

        console.log("=== ROUTE OPTIMIZATION COMPLETE ===")
        console.log("Summary:", summary)

        return {
            summary,
            dailyLegs,
            geoJson: directions,
            warnings,
            recommendations,
        }
    } catch(error: any) {
        console.error("Route optimization failed:", error)
        if (error instanceof Error) {
            throw error
        }
        throw new Error("Failed to optimize route. Please try again.")




    }

    private async createDailyLegsWithStrictLimits(
        optimizedOrder: number[],
        routePoints: Array<{ name: string; coordinates: [number, number]; stayDays: number }>,
        distances: number[][],
        durations: number[][],
        maxDailyDriving: number,
    ): Promise<DailyLeg[]> {
        const dailyLegs: DailyLeg[] = []
        const maxDrivingSeconds = maxDailyDriving * 3600

        console.log(`\n=== CREATING DAILY LEGS (Max: ${maxDailyDriving}h) ===`)

        for (let i = 0; i < optimizedOrder.length - 1; i++) {
            const fromIndex = optimizedOrder[i]
            const toIndex = optimizedOrder[i + 1]
            const fromPoint = routePoints[fromIndex]
            const toPoint = routePoints[toIndex]
            const directDistance = distances[fromIndex][toIndex]
            const directDrivingTime = durations[fromIndex][toIndex]

            console.log(
                `\nSegment ${i + 1}: ${fromPoint.name} → ${toPoint.name}`,
                `Distance: ${Math.round(directDistance)}km`,
                `Time: ${Math.round(directDrivingTime / 3600)}h`,
                `Max allowed: ${maxDailyDriving}h`,
            )

            // Check if direct route exceeds daily limit
            if (directDrivingTime > maxDrivingSeconds) {
                console.log(`EXCEEDS LIMIT! Adding intermediate stops...`)

                // Find strategic stops between the two points
                const strategicStops = findStrategicStops(fromPoint.coordinates, toPoint.coordinates, maxDailyDriving)

                console.log(
                    `Found ${strategicStops.length} strategic stops:`,
                    strategicStops.map((s) => s.name),
                )

                if (strategicStops.length > 0) {
                    // Create legs through all intermediate stops
                    let currentPoint = fromPoint

                    for (let j = 0; j < strategicStops.length; j++) {
                        const stopHub = strategicStops[j]
                        const segmentDistance = this.calculateDistance(currentPoint.coordinates, stopHub.coordinates)
                        const segmentDrivingTime = Math.round((segmentDistance / 30) * 3600) // 30 km/h for mountain roads

                        console.log(
                            `  Adding leg: ${currentPoint.name} → ${stopHub.name} (${Math.round(segmentDistance)}km, ${Math.round(segmentDrivingTime / 3600)}h)`,
                        )

                        dailyLegs.push({
                            day: dailyLegs.length + 1,
                            from: currentPoint.name,
                            to: stopHub.name,
                            drivingTime: segmentDrivingTime,
                            distance: segmentDistance,
                            stayDays: 1, // Mandatory overnight at intermediate stop
                            isAutoAdded: true,
                            availableHotels: getHotelsForLocation(stopHub.name),
                            directions: [],
                            routeType: "auto-stop",
                            estimatedDeparture: "09:00",
                            estimatedArrival: this.calculateArrivalTime("09:00", segmentDrivingTime),
                        })

                        currentPoint = { name: stopHub.name, coordinates: stopHub.coordinates, stayDays: 0 }
                    }

                    // Final leg to destination
                    const finalDistance = this.calculateDistance(currentPoint.coordinates, toPoint.coordinates)
                    const finalDrivingTime = Math.round((finalDistance / 30) * 3600)

                    // Determine stay days for final destination
                    let finalStayDays = toPoint.stayDays
                    if (finalStayDays === 0 && finalDrivingTime > 3 * 3600) {
                        // Auto-add 1 day if it's a long journey to a 0-day destination
                        finalStayDays = 1
                    }

                    console.log(
                        `  Final leg: ${currentPoint.name} → ${toPoint.name} (${Math.round(finalDistance)}km, ${Math.round(finalDrivingTime / 3600)}h, stay: ${finalStayDays})`,
                    )

                    dailyLegs.push({
                        day: dailyLegs.length + 1,
                        from: currentPoint.name,
                        to: toPoint.name,
                        drivingTime: finalDrivingTime,
                        distance: finalDistance,
                        stayDays: finalStayDays,
                        isAutoAdded: finalStayDays > toPoint.stayDays,
                        availableHotels: getHotelsForLocation(toPoint.name),
                        directions: [],
                        routeType: toPoint.stayDays > 0 ? "stay" : "travel",
                        estimatedDeparture: "09:00",
                        estimatedArrival: this.calculateArrivalTime("09:00", finalDrivingTime),
                    })
                } else {
                    // Fallback: direct route with warning
                    console.log(` No strategic stops found, using direct route with warning`)

                    let stayDays = toPoint.stayDays
                    if (stayDays === 0 && directDrivingTime > 6 * 3600) {
                        stayDays = 1 // Auto-add stay for very long drives
                    }

                    dailyLegs.push({
                        day: dailyLegs.length + 1,
                        from: fromPoint.name,
                        to: toPoint.name,
                        drivingTime: directDrivingTime,
                        distance: directDistance,
                        stayDays,
                        isAutoAdded: stayDays > toPoint.stayDays,
                        availableHotels: getHotelsForLocation(toPoint.name),
                        directions: [],
                        routeType: stayDays > 0 ? "stay" : "travel",
                        estimatedDeparture: "09:00",
                        estimatedArrival: this.calculateArrivalTime("09:00", directDrivingTime),
                    })
                }
            } else {
                // Direct route within limits
                console.log(`Within limit, direct route`)

                let stayDays = toPoint.stayDays
                if (stayDays === 0 && directDrivingTime > 3 * 3600) {
                    // Auto-add stay for moderately long drives to 0-day destinations
                    stayDays = 1
                }

                dailyLegs.push({
                    day: dailyLegs.length + 1,
                    from: fromPoint.name,
                    to: toPoint.name,
                    drivingTime: directDrivingTime,
                    distance: directDistance,
                    stayDays,
                    isAutoAdded: stayDays > toPoint.stayDays,
                    availableHotels: getHotelsForLocation(toPoint.name),
                    directions: [],
                    routeType: stayDays > 0 ? "stay" : "travel",
                    estimatedDeparture: "09:00",
                    estimatedArrival: this.calculateArrivalTime("09:00", directDrivingTime),
                })
            }
        }

        console.log(`\nCreated ${dailyLegs.length} daily legs`)
        dailyLegs.forEach((leg, i) => {
            console.log(
                `Day ${leg.day}: ${leg.from} → ${leg.to} (${Math.round(leg.drivingTime / 3600)}h, stay: ${leg.stayDays}${leg.isAutoAdded ? " - AUTO" : ""})`,
            )
        })

        return dailyLegs
    }

    private calculateArrivalTime(departureTime: string, drivingTimeSeconds: number): string {
        const [hours, minutes] = departureTime.split(":").map(Number)
        const totalMinutes = hours * 60 + minutes + Math.round(drivingTimeSeconds / 60)

        const finalHours = Math.floor(totalMinutes / 60) % 24
        const finalMinutes = totalMinutes % 60

        return `${finalHours.toString().padStart(2, "0")}:${finalMinutes.toString().padStart(2, "0")}`
    }

    private generateWarnings(dailyLegs: DailyLeg[], maxDailyDriving: number): string[] {
        const warnings: string[] = []
        const maxDrivingSeconds = maxDailyDriving * 3600

        for (const leg of dailyLegs) {
            if (leg.drivingTime > maxDrivingSeconds) {
                warnings.push(
                    `Day ${leg.day}: ${Math.round(leg.drivingTime / 3600)}h drive from ${leg.from} to ${leg.to} exceeds your ${maxDailyDriving}h preference.`,
                )
            }

            if (leg.drivingTime > 8 * 3600) {
                warnings.push(
                    `Day ${leg.day}: Very long drive (${Math.round(leg.drivingTime / 3600)}h) - ensure experienced driver and regular breaks.`,
                )
            }
        }

        const autoAddedStops = dailyLegs.filter((leg) => leg.isAutoAdded).length
        if (autoAddedStops > 0) {
            warnings.push(`${autoAddedStops} overnight stops automatically added to manage long driving distances safely.`)
        }

        return warnings
    }

    private generateRecommendations(dailyLegs: DailyLeg[], routeType: string): string[] {
        const recommendations: string[] = []

        recommendations.push("Start early (7-8 AM) to make the most of daylight hours in mountain regions.")
        recommendations.push("Keep vehicle documents, permits, and emergency contacts readily available.")
        recommendations.push("Carry extra fuel, food, and warm clothing for high-altitude areas.")

        if (routeType === "scenic") {
            recommendations.push("Take time to enjoy viewpoints and local attractions along the scenic route.")
        }

        const highAltitudeDestinations = ["Tawang", "Bomdila", "Anini"]
        const hasHighAltitude = dailyLegs.some((leg) => highAltitudeDestinations.includes(leg.to))

        if (hasHighAltitude) {
            recommendations.push("Acclimatize gradually to high altitudes. Stay hydrated and avoid alcohol.")
        }

        return recommendations
    }

    private solveTSPWithFixedPoints(matrix: number[][], routePointsCount: number): number[] {
        if (routePointsCount <= 2) {
            return Array.from({ length: routePointsCount }, (_, i) => i)
        }

        const intermediatePoints = Array.from({ length: routePointsCount - 2 }, (_, i) => i + 1)
        const optimizedIntermediate = this.optimizeIntermediatePoints(matrix, intermediatePoints)

        return [0, ...optimizedIntermediate, routePointsCount - 1]
    }

    private optimizeIntermediatePoints(matrix: number[][], points: number[]): number[] {
        if (points.length <= 1) return points

        const visited = new Set<number>()
        const route = [points[0]]
        visited.add(points[0])

        let current = points[0]
        while (route.length < points.length) {
            let nearest = -1
            let minDistance = Number.POSITIVE_INFINITY

            for (const point of points) {
                if (!visited.has(point) && matrix[current][point] < minDistance) {
                    minDistance = matrix[current][point]
                    nearest = point
                }
            }

            if (nearest !== -1) {
                route.push(nearest)
                visited.add(nearest)
                current = nearest
            }
        }

        return route
    }

    private extractRouteCoordinates(
        dailyLegs: DailyLeg[],
        routePoints: Array<{ name: string; coordinates: [number, number] }>,
    ): [number, number][] {
        const coordinates: [number, number][] = []

        for (const leg of dailyLegs) {
            const fromPoint = routePoints.find((p) => p.name === leg.from)
            const toPoint = routePoints.find((p) => p.name === leg.to)

            if (fromPoint && coordinates.length === 0) {
                coordinates.push(fromPoint.coordinates)
            }
            if (toPoint) {
                coordinates.push(toPoint.coordinates)
            }
        }

        return coordinates
    }

    private calculateDistance(coord1: [number, number], coord2: [number, number]): number {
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