# Chạy ATS Prototype

## Yêu cầu
- Docker Desktop (đã cài và đang chạy)
- Hoặc: Node.js 20+ và Python 3.11+

---

## Cách 1: Chạy bằng Docker (khuyến nghị)

```bash
cd c:\Users\Admin\Downloads\ATS
docker-compose up --build
```

Truy cập:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/docs

---

## Cách 2: Chạy local (không cần Docker)

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env       # Chỉnh DATABASE_URL nếu dùng PostgreSQL local
uvicorn app.main:app --reload
```

> Nếu không có PostgreSQL, đổi DATABASE_URL trong .env thành SQLite:
> `DATABASE_URL=sqlite:///./ats.db`
> và thêm `aiosqlite` vào requirements.txt

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Tài khoản demo

| Tài khoản    | Mật khẩu       | Vai trò             |
|--------------|----------------|---------------------|
| admin        | admin123       | Admin               |
| hr_manager   | manager123     | HR Manager          |
| recruiter1   | recruiter123   | HR Recruiter        |
| recruiter2   | recruiter123   | HR Recruiter        |
| interviewer1 | interviewer123 | Interviewer         |
| interviewer2 | interviewer123 | Interviewer         |
| director     | director123    | Ban lãnh đạo        |
| itadmin      | itadmin123     | IT Admin            |

---

## Luồng demo chính

1. **Login** với `hr_manager` / `manager123`
2. **Vị trí tuyển dụng** → Xem danh sách vị trí đang mở
3. **Upload CV** → Upload file PDF/DOCX → Đợi parse → Nhấn "Xem xét" → Xác nhận tạo hồ sơ
4. **Kanban Pipeline** → Kéo thả ứng viên giữa các cột
5. **Phân công phỏng vấn** → Vào hồ sơ ứng viên → Tab Phỏng vấn → Chọn Interviewer
6. **Login** với `interviewer1` → Vào Phỏng vấn → Đánh giá & Submit
7. **Dashboard** → Xem tổng quan, KPI
8. **Login** với `admin` → Quản lý người dùng, Audit Log, Cấu hình hệ thống
