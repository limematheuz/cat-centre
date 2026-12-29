export type UserRole = "admin" | "worker" | "patient";
export type PaymentStatus = "paid" | "pending" | "exempt";

export interface BodyZone {
  id: string;
  slug: string;
  title_ca: string;
  title_es: string;
  title_en: string;
  title_fr: string;
  description_ca: string;
  description_es: string;
  description_en: string;
  description_fr: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ExerciseItem {
  id: string;
  zone_id: string;
  level: number;
  sort_order: number;
  title_ca: string;
  title_es: string;
  title_en: string;
  title_fr: string;
  summary_ca: string;
  summary_es: string;
  summary_en: string;
  summary_fr: string;
  instructions_ca: string;
  instructions_es: string;
  instructions_en: string;
  instructions_fr: string;
  dosage: string;
  video_url: string | null;
  video_provider: "youtube" | "vimeo" | "none";
  pdf_storage_path: string | null;
  pdf_filename: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  patient_note?: string;
  custom_sets?: number;
  custom_reps?: string;
  estimated_minutes?: number;
  scheduled_days?: number[];
  therapist_name?: string;
  program_title?: string;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  full_name: string;
  login_code: string;
  auth_email: string;
  contact_email: string | null;
  phone: string | null;
  is_active: boolean;
  first_enrolled_at: string;
  access_starts_at: string;
  expires_at: string | null;
  last_password_reset_at: string;
  privacy_accepted_at?: string | null;
  privacy_version?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PatientSubscription {
  patient_id: string;
  payment_status: PaymentStatus;
  last_paid_at: string | null;
  paid_until: string | null;
  renewal_count: number;
  duration_months: number;
  admin_notes: string;
  updated_at: string;
}

export interface PatientAssignment {
  id: string;
  patient_id: string;
  exercise_id: string;
  patient_note: string;
  custom_sets?: number;
  custom_reps?: string;
  estimated_minutes?: number;
  scheduled_days?: number[];
  therapist_name?: string;
  program_title?: string;
  assigned_by: string | null;
  assigned_at: string;
}

export interface PatientExerciseLog {
  id: string;
  patient_id: string;
  exercise_id: string;
  completed_date: string;
  pain_score: number | null;
  feedback_note: string;
  created_at: string;
}

export interface PatientUpcomingAppointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  therapy_slug: string;
  therapy_title: string;
  status: string;
  notes: string;
}

export interface PatientOverviewRow extends UserProfile {
  subscription: PatientSubscription | null;
  assignments: PatientAssignment[];
  recentLogs?: PatientExerciseLog[];
}

export interface ReviewItem {
  id: string;
  external_id?: string | null;
  author_name: string;
  author_avatar_url?: string | null;
  therapy_tag: string;
  rating: number;
  quote: string;
  source: "google" | "web";
  status: "pending" | "approved" | "rejected";
  published_at?: string | null;
  google_maps_uri?: string | null;
  created_at: string;
}

export interface GoogleReviewsMeta {
  id: string;
  place_id: string | null;
  rating: number;
  user_rating_count: number;
  google_maps_uri: string | null;
  last_synced_at: string | null;
}

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface AppointmentRow {
  id: string;
  appointment_date: string;
  appointment_time: string;
  therapy_slug: string;
  therapy_title: string;
  patient_name: string;
  patient_phone: string;
  patient_email: string | null;
  notes: string;
  locale: "ca" | "es" | "en" | "fr";
  status: AppointmentStatus;
  staff_notes: string;
  handled_by: string | null;
  privacy_accepted_at?: string;
  privacy_version?: string;
  created_at: string;
  updated_at: string;
}

export type CalendarEventColor =
  | "sky"
  | "amber"
  | "violet"
  | "rose"
  | "emerald"
  | "orange";

export interface CalendarEventRow {
  id: string;
  title: string;
  description: string;
  start_at: string;
  end_at: string;
  all_day: boolean;
  location: string;
  color: CalendarEventColor;
  blocks_public_slots: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface UnifiedCalendarItem {
  id: string;
  source: "event" | "appointment";
  title: string;
  description: string;
  start: Date;
  end: Date;
  allDay: boolean;
  location: string;
  color: CalendarEventColor;
  blocksPublicSlots?: boolean;
  rawEvent?: CalendarEventRow;
  rawAppointment?: AppointmentRow;
}

export interface StaffRoutinePatientRow {
  id: string;
  full_name: string;
  login_code: string;
  is_active: boolean;
  first_enrolled_at: string;
  expires_at: string | null;
  assignments: PatientAssignment[];
  recentLogs?: PatientExerciseLog[];
}
