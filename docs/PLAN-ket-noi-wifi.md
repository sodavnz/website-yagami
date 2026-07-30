# PLAN: Chức Năng Kết Nối Wi-Fi

## Phase -1: Kiểm Tra Ngữ Cảnh

- Dự án hiện tại là React + Vite + TypeScript, dùng Supabase làm backend.
- Website có cấu trúc theo chi nhánh qua `BranchContext`, dữ liệu public đang lấy theo `branch_id`.
- Admin dashboard đã có sidebar quản lý từng chi nhánh: cài đặt trang, điều hướng, mạng xã hội, menu, không gian, hiệu ứng, liên hệ.
- Yêu cầu đã chốt: Wi-Fi riêng từng chi nhánh, staff tự thay đổi được, giao diện setup nên giống cách đang quản lý Menu/Không Gian.
- Giới hạn kỹ thuật quan trọng: website chạy trong trình duyệt không thể tự động thêm mạng Wi-Fi và tự đăng nhập vào điện thoại khách chỉ bằng một nút bấm. iOS/Android chặn quyền này vì lý do bảo mật. Vì vậy phương án web khả thi nhất là làm nút "Kết nối Wi-Fi" mở màn hình kết nối nhanh, ưu tiên thao tác ít nhất: hiển thị đúng tên Wi-Fi, mật khẩu, nút copy, và QR Wi-Fi nếu cần.

## Phase 0: Quyết Định Đã Chốt

1. Wi-Fi được cấu hình riêng theo từng chi nhánh.
2. Admin cần có màn hình tùy chỉnh Wi-Fi tương tự setup Menu và Không Gian.
3. Mong muốn ban đầu là nhấn nút để điện thoại tự đăng nhập Wi-Fi. Tuy nhiên, nếu chỉ dùng website, yêu cầu này không khả thi do giới hạn bảo mật của trình duyệt và hệ điều hành.
4. Staff được phép tự thay đổi Wi-Fi của chi nhánh mình quản lý.
5. Mạng Wi-Fi đa phần là WPA/WPA2. Form cần đơn giản: chỉ cần nhập đúng từng ký tự của Tên Wi-Fi và Password.

Hướng triển khai thực tế:

- Mỗi chi nhánh có một cấu hình Wi-Fi riêng.
- Staff chỉ sửa được Wi-Fi của chi nhánh được gán.
- Form admin mặc định dùng bảo mật WPA/WPA2, chỉ yêu cầu nhập Tên Wi-Fi và Password.
- Khách hàng bấm nút "Kết nối Wi-Fi" để mở popup kết nối nhanh.
- Popup hiển thị tên Wi-Fi, password, nút copy nhanh, và QR dự phòng.
- Không hứa chức năng "tự login Wi-Fi" vì website không có quyền thực hiện thao tác đó trên điện thoại khách.

## Phase 1: Data Model

Mục tiêu: lưu cấu hình Wi-Fi theo từng chi nhánh.

Tasks:

- Tạo bảng `wifi_settings` trong Supabase.
- Các cột đề xuất:
  - `id`
  - `branch_id`
  - `ssid`
  - `password`
  - `security_type`: mặc định `WPA`
  - `is_active`
  - `created_at`
  - `updated_at`
- Không cần bắt staff chọn loại bảo mật trong giao diện chính. Có thể lưu mặc định `WPA` vì đa phần là WPA/WPA2.
- Thêm unique constraint cho `branch_id` để mỗi chi nhánh có một cấu hình Wi-Fi.
- Thêm RLS policy:
  - Public/select chỉ các bản ghi `is_active = true`.
  - Staff chỉ select/update cấu hình của chi nhánh được gán.
  - Admin tổng có quyền quản lý tất cả chi nhánh.
- Cần migration SQL riêng để dễ deploy và rollback.

Agent assignment:

- Backend/Data owner: Supabase schema, RLS policy, migration SQL, kiểm tra quyền truy cập.

## Phase 2: Wi-Fi Payload Utility

Mục tiêu: sinh nội dung kết nối Wi-Fi đúng chuẩn, dùng cho QR và các phương án fallback.

Tasks:

- Tạo helper build chuỗi Wi-Fi dạng:
  - `WIFI:T:WPA;S:<ssid>;P:<password>;;`
- Escape các ký tự đặc biệt trong SSID/password: `\`, `;`, `,`, `:`, `"`.
- Vì form ưu tiên thao tác đơn giản, giao diện chỉ hiển thị:
  - Tên Wi-Fi
  - Password
  - Bật/tắt hiển thị trên website
- Loại bảo mật nâng cao có thể để trong phần "Tùy chọn nâng cao" nếu sau này cần.
- Viết test/unit check helper với SSID/password có ký tự đặc biệt.

Agent assignment:

- Frontend utility owner: Wi-Fi payload builder, escaping, unit tests nếu test stack sẵn sàng.

## Phase 3: Admin Configuration UI

Mục tiêu: staff nhập và cập nhật Wi-Fi dễ như setup Menu/Không Gian.

Tasks:

- Thêm tab mới trong admin sidebar: `Wi-Fi`.
- Tạo component `WifiSettings` trong `src/pages/admin/dashboard/components/`.
- Form chính gồm:
  - Bật/tắt hiển thị Wi-Fi cho khách.
  - Tên Wi-Fi.
  - Password.
  - Nút lưu thay đổi.
- Form nâng cao, nếu cần:
  - Loại bảo mật, mặc định WPA/WPA2.
  - Preview QR.
- Khi đổi chi nhánh trong admin, form load lại cấu hình đúng `branchId`.
- Lưu bằng upsert theo `branch_id`.
- Hiển thị trạng thái loading, saving, success/error theo style admin hiện tại.
- Không log password ra console.
- Staff chỉ thấy và sửa được Wi-Fi của chi nhánh được phân quyền.

Agent assignment:

- Admin UI owner: dashboard tab, form, Supabase CRUD, validation, dark/light admin theme consistency.

## Phase 4: Customer-Facing Wi-Fi Entry Point

Mục tiêu: khách bấm một nút là có thông tin kết nối Wi-Fi nhanh nhất có thể trên web.

Tasks:

- Tạo component public `WifiModal` hoặc `WifiConnect`.
- Load `wifi_settings` theo `currentBranch.id` và chỉ hiện khi `is_active = true`.
- Thêm nút `Kết nối Wi-Fi` vào hệ thống điều hướng tùy chỉnh giống Menu/Không Gian:
  - Có thể cho admin bật/tắt vị trí hiển thị.
  - Có thể hiển thị ở header, mobile menu, hoặc khu vực nút chức năng trên trang.
- Popup hiển thị:
  - Tên Wi-Fi lớn, rõ ràng.
  - Password, có nút ẩn/hiện.
  - Nút copy Tên Wi-Fi.
  - Nút copy Password.
  - QR Wi-Fi dự phòng cho thiết bị hỗ trợ quét nhanh.
  - Ghi chú ngắn: "Website không thể tự kết nối Wi-Fi trên điện thoại. Vui lòng copy password hoặc quét QR để kết nối."
- Fallback nếu không có cấu hình: không hiện nút, không báo lỗi cho khách.
- Đảm bảo popup hoạt động trên theme hiện tại và không bị che bởi header fixed.

Agent assignment:

- Public UI owner: header/mobile CTA integration, modal, responsive behavior, clipboard fallback.

## Phase 5: Giới Hạn Kỹ Thuật Và Phương Án Thay Thế

Mục tiêu: rõ ràng về phần "nhấn nút là tự login".

Không khả thi nếu chỉ dùng website:

- Website không thể tự thêm mạng Wi-Fi vào điện thoại khách.
- Website không thể tự nhập password Wi-Fi vào hệ điều hành.
- Website không thể tự bật Wi-Fi hoặc đổi mạng Wi-Fi của điện thoại.
- Android/iOS không cấp quyền này cho JavaScript trong trình duyệt.

Phương án khả thi:

- Phương án chính: popup kết nối nhanh với copy tên Wi-Fi/password.
- Phương án phụ: QR Wi-Fi để khách quét bằng camera.
- Phương án nâng cao nhưng không khuyến nghị cho quán: cấu hình profile iOS/Android hoặc app native riêng. Cách này vẫn cần khách xác nhận/cài đặt và phức tạp hơn nhiều so với QR/copy.

Kết luận:

- Trải nghiệm tốt nhất trong website là "bấm nút -> thấy đúng Wi-Fi/password -> copy hoặc quét QR".
- Không nên ghi nội dung trên UI là "tự động kết nối" vì sẽ gây hiểu nhầm.

## Phase 6: Security And Privacy Review

Mục tiêu: tránh rò rỉ ngoài ý muốn và rõ ràng về rủi ro.

Tasks:

- Xác nhận đây là mật khẩu Wi-Fi khách được phép biết, không phải thông tin nội bộ.
- Không lưu password vào localStorage/sessionStorage.
- Không gửi password qua analytics/log.
- Chỉ hiển thị Wi-Fi trên trang chi nhánh có `is_active = true`.
- Có tùy chọn tắt nhanh `is_active` khi đổi mật khẩu hoặc gặp sự cố.
- Kiểm tra RLS để staff không sửa Wi-Fi của chi nhánh khác.

Agent assignment:

- Reviewer: security/privacy, RLS, exposure assumptions.

## Phase 7: Verification Checklist

Functional:

- Staff mở tab Wi-Fi, nhập đúng Tên Wi-Fi và Password, bấm lưu thành công.
- Đổi chi nhánh trong admin thì form hiện đúng Wi-Fi của chi nhánh đó.
- Staff không sửa được Wi-Fi của chi nhánh không được gán.
- Khách vào trang chi nhánh có Wi-Fi active thì thấy nút `Kết nối Wi-Fi`.
- Bấm nút mở popup, tên Wi-Fi/password hiện đúng.
- Copy Tên Wi-Fi hoạt động.
- Copy Password hoạt động.
- QR dự phòng tạo đúng payload WPA/WPA2.
- Tắt `is_active` thì nút Wi-Fi biến mất trên trang khách.
- SSID/password có ký tự đặc biệt vẫn tạo payload hợp lệ.

Responsive/UI:

- Header desktop không bị chèn/vỡ layout khi thêm nút.
- Mobile menu hiện nút Wi-Fi và modal vừa màn hình.
- Text password dài không tràn nút/card trên mobile.
- Popup dễ dùng khi khách đang cầm điện thoại tại quán.

Security:

- Public chỉ đọc được cấu hình Wi-Fi active.
- Staff chỉ sửa được chi nhánh được gán.
- Password không xuất hiện trong console log.

Technical:

- `npm run type-check` pass.
- `npm run lint` pass.
- `npm run build` pass.
- Test thử trên iPhone/Android bằng thao tác copy password và quét QR nếu có thiết bị.

## Phase 8: Rollout Plan

1. Tạo migration Supabase và policy.
2. Thêm helper Wi-Fi payload.
3. Thêm admin tab và form Wi-Fi đơn giản.
4. Thêm modal public và nút `Kết nối Wi-Fi`.
5. Cho phép cấu hình vị trí hiển thị tương tự Menu/Không Gian nếu phù hợp với cấu trúc hiện tại.
6. Chạy type-check/lint/build.
7. Test trên một chi nhánh demo.
8. Nhập Wi-Fi thật của từng chi nhánh.
9. Hướng dẫn nhân viên: khi khách hỏi pass, chỉ cần báo "bấm nút Kết nối Wi-Fi trên website".

## Open Decisions

- Vị trí mặc định của nút Wi-Fi nên là header, mobile menu, hay khu vực nút chức năng trên trang.
- Có cần QR in ra tại quán cùng dùng chung data từ website không.
- Có cần tự động tạo ảnh QR để tải về/in ấn trong admin không.
- Có muốn giữ QR dự phòng trong popup, dù mục tiêu chính là copy nhanh thay vì quét mã không.

