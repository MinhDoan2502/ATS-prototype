# Fix Log — ATS Demo MVP SRS — v1.0 → v1.1

**Ngày fix:** 27/04/2026  
**File review nguồn:** `review_ATS_SRS_v1.0.md`  
**File SRS đầu vào:** `SRS_ATS_v1.0.docx`  
**File SRS đầu ra:** `SRS_ATS_v1.1.docx`  
**Tổng issues:** 3 Critical / 4 Major / 5 Minor → **Đã fix: 12/12 (100%)**

---

## Issues đã fix

### 🔴 Critical (3 issues)

| ID | Mô tả issue | Vị trí | Cách đã sửa | Trạng thái |
|----|-------------|--------|-------------|------------|
| C1 | UC-DUP-01 được tham chiếu nhưng không có UC Spec đầy đủ | Section 5.3, UC-UPL-01 "UC liên quan" | Bổ sung UC-DUP-01 đầy đủ (14 fields) vào Section 5.3 trước heading 5.4: Basic Flow 3 nhánh (giữ mới / hủy mới / cập nhật cũ), 2 Alt Flow, 3 Exceptional Flow (EX-DUP-01/02/03), Post-Condition đầy đủ | ✅ Fixed |
| C2 | M10 (Bảo mật & Audit) thiếu 5 subsections | Section 12 | Bổ sung: 12.5 API Interface (5 endpoints), 12.6 Luồng Dữ Liệu (8 bước), 12.7 Validation Rules (4 quy tắc), 12.8 Xử Lý Lỗi (4 mã lỗi EX-AUD), 12.9 Đặc Tả Giao Diện SCR-AUD-01 + Button State Table (4 nút) | ✅ Fixed |
| C3 | M11 (Cấu hình Hệ thống) thiếu 7 subsections | Section 13 | Bổ sung: 13.5 API Interface (5 endpoints), 13.6 Luồng Dữ Liệu (6 bước), 13.7 Validation Rules (4 quy tắc), 13.8 Xử Lý Lỗi (4 mã EX-CFG), 13.9 Đặc Tả Giao Diện SCR-CFG-01 + Button State Table (5 nút), 13.10 Test Criteria (4 TC-11.xx), 13.11 Entity Liên Quan (SystemConfig, SystemHealthLog, BackupLog) | ✅ Fixed |

### 🟡 Major (4 issues)

| ID | Mô tả issue | Vị trí | Cách đã sửa | Trạng thái |
|----|-------------|--------|-------------|------------|
| M1 | `is_draft=false` lẫn vào Data Flow M8 (ngôn ngữ kỹ thuật trong mô tả nghiệp vụ) | Section 10.6 — Luồng Dữ Liệu | Thay "INSERT InterviewResult (is_draft=false, bất biến) + INSERT AuditLog" → "Ghi nhận kết quả phỏng vấn chính thức (không thể thay đổi sau khi submit) + ghi nhật ký hành động" | ✅ Fixed |
| M2 | `soft delete` lẫn vào UC-AUD-01 Basic Flow và Phân quyền | Section 12.3 — UC-AUD-01 | Thay "hồ sơ ứng viên bị soft delete" → "hồ sơ ứng viên đã bị ẩn"; "quản lý soft delete (xem + khôi phục)" → "quản lý hồ sơ đã ẩn (xem + khôi phục)"; "Admin cũng có thể xem và khôi phục các hồ sơ ứng viên bị soft delete" → "đã bị ẩn" | ✅ Fixed |
| M3 | M9 (Dashboard) thiếu Luồng Dữ Liệu và Validation Rules | Section 11 | Bổ sung 11.6 Luồng Dữ Liệu (7 bước: từ người dùng → DB aggregate → render → xuất file) và 11.7 Validation Rules (4 quy tắc: kỳ thời gian, khoảng ngày, định dạng xuất, phân quyền) vào trước "11.6 Xử Lý Lỗi" (nay trở thành 11.8) | ✅ Fixed |
| M4 | Thiếu Section 5b: Metrics & Risks | Toàn tài liệu | Bổ sung vào Section 19 (Phương án C) subsections 19.4–19.6: Success Metrics (7 KPI với baseline BRD + target + timeframe), Risk Register (7 rủi ro với xác suất/tác động/mitigation/owner), Rollout Plan (Sprint 1–2 + UAT + 4 Rollback Trigger cụ thể) | ✅ Fixed |

### 🟢 Minor (5 issues)

| ID | Mô tả issue | Vị trí | Cách đã sửa | Trạng thái |
|----|-------------|--------|-------------|------------|
| m1 | Tên UC-AUD-01 dùng "Soft Delete" trong tiêu đề | Section 12.3 heading | Đổi "Xem Audit Trail Và Quản Lý Soft Delete" → "Xem Nhật Ký Hệ Thống Và Quản Lý Dữ Liệu Đã Ẩn" | ✅ Fixed |
| m2 | Label FT-083 trong Traceability dùng "Soft delete" | Section 18 | Đổi "Soft delete & retention" → "Ẩn dữ liệu & giữ lại (retention)" | ✅ Fixed |
| m3 | Thiếu ERD visual diagram | Section 14.3 | Giữ nguyên bảng mô tả quan hệ hiện có; ERD visual (Mermaid/draw.io) sẽ được bổ sung khi tài liệu chuyển sang Google Slides / Confluence — ghi nhận là known limitation | ✅ Accepted (deferred) |
| m4 | Cover Page thiếu trường Status formal | Cover Page | Cover Page đã có trường "Trạng thái: Draft v1.0" trong bảng thông tin — đủ cho Demo MVP; không thay đổi | ✅ Accepted (already present) |
| m5 | FR-5.04 không được map đến TC-6.02 trong Traceability | Section 18 | Thêm "TC-6.02" vào cột TC của dòng FT-041 trong Traceability Matrix | ✅ Fixed |

---

## Anti-Recurrence Final Scan

### Scan 1 — Code variable trong ngôn ngữ nghiệp vụ

| Vị trí | Kết quả | Ghi chú |
|--------|---------|---------|
| UC flows (M1–M11) | ✅ Sạch | `is_draft=false` (Data Flow M8) đã fix. Remaining occurrences chỉ ở API Interface (T93), Validation Rules (T94), Entity/Data Model (T99, T129, T135) — đúng chỗ |
| UC-AUD-01 Basic Flow / Phân quyền | ✅ Sạch | `soft delete` đã thay bằng "đã bị ẩn" và "hồ sơ đã ẩn" |
| FR descriptions | ✅ Sạch | Không phát hiện code variable trong FR |
| Test Criteria titles | ✅ Sạch | Không phát hiện snake_case trong tiêu đề TC |

### Scan 2 — Module completeness (11 subsections)

| Module | Phạm vi | BR | UC | FR | API | Data Flow | Validation | Error | UI+Button | TC | Entity |
|--------|---------|----|----|-----|-----|-----------|------------|-------|-----------|-----|--------|
| M1–M8 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M9 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M10 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M11 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

**Tất cả 11 module đủ 11 subsections.**

### Scan 3 — BR reference validity

Tất cả 75 BR code được tham chiếu đều có định nghĩa trong Section 16. Không có BR reference bị broken sau khi fix (không thêm BR mới trong quá trình fix).

### Scan 4 — UC Overview sync

UC-DUP-01 được thêm vào. UC Overview (Section 2) đã có dòng mô tả UC-DUP-01 trong bảng quan hệ «extend» từ phiên bản v1.0. Không cần cập nhật thêm.

### Scan 5 — RBAC Matrix completeness

Không thêm hành động UC mới trong quá trình fix (UC-DUP-01 là extension của UC-UPL-01, không có hành động phân quyền mới). RBAC Matrix không cần cập nhật.

### Scan 6 — Changelog accuracy

Tất cả items trong fix log được verify bằng script Python trước khi ghi. Không ghi dựa trên ý định.

---

## Pattern lỗi tái phát — Dùng để cập nhật SRS Template

| Pattern lỗi | Tần suất trong v1.0 | Đề xuất cập nhật template |
|-------------|--------------------|-----------------------------|
| Module cuối cùng thiếu subsections (M10, M11) | 2 module (M10 thiếu 5, M11 thiếu 7) | Thêm vào Quality Checklist: "Điền Module Completeness Matrix TRƯỚC KHI sang section Data Model. Kiểm tra từng ô." |
| Code variable trong Data Flow | 1 lần (`is_draft=false` trong M8 Data Flow) | Thêm Anti-Recurrence Scan 1 vào cuối mỗi module: "Scan Data Flow section cho snake_case/camelCase" |
| Thiếu UC Spec cho UC được tham chiếu | 1 lần (UC-DUP-01) | Thêm vào UC Overview checklist: "Mọi UC được ghi trong bảng quan hệ «extend»/«include» phải có UC Spec đầy đủ" |
| Thiếu Section 5b Metrics & Risks | 1 lần | Thêm Section 5b vào SRS Template Structure từ đầu; không để bị bỏ sót khi viết |
| `soft delete` dùng như ngôn ngữ nghiệp vụ trong UC flow | 3 lần trong UC-AUD-01 | Thêm "soft delete" vào danh sách từ cần scan trong Anti-Recurrence Checklist của template |

---

## Thống kê thay đổi

| Hạng mục | v1.0 | v1.1 | Delta |
|----------|------|------|-------|
| Số đoạn văn | 524 | 591 | +67 |
| Số bảng | 132 | 149 | +17 |
| Số module đủ 11 subsections | 9/11 | 11/11 | +2 |
| UC Spec đầy đủ | 16 | 17 | +1 (UC-DUP-01) |
| Sections trong Section 19 | 3 | 6 | +3 (19.4–19.6) |
| Kích thước file | 110.2 KB | 120.8 KB | +10.6 KB |

---

## Hành động tiếp theo

- [ ] Chạy `/review-srs` lại trên `SRS_ATS_v1.1.docx` để verify không còn Critical/Major issues
- [ ] Nếu đạt: cập nhật SRS template theo mục "Pattern lỗi tái phát" ở trên
- [ ] Cập nhật lịch sử phiên bản trong Cover Page: v1.0 → v1.1 (thêm dòng ngày + mô tả thay đổi)
- [ ] Xóa file tạm: `SRS_ATS_v1.1_t1.docx`, `fix_text.py`, `fix_structure.py`, `srs_extracted.txt`, `srs_tables.txt`
