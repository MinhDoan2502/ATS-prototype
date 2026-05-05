# SRS Review: ATS Demo MVP — v1.0

**Reviewer:** Claude AI  
**Ngày:** 27/04/2026  
**Phiên bản SRS:** v1.0  
**File được review:** `SRS_ATS_v1.0.docx`

---

## 📊 Summary Dashboard

| Hạng mục | Kết quả | Issues | Điểm |
|---|---|---|---|
| 1. Document Info | ✅ | 0 | 7/8 |
| 2. Role & RBAC | ✅ | 0 | 10/10 |
| 3. UC Overview | ⚠️ | 1 | 5/7 |
| 4. UC Specification | ⚠️ | 2 | 9/12 |
| 5. Feature Requirements | ✅ | 0 | 11/12 |
| 5b. Metrics & Risks | ❌ | 2 | 1/5 |
| 6. Data Model + ERD | ⚠️ | 1 | 8/10 |
| 7. API Interface | ⚠️ | 1 | 5/8 |
| 8. Validation Rules | ⚠️ | 1 | 4/5 |
| 9. UI Spec + States + Button State | ⚠️ | 1 | 7/10 |
| 10. State Machine | ✅ | 0 | 5/5 |
| 11. Error Handling | ⚠️ | 1 | 4/5 |
| 12. NFR | ✅ | 0 | 3/3 |
| 13. Test & Acceptance | ⚠️ | 1 | 4/5 |
| 14. Process Diagrams | ⚠️ | — | (bonus) |
| **TỔNG** | | **11 issues** | **83/105** |

> **Kết luận:** ⚠️ **Conditionally Ready** — Cốt lõi SRS đạt chất lượng tốt (BR đầy đủ, RBAC hoàn chỉnh, UC coverage đủ cho 9/11 module). Cần fix 3 Critical trước khi handoff dev: UC-DUP-01 thiếu spec, M10 và M11 thiếu nhiều subsection quan trọng.

---

## 🔴 Critical — Phải fix trước khi handoff dev

| # | Vấn đề | Vị trí | Impact |
|---|---|---|---|
| C1 | **UC-DUP-01 được tham chiếu trong UC-UPL-01 ("UC liên quan": `«extend» UC-DUP-01`) và trong UC Overview ("quan hệ «extend»") nhưng không có UC Spec đầy đủ trong tài liệu** | Section 2.2, Section 5.3 — UC-UPL-01 | Dev không biết luồng xử lý trùng CV cụ thể như thế nào; QA không có testcase cho tính năng duplicate detection (FT-011 Must Have) |
| C2 | **M10 (Bảo mật & Audit) thiếu 5 subsections bắt buộc: API Interface (12.5), Data Flow (12.6), Validation Rules (12.7), Error Handling (12.8), UI Spec (12.9)** — hiện chỉ có: Phạm Vi, BR, UC, FR, Test Criteria, Entity | Section 12 | Frontend không biết màn hình audit trail trông như thế nào; Dev không có API spec cho UC-AUD-01; QA không có validation rules cho backup/restore |
| C3 | **M11 (Cấu hình Hệ thống) thiếu 7 subsections: API Interface, Data Flow, Validation Rules, Error Handling, UI Spec, Test Criteria, Entity** — hiện chỉ có 4/11 subsections | Section 13 | IT/Admin không có spec để cấu hình; QA không có test criteria cho FT-090, FT-091 |

---

## 🟡 Major — Nên fix, ảnh hưởng chất lượng

| # | Vấn đề | Vị trí | Impact |
|---|---|---|---|
| M1 | **`is_draft=false` xuất hiện trong section Luồng Dữ Liệu M8**: "INSERT InterviewResult (is_draft=false, bất biến) + INSERT AuditLog" — đây là code variable lẫn vào mô tả luồng nghiệp vụ | Section 10.6 — Luồng Dữ Liệu | PM/BA đọc không hiểu "is_draft=false" nghĩa là gì trong ngữ cảnh nghiệp vụ; vi phạm quy tắc ngôn ngữ SRS |
| M2 | **`soft delete` xuất hiện 3 lần trong UC-AUD-01 Basic Flow và Phân quyền**: "xem và khôi phục các hồ sơ ứng viên bị soft delete", "quản lý soft delete (xem + khôi phục)"** — thuật ngữ kỹ thuật lẫn vào mô tả nghiệp vụ | Section 12.3 — UC-AUD-01 Basic Flow, Phân quyền | Stakeholder/PM đọc flow sẽ gặp "soft delete" không hiểu; phải viết "xem và khôi phục hồ sơ đã ẩn" |
| M3 | **M9 (Dashboard & Báo cáo) thiếu 2 subsections: Luồng Dữ Liệu và Validation Rules** — section 11.6 bị đặt tên "Xử Lý Lỗi" (nhảy thẳng từ API sang Error Handling, bỏ qua Data Flow và Validation) | Section 11 | Dev không có data flow rõ ràng cho dashboard aggregation; QA thiếu validation rules cho filter thời gian và export |
| M4 | **Thiếu section 5b: Metrics & Risks** — SRS không có section độc lập cho Success Metrics với target cụ thể, Risk register với mitigation actions, và Rollout Plan | Toàn tài liệu (thiếu section) | PM không có cơ sở đo lường thành công của Demo MVP; Stakeholder không biết rủi ro và kế hoạch giảm thiểu; không có rollback strategy nếu demo thất bại |

---

## 🟢 Minor — Nice to have

| # | Vấn đề | Vị trí |
|---|---|---|
| m1 | Tên UC-AUD-01 ghi là "Xem Audit Trail Và Quản Lý **Soft Delete**" — tên UC nên dùng ngôn ngữ nghiệp vụ thuần túy, đề xuất đổi thành "Xem Nhật Ký Hệ Thống Và Quản Lý Dữ Liệu Đã Ẩn" | Section 12.3 |
| m2 | `soft delete` xuất hiện trong tên FT-083 trong bảng Traceability (Row: "Soft delete & retention") — đồng nhất với cách viết khác trong document | Section 18 |
| m3 | Section 14 Data Model không có ERD dạng diagram (visual) — hiện chỉ có bảng mô tả quan hệ dạng text. ERD visual sẽ giúp dev hiểu nhanh hơn | Section 14.3 |
| m4 | Document Info thiếu trường "Status" chính thức (Draft/In Review/Approved) trên Cover Page — hiện chỉ có trong bảng thông tin | Cover Page |
| m5 | FR-5.04 (Lọc theo tag) trong Traceability Matrix không có TC tương ứng được liệt kê — có TC-6.02 cover tag nhưng không được map vào FR-5.04 | Section 18 |

---

## 🗣️ Writing Style Check

| Check | Kết quả | Ghi chú |
|---|---|---|
| UC flow không lẫn API path / code variable | ⚠️ Partial | `is_draft=false` trong Data Flow M8 (Section 10.6); `soft delete` trong UC-AUD-01 Basic Flow |
| UI Spec không lẫn kiểu dữ liệu code | ✅ | Không phát hiện `Array<String>`, `List<Card>` hay camelCase trong UI Spec |
| Product Perspective không lẫn tên layer kỹ thuật | ✅ | FR descriptions dùng ngôn ngữ nghiệp vụ nhất quán |
| Button State Table có ở mỗi màn hình chính (M1-M9) | ✅ | Đủ Button State Table cho tất cả màn hình có interactive button |
| Điều kiện enable/disable đủ cụ thể để QA viết testcase | ✅ | Điều kiện được ghi cụ thể (VD: "Đã chọn vị trí VÀ có ≥1 file hợp lệ") |
| M10, M11 thiếu UI Spec | ❌ | M10 không có SCR-AUD-01; M11 không có SCR-CFG-01 — liên quan C2, C3 |

**Tổng kết Writing Style:** Ngoài 2 vi phạm (`is_draft=false` và `soft delete` trong UC flow), phần còn lại của tài liệu tuân thủ tốt quy tắc ngôn ngữ nghiệp vụ. Đây là điểm mạnh của SRS này.

---

## 🔗 Logical Consistency Check

| Check | Kết quả | Ghi chú |
|---|---|---|
| UC ↔ FR alignment | ✅ | Mọi UC đều có FR support; không có FR orphan |
| FR ↔ Data Model | ✅ | Các trường được tham chiếu trong FR đều tồn tại trong entity definitions |
| FR ↔ UI | ✅ | Các action trong FR đều có nút/element tương ứng trong UI Spec |
| Error ↔ UC Exception | ✅ | Mọi Exception Flow đều có mã lỗi EX-xxx tương ứng; Section 15 tổng hợp đầy đủ |
| BR ↔ FR | ✅ | Tất cả 75 BR được defined và không có BR undefined được tham chiếu |
| BR reference validity | ✅ | Grep toàn bộ: 0 BR reference trỏ vào BR không tồn tại |
| NFR ↔ FR | ✅ | Ngưỡng NFR (≤3s, ≤5s) khớp với FR performance targets |
| RBAC ↔ UC | ✅ | Actor trong UC khớp với RBAC Matrix (HR Recruiter vs HR Manager được phân biệt đúng) |
| RBAC Matrix ↔ tất cả hành động UC | ✅ | "Phân công Interviewer" có row trong RBAC Matrix |
| Button State ↔ RBAC | ✅ | Role trong Button State Table nhất quán với RBAC Matrix |
| UC Overview ↔ UC Spec | ⚠️ | UC-DUP-01 có trong UC Overview nhưng không có UC Spec → liên quan C1 |
| Data Model ↔ UC | ✅ | UC "chọn vị trí" → có entity JobPosition; UC "chọn Interviewer" → có entity User với role |
| Limits ↔ BR | ✅ | UC giới hạn 10 file khớp BR-CV-03; ≤5MB khớp BR-CV-02; 15 phút timeout khớp BR-AUTH-02 |
| Test Criteria completeness | ⚠️ | FR-11.01, FR-11.02 không có TC (M11 thiếu Test Criteria section) |
| Priority consistency | ✅ | Must-Have FRs đủ để đạt mục tiêu Demo MVP core features |

### Logical Inconsistencies Found

| # | Issue Type | Location | Description | Recommendation |
|---|---|---|---|---|
| 1 | UC Overview ↔ UC Spec gap | Section 2.2 vs Section 5.3 | UC-DUP-01 có trong bảng quan hệ UC Overview với mô tả "khi phát hiện file giống nhau" nhưng không có UC Spec đầy đủ. FT-011 (Must Have) mô tả duplicate detection nhưng luồng xử lý chưa được spec | Bổ sung UC-DUP-01 đầy đủ vào Section 5.3 (Module CV Upload) với Basic Flow, Exceptional Flow và Post-Condition |
| 2 | Test Criteria gap | Section 13 (M11) | M11 có 2 FR (FR-11.01, FR-11.02) nhưng không có Test Criteria section | Thêm subsection 13.5 Test Criteria cho M11 |

---

## 📋 Module Completeness Matrix

| Module | Phạm vi | BR | UC Spec | FR | API Interface | Data Flow | Validation | Error | UI + Button State | Test Criteria | Entity |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M1: Authentication | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M2: Vị trí tuyển dụng | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M3: Quản lý CV | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M4: CV Parsing | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M5: Danh sách & Tìm kiếm | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M6: Hồ sơ Ứng viên | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M7: Pipeline & Trạng thái | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M8: Đánh giá & Phỏng vấn | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M9: Dashboard & Báo cáo | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| M10: Bảo mật & Audit | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| M11: Cấu hình Hệ thống | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

**Ghi chú M8**: Data Flow có `is_draft=false` (code variable) — ⚠️ Major M1  
**Ghi chú M9**: Thiếu subsection Luồng Dữ Liệu và Validation Rules — ⚠️ Major M3  
**Ghi chú M10**: Thiếu 5 subsections — 🔴 Critical C2  
**Ghi chú M11**: Thiếu 7 subsections — 🔴 Critical C3  

---

## 🎯 MVP Readiness: 86/100

| Tiêu chí | Trọng số | Đạt? | Điểm |
|---|---|---|---|
| Dev có thể code ngay từ FR (FR đủ chi tiết, API có) | 20% | ⚠️ Partial (M10, M11 thiếu API) | 17/20 |
| Data model đủ để implement (entities, types, constraints, ERD) | 15% | ✅ | 13/15 |
| Frontend biết layout + interaction + states + button conditions | 15% | ⚠️ Partial (M10, M11 thiếu UI Spec) | 11/15 |
| API Interface defined | 10% | ⚠️ Partial (9/11 module có) | 8/10 |
| QA có thể viết test case (acceptance criteria, edge cases, button boundary) | 10% | ⚠️ Partial (M11 thiếu TC) | 9/10 |
| RBAC rõ ràng (role, matrix, entity User) | 10% | ✅ | 10/10 |
| Error handling đủ cho demo | 10% | ⚠️ Partial (M10, M11 thiếu EH section) | 8/10 |
| State machine cho trạng thái | 5% | ✅ Pipeline + Parse state machines đầy đủ | 5/5 |
| Traceability rõ ràng | 5% | ✅ 38 features được map đầy đủ | 5/5 |
| **TỔNG** | **100%** | | **86/100** |

> **Verdict: ⚠️ Conditionally Ready** — 86/100. SRS đạt ngưỡng handoff với điều kiện 3 Critical issues được fix. M1-M9 (81% module) đã production-ready cho dev team. M10 và M11 cần bổ sung subsection trước khi sprint liên quan bắt đầu.

---

## 📋 Recommendations

| # | Hành động | Ưu tiên | Effort |
|---|---|---|---|
| 1 | Bổ sung **UC-DUP-01 đầy đủ** vào Section 5.3 (gộp vào Module CV Upload): Basic Flow (kiểm tra email trùng sau parse, hiển thị cảnh báo, cho xem hồ sơ cũ), Exceptional Flow, Post-Condition, Phân quyền | 🔴 Must | 2 giờ |
| 2 | Bổ sung **5 subsections còn thiếu của M10**: API Interface (endpoint xem log, restore, backup), Data Flow, Validation Rules (audit log filter), Error Handling (EX-AUD-01,02 đã có trong Section 15), UI Spec + Button State cho SCR-AUD-01 | 🔴 Must | 3 giờ |
| 3 | Bổ sung **7 subsections còn thiếu của M11**: API Interface (health check, config endpoints), Data Flow, Validation Rules, Error Handling (EX-CFG-01,02 đã có), UI Spec cho SCR-CFG-01 (monitoring dashboard), Test Criteria, Entity (ConfigSetting, SystemHealthLog) | 🔴 Must | 2.5 giờ |
| 4 | Fix **M9 thiếu Luồng Dữ Liệu và Validation Rules**: Thêm subsection 11.6b Luồng Dữ Liệu (HR → API → DB aggregation → Chart renderer) và 11.7b Validation Rules (filter thời gian hợp lệ, export size limit) | 🟡 Should | 1 giờ |
| 5 | Fix **`is_draft=false` trong Data Flow M8** (Section 10.6): Đổi "INSERT InterviewResult (is_draft=false, bất biến)" → "Ghi nhận kết quả phỏng vấn chính thức (không thể thay đổi sau khi submit)" | 🟡 Should | 15 phút |
| 6 | Fix **`soft delete` trong UC-AUD-01** (Section 12.3): Đổi "hồ sơ bị soft delete" → "hồ sơ đã ẩn"; "quản lý soft delete" → "quản lý hồ sơ đã ẩn" | 🟡 Should | 15 phút |
| 7 | Thêm **Section 5b: Metrics & Risks** sau Section 5 Feature Requirements với: (a) Success Metrics bảng 4 cột (KPI, Baseline thủ công, Target ATS, Timeframe); (b) Risk Register bảng 5 cột (Rủi ro, Xác suất, Tác động, Mitigation, Owner); (c) Rollout Plan 2 phases với rollback trigger | 🟡 Should | 2 giờ |
| 8 | Đổi tên UC-AUD-01 title → **"Xem Nhật Ký Hệ Thống Và Quản Lý Dữ Liệu Đã Ẩn"** | 🟢 Nice | 5 phút |
| 9 | Thêm **ERD diagram dạng visual** (Mermaid hoặc SVG) vào Section 14.3 | 🟢 Nice | 1 giờ |
| 10 | Map **FR-5.04 → TC-6.02** trong Traceability Matrix (Section 18) | 🟢 Nice | 5 phút |

---

## 🎯 Điểm mạnh của SRS (để duy trì)

- **BR cross-reference: 100% valid** — 75 BR được define, 0 BR reference bị broken. Đây là điểm hiếm gặp.
- **RBAC Matrix đầy đủ nhất** — 30 chức năng × 6 vai trò, phân biệt "của mình" vs "toàn bộ", phân quyền dữ liệu rõ ràng.
- **Exceptional Flow coverage tốt** — Phủ đủ 5 tầng (Input validation, Business rule, System error, Concurrency, Partial success) cho UC-UPL-01, UC-PRS-01, UC-PIP-01.
- **Button State Table nhất quán** — Tất cả 9 module có UI Spec đều có Button State Table với điều kiện đủ cụ thể.
- **State Machine đầy đủ** — Pipeline (11 transitions) + Parse status (6 transitions) đều có bảng rõ ràng.

---

> **Verdict tóm tắt:** SRS ATS v1.0 đạt **83/105 điểm checklist** và **86/100 MVP Readiness**. Tài liệu solid cho M1–M9 (chất lượng handoff-ready), nhưng cần bổ sung spec cho M10 (Bảo mật) và M11 (Cấu hình) trước khi Sprint liên quan bắt đầu. Ưu tiên fix 3 Critical issues (C1, C2, C3) — ước tính 7.5 giờ — trước khi giao cho dev team.
>
> **Tiếp theo:** Chạy `/fix-review` với file này để tự động sửa tất cả issues.
