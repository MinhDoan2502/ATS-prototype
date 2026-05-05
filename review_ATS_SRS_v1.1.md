# SRS Review: ATS Demo MVP — v1.1

**Reviewer:** Claude AI  
**Ngày:** 27/04/2026  
**Phiên bản SRS:** v1.1  
**File được review:** `SRS_ATS_v1.1.docx`  
**Review trước:** `review_ATS_SRS_v1.0.md` (v1.0 đạt 83/105)

---

## 📊 Summary Dashboard

| Hạng mục | Kết quả | Issues | Điểm |
|---|---|---|---|
| 1. Document Info | ✅ | 0 | 8/8 |
| 2. Role & RBAC | ✅ | 0 | 10/10 |
| 3. UC Overview | ⚠️ | 1 | 6/7 |
| 4. UC Specification | ⚠️ | 1 | 11/12 |
| 5. Feature Requirements | ✅ | 0 | 12/12 |
| 5b. Metrics & Risks | ⚠️ | 1 | 4/5 |
| 6. Data Model + ERD | ⚠️ | 0 | 9/10 |
| 7. API Interface | ⚠️ | 1 | 7/8 |
| 8. Validation Rules | ✅ | 0 | 5/5 |
| 9. UI Spec + States + Button State | ⚠️ | 1 | 9/10 |
| 10. State Machine | ✅ | 0 | 5/5 |
| 11. Error Handling | ✅ | 0 | 5/5 |
| 12. NFR | ✅ | 0 | 3/3 |
| 13. Test & Acceptance | ✅ | 0 | 5/5 |
| 14. Process Diagrams | ⚠️ | — | (bonus) |
| **TỔNG** | | **5 issues** | **99/105** |

> **Kết luận:** ⚠️ **Conditionally Ready** — Tăng từ 83 → 99/105. Tất cả 3 Critical từ v1.0 đã được fix (UC-DUP-01 có spec, M10/M11 đủ subsections, M9 đủ Data Flow + Validation). **Không còn Critical issue.** Còn 3 Major liên quan đến thứ tự section bị đảo ngược do cơ chế chèn — content đúng, navigation bị ảnh hưởng. Cần fix trước khi handoff dev.

---

## 🔴 Critical — Phải fix trước khi handoff dev

*Không có Critical issue trong v1.1.* Tất cả 3 Critical từ v1.0 đã được giải quyết.

---

## 🟡 Major — Nên fix, ảnh hưởng chất lượng

| # | Vấn đề | Vị trí | Impact |
|---|---|---|---|
| M1 | **Thứ tự section bị đảo ngược trong M9, M10, M11 do cơ chế chèn XML.** M9: "11.7 Validation" xuất hiện trước "11.6 Data Flow", có 2 heading trùng số 11.6 và 2 heading trùng 11.7. M10: các section 12.5–12.9 xuất hiện theo thứ tự ngược (12.9 UI Spec → 12.8 Error → 12.7 Validation → 12.6 Data Flow → 12.5 API Interface), có 2 heading trùng "12.5" và 2 trùng "12.6". M11: tương tự, section 13.5–13.11 xuất hiện ngược (13.11→13.10→...→13.5) | Section 11.5–11.9, Section 12.5–12.9, Section 13.5–13.11 | Dev mở M10 thấy UI Spec trước API Interface — ngược hoàn toàn luồng đọc kỹ thuật. Số section trùng (12.5 API và 12.5 Tiêu Chí) gây nhầm lẫn khi tham chiếu cross-link. |
| M2 | **Section 19 mới (19.4–19.6) xuất hiện ngược thứ tự:** 19.6 Rollout Plan → 19.5 Risk Register → 19.4 Success Metrics (thay vì 19.4→19.5→19.6) | Section 19 | Người đọc tìm Metrics gặp Rollout Plan trước; trình bày sai thứ tự logic (đọc Metrics trước khi ra kế hoạch) |
| M3 | **UC-DUP-01 chưa được bổ sung vào Bảng Tổng Quan Use Case (Section 2.1, Table T9).** UC Spec đã có đầy đủ ở Section 5.3 nhưng bảng tổng quan 17 dòng không có hàng cho UC-DUP-01. | Section 2.1 — Bảng UC Overview | QA và BA đọc UC Overview không biết UC-DUP-01 tồn tại; quan hệ «extend» được ghi nhưng không có dòng tổng quan |

---

## 🟢 Minor — Nice to have

| # | Vấn đề | Vị trí |
|---|---|---|
| m1 | `soft delete` còn xuất hiện trong UC-AUD-01 Basic Flow bước 3: "xem danh sách hồ sơ bị soft delete kèm ngày ẩn" — thuật ngữ kỹ thuật lọt vào mô tả nghiệp vụ (fix v1.0 chỉ thay đúng cụm "hồ sơ ứng viên bị soft delete" nhưng bỏ sót "hồ sơ bị soft delete") | Section 12.3 UC-AUD-01 Basic Flow bước 3 |
| m2 | `soft delete` xuất hiện trong UC-PRS-01 Alt Flow và Post-Condition dạng parenthetical "(soft delete)" — minor vì đây là chú thích kỹ thuật phụ, không phải thuật ngữ chính | Section 6.3 UC-PRS-01 AF-02 và Post-Condition |

---

## 🗣️ Writing Style Check

| Check | Kết quả | Ghi chú |
|---|---|---|
| UC flow không lẫn API path / code variable | ✅ | Đã fix `is_draft=false` từ Data Flow M8. Remaining `is_draft` chỉ ở API Interface, Validation Rules, Data Model — đúng chỗ |
| UI Spec không lẫn kiểu dữ liệu code | ✅ | Không phát hiện vấn đề mới |
| Ngôn ngữ nghiệp vụ thuần túy trong UC flows | ⚠️ Partial | UC-AUD-01 Basic Flow bước 3 còn "soft delete" → Minor m1 |
| Button State Table đủ cho tất cả 11 module | ✅ | Tất cả module (bao gồm M10 SCR-AUD-01, M11 SCR-CFG-01 mới thêm) đều có Button State Table |
| Điều kiện enable/disable đủ cụ thể | ✅ | Không phát hiện vấn đề mới |

---

## 🔗 Logical Consistency Check

| Check | Kết quả | Ghi chú |
|---|---|---|
| UC ↔ FR alignment | ✅ | UC-DUP-01 liên kết với BR-CV-06; không có FR orphan |
| FR ↔ Data Model | ✅ | Không thay đổi |
| Error ↔ UC Exception | ✅ | UC-DUP-01 có 3 EX-DUP-xx đầy đủ |
| BR ↔ FR | ✅ | 0 BR undefined (75/75 BR hợp lệ) |
| BR reference validity | ✅ | Không có BR reference bị broken sau khi thêm sections mới |
| UC Overview ↔ UC Spec | ⚠️ | UC-DUP-01 có Spec nhưng chưa có dòng trong bảng UC Overview → M3 |
| RBAC ↔ UC | ✅ | UC-DUP-01 không có hành động phân quyền mới; kế thừa từ UC-UPL-01 |
| Data Model ↔ UC | ✅ | Không thay đổi |
| Metrics ↔ Goals | ✅ | 7 KPI trong Section 19.4 đo lường được 4 Goals chính từ BRD §3.3, §4.1 |
| Risks ↔ Mitigations | ✅ | 7 rủi ro đều có owner + mitigation actionable |
| Rollout ↔ Scope | ✅ | Sprint 1 bao gồm M1–M5, M7; Sprint 2 bao gồm M6, M8–M11 — nhất quán với Sprint plan trong Feature List |

### Logical Inconsistencies Found

| # | Issue Type | Location | Description | Recommendation |
|---|---|---|---|---|
| 1 | UC Overview gap | Section 2.1, T9 | UC-DUP-01 có UC Spec đầy đủ tại Section 5.3 nhưng không có dòng tổng quan trong Bảng Tổng Quan UC | Thêm 1 dòng vào T9: "UC-DUP-01 | Kiểm tra và xử lý CV trùng lặp | M3 | HR Recruiter, HR Manager | Phát hiện email trùng sau parse, cho HR quyết định giữ/hủy/cập nhật hồ sơ" |
| 2 | Section ordering | M9, M10, M11, Section 19 | Sections mới được chèn theo thứ tự ngược; số section bị trùng trong M9 (11.6 × 2, 11.7 × 2) và M10 (12.5 × 2, 12.6 × 2) | Fix cơ chế chèn XML: dùng forward-order insertion thay vì reversed |

---

## 📋 Module Completeness Matrix v1.1

| Module | Phạm vi | BR | UC Spec | FR | API Interface | Data Flow | Validation | Error | UI + Button State | Test Criteria | Entity |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M1–M8 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M9 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M10 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| M11 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

**Tất cả 11 module đủ 11/11 subsections** (content đúng, chỉ có ordering issue trong M9/M10/M11).

---

## 🎯 MVP Readiness: 93/100

| Tiêu chí | Trọng số | Đạt? | Điểm |
|---|---|---|---|
| Dev có thể code ngay từ FR (FR đủ chi tiết, API có) | 20% | ✅ | 18/20 |
| Data model đủ để implement (entities, types, constraints, ERD) | 15% | ✅ | 13/15 |
| Frontend biết layout + interaction + states + button conditions | 15% | ⚠️ Partial (M10/M11 thứ tự đảo) | 13/15 |
| API Interface defined | 10% | ⚠️ Partial (M10/M11 reversed position) | 9/10 |
| QA có thể viết test case (acceptance criteria, edge cases, button boundary) | 10% | ✅ | 10/10 |
| RBAC rõ ràng (role, matrix, entity User) | 10% | ✅ | 10/10 |
| Error handling đủ cho demo | 10% | ✅ | 10/10 |
| State machine cho trạng thái | 5% | ✅ | 5/5 |
| Traceability rõ ràng | 5% | ✅ | 5/5 |
| **TỔNG** | **100%** | | **93/100** |

---

## 📊 So sánh v1.0 → v1.1

| Hạng mục | v1.0 | v1.1 | Thay đổi |
|---|---|---|---|
| Tổng điểm | 83/105 | 99/105 | **+16 điểm** |
| MVP Readiness | 86/100 | 93/100 | **+7 điểm** |
| Critical issues | 3 | 0 | **-3** ✅ |
| Major issues | 4 | 3 | **-1** |
| Minor issues | 5 | 2 | **-3** |
| Module đủ 11 subsections | 9/11 | 11/11 | **+2** ✅ |
| UC Specs hoàn chỉnh | 16 | 17 | **+1 (DUP-01)** ✅ |
| TC count | 64 | 68 | **+4** ✅ |

---

## 📋 Recommendations

| # | Hành động | Ưu tiên | Effort |
|---|---|---|---|
| 1 | **Fix thứ tự section M9, M10, M11 và Section 19**: Viết script dùng forward-order insertion (không dùng `reversed`); cập nhật đúng số heading: M9 (11.6 DataFlow, 11.7 Validation, 11.8 Error...), M10 (12.5→12.9 theo đúng thứ tự), M11 (13.5→13.11 theo đúng thứ tự), Section 19 (19.4→19.5→19.6) | 🔴 Must | 1.5 giờ |
| 2 | **Thêm UC-DUP-01 vào Bảng Tổng Quan UC (Section 2.1)**: Bổ sung dòng "UC-DUP-01 | Kiểm tra và xử lý CV trùng lặp | M3: Quản lý CV | HR Recruiter, HR Manager | Phát hiện email trùng sau khi parse CV, cho HR xem hồ sơ cũ và quyết định giữ/hủy/cập nhật" | 🟡 Should | 10 phút |
| 3 | **Fix `soft delete` còn lại trong UC-AUD-01 Basic Flow bước 3**: Đổi "xem danh sách hồ sơ bị soft delete kèm ngày ẩn" → "xem danh sách hồ sơ đã bị ẩn kèm ngày ẩn" | 🟢 Nice | 5 phút |

---

> **Verdict:** SRS ATS v1.1 đạt **99/105 điểm** và **93/100 MVP Readiness**. Không còn Critical issue. Ba Major issues còn lại đều liên quan đến thứ tự section bị đảo ngược (content đúng, navigation bị ảnh hưởng) và UC Overview chưa có dòng UC-DUP-01. Fix M1 (reorder script) + M2 (thêm dòng Overview) + M3 (1 text replacement) là đủ để đạt **Ready** trước khi handoff dev.
