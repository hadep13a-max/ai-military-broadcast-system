# OMIR-AI — Hệ thống truyền thanh nội bộ

## Kết quả
Tạo trang điều hành OMIR-AI bằng tiếng Việt, dựa trên ảnh tham khảo: giao diện xanh quân đội, soạn thảo bản tin, chọn giọng đọc và quản lý phát thanh.

## Các bước
1. Thay trang mẫu tại `/` bằng giao diện điều hành thích ứng cho máy tính và điện thoại, đồng thời đặt thông tin tiêu đề và mô tả riêng cho trang.
2. Thêm các mục điều hướng, vùng soạn bản tin, lựa chọn giọng đọc, thư viện nội dung và bảng trạng thái phát; dùng dữ liệu mẫu an toàn cho bản xem trước.
3. Hoàn thiện các thao tác trên trang, giữ nguyên bản nháp khi đổi mục, và chỉ bật xử lý AI sau khi chốt ngoại tuyến hay trực tuyến.

## Chi tiết kỹ thuật
- Dùng các màu và kiểu chữ theo token thiết kế dùng chung.
- Dùng Lovable Cloud cho AI trực tuyến chỉ khi được chọn; nội dung bản tin không được gửi đi trước khi người dùng chốt chế độ.
- Không thêm đăng nhập hay lưu trữ dữ liệu thật trong phạm vi giao diện ban đầu.
