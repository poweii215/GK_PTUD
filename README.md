# Personal Photo Library

Ứng dụng web thư viện ảnh cá nhân đơn giản.

## Tính năng
- Đăng ký / đăng nhập với JWT
- Upload ảnh
- Xem danh sách ảnh theo user
- Xem chi tiết ảnh
- Chỉnh sửa tên/mô tả ảnh
- Xóa ảnh
- Tìm kiếm ảnh theo tên

## Công nghệ
- Backend: FastAPI + SQLite + SQLAlchemy
- Frontend: ReactJS (Vite)

## Chạy backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Chạy frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend mặc định gọi API tại `http://localhost:8000`.
