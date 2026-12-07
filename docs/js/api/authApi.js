// import { apiPost } from "../apiClient.js";
import { apiPost } from "./apiClient.js";



/*-----------------------------------------------------
        REGISTER USER
-----------------------------------------------------*/
export async function register(userData) {
    
    return apiPost(
        "/auth/register/",
        userData
    );
}



/*-----------------------------------------------------
        LOGIN USER
-----------------------------------------------------*/
export async function login(email, password) {
    
    return apiPost(
        "/auth/login/",
        {
            email,
            password
        }
    );
}



/*-----------------------------------------------------
        VERIFY EMAIL
-----------------------------------------------------*/
export async function verifyEmail(token) {
  
    return apiPost(
        "/auth/verify-email/",
        {
            token
        }
    );
}



/*-----------------------------------------------------
        RESEND VERIFICATION EMAIL
-----------------------------------------------------*/
export async function resendVerificationEmail(email) {
  
    return apiPost(
        "/auth/resend-verification/",
        {
            email
        }
    );
}



/*-----------------------------------------------------
        LOGOUT USER
-----------------------------------------------------*/
export async function logout() {
    
    return apiPost(
        "/auth/logout/"
    );
}
