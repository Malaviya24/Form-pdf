from contextlib import asynccontextmanager
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, File, Header, HTTPException, Query, Request, Response, UploadFile
from fastapi.responses import FileResponse
from pypdf import PdfReader
from sqlalchemy import desc, or_
from sqlalchemy.orm import Session, joinedload

from app.auth import (
    create_access_token,
    decode_access_token,
    hash_password,
    normalize_mobile,
    verify_password,
)
from app.config import settings
from app.database import Base, SessionLocal, engine, get_db
from app.models import AppConfig, Category, Form, FormField, FormFile, ToolItem, User
from app.pdf_filler import fill_pdf_server_side
from app.schemas import (
    AdminFormCreate,
    AuthOut,
    BootstrapOut,
    CategoryOut,
    EventIn,
    FillFormIn,
    FormDetailOut,
    FormFieldOut,
    FormFileOut,
    FormSummaryOut,
    HomeOut,
    LoginIn,
    PaginatedFormsOut,
    RegisterIn,
    SyncOut,
    ToolOut,
    UserOut,
)
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)


def _require_admin(x_admin_key: Optional[str] = Header(default=None)) -> None:
    if x_admin_key != settings.admin_api_key:
        raise HTTPException(status_code=401, detail="Invalid or missing X-Admin-Key")


def _serialize_file(form: Form) -> Optional[FormFileOut]:
    if not form.files:
        return None
    f = form.files[0]
    return FormFileOut(
        file_name=f.file_name,
        mime_type=f.mime_type,
        file_size_bytes=f.file_size_bytes,
        sha256_hash=f.sha256_hash,
        page_count=f.page_count,
        download_url=f"/api/v1/forms/{form.id}/file",
    )


def _serialize_summary(form: Form) -> FormSummaryOut:
    return FormSummaryOut(
        id=form.id,
        slug=form.slug,
        category_id=form.category_id,
        title_en=form.title_en,
        title_gu=form.title_gu,
        summary_en=form.summary_en,
        summary_gu=form.summary_gu,
        department_en=form.department_en,
        department_gu=form.department_gu,
        submission_type=form.submission_type,
        render_mode=form.render_mode,
        badge=form.badge,
        language=form.language,
        search_aliases=form.search_aliases,
        is_fillable=form.is_fillable,
        version=form.version,
        download_count=form.download_count,
        view_count=form.view_count,
        official_portal_url=form.official_portal_url,
        file=_serialize_file(form),
        updated_at=form.updated_at,
    )


def _serialize_detail(form: Form) -> FormDetailOut:
    base = _serialize_summary(form).model_dump()
    fields = [
        FormFieldOut(
            id=fld.id,
            section_id=fld.section_id,
            section_title_en=fld.section_title_en,
            section_title_gu=fld.section_title_gu,
            field_key=fld.field_key,
            label_en=fld.label_en,
            label_gu=fld.label_gu,
            placeholder_en=fld.placeholder_en,
            placeholder_gu=fld.placeholder_gu,
            field_type=fld.field_type,
            is_required=fld.is_required,
            options=json.loads(fld.options_json or "[]"),
            profile_binding=fld.profile_binding,
            validation_regex=fld.validation_regex,
            placement=json.loads(fld.placement_json or "{}"),
            sort_order=fld.sort_order,
        )
        for fld in form.fields
    ]
    return FormDetailOut(
        **base,
        required_docs_en=json.loads(form.required_docs_en or "[]"),
        required_docs_gu=json.loads(form.required_docs_gu or "[]"),
        instructions_en=form.instructions_en,
        instructions_gu=form.instructions_gu,
        flow_template_en=form.flow_template_en,
        flow_template_gu=form.flow_template_gu,
        last_verified_at=form.last_verified_at,
        fields=fields,
    )


def _stats(db: Session) -> dict[str, int]:
    forms = db.query(Form).filter(Form.is_published.is_(True)).all()
    return {
        "available_forms": len(forms),
        "total_downloads": sum(f.download_count for f in forms),
        "total_views": sum(f.view_count for f in forms),
        "available_tools": db.query(ToolItem).filter(ToolItem.is_enabled.is_(True)).count(),
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": settings.app_name}


@app.get("/api/v1/bootstrap", response_model=BootstrapOut)
def bootstrap(db: Session = Depends(get_db)):
    cfg_rows = db.query(AppConfig).all()
    app_config = {row.key: json.loads(row.value_json) for row in cfg_rows}
    categories = (
        db.query(Category)
        .filter(Category.is_active.is_(True))
        .order_by(Category.sort_order, Category.id)
        .all()
    )
    tools = (
        db.query(ToolItem)
        .filter(ToolItem.is_enabled.is_(True))
        .order_by(ToolItem.sort_order, ToolItem.id)
        .all()
    )
    return BootstrapOut(
        app_config=app_config,
        categories=categories,
        tools=tools,
        stats=_stats(db),
    )


@app.get("/api/v1/home", response_model=HomeOut)
def home(db: Session = Depends(get_db)):
    base_q = db.query(Form).options(joinedload(Form.files)).filter(Form.is_published.is_(True))
    most_downloaded = base_q.order_by(desc(Form.download_count)).limit(6).all()
    trending = base_q.filter(Form.badge.in_(["trending", "new"])).order_by(desc(Form.view_count)).limit(6).all()
    upcoming = base_q.filter(Form.badge == "upcoming").order_by(desc(Form.updated_at)).limit(6).all()
    return HomeOut(
        most_downloaded=[_serialize_summary(f) for f in most_downloaded],
        trending=[_serialize_summary(f) for f in trending],
        upcoming=[_serialize_summary(f) for f in upcoming],
        stats=_stats(db),
    )


@app.get("/api/v1/forms", response_model=PaginatedFormsOut)
def list_forms(
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    lang: Optional[str] = Query(default=None),
    filter_by: Optional[str] = Query(default=None, alias="filter"),
    sort: str = Query(default="popular"),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Form).options(joinedload(Form.files)).filter(Form.is_published.is_(True))

    if category:
        cat = db.query(Category).filter(Category.slug == category).first()
        if cat:
            query = query.filter(Form.category_id == cat.id)
        elif category.isdigit():
            query = query.filter(Form.category_id == int(category))
        else:
            return PaginatedFormsOut(items=[], page=page, limit=limit, total=0)

    if lang in ("en", "gu"):
        query = query.filter(Form.language.in_([lang, "both"]))

    if filter_by == "trending":
        query = query.filter(Form.badge == "trending")
    elif filter_by == "upcoming":
        query = query.filter(Form.badge == "upcoming")
    elif filter_by == "new":
        query = query.filter(Form.badge == "new")

    if q and q.strip():
        needle = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Form.title_en.ilike(needle),
                Form.title_gu.ilike(needle),
                Form.summary_en.ilike(needle),
                Form.summary_gu.ilike(needle),
                Form.search_aliases.ilike(needle),
                Form.department_en.ilike(needle),
                Form.department_gu.ilike(needle),
            )
        )

    if sort == "recent":
        query = query.order_by(desc(Form.updated_at))
    elif sort == "title":
        query = query.order_by(Form.title_en)
    else:
        query = query.order_by(desc(Form.download_count))

    total = query.count()
    items = query.offset((page - 1) * limit).limit(limit).all()
    return PaginatedFormsOut(
        items=[_serialize_summary(f) for f in items],
        page=page,
        limit=limit,
        total=total,
    )


@app.get("/api/v1/forms/{form_id}", response_model=FormDetailOut)
def get_form(form_id: int, db: Session = Depends(get_db)):
    form = (
        db.query(Form)
        .options(joinedload(Form.files), joinedload(Form.fields))
        .filter(Form.id == form_id, Form.is_published.is_(True))
        .first()
    )
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    return _serialize_detail(form)


@app.get("/api/v1/forms/{form_id}/file")
def download_form_file(form_id: int, request: Request, db: Session = Depends(get_db)):
    form = db.query(Form).options(joinedload(Form.files)).filter(Form.id == form_id, Form.is_published.is_(True)).first()
    if not form or not form.files:
        raise HTTPException(status_code=404, detail="Form PDF not found")
    f = form.files[0]
    path = Path(f.storage_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Stored PDF file missing on disk")

    etag = f'"{f.sha256_hash}"'
    if request.headers.get("if-none-match") == etag:
        return Response(status_code=304, headers={"ETag": etag})

    return FileResponse(
        path=str(path),
        media_type=f.mime_type,
        filename=f.file_name,
        headers={"ETag": etag, "Cache-Control": "public, max-age=3600"},
    )


@app.post("/api/v1/forms/{form_id}/events")
def record_event(form_id: int, body: EventIn, db: Session = Depends(get_db)):
    form = db.query(Form).filter(Form.id == form_id, Form.is_published.is_(True)).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    if body.event == "view":
        form.view_count += 1
    else:
        form.download_count += 1
    db.commit()
    return {"form_id": form.id, "view_count": form.view_count, "download_count": form.download_count}


@app.post("/api/v1/forms/{form_id}/fill")
def fill_form_pdf(form_id: int, body: FillFormIn, db: Session = Depends(get_db)):
    form = (
        db.query(Form)
        .options(joinedload(Form.files), joinedload(Form.fields))
        .filter(Form.id == form_id, Form.is_published.is_(True))
        .first()
    )
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")

    blank_path = Path(form.files[0].storage_path) if form.files else None
    fields_payload = [
        {
            "field_key": fld.field_key,
            "label_en": fld.label_en,
            "field_type": fld.field_type,
            "placement": json.loads(fld.placement_json or "{}"),
        }
        for fld in form.fields
    ]
    template = form.flow_template_gu if (body.lang == "gu" and form.flow_template_gu) else form.flow_template_en
    title = form.title_gu if body.lang == "gu" else form.title_en
    pdf_bytes = fill_pdf_server_side(
        blank_pdf_path=blank_path,
        render_mode=form.render_mode,
        title=title,
        flow_template=template,
        fields=fields_payload,
        values=body.values,
    )
    form.download_count += 1
    db.commit()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="filled_{form.slug}.pdf"'},
    )


@app.get("/api/v1/sync", response_model=SyncOut)
def delta_sync(since: Optional[str] = Query(default=None), db: Session = Depends(get_db)):
    categories = (
        db.query(Category)
        .filter(Category.is_active.is_(True))
        .order_by(Category.sort_order, Category.id)
        .all()
    )
    query = db.query(Form).options(joinedload(Form.files), joinedload(Form.fields)).filter(Form.is_published.is_(True))
    deleted_ids: list[int] = []
    if since:
        try:
            since_dt = datetime.fromisoformat(since.replace("Z", "+00:00"))
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="Invalid ISO timestamp for 'since'") from exc
        query = query.filter(Form.updated_at >= since_dt)
        deleted_ids = [
            row.id for row in db.query(Form.id).filter(Form.is_published.is_(False), Form.updated_at >= since_dt).all()
        ]
    forms = query.order_by(Form.id).all()
    return SyncOut(
        server_time=datetime.now(timezone.utc),
        categories=categories,
        forms=[_serialize_detail(f) for f in forms],
        deleted_form_ids=deleted_ids,
    )


@app.get("/api/v1/tools", response_model=list[ToolOut])
def list_tools(db: Session = Depends(get_db)):
    return (
        db.query(ToolItem)
        .filter(ToolItem.is_enabled.is_(True))
        .order_by(ToolItem.sort_order, ToolItem.id)
        .all()
    )


@app.post("/api/v1/admin/forms", response_model=FormDetailOut, dependencies=[Depends(_require_admin)])
def admin_create_form(payload: AdminFormCreate, db: Session = Depends(get_db)):
    if db.query(Form).filter(Form.slug == payload.slug).first():
        raise HTTPException(status_code=409, detail="Form slug already exists")
    if not db.query(Category).filter(Category.id == payload.category_id).first():
        raise HTTPException(status_code=404, detail="Category not found")

    form = Form(
        slug=payload.slug,
        category_id=payload.category_id,
        title_en=payload.title_en,
        title_gu=payload.title_gu,
        summary_en=payload.summary_en,
        summary_gu=payload.summary_gu,
        department_en=payload.department_en,
        department_gu=payload.department_gu,
        required_docs_en=json.dumps(payload.required_docs_en, ensure_ascii=False),
        required_docs_gu=json.dumps(payload.required_docs_gu, ensure_ascii=False),
        instructions_en=payload.instructions_en,
        instructions_gu=payload.instructions_gu,
        official_portal_url=payload.official_portal_url,
        submission_type=payload.submission_type,
        render_mode=payload.render_mode,
        badge=payload.badge,
        language=payload.language,
        search_aliases=payload.search_aliases,
        flow_template_en=payload.flow_template_en,
        flow_template_gu=payload.flow_template_gu,
        is_fillable=payload.is_fillable,
    )
    db.add(form)
    db.flush()

    for idx, fld in enumerate(payload.fields):
        db.add(
            FormField(
                form_id=form.id,
                section_id=fld.section_id,
                section_title_en=fld.section_title_en,
                section_title_gu=fld.section_title_gu,
                field_key=fld.field_key,
                label_en=fld.label_en,
                label_gu=fld.label_gu,
                placeholder_en=fld.placeholder_en,
                placeholder_gu=fld.placeholder_gu,
                field_type=fld.field_type,
                is_required=fld.is_required,
                options_json=json.dumps(fld.options, ensure_ascii=False),
                profile_binding=fld.profile_binding,
                validation_regex=fld.validation_regex,
                placement_json=json.dumps(fld.placement),
                sort_order=fld.sort_order or idx,
            )
        )
    db.commit()
    db.refresh(form)
    return _serialize_detail(form)


@app.post("/api/v1/admin/forms/{form_id}/file", response_model=FormFileOut, dependencies=[Depends(_require_admin)])
async def admin_upload_pdf(form_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    form = db.query(Form).options(joinedload(Form.files)).filter(Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    if file.content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Only PDF uploads are supported")

    raw = await file.read()
    sha = hashlib.sha256(raw).hexdigest()
    target = Path(settings.upload_dir) / f"{form.slug}.pdf"
    target.write_bytes(raw)
    try:
        pages = len(PdfReader(str(target)).pages)
    except Exception as exc:
        target.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Invalid PDF file") from exc

    form.files.clear()
    db.flush()
    rec = FormFile(
        form_id=form.id,
        file_type="blank_pdf",
        file_name=file.filename or f"{form.slug}.pdf",
        storage_path=str(target),
        mime_type="application/pdf",
        file_size_bytes=len(raw),
        sha256_hash=sha,
        page_count=pages,
    )
    form.version += 1
    db.add(rec)
    db.commit()
    return FormFileOut(
        file_name=rec.file_name,
        mime_type=rec.mime_type,
        file_size_bytes=rec.file_size_bytes,
        sha256_hash=rec.sha256_hash,
        page_count=rec.page_count,
        download_url=f"/api/v1/forms/{form.id}/file",
    )


def _get_current_user(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user = db.query(User).filter(User.id == payload.get("uid")).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


@app.post("/api/v1/auth/register", response_model=AuthOut)
def auth_register(payload: RegisterIn, db: Session = Depends(get_db)):
    try:
        mobile = normalize_mobile(payload.mobile)
        pw_hash = hash_password(payload.password)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    existing = db.query(User).filter(User.mobile == mobile).first()
    if existing:
        raise HTTPException(status_code=409, detail="Mobile number is already registered")

    user = User(
        mobile=mobile,
        full_name=payload.full_name.strip() or f"User {mobile[-4:]}",
        password_hash=pw_hash,
        is_verified=not settings.require_registration_otp,
        plan_tier="free",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user.id, user.mobile)
    return AuthOut(token=token, user=UserOut.model_validate(user))


@app.post("/api/v1/auth/login", response_model=AuthOut)
def auth_login(payload: LoginIn, db: Session = Depends(get_db)):
    try:
        mobile = normalize_mobile(payload.mobile)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    user = db.query(User).filter(User.mobile == mobile).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid mobile number or password")

    token = create_access_token(user.id, user.mobile)
    return AuthOut(token=token, user=UserOut.model_validate(user))


@app.get("/api/v1/auth/me", response_model=UserOut)
def auth_me(current_user: User = Depends(_get_current_user)):
    return UserOut.model_validate(current_user)
