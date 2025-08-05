import express, { Request, Response } from "express";
import { RouteOptimizationService } from "../lib/route-optimization";
import type { RouteRequest } from "../types/index";

const router = express.Router();

router.post("/optimize-route", async (req: Request, res: Response) => {
    try {
        const body: RouteRequest = req.body;

        console.log(body)
        console.log("start : ", body.preferences?.startPoint)

        // Validate input
        if (!body.places || !Array.isArray(body.places) || body.places.length < 1) {
            return res.status(400).json({
                error: "At least 1 destination is required",
                details: "Please add at least one place to visit",
            });
        }

        if (!body.preferences?.startPoint || !body.preferences?.endPoint) {
            return res.status(400).json({
                error: "Start and end points are required",
                details: "Please select both start and end points for your journey",
            });
        }

        const invalidPlaces = body.places.filter(
            (place) => !place.name || place.name.trim() === "",
        );
        if (invalidPlaces.length > 0) {
            return res.status(400).json({
                error: "All destinations must have valid names",
                details: "Please ensure all destination fields are filled",
            });
        }

        console.log("Processing route request:", {
            startPoint: body.preferences.startPoint,
            endPoint: body.preferences.endPoint,
            places: body.places.map((p) => ({ name: p.name, stayDays: p.stayDays })),
            maxDailyDriving: body.preferences.maxDailyDriving,
            routeType: body.preferences.routeType,
        });

        const routeService = new RouteOptimizationService();
        const optimizedRoute = await routeService.optimizeRoute(
            body.places,
            body.preferences.startPoint,
            body.preferences.endPoint,
            body.preferences.maxDailyDriving || 7,
            body.preferences.routeType || "balanced",
        );

        return res.status(200).json(optimizedRoute);
    } catch (error) {
        console.error("Route optimization error:", error);

        const errorMessage =
            error instanceof Error ? error.message : "Failed to optimize route";
        const isUserError =
            errorMessage.includes("Failed to find coordinates") ||
            errorMessage.includes("Please check the location");

        return res.status(isUserError ? 400 : 500).json({
            error: errorMessage,
            details: isUserError
                ? "Please verify the location names and try again. You can also try alternative spellings."
                : "An internal error occurred. Please try again later.",
        });
    }
});

export default router;
