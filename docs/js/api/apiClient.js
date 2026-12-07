/*-----------------------------------------------------
        API BASE URL
-----------------------------------------------------*/
// const API_BASE_URL = "http://localhost:8000/api";
export const API_BASE_URL = "http://127.0.0.1:8000/api";

// const LOGIN_URL = "pages/auth/login.html";
const LOGIN_URL = "../../pages/auth/login.html";


//  Obtaining Token
function getCsrfToken() {

    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("csrftoken="));
    
    return cookie
        ? decodeURIComponent(cookie.split("=")[1])
        : null;
}


export async function ensureCsrfToken() {
    let csrfToken = getCsrfToken();

    if (csrfToken) {
        return csrfToken 
    }

    const response = await fetch(`${API_BASE_URL}/auth/csrf/`, {
        
        method: "GET",
        credentials: "include"
    });

    if (!response.ok) {
        
        throw new Error("Unable to initialize CSRF protection.");
    }

    csrfToken = getCsrfToken();

    if (!csrfToken) {

        throw new Error("CSRF cookie was not set by the server.");
    }

    return csrfToken;
}


export async function apiRequest(endpoint, options = {}) {

    const method = (options.method || "GET").toUpperCase();

    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };

    if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
        
        const csrfToken = await ensureCsrfToken();

        headers["X-CSRFToken"] = csrfToken;
    }

    const url = /^https?:\/\//i.test(endpoint)
        ? endpoint
        : `${API_BASE_URL}${endpoint}`;

    let response;

    try {
        
        response = await fetch(
            url,
            {
                ...options,
                method,
                credentials: "include",
                headers
            }
        );

    } catch (error) {
        
        throw new Error(
            "Unable to connect to PurseLens server. \nPlease check your internet connection."
        );
    }

    /*------------------------------------------------------------------
        Access Token expired.
        Try to refresh the session and retry the original request
    -------------------------------------------------------------------*/
    const isAuthEndpoint = endpoint.startsWith('/auth/');
    
    if (response.status === 401 && !isAuthEndpoint) {
        try {

            // Refresh both access & refresh tokens
            await refreshAccessToken();

            // Rebuild headers in case anything changed
            const retryHeaders = {
                "Content-Type": "application/json",
                ...options.headers
            };

            if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
                const csrfToken = await ensureCsrfToken();

                retryHeaders["X-CSRFToken"] = csrfToken;
            }

            // Retry the original request once
            response = await fetch(url, {
                ...options,
                method,
                credentials: "include",
                headers: retryHeaders
            });
            
        } catch (error) {

            // Refresh token expired/invalid
            // Redirect to login page
            redirectToLogin();

            throw new Error("Your session has expired. Please log in again.");

        }
    }

    let data = null;

    try {

        data = await response.json();
    } catch {

        // Response doesn't contain JSON.
    }

    if (!response.ok) {

        const error = new Error(
            data?.message ||
            data?.detail ||
            data?.token?.[0] ||
            "Something went wrong. Please try again."
        );

        error.status = response.status;
        error.data = data;

        throw error;
    }

    return data;
}


export async function apiGet(endpoint, options = {}) {
    
    return apiRequest(endpoint, {
        ...options,
        method: "GET"
    });
}


export async function apiPost(endpoint, body = null, options = {}) {
    
    return apiRequest(endpoint, {
        ...options,
        method: "POST",
        ...(body !== null && {
            body: JSON.stringify(body)
        })
    });
}


export async function apiPut(endpoint, body, options = {}) {
    
    return apiRequest(endpoint, {
        ...options,
        method: "PUT",
        body: JSON.stringify(body)
    });
}


export async function apiPatch(endpoint, body, options = {}) {
    
    return apiRequest(endpoint, {
        ...options,
        method: "PATCH",
        body: JSON.stringify(body)
    });
}


export async function apiDelete(endpoint, options = {}) {
    
    return apiRequest(endpoint, {
        ...options,
        method: "DELETE"
    });
}

function redirectToLogin() {

    sessionStorage.setItem(
        "redirect_after_login",
        window.location.href
    );

    window.location.href = LOGIN_URL;
}


let refreshPromise = null;

export async function refreshAccessToken() {

    if (!refreshPromise) {

        refreshPromise = (async () => {

            try {
                const csrfToken = await ensureCsrfToken();
                
                const response = await fetch(
                    `${API_BASE_URL}/auth/token/refresh/`,
                    {
                        method: "POST",
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": csrfToken
                        }
                    }
                );
                
                if (!response.ok) {
                    throw new Error("Refresh failed.");
                }

                return true;

            } finally {

                refreshPromise = null;
            }
        })();
    }

    return refreshPromise;
}
    
    