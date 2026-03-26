/**
 * Lightweight GraphQL client using native fetch.
 *
 * All mutations target the ZiYou QA GraphQL endpoint defined by `API_GRAPHQL_URL`.
 */

/**
 * Returns the GraphQL API base URL, reading from environment at call time
 * to allow dotenv to override system env vars before first use.
 */
function getApiBaseUrl(): string {
    return process.env.API_GRAPHQL_URL || "https://qa.ziyou.com.br/graphql";
}

/** Shape returned by every GraphQL response */
export interface GraphQLResponse<T = Record<string, unknown>> {
    data?: T;
    errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
}

/**
 * Executes a GraphQL query/mutation against the ZiYou QA API.
 *
 * @param query - The GraphQL query or mutation string
 * @param variables - Variables to pass to the operation
 * @param operationName - Optional operation name
 * @param token - Optional Bearer token for authenticated requests
 * @returns Parsed JSON response
 * @throws Error when the HTTP request fails or GraphQL returns errors
 */
export async function graphqlRequest<T = Record<string, unknown>>(
    query: string,
    variables: Record<string, unknown> = {},
    operationName?: string,
    token?: string,
): Promise<T> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "User-Agent": "wdio-automation/1.0",
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const body: Record<string, unknown> = { query, variables };
    if (operationName) {
        body.operationName = operationName;
    }

    const apiUrl = getApiBaseUrl();
    const response = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(
            `GraphQL HTTP error: ${response.status} ${response.statusText}\nURL: ${apiUrl}\nBody: ${errorBody}`,
        );
    }

    const json = (await response.json()) as GraphQLResponse<T>;

    if (json.errors && json.errors.length > 0) {
        const messages = json.errors.map((e) => e.message).join("; ");
        const details = JSON.stringify(json.errors, null, 2);
        throw new Error(`GraphQL errors: ${messages}\nDetails: ${details}`);
    }

    if (!json.data) {
        throw new Error("GraphQL response contained no data");
    }

    return json.data;
}
