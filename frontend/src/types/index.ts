export type UserRole =
  | 'hr_recruiter'
  | 'hr_manager'
  | 'interviewer'
  | 'admin'
  | 'senior_management'
  | 'it_admin'

export interface User {
  id: number
  username: string
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
  last_login: string | null
}

export type PositionStatus = 'open' | 'closed'

export interface JobPosition {
  id: number
  title: string
  department: string | null
  description: string | null
  requirements: string | null
  headcount: number
  status: PositionStatus
  created_at: string
  updated_at: string
  candidate_count: number
}

export type PipelineStatus = 'new' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected'
export type ParseStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'confirmed'
export type InterviewResult = 'pass' | 'fail' | 'review'

export interface Candidate {
  id: number
  email: string
  full_name: string | null
  phone: string | null
  address: string | null
  date_of_birth: string | null
  education: Array<{ description: string }>
  experience: Array<{ description: string }>
  skills: string[]
  languages: string[]
  pipeline_status: PipelineStatus
  position_id: number | null
  recruiter_id: number | null
  tags: string[]
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface CVFile {
  id: number
  candidate_id: number | null
  original_filename: string
  file_size: number | null
  parse_status: ParseStatus
  parsed_data: Record<string, unknown> | null
  created_at: string
}

export interface Interview {
  id: number
  candidate_id: number
  interviewer_id: number
  scheduled_date: string | null
  interview_type: string
  result: InterviewResult | null
  is_submitted: boolean
  created_at: string
  interviewer: User | null
  candidate: Candidate | null
}

export interface PipelineHistoryEntry {
  id: number
  from_status: PipelineStatus | null
  to_status: PipelineStatus
  note: string | null
  created_at: string
  changed_by: string | null
}

export interface Note {
  id: number
  candidate_id: number
  content: string
  created_at: string
  created_by_user: User | null
}

export interface AuditLog {
  id: number
  action: string
  entity_type: string | null
  entity_id: number | null
  description: string | null
  ip_address: string | null
  created_at: string
  user: User | null
}

export interface DashboardOverview {
  total_candidates: number
  total_positions: number
  open_positions: number
  total_hired: number
  total_rejected: number
  in_progress: number
  pending_interviews: number
  by_status: Array<{ status: PipelineStatus; count: number }>
  by_position: Array<{ position: string; count: number }>
}

export interface KpiData {
  hire_rate: number
  interview_pass_rate: number
  cv_to_interview_rate: number
  total_candidates: number
  total_hired: number
  total_cv_uploads: number
}

export const PIPELINE_STATUS_LABELS: Record<PipelineStatus, string> = {
  new: 'Mới',
  screening: 'Sàng lọc',
  interview: 'Phỏng vấn',
  offer: 'Đề xuất',
  hired: 'Đã tuyển',
  rejected: 'Từ chối',
}

export const PIPELINE_STATUS_COLORS: Record<PipelineStatus, string> = {
  new: 'default',
  screening: 'processing',
  interview: 'warning',
  offer: 'cyan',
  hired: 'success',
  rejected: 'error',
}

export const ROLE_LABELS: Record<UserRole, string> = {
  hr_recruiter: 'HR Recruiter',
  hr_manager: 'HR Manager',
  interviewer: 'Interviewer',
  admin: 'Admin',
  senior_management: 'Ban lãnh đạo',
  it_admin: 'IT Admin',
}

export const INTERVIEW_RESULT_LABELS: Record<InterviewResult, string> = {
  pass: 'Đạt',
  fail: 'Không đạt',
  review: 'Cần xem xét thêm',
}
