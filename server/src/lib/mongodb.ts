import { MongoClient, type Db } from "mongodb";
import dotenv from 'dotenv'

dotenv.config()
let client: MongoClient;
let db: Db;

export async function connectToDatabase() {

    if (db) {
        return { client, db }
    }

    try {
        client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017/arunachal-itinerary');
        await client.connect();
        db = client.db("arunachal-itinery");

        console.log("connected to database");

        return { client, db }
    } catch (error) {
        console.error("Failed to connect to MongoDb ", error);
        throw error;
    }

}

export async function getCachedCoordinates(placeName: string): Promise<[number, number] | null> {

    if (!placeName || typeof placeName !== 'string') return null;

    try {
        const { db } = await connectToDatabase();
        const cached = await db.collection("coordinates_cache").findOne({
            placeName: { $regex: new RegExp(`^${placeName}$`, "i") },
        })

        return cached ? cached.coordinates : null;
    } catch (error) {
        console.error("error getting cached coordinates ", error);
        return null;
    }

}

export async function cacheCoordinates(placeName : string, coordinates : [number, number]) {

    try {
        const { db } = await connectToDatabase();

        await db.collection("coordinates_cache").updateOne(
            { placeName: placeName.toLowerCase().trim() }, // Normalize for consistency
            {
                $set: {
                    placeName: placeName.toLowerCase().trim(),
                    originalName: placeName, // Keep original for reference
                    coordinates,
                    createdAt: new Date(),
                },
            },
            { upsert: true },
        )
    } catch (error) {
        console.log("Error caching coordinates ", error);
    }
}

export async function logApiUsage(endPoint : string , responseTime : number) {
    try {
        const { db } = await connectToDatabase();

        await db.collection('api_usage').insertOne({
            endPoint,
            timeStamp : new Date(),
            responseTime
        })

    } catch (error) {
        console.error("Error Logging API usage ", error);
    }
}