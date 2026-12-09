# Nguyệt
Ứng dụng xem hình Mặt Trăng theo giờ, tỷ lệ chiếu sáng, tuổi trăng và lịch sự kiện theo múi giờ của máy.

## Cài trên Windows

1. Tải **Nguyet-Setup.exe** từ GitHub Release và nhấp đúp để cài cho tài khoản Windows hiện tại.
2. Nhấn **Win + D** để xem hình nền. Mở **Nguyet** trong Start để xem lịch và khám phá Mặt Trăng.
3. Hình nền cập nhật đồng hồ mỗi giây, pha trăng mỗi phút và mở lại khi đăng nhập nếu đang bật.

**Quyền cài đặt.** Bộ cài chạy với quyền người dùng hiện tại. Máy do cơ quan quản lý có thể có chính sách riêng về chạy script hoặc ứng dụng chưa ký. Gói phát hành chưa có chữ ký số.

**Điều khiển.** Mở **Nguyet** trong Start để dùng bản đồ tương tác và lịch. Nhấp phải biểu tượng Nguyệt ở khay hệ thống rồi chọn **Tắt hình nền** để hiện lại nền Windows cũ và giữ trạng thái tắt qua lần đăng nhập sau. Chọn **Nguyet - Hinh nen** trong Start để bật lại. Nếu muốn chỉ xem ứng dụng, mở `index.html` từ thư mục đã giải nén.

**Cập nhật và gỡ.** Chạy bản Nguyet-Setup.exe mới để cập nhật. Để gỡ, vào Settings → Apps → Installed apps, chọn Nguyệt và nhấn Uninstall.

Hình nền cần Windows với Explorer đang quản lý Desktop. Khả năng hiển thị phụ thuộc phiên bản Explorer. Nếu không gắn được lớp nền, ứng dụng báo ở khay hệ thống và thử kết nối lại.

## Quan sát
Đồng hồ hiển thị giờ địa phương. Ảnh trực tuyến đổi theo giờ UTC trong bộ NASA SVS năm 2026 và 2027. Đây là ảnh mô phỏng bằng dữ liệu địa hình LRO. Ở pha gần trăng mới, giao diện tăng độ sáng ảnh để thấy địa hình phía tối. Khi thiếu ảnh, ứng dụng dựng đĩa trăng với địa hình NASA và ghi rõ nguồn dưới hình. Khung ảnh 14:00 UTC ngày 09/12/2026 được lưu trong gói. Ngày chọn trong lịch được xem lúc 12 giờ trưa địa phương. Nút Về hôm nay khôi phục theo dõi trực tiếp.

Lịch có bốn pha chính theo USNO và thời điểm cực đại nguyệt thực toàn cầu trong năm 2026–2027. Giờ hiển thị được đổi sang múi giờ máy. Bên ngoài phạm vi lịch, pha trăng được ước tính theo chu kỳ trung bình. Dấu ≈ chỉ số liệu ước tính. Việc có thể nhìn thấy nguyệt thực còn phụ thuộc nơi quan sát.

## Phát hành trên GitHub

Đăng **Nguyet-Setup.exe** trong mục Releases của GitHub. Gói Nguyet.zip chứa mã nguồn và cấu hình build để đưa vào repository.

Để build lại trên Windows, biên dịch ứng dụng bằng Windows PowerShell với `.\wallpaper\Build.ps1`, sau đó biên dịch `installer\Nguyet.iss` bằng Inno Setup 6 (ISCC). Đầu ra là Nguyet-Setup.exe ở thư mục gốc. Người dùng cuối chỉ cần bộ cài EXE.

## Nguồn
- Hình mô phỏng và địa hình: NASA Scientific Visualization Studio, Ernie Wright, dữ liệu LRO. [2026](https://svs.gsfc.nasa.gov/5587/) · [2027](https://svs.gsfc.nasa.gov/5691/)
- [Các pha chính — US Naval Observatory](https://aa.usno.navy.mil/data/MoonPhases)
- [Danh mục nguyệt thực — NASA GSFC](https://eclipse.gsfc.nasa.gov/LEdecade/LEdecade2021.html)


## Khám phá bề mặt
Bấm hình Mặt Trăng hoặc chọn Khám phá bề mặt. Kéo để xoay, cuộn hoặc dùng hai nút thu phóng. Chạm điểm đánh dấu hoặc chọn địa danh trong danh sách để đưa địa điểm đó vào giữa màn hình. Khi bản đồ được chọn, các phím mũi tên xoay góc nhìn, phím cộng và trừ điều chỉnh độ phóng đại. Nhấn Esc để trở về màn hình quan sát theo giờ. Bản đồ dùng ánh sáng minh họa cố định để xem địa hình ở cả hai mặt và hoạt động ngoại tuyến. Nguồn ảnh bề mặt là [NASA SVS, CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/).


