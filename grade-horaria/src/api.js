const API_BASE = "http://localhost:8000/api";
const TOKEN_KEY = "grade_horaria_tokens";

const getTokens = () => {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY));
  } catch {
    return null;
  }
};
const setTokens = (tokens) => localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
const clearTokens = () => localStorage.removeItem(TOKEN_KEY);

async function tentarRefresh() {
  const tokens = getTokens();
  if (!tokens?.refresh) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: tokens.refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens({ ...tokens, access: data.access });
    return true;
  } catch {
    return false;
  }
}

async function request(path, options = {}, tentarNovamente = true) {
  const tokens = getTokens();
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (tokens?.access) headers.Authorization = `Bearer ${tokens.access}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401 && tentarNovamente && tokens?.refresh) {
    const ok = await tentarRefresh();
    if (ok) return request(path, options, false);
    clearTokens();
    window.dispatchEvent(new Event("auth:logout"));
  }

  if (!res.ok) {
    let detail = `Erro ${res.status} em ${path}`;
    try {
      const body = await res.json();
      detail = body.detail || JSON.stringify(body);
    } catch {
      /* corpo não era JSON */
    }
    throw new Error(detail);
  }

  if (res.status === 204) return null;
  return res.json();
}

const results = (data) => (Array.isArray(data) ? data : data.results || []);

export const auth = {
  isAutenticado: () => !!getTokens()?.access,

  async login(username, password) {
    const res = await fetch(`${API_BASE}/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      throw new Error(res.status === 429 ? "Muitas tentativas. Aguarde um minuto e tente de novo." : "Usuário ou senha inválidos.");
    }
    const data = await res.json();
    setTokens(data);
    return data;
  },

  async registrar(username, email, password) {
    const res = await fetch(`${API_BASE}/auth/registrar/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const primeiraMsg = Object.values(body)[0];
      throw new Error(Array.isArray(primeiraMsg) ? primeiraMsg[0] : primeiraMsg || "Não foi possível criar a conta.");
    }
    return res.json();
  },

  eu: () => request("/auth/eu/"),

  logout() {
    clearTokens();
  },
};

export const api = {
  getConfiguracao: () => request("/configuracao/"),
  updateConfiguracao: (data) => request("/configuracao/", { method: "PUT", body: JSON.stringify(data) }),

  listDisciplinas: () => request("/disciplinas/").then(results),
  createDisciplina: (data) => request("/disciplinas/", { method: "POST", body: JSON.stringify(data) }),
  updateDisciplina: (id, data) => request(`/disciplinas/${id}/`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteDisciplina: (id) => request(`/disciplinas/${id}/`, { method: "DELETE" }),

  listProfessores: () => request("/professores/").then(results),
  createProfessor: (data) => request("/professores/", { method: "POST", body: JSON.stringify(data) }),
  updateProfessor: (id, data) => request(`/professores/${id}/`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteProfessor: (id) => request(`/professores/${id}/`, { method: "DELETE" }),

  listTurmas: () => request("/turmas/").then(results),
  createTurma: (data) => request("/turmas/", { method: "POST", body: JSON.stringify(data) }),
  updateTurma: (id, data) => request(`/turmas/${id}/`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteTurma: (id) => request(`/turmas/${id}/`, { method: "DELETE" }),

  listCurriculo: (turmaId) => request(`/curriculo/?turma=${turmaId}`).then(results),
  createItemCurriculo: (data) => request("/curriculo/", { method: "POST", body: JSON.stringify(data) }),
  updateItemCurriculo: (id, data) => request(`/curriculo/${id}/`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteItemCurriculo: (id) => request(`/curriculo/${id}/`, { method: "DELETE" }),

  gerarGrade: () => request("/gerar-grade/", { method: "POST" }),
  getUltimaGrade: () => request("/grade/ultima/"),
};
