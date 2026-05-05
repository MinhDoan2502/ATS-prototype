import client from './client'
import type {
  User, JobPosition, Candidate, CVFile, Interview,
  PipelineStatus, DashboardOverview, KpiData, AuditLog, Note,
} from '../types'

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (username: string, password: string) =>
    client.post<{ access_token: string; user: User }>('/auth/login', { username, password }),
  logout: () => client.post('/auth/logout'),
  me: () => client.get<User>('/auth/me'),
}

// ── Users ──────────────────────────────────────────────────────────────────────
export const usersApi = {
  list: () => client.get<User[]>('/users/'),
  create: (data: Partial<User> & { password: string }) => client.post<User>('/users/', data),
  update: (id: number, data: Partial<User> & { password?: string }) => client.put<User>(`/users/${id}`, data),
  listInterviewers: () => client.get<User[]>('/users/interviewers'),
}

// ── Positions ─────────────────────────────────────────────────────────────────
export const positionsApi = {
  list: () => client.get<JobPosition[]>('/positions/'),
  get: (id: number) => client.get<JobPosition>(`/positions/${id}`),
  create: (data: Partial<JobPosition>) => client.post<JobPosition>('/positions/', data),
  update: (id: number, data: Partial<JobPosition>) => client.put<JobPosition>(`/positions/${id}`, data),
}

// ── Candidates ────────────────────────────────────────────────────────────────
export const candidatesApi = {
  list: (params?: { q?: string; status?: PipelineStatus; position_id?: number; tag?: string }) =>
    client.get<Candidate[]>('/candidates/', { params }),
  get: (id: number) => client.get<Candidate>(`/candidates/${id}`),
  update: (id: number, data: Partial<Candidate>) => client.put<Candidate>(`/candidates/${id}`, data),
  delete: (id: number) => client.delete(`/candidates/${id}`),
  updatePipeline: (id: number, status: PipelineStatus, note?: string) =>
    client.post<Candidate>(`/candidates/${id}/pipeline`, { status, note }),
  getHistory: (id: number) => client.get(`/candidates/${id}/history`),
  getNotes: (id: number) => client.get<Note[]>(`/candidates/${id}/notes`),
  addNote: (id: number, content: string) => client.post<Note>(`/candidates/${id}/notes`, { content }),
  addFeedback: (id: number, feedback_text: string) =>
    client.post(`/candidates/${id}/feedback`, { feedback_text }),
}

// ── CV ────────────────────────────────────────────────────────────────────────
export const cvApi = {
  upload: (file: File, position_id?: number) => {
    const form = new FormData()
    form.append('file', file)
    if (position_id) form.append('position_id', String(position_id))
    return client.post<CVFile>('/cv/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  uploadBulk: (files: File[], position_id?: number) => {
    const form = new FormData()
    files.forEach((f) => form.append('files', f))
    if (position_id) form.append('position_id', String(position_id))
    return client.post('/cv/upload-bulk', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getPending: () => client.get<CVFile[]>('/cv/pending'),
  get: (id: number) => client.get<CVFile>(`/cv/${id}`),
  confirm: (id: number, data: Record<string, unknown>) => client.post(`/cv/${id}/confirm`, data),
  resolveDuplicate: (id: number, action: string, existingId?: number, data?: Record<string, unknown>) =>
    client.post(`/cv/${id}/resolve-duplicate`, data, { params: { action, existing_candidate_id: existingId } }),
}

// ── Interviews ────────────────────────────────────────────────────────────────
export const interviewsApi = {
  list: () => client.get<Interview[]>('/interviews/'),
  get: (id: number) => client.get<Interview>(`/interviews/${id}`),
  assign: (data: { candidate_id: number; interviewer_id: number; scheduled_date?: string; interview_type?: string }) =>
    client.post<Interview>('/interviews/', data),
  submitEvaluation: (
    id: number,
    data: { score?: number; technical_score?: number; soft_skill_score?: number; notes?: string; strengths?: string; weaknesses?: string; result: string }
  ) => client.post(`/interviews/${id}/evaluate`, data),
  getEvaluations: (id: number) => client.get(`/interviews/${id}/evaluations`),
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  overview: () => client.get<DashboardOverview>('/dashboard/overview'),
  timeline: (days?: number) => client.get('/dashboard/timeline', { params: { days } }),
  kpi: () => client.get<KpiData>('/dashboard/kpi'),
}

// ── Audit ──────────────────────────────────────────────────────────────────────
export const auditApi = {
  list: (params?: { entity_type?: string; action?: string; user_id?: number }) =>
    client.get<AuditLog[]>('/audit/', { params }),
  deletedCandidates: () => client.get('/audit/deleted-candidates'),
  restore: (id: number) => client.post(`/audit/restore/${id}`),
}

// ── Config ────────────────────────────────────────────────────────────────────
export const configApi = {
  list: () => client.get('/config/'),
  update: (key: string, value: string) => client.put(`/config/${key}`, { value }),
  listKeywords: () => client.get('/config/keywords/'),
  createKeyword: (keyword: string, category?: string) => client.post('/config/keywords/', { keyword, category }),
  deleteKeyword: (id: number) => client.delete(`/config/keywords/${id}`),
}
