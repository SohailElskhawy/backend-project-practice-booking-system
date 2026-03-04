export const ERROR_CODES = {
    USER_NOT_FOUND: "USER_NOT_FOUND",
    INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
    EMAIL_ALREADY_EXISTS: "EMAIL_ALREADY_EXISTS",
    INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
    DESK_ALREADY_EXISTS: "DESK_ALREADY_EXISTS",
};

export class AppError extends Error {
    statusCode: number;
    code: string;
    constructor(message: string, statusCode: number = 500, code: string = ERROR_CODES.INTERNAL_SERVER_ERROR) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        Error.captureStackTrace(this, this.constructor);
    }
}
