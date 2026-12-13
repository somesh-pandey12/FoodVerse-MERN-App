import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

let io = null;

// Rooms:  user:<id>  -> a customer     |   admins -> every logged in admin
export const initSocket = (httpServer, allowedOrigins) => {
    io = new Server(httpServer, {
        cors: { origin: allowedOrigins, methods: ["GET", "POST"] }
    });

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await userModel.findById(decoded.id).select("role");
            if (!user) return next(new Error("unauthorized"));

            socket.userId = String(user._id);
            socket.isAdmin = user.role === "admin";
            next();
        } catch {
            next(new Error("unauthorized"));
        }
    });

    io.on("connection", (socket) => {
        socket.join(`user:${socket.userId}`);
        if (socket.isAdmin) socket.join("admins");
    });

    return io;
};

export const emitToUser = (userId, event, payload) => io?.to(`user:${userId}`).emit(event, payload);
export const emitToAdmins = (event, payload) => io?.to("admins").emit(event, payload);
