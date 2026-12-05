from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(80), unique=True, nullable=False, index=True)
    name_en = Column(String(160), nullable=False)
    name_gu = Column(String(160), nullable=False)
    icon_name = Column(String(64), nullable=False, default="description")
    sort_order = Column(Integer, nullable=False, default=0)
    is_active = Column(Boolean, nullable=False, default=True)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    forms = relationship("Form", back_populates="category")


class Form(Base):
    __tablename__ = "forms"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(120), unique=True, nullable=False, index=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False, index=True)

    title_en = Column(String(240), nullable=False)
    title_gu = Column(String(240), nullable=False)
    summary_en = Column(Text, nullable=False, default="")
    summary_gu = Column(Text, nullable=False, default="")

    department_en = Column(String(180), nullable=False, default="")
    department_gu = Column(String(180), nullable=False, default="")
    required_docs_en = Column(Text, nullable=False, default="[]")  # JSON array
    required_docs_gu = Column(Text, nullable=False, default="[]")  # JSON array
    instructions_en = Column(Text, nullable=False, default="")
    instructions_gu = Column(Text, nullable=False, default="")

    official_portal_url = Column(String(500), nullable=False, default="")
    submission_type = Column(String(40), nullable=False, default="offline_print")  # offline_print | online_assisted | both
    render_mode = Column(String(40), nullable=False, default="pdf_overlay")  # pdf_overlay | flow_template
    badge = Column(String(40), nullable=False, default="none")  # new | trending | upcoming | popular | none
    language = Column(String(16), nullable=False, default="both")  # en | gu | both
    search_aliases = Column(Text, nullable=False, default="")

    flow_template_en = Column(Text, nullable=False, default="")
    flow_template_gu = Column(Text, nullable=False, default="")

    is_fillable = Column(Boolean, nullable=False, default=True)
    version = Column(Integer, nullable=False, default=1)
    download_count = Column(Integer, nullable=False, default=0)
    view_count = Column(Integer, nullable=False, default=0)
    is_published = Column(Boolean, nullable=False, default=True)
    last_verified_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    category = relationship("Category", back_populates="forms")
    files = relationship("FormFile", back_populates="form", cascade="all, delete-orphan")
    fields = relationship(
        "FormField",
        back_populates="form",
        cascade="all, delete-orphan",
        order_by="FormField.sort_order",
    )


class FormFile(Base):
    __tablename__ = "form_files"

    id = Column(Integer, primary_key=True, index=True)
    form_id = Column(Integer, ForeignKey("forms.id"), nullable=False, index=True)
    file_type = Column(String(40), nullable=False, default="blank_pdf")
    file_name = Column(String(240), nullable=False)
    storage_path = Column(String(500), nullable=False)
    mime_type = Column(String(100), nullable=False, default="application/pdf")
    file_size_bytes = Column(Integer, nullable=False, default=0)
    sha256_hash = Column(String(64), nullable=False, default="")
    page_count = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    form = relationship("Form", back_populates="files")


class FormField(Base):
    __tablename__ = "form_fields"

    id = Column(Integer, primary_key=True, index=True)
    form_id = Column(Integer, ForeignKey("forms.id"), nullable=False, index=True)
    section_id = Column(String(80), nullable=False, default="general")
    section_title_en = Column(String(160), nullable=False, default="General Details")
    section_title_gu = Column(String(160), nullable=False, default="સામાન્ય વિગતો")
    field_key = Column(String(80), nullable=False)
    label_en = Column(String(180), nullable=False)
    label_gu = Column(String(180), nullable=False)
    placeholder_en = Column(String(180), nullable=False, default="")
    placeholder_gu = Column(String(180), nullable=False, default="")
    field_type = Column(String(32), nullable=False, default="text")  # text|multiline|number|date|select|radio|checkbox|photo|signature
    is_required = Column(Boolean, nullable=False, default=True)
    options_json = Column(Text, nullable=False, default="[]")
    profile_binding = Column(String(80), nullable=False, default="")
    validation_regex = Column(String(240), nullable=False, default="")
    placement_json = Column(Text, nullable=False, default="{}")
    sort_order = Column(Integer, nullable=False, default=0)

    form = relationship("Form", back_populates="fields")


class ToolItem(Base):
    __tablename__ = "tools"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(100), unique=True, nullable=False, index=True)
    title_en = Column(String(180), nullable=False)
    title_gu = Column(String(180), nullable=False)
    description_en = Column(Text, nullable=False)
    description_gu = Column(Text, nullable=False)
    category_tag = Column(String(40), nullable=False, default="pdf")  # pdf | image | calculator | land
    badge = Column(String(40), nullable=False, default="Free")
    execution_mode = Column(String(32), nullable=False, default="on_device")
    is_enabled = Column(Boolean, nullable=False, default=True)
    sort_order = Column(Integer, nullable=False, default=0)


class AppConfig(Base):
    __tablename__ = "app_config"

    key = Column(String(80), primary_key=True)
    value_json = Column(Text, nullable=False, default="{}")
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    mobile = Column(String(15), unique=True, nullable=False, index=True)
    full_name = Column(String(160), nullable=False, default="")
    password_hash = Column(String(256), nullable=False)
    is_verified = Column(Boolean, nullable=False, default=True)
    plan_tier = Column(String(32), nullable=False, default="free")  # free | pro (ready for payment webhook)
    plan_expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)
