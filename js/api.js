
class APIError extends Error {

    constructor(message, code = "API_ERROR", details = {}) {
        super(message);

        this.name = "APIError";
        this.code = code;
        this.details = details;
    }

}


class GoogleSheetsAPI {

    constructor(baseURL) {

        if (!baseURL) {
            throw new APIError(
                "API URL is not configured.",
                "CONFIGURATION_ERROR"
            );
        }

        this.baseURL = baseURL;

    }


    async get(params = {}) {

        const url = new URL(this.baseURL);

        Object.entries(params).forEach(([key, value]) => {

            if (value !== undefined && value !== null) {
                url.searchParams.set(key, value);
            }

        });

        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            CONFIG.REQUEST_TIMEOUT
        );

        try {

            const response = await fetch(url.toString(), {
                method: "GET",
                redirect: "follow",
                signal: controller.signal
            });

            if (!response.ok) {

                throw new APIError(
                    `HTTP error: ${response.status}`,
                    "HTTP_ERROR",
                    { status: response.status }
                );

            }

            const contentType =
                response.headers.get("content-type") || "";

            if (!contentType.includes("application/json")) {

                throw new APIError(
                    "Server returned an unexpected response format.",
                    "INVALID_RESPONSE"
                );

            }

            let result;

            try {

                result = await response.json();

            } catch (error) {

                throw new APIError(
                    "Unable to parse server JSON.",
                    "JSON_PARSE_ERROR"
                );

            }

            if (!result.success) {

                throw new APIError(
                    result.error?.message || "API request failed.",
                    result.error?.code || "API_ERROR",
                    result.error?.details || {}
                );

            }

            return result;

        } catch (error) {

            if (error.name === "AbortError") {

                throw new APIError(
                    "Request timed out. Please try again.",
                    "TIMEOUT_ERROR"
                );

            }

            if (error instanceof TypeError) {

                throw new APIError(
                    "Network error. Check your internet connection or API access.",
                    "NETWORK_ERROR"
                );

            }

            throw error;

        } finally {

            clearTimeout(timeout);

        }

    }


    async getData(sheet = CONFIG.DEFAULT_SHEET, page = 1, limit = CONFIG.PAGE_SIZE) {

        return this.get({
            sheet,
            page,
            limit
        });

    }


    async getSheets() {

        return this.get({
            action: "sheets"
        });

    }

}


// Create API instance

const api = new GoogleSheetsAPI(CONFIG.API_URL);
