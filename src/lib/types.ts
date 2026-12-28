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
  assigned_by: string | null;
  assigned_at: string;
}

export interface PatientOverviewRow extends UserProfile {
  subscription: PatientSubscription | null;
  assignments: PatientAssignment[];
}

export interface ReviewItem {
  id: string;
  author_name: string;
  therapy_tag: string;
  rating: number;
  quote: string;
  source: "google" | "web";
  status: "pending" | "approved" | "rejected";
  created_at: string;
}
