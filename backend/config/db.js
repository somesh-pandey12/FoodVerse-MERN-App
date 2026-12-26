import mongoose from "mongoose";
import { setTimeout as delay } from "node:timers/promises";

export const dbReady = () => mongoose.connection.readyState === 1;

export async function connectDB(uri) {
    mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
    mongoose.connection.on("connected", () => console.log("MongoDB connected"));
    mongoose.connection.on("error", err => console.error("MongoDB driver error:", err.name));
    for (let attempt = 1; attempt <= 4; attempt++) {
        try {
            await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
            return;
        } catch (err) {
            // Driver messages may contain the connection string. Log only diagnostics.
            const auth = err.code === 18 || err.code === 8000;
            const invalid = err.name === "MongoParseError";
            const hint = auth ? "Check Atlas database user and password."
                : invalid ? "Check URI format and percent-encode special characters in credentials."
                : "Check cluster status, DNS and Atlas access for Render outbound IPs.";
            console.error("MongoDB attempt", attempt, err.name, err.code ?? "", hint);
            if (invalid || auth || attempt === 4) throw err;
            await delay(2000 * attempt);
        }
    }
}
