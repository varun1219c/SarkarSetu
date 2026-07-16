import axios from "axios";

/*
 * Two backends, two clients — this mirrors the real system:
 *
 *  1. `api`   -> Express/Mongo backend (port 5000). Owns auth, JWT-protected
 *                routes, chat history persistence, and saved schemes.
 *  2. `aiApi` -> FastAPI microservice (port 8000). Owns the scheme catalog
 *                and the deterministic eligibility scoring engine. It has no
 *                auth of its own (protected upstream by Express in prod),
 *                and its CORS already allow-lists this Vite dev origin.
 */

const TOKEN_KEY = "sahayak_token";
const USER_KEY = "sahayak_user";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

export const aiApi = axios.create({
  baseURL: import.meta.env.VITE_AI_BASE_URL || "http://localhost:8000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    return Promise.reject(error);
  }
);

/* =========================== AUTH ===========================
   Matches src/routes/authRoutes.js exactly:
   POST /api/auth/register, POST /api/auth/login, GET /api/auth/profile
=========================================================== */
export const authAPI = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  profile: () => api.get("/auth/profile"),
};

/* ===================== SCHEMES CATALOG =======================
   Lives on FastAPI, NOT Express — Express has no /schemes routes.
   GET /api/schemes?category=, GET /api/schemes/:id
=========================================================== */
export const schemesAPI = {
  getAll: (category) => aiApi.get("/schemes", { params: category ? { category } : {} }),
  getById: (id) => aiApi.get(`/schemes/${id}`),
};

/* ==================== ELIGIBILITY ENGINE ======================
   Lives on FastAPI: POST /api/eligibility/check
   Body: { occupation, state?, land_holding_acres?, annual_income?, age? }
=========================================================== */
export const eligibilityAPI = {
  check: (profile) => aiApi.post("/eligibility/check", profile),
};

/* ===================== SAVED SCHEMES =========================
   Express + Mongo, JWT-protected.
=========================================================== */
export const savedSchemesAPI = {
  list: () => api.get("/saved-schemes"),
  save: (payload) => api.post("/saved-schemes", payload),
  remove: (id) => api.delete(`/saved-schemes/${id}`),
};

/* ========================= CHAT ==============================
   POST /api/chat (protected) -> Express calls FastAPI /api/chat under
   the hood and persists the exchange to Mongo.
   GET /api/chat/history (protected)
=========================================================== */
export const chatAPI = {
  history: () => api.get("/chat/history"),
  send: (message, sessionId) => api.post("/chat", { message, sessionId }),
};

export { TOKEN_KEY, USER_KEY };
