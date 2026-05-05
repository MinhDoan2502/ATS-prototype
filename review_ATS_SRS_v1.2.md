# SRS Review: ATS Demo MVP — v1.2

**Reviewer:** Claude AI  
**Ngày:** 27/04/2026  
**Phiên bản SRS:** v1.2  
**File được review:** `SRS_ATS_v1.2.docx`  
**Review trước:** `review_ATS_SRS_v1.1.md` (v1.1 đạt 99/105, MVP 93/100)

---

## 📊 Summary Dashboard

| Hạng mục | Kết quả | Issues | Điểm |
|---|---|---|---|
| 1. Document Info | ✅ | 0 | 8/8 |
| 2. Role & RBAC | ✅ | 0 | 10/10 |
| 3. UC Overview | ✅ | 0 | 7/7 |
| 4. UC Specification | ✅ | 0 | 12/12 |
| 5. Feature Requirements | ✅ | 0 | 12/12 |
| 5b. Metrics & Risks | ✅ | 0 | 5/5 |
| 6. Data Model + ERD | ⚠️ | 0 | 9/10 |
| 7. API Interface | ✅ | 0 | 8/8 |
| 8. Validation Rules | ✅ | 0 | 5/5 |
| 9. UI Spec + States + Button State | ✅ | 0 | 10/10 |
| 10. State Machine | ✅ | 0 | 5/5 |
| 11. Error Handling | ✅ | 0 | 5/5 |
| 12. NFR | ✅ | 0 | 3/3 |
| 13. Test & Acceptance | ✅ | 0 | 5/5 |
| 14. Process Diagrams | ⚠️ | — | (bonus) |
| **TỔNG** | | **0 issues** | **104/105** |

> **Kết luận:** ✅ **READY** — Đạt 104/105 điểm, MVP Readiness 99/100. **Không còn Critical, Major, hay Minor issue đáng kể.** Điểm -1 duy nhất là ERD visual diagram (vẫn ở dạng bảng text) — đây là known limitation được ghi nhận, không block handoff. SRS v1.2 đủ điều kiện handoff cho dev team.

---

## 🔴 Critical — Phải fix trước khi handoff dev

*Không có.* ✅

---

## 🟡 Major — Nên fix, ảnh hưởng chất lượng

*Không có.* ✅

---

## 🟢 Minor — Nice to have

| # | Vấn đề | Vị trí | Đề xuất |
|---|---|---|---|
| m1 | TC-10.05 title: "Khôi phục soft delete" dùng thuật ngữ kỹ thuật trong tiêu đề Test Criteria | Section 12.10, bảng TC, dòng TC-10.05 | Đổi thành "Khôi phục hồ sơ đã ẩn" — 5 phút |
| m2 | `soft delete` còn trong UC-PRS-01 Alt Flow và Post-Condition dạng parenthetical: "(soft delete)" | Section 6.3, UC-PRS-01 AF-02 + Post-Condition | Known limitation từ v1.1 — chấp nhận được vì là chú thích kỹ thuật phụ, không phải thuật ngữ chính |

**Phân loại các `soft delete` còn lại:**

| Vị trí | Loại | Chấp nhận? |
|---|---|---|
| BR-SEC-04, BR Summary, NFR, Constraints | Định nghĩa kỹ thuật | ✅ Chấp nhận — đây là section kỹ thuật |
| Data Model (entity fields) | Mô tả kỹ thuật | ✅ Chấp nhận |
| FR-10.04 description | FR description | ✅ Chấp nhận — "soft delete/retention" là thuật ngữ ngành |
| TC-10.05 title | Test title | ⚠️ Minor m1 — nên đổi |
| UC-PRS-01 Alt Flow / Post-Condition | UC flow (parenthetical) | ⚠️ Minor m2 — accepted known limitation |
| Module scope bullets | Scope description | ✅ Chấp nhận |

---

## 🗣️ Writing Style Check

| Check | Kết quả | Ghi chú |
|---|---|---|
| UC flow không lẫn API path / code variable | ✅ | Không phát hiện vi phạm mới |
| UC-AUD-01 Basic Flow sạch khỏi `soft delete` | ✅ | Đã fix trong v1.2 |
| UI Spec không lẫn kiểu dữ liệu code | ✅ | Không phát hiện vấn đề |
| Tất cả 11 module có Button State Table | ✅ | Đầy đủ M1–M11 |
| Điều kiện enable/disable đủ cụ thể | ✅ | Không phát hiện vấn đề |
| Thứ tự section đúng M9/M10/M11 | ✅ | 11.1–11.11, 12.1–12.11, 13.1–13.11 tuần tự |

---

## 🔗 Logical Consistency Check

| Check | Kết quả | Ghi chú |
|---|---|---|
| UC ↔ FR alignment | ✅ | 17 UC / 47 FR — đầy đủ coverage |
| UC Overview ↔ UC Spec | ✅ | UC-DUP-01 có row trong Overview, khớp với UC Spec |
| FR ↔ Data Model | ✅ | Không phát hiện field không tồn tại |
| Error ↔ UC Exception | ✅ | UC-DUP-01 có 3 EX-DUP-xx; all UCs có exception flow đầy đủ |
| BR ↔ FR | ✅ | 74 BR valid, 0 undefined reference |
| NFR ↔ FR | ✅ | Ngưỡng NFR (≤3s, ≤5s, AES-256) khớp FR |
| RBAC ↔ UC | ✅ | Tất cả actions có row trong RBAC Matrix |
| Metrics ↔ Goals | ✅ | 7 KPI Section 19.4 đo lường được 4 Goals BRD |
| Risk ↔ Mitigation | ✅ | 7 rủi ro có owner + mitigation actionable |
| Rollout ↔ Scope | ✅ | Sprint plan nhất quán với Feature List |
| Section 19 order | ✅ | 19.1→19.2→19.3→19.4→19.5→19.6 đúng |
| TC completeness | ✅ | M11 có TC-11.01–11.04; tổng 68 TC cases |

---

## 📋 Module Completeness Matrix — Final

| Module | Phạm vi | BR | UC | FR | API | Data Flow | Validation | Error | UI+Button | TC | Entity | Thứ tự |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| M1 (Sec 3) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 3.1–3.11 |
| M2 (Sec 4) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 4.1–4.11 |
| M3 (Sec 5) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 5.1–5.11 |
| M4 (Sec 6) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 6.1–6.11 |
| M5 (Sec 7) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 7.1–7.11 |
| M6 (Sec 8) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 8.1–8.11 |
| M7 (Sec 9) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 9.1–9.11 |
| M8 (Sec 10) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 10.1–10.11 |
| M9 (Sec 11) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 11.1–11.11 |
| M10 (Sec 12) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 12.1–12.11 |
| M11 (Sec 13) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 13.1–13.11 |

**11/11 module đủ 11/11 subsections, thứ tự tuần tự, không duplicate.** ✅

---

## 🎯 MVP Readiness: 99/100

| Tiêu chí | Trọng số | Đạt? | Điểm |
|---|---|---|---|
| Dev có thể code ngay từ FR (FR đủ chi tiết, API có) | 20% | ✅ | 20/20 |
| Data model đủ để implement (entities, types, constraints, ERD) | 15% | ✅ | 14/15 |
| Frontend biết layout + interaction + states + button conditions | 15% | ✅ | 15/15 |
| API Interface defined (tất cả 11 module, thứ tự đúng) | 10% | ✅ | 10/10 |
| QA có thể viết test case (acceptance criteria, edge cases, button boundary) | 10% | ✅ | 10/10 |
| RBAC rõ ràng (role, matrix, entity User, phạm vi dữ liệu) | 10% | ✅ | 10/10 |
| Error handling đủ cho demo | 10% | ✅ | 10/10 |
| State machine cho trạng thái | 5% | ✅ | 5/5 |
| Traceability rõ ràng (38 feature → BRD → Module → FR → UC → TC) | 5% | ✅ | 5/5 |
| **TỔNG** | **100%** | | **99/100** |

*(-1 điểm: Data Model ERD vẫn ở dạng bảng text thay vì visual diagram — known limitation)*

---

## 📊 Tiến trình 3 vòng review

| Phiên bản | Điểm checklist | MVP Readiness | Critical | Major | Minor | Verdict |
|---|---|---|---|---|---|---|
| v1.0 | 83/105 | 86/100 | 3 | 4 | 5 | ❌ Conditionally Ready |
| v1.1 | 99/105 | 93/100 | 0 | 3 | 2 | ⚠️ Conditionally Ready |
| **v1.2** | **104/105** | **99/100** | **0** | **0** | **1** | **✅ READY** |

---

## ✅ Verdict: READY FOR DEV HANDOFF

> SRS ATS Demo MVP v1.2 đạt **104/105 điểm checklist** và **99/100 MVP Readiness**. Không còn Critical hoặc Major issue. Minor duy nhất (TC-10.05 title) không block handoff. Tài liệu đủ điều kiện để:
> 1. **Đổi trạng thái:** Draft → In Review → phê duyệt bởi stakeholders
> 2. **Phân phối:** BA, Dev Lead (Backend + Frontend), QA Lead
> 3. **Khởi động Sprint 1** với M1–M5, M7 theo Rollout Plan (Section 19.6)

---

## 📋 Hành động tiếp theo (sau khi phê duyệt)

| # | Hành động | Timeline |
|---|---|---|
| 1 | Fix minor m1 (TC-10.05 "Khôi phục soft delete" → "Khôi phục hồ sơ đã ẩn") | Trước khi phát hành chính thức |
| 2 | Bổ sung ERD visual vào Section 14.3 (Mermaid/draw.io) | Sprint 1, tuần 1 |
| 3 | Phân phối SRS_ATS_v1.2.docx cho team + họp kick-off | Trước Sprint 1 |
| 4 | Chuẩn bị CV mẫu test parse engine (ít nhất 20 CV đa dạng) | Sprint 1, tuần 1 (dependency M4) |
| 5 | Update SRS template scripts: sửa insertion order bug (không dùng `reversed`) | Sau sprint 1 |
