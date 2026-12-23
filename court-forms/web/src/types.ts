export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_gu: string;
  icon_name: string;
  color_key?: string;
  parent_id?: string | null;
  sort_order: number;
  form_count?: number;
  direct_form_count?: number;
  child_folder_count?: number;
}

export interface Placement {
  page: number;
  x_pct: number;
  y_pct: number;
  w_pct: number;
  h_pct: number;
  font_size_pt?: number;
  align?: 'left' | 'center' | 'right';
  v_align?: 'auto' | 'top' | 'middle' | 'bottom';
  multiline?: boolean;
  source?: 'auto' | 'manual';
  extra_placements?: Placement[];
}

export interface FormField {
  id: string;
  form_id: string;
  field_key: string;
  label_en: string;
  label_gu: string;
  field_type: 'text' | 'number' | 'date' | 'phone' | 'dropdown' | 'checkbox' | 'photo';
  section_id: string;
  section_en: string;
  section_gu: string;
  is_required: number;
  profile_binding: string | null;
  placeholder_en: string;
  placeholder_gu: string;
  options_json: string;
  font_size_pt: number;
  font_family: 'gu' | 'en' | 'auto';
  text_align: 'left' | 'center' | 'right';
  line_height: number;
  placements_json: string;
  sort_order: number;
}

export type TemplateRenderMode = 'overlay' | 'html_flow' | 'docx_flow';

export interface RenderPayload {
  values: Record<string, string>;
  photoDataUrl?: string | null;
}

export interface FormItem {
  id: string;
  slug: string;
  category_id: string;
  category_slug?: string;
  category_name_en?: string;
  category_name_gu?: string;
  title_en: string;
  title_gu: string;
  summary_en: string;
  summary_gu: string;
  required_docs_json: string;
  official_form_code: string;
  issuing_authority: string;
  source_url: string;
  verified_at: string | null;
  current_version: number;
  pdf_r2_key: string;
  render_mode?: TemplateRenderMode;
  template_r2_key?: string;
  pdf_sha256: string;
  pdf_size_bytes: number;
  page_count: number;
  page_meta_json: string;
  has_photo_box: number;
  is_trending: number;
  is_new: number;
  is_upcoming: number;
  status: 'draft' | 'published' | 'archived';
  download_count: number;
  field_count?: number;
  updated_at: string;
}

export interface ToolItem {
  id: string;
  slug: string;
  category_slug: 'pdf' | 'image' | 'land' | 'calculator' | string;
  title_en: string;
  title_gu: string;
  description_en: string;
  description_gu: string;
  config_json: string;
  badge?: string;
  is_most_used: number;
  sort_order: number;
}

export interface AuthUser {
  id: string;
  mobile: string;
  display_name: string;
  force_password_change: boolean;
}

export interface PlatformStats {
  available_forms: number;
  pdfs_generated: number;
  registered_users: number;
}
