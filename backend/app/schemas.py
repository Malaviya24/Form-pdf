from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name_en: str
    name_gu: str
    icon_name: str
    sort_order: int


class FormFileOut(BaseModel):
    file_name: str
    mime_type: str
    file_size_bytes: int
    sha256_hash: str
    page_count: int
    download_url: str


class FormFieldOut(BaseModel):
    id: int
    section_id: str
    section_title_en: str
    section_title_gu: str
    field_key: str
    label_en: str
    label_gu: str
    placeholder_en: str
    placeholder_gu: str
    field_type: str
    is_required: bool
    options: List[dict[str, Any]] = []
    profile_binding: str = ""
    validation_regex: str = ""
    placement: dict[str, Any] = {}
    sort_order: int


class FormSummaryOut(BaseModel):
    id: int
    slug: str
    category_id: int
    title_en: str
    title_gu: str
    summary_en: str
    summary_gu: str
    department_en: str
    department_gu: str
    submission_type: str
    render_mode: str
    badge: str
    language: str
    search_aliases: str
    is_fillable: bool
    version: int
    download_count: int
    view_count: int
    official_portal_url: str
    file: Optional[FormFileOut] = None
    updated_at: datetime


class FormDetailOut(FormSummaryOut):
    required_docs_en: List[str] = []
    required_docs_gu: List[str] = []
    instructions_en: str = ""
    instructions_gu: str = ""
    flow_template_en: str = ""
    flow_template_gu: str = ""
    last_verified_at: datetime
    fields: List[FormFieldOut] = []


class ToolOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title_en: str
    title_gu: str
    description_en: str
    description_gu: str
    category_tag: str
    badge: str
    execution_mode: str
    sort_order: int


class BootstrapOut(BaseModel):
    app_config: dict[str, Any]
    categories: List[CategoryOut]
    tools: List[ToolOut]
    stats: dict[str, int]


class HomeOut(BaseModel):
    most_downloaded: List[FormSummaryOut]
    trending: List[FormSummaryOut]
    upcoming: List[FormSummaryOut]
    stats: dict[str, int]


class PaginatedFormsOut(BaseModel):
    items: List[FormSummaryOut]
    page: int
    limit: int
    total: int


class SyncOut(BaseModel):
    server_time: datetime
    categories: List[CategoryOut]
    forms: List[FormDetailOut]
    deleted_form_ids: List[int] = []


class EventIn(BaseModel):
    event: str = Field(..., pattern="^(view|download)$")


class FillFormIn(BaseModel):
    values: dict[str, str]
    lang: str = Field(default="en", pattern="^(en|gu)$")


class FormFieldIn(BaseModel):
    section_id: str = "applicant"
    section_title_en: str = "Applicant Details"
    section_title_gu: str = "અરજદારની વિગતો"
    field_key: str
    label_en: str
    label_gu: str
    placeholder_en: str = ""
    placeholder_gu: str = ""
    field_type: str = "text"
    is_required: bool = True
    options: List[dict[str, Any]] = []
    profile_binding: str = ""
    validation_regex: str = ""
    placement: dict[str, Any] = {}
    sort_order: int = 0


class AdminFormCreate(BaseModel):
    slug: str
    category_id: int
    title_en: str
    title_gu: str
    summary_en: str = ""
    summary_gu: str = ""
    department_en: str = ""
    department_gu: str = ""
    required_docs_en: List[str] = []
    required_docs_gu: List[str] = []
    instructions_en: str = ""
    instructions_gu: str = ""
    official_portal_url: str = ""
    submission_type: str = "offline_print"
    render_mode: str = "pdf_overlay"
    badge: str = "new"
    language: str = "both"
    search_aliases: str = ""
    flow_template_en: str = ""
    flow_template_gu: str = ""
    is_fillable: bool = True
    fields: List[FormFieldIn] = []


class RegisterIn(BaseModel):
    full_name: str = ""
    mobile: str
    password: str = Field(..., min_length=6, max_length=128)


class LoginIn(BaseModel):
    mobile: str
    password: str = Field(..., min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    mobile: str
    full_name: str
    is_verified: bool
    plan_tier: str
    plan_expires_at: Optional[datetime] = None


class AuthOut(BaseModel):
    token: str
    user: UserOut
