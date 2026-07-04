# Code Review Checklist

This checklist standardizes the pull request review process for OrbitalOps AI. It is designed to be used by both human engineers and AI code reviewers to ensure adherence to the project's established conventions.

## 1. Architecture & Layer Separation
- [ ] Does the change respect the strict unidirectional layered architecture (API → Service → CRUD → Database)?
- [ ] Does the API layer avoid importing directly from the `crud/` layer?
- [ ] Does the CRUD layer avoid importing from the `schemas/` layer?
- [ ] Are HTTP concerns (e.g., status codes, `HTTPException`) strictly confined to the API layer?
- [ ] Is business logic contained within the Service layer, avoiding leakage into API or CRUD?

## 2. SQLAlchemy & Models
- [ ] Do models use UUIDs for primary keys?
- [ ] Do domain enums inherit from both `str` and `Enum`?
- [ ] Are lifecycle timestamps (`created_at`, `updated_at`, `deleted_at`) properly implemented?
- [ ] Are relationships defined correctly using `back_populates`?
- [ ] Are necessary indexes explicitly defined in `__table_args__`?
- [ ] Is soft delete support properly implemented and tested where applicable?

## 3. FastAPI & Routing
- [ ] Does the endpoint utilize `APIRouter` with the appropriate `prefix` and `tags`?
- [ ] Is `response_model` explicitly defined on every endpoint?
- [ ] Are appropriate HTTP `status_code`s used for non-200 responses (e.g., 201 for creation, 204 for deletion)?
- [ ] Do all endpoints contain `summary`, `description`, and `response_description` for OpenAPI documentation?
- [ ] Is the database session injected using `Depends(get_db)`?
- [ ] Do pagination parameters utilize `Query()` bounds (e.g., `ge`, `le`)?

## 4. Pydantic & Validation
- [ ] Is the Create/Update/Response schema pattern strictly followed?
- [ ] Do fields enforce constraints using `Field()` (e.g., `min_length`, `max_length`, `ge`, `le`, `examples`)?
- [ ] Are custom `field_validators` used for data sanitization (e.g., formatting constraints)?
- [ ] Do Response schemas include `from_attributes=True` for ORM compatibility?
- [ ] Are realistic examples provided in `json_schema_extra`?
- [ ] Is whitespace stripping enforced on text fields?

## 5. Input Validation & Security
- [ ] Are all user inputs robustly validated at the schema level?
- [ ] Are domain constraints enforced (e.g., reasonable ranges, preventing future dates where illogical)?
- [ ] Is data uniqueness verified before database mutation?
- [ ] Are `IntegrityError` exceptions gracefully caught and translated to appropriate HTTP responses?

## 6. Performance
- [ ] Are queries utilizing the appropriate indexes?
- [ ] Is database pagination implemented (`skip`/`limit`)?
- [ ] Have N+1 query patterns been avoided?
- [ ] Are all list endpoints safely bounded by a maximum limit?

## 7. Testing
- [ ] Are tests implemented across all three active layers (API, Service, CRUD)?
- [ ] Do API tests use `TestClient` with proper dependency overrides?
- [ ] Do Service tests verify logic delegation using monkeypatching?
- [ ] Do CRUD tests verify SQL query structure by compiling queries to string assertions?
- [ ] Are edge cases tested (e.g., 404 Not Found, 409 Conflict, 422 Validation Error)?
- [ ] Are shared test dependencies managed cleanly via fixtures in `conftest.py`?

## 8. Alembic & Migrations
- [ ] Does the migration file have a human-readable, sequentially ordered revision ID?
- [ ] Are both `upgrade()` and `downgrade()` fully and safely implemented?
- [ ] Does the migration follow the safe evolution pattern (e.g., nullable → backfill → NOT NULL)?
- [ ] Are PostgreSQL Enum types created with `checkfirst=True`?
- [ ] Is the downgrade path safe from unintended data loss?

## 9. Documentation
- [ ] Was an ADR created in `docs/ADR/` for any significant architectural decisions?
- [ ] Are comprehensive docstrings provided for CRUD and Service functions?
- [ ] Is OpenAPI metadata complete and accurate?
- [ ] Was the `README.md` or `ROADMAP.md` updated if a new module was introduced?

## 10. Backward Compatibility
- [ ] Do existing API contracts remain intact?
- [ ] Are new request fields nullable or provided with safe defaults?
- [ ] Can the database migration be reversed safely?

## 11. Definition of Ready (for PRs)
- [ ] Is the PR linked to a specific sprint task or issue?
- [ ] Does the description clearly explain *what* is changing and *why*?
- [ ] Are unrelated changes excluded from this PR?

## 12. Definition of Done (for Merging)
- [ ] Do all automated tests pass?
- [ ] Is there zero regression in existing test suites?
- [ ] Does the code strictly follow established repository patterns?
- [ ] Is the database migration reversible?
- [ ] Is the OpenAPI specification accurate and up-to-date?
- [ ] Is any necessary architectural documentation (ADR) finalized?
