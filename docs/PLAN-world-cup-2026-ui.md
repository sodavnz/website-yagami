# PLAN: Giao Diện World Cup 2026

## Phase -1: Kiểm Tra Ngữ Cảnh

- Dự án hiện tại là React + Vite + TypeScript, dùng Tailwind CSS và Supabase.
- Website hiện có cấu trúc nhiều chi nhánh, admin dashboard, trang chi nhánh, modal menu/không gian/liên hệ.
- Yêu cầu hiện tại là lập kế hoạch giao diện World Cup 2026, chưa triển khai code.
- Skill `ui-ux-pro-max` yêu cầu tạo design-system trước, nhưng script tìm kiếm thiết kế không có trong project và cũng không có trong thư mục skill. Vì vậy plan này tổng hợp design-system thủ công dựa trên guideline của skill.
- Thông tin bối cảnh đã kiểm tra: World Cup 2026 diễn ra tại Canada, Mexico và Hoa Kỳ; quy mô 48 đội, 104 trận, 16 thành phố chủ nhà; thời gian chính từ ngày 11/06/2026 đến 19/07/2026.

## Phase 0: Câu Hỏi Cần Chốt

1. Giao diện World Cup 2026 là một landing page riêng, hay là theme sự kiện gắn vào website Yagami hiện tại?
2. Mục tiêu chính là xem lịch thi đấu, cổ vũ đội tuyển, chương trình khuyến mãi tại quán, hay tất cả?
3. Có cần admin tự cập nhật lịch trận, kết quả, ảnh/banner và khuyến mãi không?
4. Có cần hiển thị giờ Việt Nam cho từng trận không?
5. Có dùng logo/brand FIFA chính thức không? Nếu chưa có quyền, nên dùng visual lấy cảm hứng bóng đá và Bắc Mỹ, không dùng logo/trophy chính thức.

Giả định để lập kế hoạch:

- Làm một giao diện sự kiện World Cup 2026 cho website hiện tại.
- Giao diện ưu tiên khách hàng mobile.
- Nội dung chính: lịch trận, trận nổi bật, khu vực cổ vũ tại quán, combo/khuyến mãi, bảng xếp hạng hoặc bracket.
- Admin có thể bật/tắt theme World Cup theo từng chi nhánh.

## Phase 1: Design System

Mục tiêu: tạo phong cách World Cup 2026 sôi động nhưng không vi phạm nhận diện thương hiệu chính thức.

Phong cách:

- Sports event premium, năng động, rõ thông tin.
- Cảm giác sân vận động ban đêm, ánh đèn, thẻ trận đấu, màu đội tuyển.
- Không dùng emoji làm icon; dùng icon set đồng nhất như Remix Icon đang có trong project hoặc lucide nếu sau này thêm thư viện.
- Tránh lạm dụng gradient tím/xanh, tránh một bảng màu đơn điệu.

Bảng màu đề xuất:

- Nền chính: `#07111F`, `#0D1B2A`
- Màu năng lượng: `#E84118`, `#FF6B35`
- Màu sân cỏ: `#1FAA59`, `#0B7A3B`
- Màu điểm nhấn vàng: `#F7C948`
- Màu trung tính sáng: `#F8FAFC`, `#CBD5E1`
- Màu cảnh báo/live: `#EF4444`

Typography:

- Heading: chữ đậm, gọn, thể thao, dùng font hiện tại nếu chưa thêm font mới.
- Body: rõ, dễ đọc trên mobile.
- Số liệu/trận đấu: dùng font mono hoặc tabular numbers để giờ, tỉ số, ngày thi đấu không nhảy layout.

Layout rules:

- Cards tối đa bo góc 8px nếu là bảng/trận đấu; chỉ dùng bo lớn hơn cho hero hoặc modal đặc biệt.
- Không đặt card trong card.
- Các khu vực chính là full-width bands, bên trong dùng container cố định.
- Thẻ trận đấu cần có chiều cao ổn định để tỉ số, trạng thái live, đội tuyển không làm shift layout.
- Mobile trước: lịch trận, nút đặt bàn/xem menu, giờ thi đấu phải nằm trong 1 màn hình đầu hoặc ngay dưới hero.

## Phase 2: Information Architecture

Mục tiêu: người dùng vào trang là biết hôm nay có trận nào và quán có hoạt động gì.

Các khu vực đề xuất:

1. Hero World Cup
   - Tên sự kiện: `World Cup 2026`
   - Subline: "Xem bóng đá cùng Yagami"
   - Background: ảnh sân vận động/khán đài/ánh đèn hoặc visual bóng đá custom.
   - CTA chính: `Xem lịch hôm nay`
   - CTA phụ: `Đặt bàn`

2. Match Strip
   - Thanh ngang hoặc carousel các trận hôm nay/ngày mai.
   - Mỗi item có giờ Việt Nam, đội A, đội B, bảng/vòng đấu, trạng thái.

3. Match Schedule
   - Bộ lọc: `Hôm nay`, `Ngày mai`, `Theo đội`, `Theo vòng`, `Trận hot`.
   - Card trận đấu rõ ràng, ưu tiên scan nhanh.
   - Có trạng thái: upcoming, live, finished.

4. Fan Zone / Watch Party
   - Thông tin không gian xem bóng đá tại quán.
   - Giờ mở cửa mở rộng nếu có.
   - CTA đặt bàn hoặc gọi ngay.

5. Combo World Cup
   - Combo mì cay/nước uống/nhóm bạn.
   - Có ảnh món thật, giá, trạng thái còn/hết nếu cần.

6. Host Cities / Tournament Info
   - Section gọn về 3 quốc gia chủ nhà và 16 thành phố.
   - Không làm nặng trang nếu mục tiêu chính là khách đặt bàn.

7. Bracket / Standings
   - Giai đoạn đầu: bảng đấu.
   - Giai đoạn knockout: bracket.
   - Có thể triển khai sau nếu chưa có dữ liệu đầy đủ.

## Phase 3: Admin CMS

Mục tiêu: staff/admin tự cập nhật nội dung sự kiện.

Tasks:

- Thêm tab admin `World Cup`.
- Cấu hình theo từng chi nhánh:
  - Bật/tắt giao diện World Cup.
  - Banner/ảnh nền.
  - Text hero.
  - CTA đặt bàn/gọi điện.
  - Danh sách trận nổi bật.
  - Combo/khuyến mãi World Cup.
- Nếu làm lịch thi đấu nội bộ:
  - Bảng `world_cup_matches`.
  - Bảng `world_cup_promotions`.
  - Bảng `branch_world_cup_settings`.
- Nếu dùng API thể thao ngoài:
  - Cần kiểm tra chi phí, quota, license dữ liệu.
  - Cần cơ chế cache để không gọi API quá nhiều.

## Phase 4: Data Model

Mục tiêu: đủ linh hoạt để test trước và mở rộng sau.

Đề xuất bảng:

- `world_cup_settings`
  - `id`
  - `branch_id`
  - `is_active`
  - `hero_title`
  - `hero_subtitle`
  - `hero_image`
  - `primary_cta_label`
  - `primary_cta_type`
  - `updated_at`

- `world_cup_matches`
  - `id`
  - `match_date`
  - `kickoff_time_utc`
  - `home_team`
  - `away_team`
  - `home_flag_url`
  - `away_flag_url`
  - `stage`
  - `group_name`
  - `venue`
  - `status`
  - `home_score`
  - `away_score`
  - `is_featured`

- `world_cup_promotions`
  - `id`
  - `branch_id`
  - `title`
  - `description`
  - `price`
  - `image_url`
  - `is_active`
  - `display_order`

## Phase 5: UI Components

Component đề xuất:

- `WorldCupHero`
- `MatchTicker`
- `MatchCard`
- `ScheduleFilters`
- `WorldCupSchedule`
- `FanZonePanel`
- `PromotionGrid`
- `HostCitiesMapPreview`
- `WorldCupAdminSettings`
- `WorldCupMatchManager`
- `WorldCupPromotionManager`

Interaction states:

- Loading skeleton cho lịch trận.
- Empty state khi chưa có trận hôm nay.
- Live badge rõ màu, không chỉ dựa vào màu; có text `LIVE`.
- Error state nếu API/data fail.
- Mobile sticky CTA: `Đặt bàn` hoặc `Gọi ngay`.

## Phase 6: Visual Direction

Hero:

- Không dùng landing page kiểu card chia đôi text/media.
- Dùng background full-bleed: sân vận động, khán đài, mặt sân, hoặc ảnh cổ vũ tại quán.
- Text overlay trực tiếp trên ảnh, có gradient tối để đảm bảo contrast.
- H1 nên là `World Cup 2026`, supporting copy mới nói về xem bóng đá tại Yagami.

Schedule:

- Layout giống bảng thể thao chuyên nghiệp, thông tin dày nhưng dễ scan.
- Desktop: grid 2-3 cột hoặc bảng timeline.
- Mobile: list card một cột, giờ trận nằm cố định bên trái/trên cùng.

Promotions:

- Dùng ảnh món ăn thật.
- Card không quá trang trí, ưu tiên món, giá, CTA.
- Tránh để giao diện giống banner quảng cáo rối mắt.

## Phase 7: Responsive And Accessibility

Checklist UI:

- Kiểm tra 375px, 768px, 1024px, 1440px.
- Không có horizontal scroll trên mobile.
- Text trong nút không bị tràn.
- Tỉ số và giờ dùng kích thước ổn định.
- Focus state rõ cho keyboard.
- Alt text cho ảnh đội, món ăn, sân vận động.
- `prefers-reduced-motion` cho animation ticker/carousel.
- Màu live/finished/upcoming có text label, không chỉ dùng màu.

## Phase 8: Implementation Plan

1. Chốt phạm vi: theme trong website hiện tại hay landing page riêng.
2. Tạo design tokens World Cup trong CSS/Tailwind.
3. Tạo mock data cho lịch trận và combo.
4. Build UI public trước bằng dữ liệu mock.
5. Thêm admin tab `World Cup`.
6. Thêm Supabase tables nếu cần lưu thật.
7. Kết nối public UI với dữ liệu admin.
8. Thêm trạng thái live/upcoming/finished.
9. Test responsive và accessibility.
10. Chạy `npm run lint`, `npm run type-check`, `npm run build`.

## Phase 9: Verification Checklist

Functional:

- Bật/tắt World Cup theme theo chi nhánh.
- Trang khách thấy hero World Cup đúng chi nhánh.
- Lịch trận hiển thị đúng giờ Việt Nam.
- Bộ lọc trận hoạt động.
- Combo/khuyến mãi World Cup hiển thị đúng.
- CTA đặt bàn/gọi điện hoạt động.

Visual:

- Hero có ảnh/visual thật, không dùng nền gradient trống.
- Giao diện không dùng logo FIFA/trophy nếu chưa có quyền.
- Cards trận đấu không bị nhảy layout khi đổi trạng thái.
- Mobile dễ đọc và thao tác bằng một tay.

Technical:

- Không có lỗi runtime khi thiếu dữ liệu.
- Dữ liệu ngày giờ xử lý timezone rõ ràng.
- Lint/type-check/build đạt hoặc ghi rõ lỗi cũ ngoài phạm vi.

## Phase 10: Sources

- FIFA World Cup 2026 official page: https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026
- FIFA World Cup 2026 overview and format references: https://en.wikipedia.org/wiki/2026_FIFA_World_Cup
- Current tournament context cross-check: https://www.theguardian.com/football/2026/jun/09/a-very-beginners-guide-to-the-world-cup-how-does-it-work-and-the-players-to-look-out-for

## Open Decisions

- Làm giao diện này như theme tạm thời cho Yagami hay làm mini-site riêng?
- Có cần dữ liệu lịch thi đấu tự động từ API không?
- Có cần cập nhật tỉ số live không, hay chỉ cần lịch và trận hot?
- Có cần tích hợp đặt bàn cho từng trận cụ thể không?
- Có quyền dùng asset chính thức của FIFA/World Cup 2026 không?

