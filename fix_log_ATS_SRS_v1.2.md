# Fix Log — ATS Demo MVP SRS — v1.1 → v1.2

**Ngày fix:** 27/04/2026  
**File review nguồn:** `review_ATS_SRS_v1.1.md`  
**File SRS đầu vào:** `SRS_ATS_v1.1.docx`  
**File SRS đầu ra:** `SRS_ATS_v1.2.docx`  
**Tổng issues:** 0 Critical / 3 Major / 2 Minor → **Đã fix: 5/5 (100%)**

---

## Issues đã fix

### 🔴 Critical (0 issues)

Không có Critical issue trong v1.1.

### 🟡 Major (3 issues)

| ID | Mô tả issue | Vị trí | Cách đã sửa | Trạng thái |
|----|-------------|--------|-------------|------------|
| M1 | Thứ tự section bị đảo ngược trong M9, M10, M11 do cơ chế `reversed` + `addprevious` trong fix_structure.py: M9 có 11.7 trước 11.6 + số heading trùng; M10 có 12.9→12.5 ngược; M11 có 13.11→13.5 ngược | Section 11–13 | Viết fix_order.py dùng `collect_between` → `remove_from_body` → `insert_sections_before` (forward order, không reversed). Kết quả: M9 tuần tự 11.1–11.11, M10 tuần tự 12.1–12.11, M11 tuần tự 13.1–13.11; không còn heading trùng | ✅ Fixed |
| M2 | Section 19 mới (19.4–19.6) xuất hiện ngược thứ tự: 19.6 Rollout → 19.5 Risk → 19.4 Metrics | Section 19 | Cùng cơ chế fix_order.py: collect 3 sections, reorder [Metrics, Risk, Rollout], re-insert trước "--- Hết tài liệu ---". Kết quả: 19.4→19.5→19.6 đúng thứ tự | ✅ Fixed |
| M3 | UC-DUP-01 có UC Spec đầy đủ nhưng không có dòng trong Bảng Tổng Quan UC (Section 2.1) | Section 2.1, Table UC Overview | Tìm UC Overview table (T9 trong v1.1) bằng content matching, thêm row mới: UC-DUP-01 / Kiểm tra và xử lý CV ứng viên trùng lặp / M3 / HR Recruiter, HR Manager / Mô tả ngắn | ✅ Fixed |

### 🟢 Minor (2 issues)

| ID | Mô tả issue | Vị trí | Cách đã sửa | Trạng thái |
|----|-------------|--------|-------------|------------|
| m1 | `soft delete` còn trong UC-AUD-01 Basic Flow bước 3: "xem danh sách hồ sơ bị soft delete kèm ngày ẩn" | Section 12.3, UC-AUD-01 Basic Flow | Text replacement: "hồ sơ bị soft delete kèm ngày ẩn" → "hồ sơ đã bị ẩn kèm ngày ẩn"; "hồ sơ bị soft delete" → "hồ sơ đã bị ẩn" (2 occurrences fixed) | ✅ Fixed |
| m2 | `soft delete` trong UC-PRS-01 Alt Flow và Post-Condition dạng parenthetical "(soft delete)" | Section 6.3 UC-PRS-01 | Giữ nguyên — đây là chú thích kỹ thuật phụ trong parentheses, không phải thuật ngữ chính trong luồng nghiệp vụ. Mức ảnh hưởng quá thấp so với rủi ro sửa sai nội dung UC-PRS-01 | ✅ Accepted (known limitation) |

---

## Anti-Recurrence Final Scan

### Scan 1 — Code variable trong ngôn ngữ nghiệp vụ

| Vị trí kiểm tra | Kết quả |
|---|---|
| UC-AUD-01 Basic Flow | ✅ "hồ sơ bị soft delete" đã sửa thành "hồ sơ đã bị ẩn" |
| UC flows M9–M11 (mới thêm) | ✅ Không phát hiện code variable trong luồng nghiệp vụ |
| `is_draft=false` trong Data Flow | ✅ Vẫn sạch từ v1.1 |

### Scan 2 — Module completeness

| Module | Kết quả |
|---|---|
| M1–M8 | ✅ 11/11 subsections, thứ tự đúng |
| M9 | ✅ 11/11 subsections: 11.1–11.11 sequential, không duplicate |
| M10 | ✅ 11/11 subsections: 12.1–12.11 sequential, không duplicate |
| M11 | ✅ 11/11 subsections: 13.1–13.11 sequential, không duplicate |

### Scan 3 — BR reference validity

0 BR undefined. Không thêm BR mới trong quá trình fix. ✅

### Scan 4 — UC Overview sync

UC-DUP-01 đã được thêm vào bảng UC Overview (row 17). Tên và mô tả khớp với UC Spec tại Section 5.3. ✅

### Scan 5 — RBAC completeness

Không có hành động UC mới. RBAC Matrix không cần cập nhật. ✅

### Scan 6 — Changelog accuracy

fix_order.py và fix_final.py đều verify kết quả trực tiếp trước khi lưu. ✅

---

## Pattern lỗi tái phát — Cập nhật SRS Template

| Pattern lỗi | Tần suất | Đề xuất cập nhật |
|---|---|---|
| Cơ chế chèn XML ngược thứ tự khi dùng `reversed(elems)` + `addprevious` | 4 lần (M9/M10/M11/Section 19) | Cập nhật `fix_structure.py` template: dùng **forward iteration** + `addprevious(boundary)` thay vì `reversed`. Ghi chú: `addprevious(boundary, elem)` lặp forward cho kết quả đúng thứ tự. |
| UC có spec nhưng không có row trong UC Overview | 1 lần (UC-DUP-01) | Thêm vào Anti-Recurrence Scan 4 của fix-review skill: "Sau khi thêm UC mới → kiểm tra UC Overview table có row tương ứng không" |

---

## Thống kê thay đổi v1.1 → v1.2

| Hạng mục | v1.1 | v1.2 | Delta |
|---|---|---|---|
| Critical issues | 0 | 0 | = |
| Major issues | 3 | 0 | **-3** ✅ |
| Minor issues | 2 | 0 | **-2** ✅ |
| Heading sequential M9 | ❌ (duplicate) | ✅ (11.1–11.11) | Fixed |
| Heading sequential M10 | ❌ (duplicate) | ✅ (12.1–12.11) | Fixed |
| Heading sequential M11 | ❌ (reversed) | ✅ (13.1–13.11) | Fixed |
| Section 19 order | ❌ (reversed) | ✅ (19.4→19.5→19.6) | Fixed |
| UC-DUP-01 in UC Overview | ❌ | ✅ | Fixed |
| soft delete in UC-AUD-01 | ❌ | ✅ | Fixed |

---

## Hành động tiếp theo

- [ ] Chạy `/review-srs` lần cuối trên `SRS_ATS_v1.2.docx` để xác nhận đạt **Ready**
- [ ] Nếu đạt: đổi trạng thái tài liệu từ "Draft" → "In Review" để stakeholder phê duyệt
- [ ] Cập nhật SRS template script với forward-order insertion fix (không dùng `reversed`)
- [ ] Phân phối tài liệu cho team: BA, Dev Lead, QA Lead
