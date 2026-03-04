import { JWTUserPayload } from "../utils/jwt";

declare global {
    namespace Express {
        interface Request {
            user?: JWTUserPayload;
        }
    }
}

export {};
