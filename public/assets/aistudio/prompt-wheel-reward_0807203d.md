# Prompt cho AI coding: thêm "Vòng Quay May Mắn" vào Thành Tựu, mục phần thưởng theo cấp (cả 2 theme)

Copy toàn bộ nội dung bên dưới và gửi cho AI coding.

---

## VAI TRÒ & PHẠM VI

Bạn là lập trình viên front-end. Nhiệm vụ: **thêm một mục mới "Vòng Quay May Mắn" (mốc LV.30)** vào danh sách **phần thưởng theo cấp** trong trang **Thành Tựu**. Mục này mở ra một cửa sổ (modal) có **vòng xoay nhận thưởng**. Khi quay trúng quà, hiển thị thông báo **hãy liên hệ qua trang web (trang "Liên Hệ & FAQ") để nhận thưởng**.

Tham chiếu hình ảnh: video đính kèm (`Sololeveling_N___Google_AI_Studio...mp4`) là bản mẫu trên mobile. Hãy bám bố cục và cảm giác của video, nhưng **phối lại màu theo từng theme của web này** (mục 5 và 6).

### Ràng buộc bắt buộc (vi phạm = làm lại)
1. **Không đổi bất kỳ tính năng nào có sẵn:** XP, level, streak, giỏ hàng, nhiệm vụ, nhận thưởng hiện có, routing, dữ liệu, theme switcher, carousel, hình ảnh cũ. Chỉ **thêm** mục mới và component của nó.
2. Hai theme: **Pixel** và **Navy Classic**. Mục mới phải đẹp, đúng phong cách ở cả hai, đổi bằng `data-theme` trên `<html>` như cơ chế hiện có. **Một bộ component duy nhất**, hai bộ style. Style mới đặt trong selector riêng (tiền tố class `wheel-` hoặc `rw-`), **không sửa** CSS/token dùng chung theo cách làm đổi giao diện các mục khác.
3. Vòng quay **không cộng/trừ XP, không đổi level, không thêm vật phẩm thật vào tài khoản**. Chỉ là hiệu ứng và thông báo. Cấp (level) của người dùng chỉ **đọc**, không ghi.
4. Làm trên nhánh riêng, không commit thẳng vào nhánh chính.

### Bước 0: Khảo sát trước khi sửa
- Tìm trang/component **Thành Tựu** và danh sách **phần thưởng theo cấp** (các thẻ kiểu "LV.20", "Còn 17 cấp nữa", nút "chi tiết", nút "Nhận Thưởng"). Mục mới phải dùng **cùng cấu trúc thẻ, kích thước, khoảng cách** với các thẻ đó, đặt ở **cuối danh sách** (hoặc đúng vị trí LV.30 nếu danh sách sắp theo cấp).
- Tìm nơi lấy **level hiện tại** của người dùng (chỉ đọc).
- Tìm cách web đang làm **modal/dialog** (nếu có) để tái sử dụng overlay, focus trap, đóng bằng ESC.
- Tìm route/hàm điều hướng tới trang **Liên Hệ & FAQ** để nút trong thông báo dùng đúng cơ chế đó (không tạo route mới).
- Dùng token màu/font/bo góc có sẵn của từng theme khi gần đúng với mục 5, 6. Nếu lệch, **ảnh/video tham chiếu là chuẩn**.

---

## 1. Thẻ phần thưởng trong danh sách (giống video)

Cấu trúc (từ trên xuống), cùng kiểu với các thẻ LV khác:
- **Ảnh xem trước (banner):** minh họa vòng xoay nhỏ (SVG) trên nền tối có vài ngôi sao nhỏ; chữ "VÒNG QUAY MAY MẮN" nhỏ ở dưới vòng. Huy hiệu **`LV.30`** ở góc trên-trái (nền tối, viền vàng, chữ vàng). Chip **"Đặc quyền LV.30"** ở góc dưới-phải của banner.
- Nhãn nhỏ: **`ĐẶC QUYỀN LV.30`** (màu nhấn theo theme). Bên phải: **"Còn N cấp nữa"** kèm icon khóa (N = 30 − level hiện tại; nếu level ≥ 30 thì hiện "Đã mở khóa").
- Tiêu đề: **Vòng Quay May Mắn**.
- Mô tả (giữ nguyên câu này): *"Cột mốc tối thượng dành cho Thợ Săn đạt LV.30! Quay ngay để có cơ hội trúng PS5, Tai nghe Sony, 500K tiền mặt, Thùng sữa Milo, Áo khoa, Mũ khoa hoặc Gấu bông khoa."*
- Hai nút: **"chi tiết >"** (nút phụ, dùng cơ chế "chi tiết" có sẵn của các thẻ khác; nếu thẻ khác không có thì mở modal ở mục 3 và cuộn tới danh sách quà) và **"Quay Thử"** (nút vàng nổi bật, icon xoay) khi level < 30, hoặc **"Quay Ngay"** khi level ≥ 30.

## 2. Danh sách quà (8 ô trên vòng)

Dữ liệu đặt trong **một file cấu hình duy nhất** (ví dụ `wheelPrizes.(ts|js)`) để chủ dự án dễ sửa:

| # | Tên hiển thị | Ảnh (file người dùng đã cung cấp) | Trọng số mặc định |
|---|---|---|---|
| 1 | 500K tiền mặt | `1796002896939_image.png` (tờ 500.000 đ) | 3 |
| 2 | Áo khoa | `1796002900911_image.png` (áo polo HCMUS) | 15 |
| 3 | Gấu bông khoa | `1796002903950_image.png` (gấu bông fit@hcmus đội mũ cử nhân) | 15 |
| 4 | PS5 | `1796002918033_image.png` (máy PS5 + tay cầm) | 2 |
| 5 | Tai nghe Sony | `1796002924353_image.png` (tai nghe Sony) | 5 |
| 6 | Thùng sữa Milo | `1796002928079_image.png` (thùng Milo) | 30 |
| 7 | Mũ khoa | `1796002939295_image.png` (mũ lưỡi trai HCMUS) | 20 |
| 8 | +1 lượt quay thử | (icon "+1", không có ảnh) | 10 |

- **Trọng số chỉ là giá trị tạm**, chủ dự án sẽ tự đặt tỉ lệ thật. Đặt rõ comment ở đầu file cấu hình: "Chỉnh trọng số tại đây". Xác suất = trọng số / tổng trọng số.
- Ô số 8 giống video ("+1"): chỉ cho thêm **một lượt quay thử miễn phí trong phiên**, không có giá trị thật.
- **Xử lý ảnh:** copy ảnh vào thư mục assets của dự án (vd. `assets/rewards/`), đặt tên có nghĩa (`cash-500k.png`, `polo-hcmus.png`, `plush-fit.png`, `ps5.png`, `headphones-sony.png`, `milo-box.png`, `cap-hcmus.png`). **Không sửa file gốc.** Khi hiển thị, bọc trong khung bo góc và dùng `object-fit: contain` (hoặc `cover` kèm `object-position` phù hợp), nền khung theo theme.
  - Ảnh tai nghe (số 5) có chữ **"BLACK FRIDAY"** và **tem tặng mũ** ở bên cạnh: chỉ **cắt lấy phần tai nghe** (vùng bên trái, bằng CSS `object-position`/`clip` hoặc tạo bản cắt mới), **không để lộ** chữ Black Friday và tem.
  - Ảnh gấu bông (số 3) có watermark nhỏ ở giữa ảnh; ảnh tờ tiền (số 1) có nền xanh dương. Chỉ cần căn khung cho gọn, không cần xóa nền.
- **Trên mặt vòng quay (ô nhỏ):** dùng **icon SVG đơn giản, nhìn rõ ở cỡ ~32–40px** (tiền, áo, gấu bông, tay cầm game, tai nghe, hộp sữa, mũ, "+1"), giống phong cách video. Ảnh thật chỉ hiện ở **màn hình kết quả** và trong **danh sách quà**.

## 3. Modal "Vòng Quay May Mắn · LV.30"

Mở khi bấm "Quay Thử" / "Quay Ngay". Bố cục (theo video):
1. **Tiêu đề:** icon tia sáng + "Vòng Quay May Mắn · LV.30" + nút đóng (✕).
2. **Thanh trạng thái:** khi level < 30: "Chế độ quay thử (còn N cấp nữa để mở lượt thật)" kèm chip **QUAY THỬ** bên phải. Khi level ≥ 30: "Bạn có 1 lượt quay thật" kèm chip **LƯỢT THẬT**.
3. **Vòng xoay** (SVG, 8 ô chia đều, xoay quanh tâm), vòng viền ngoài có các chấm tròn nhỏ, **kim chỉ cố định ở đỉnh** (tam giác nhỏ hướng xuống), **tâm vòng là hình giọt nước/ngọn lửa** màu cam như video.
4. **Nút lớn** dưới vòng: "Quay Thử Ngay" / "Quay Ngay" → khi đang quay đổi thành "Đang Quay..." (vô hiệu hóa, có icon xoay).
5. **Chân modal:** nút "Đóng".
6. **Màn hình kết quả** (thay nội dung dưới vòng, hoặc lớp phủ trong modal) sau khi vòng dừng:
   - Ảnh quà (mục 2), tên quà, hiệu ứng nhỏ (hạt/lấp lánh, theo theme).
   - **Lượt quay thật:** "Chúc mừng! Bạn quay trúng **[Tên quà]**. Hãy liên hệ qua trang web (mục **Liên Hệ & FAQ**) để nhận thưởng." + nút **"Đến trang Liên Hệ"** (dùng điều hướng có sẵn) + nút "Đóng".
   - **Lượt quay thử:** "Đây là lượt quay thử, bạn quay trúng **[Tên quà]**. Đạt LV.30 để quay thật. Phần thưởng thật sẽ nhận qua trang **Liên Hệ & FAQ**." + nút "Quay thử lại" + "Đóng".
   - Ô "+1 lượt quay thử": "Bạn được thêm 1 lượt quay thử!" và cho quay tiếp.

### Hành vi vòng xoay
- Chọn kết quả **trước** bằng xác suất theo trọng số (hàm riêng, dễ test), rồi tính góc để **kim dừng đúng giữa ô trúng**. Quay tối thiểu 5 vòng đầy + góc đích, thời lượng ~4.5s, easing `cubic-bezier(0.17, 0.67, 0.12, 0.99)` (nhanh rồi giảm tốc mượt). Cộng một lệch ngẫu nhiên nhỏ trong ô (không sát mép).
- **Lượt thật chỉ 1 lần** cho mỗi tài khoản/trình duyệt: lưu `localStorage['reward:wheel:v1']` (kết quả + thời điểm). Sau khi đã quay thật, hiện lại kết quả cũ và nhắc liên hệ nhận thưởng, không cho quay thật lần nữa. Lượt quay thử không giới hạn và **không lưu**.
- **Quan trọng:** trình duyệt có thể bị người dùng sửa, nên **không hiển thị đây là bằng chứng trúng thưởng chắc chắn**. Nếu codebase đã có backend/API thì **hỏi lại tôi** trước khi quyết định quay phía server. Nếu không có, giữ xử lý ở client, ghi chú rõ trong báo cáo.
- `prefers-reduced-motion`: bỏ xoay dài, vòng chuyển nhanh (≤ 400ms fade) tới kết quả, vẫn hiện thông báo đầy đủ.
- Khóa cuộn nền khi modal mở; khôi phục khi đóng. Không rò rỉ timer khi đóng giữa lúc đang quay (hủy/ hoàn tất an toàn).
- Truy cập: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus vào modal khi mở, focus trap, ESC để đóng (không đóng giữa lúc đang quay), trả focus về nút đã mở. Kết quả được đọc qua `aria-live="polite"`.

---

## 4. Responsive & thiết bị
- **Điện thoại (≤ 640px):** modal rộng `min(92vw, 420px)`, cao tối đa `100dvh − 24px`, cuộn bên trong nếu thiếu chỗ; vòng xoay kích thước `clamp(240px, 78vw, 340px)`; nút vòng xoay full-width. Đáy modal tránh vùng an toàn (`env(safe-area-inset-bottom)`) và thanh điều hướng dưới nếu có.
- **Tablet/Desktop:** modal căn giữa, rộng ~480–520px; vòng xoay ~340–380px. Thẻ trong danh sách theo đúng lưới có sẵn.
- Chạm mục tiêu tối thiểu 44×44px. Không tràn ngang, không CLS khi mở modal.

## 5. Theme NAVY CLASSIC: màu, ánh sáng

Phong cách giống video: nền tối xanh navy, vàng hổ phách rực, bo góc mềm, glow.

| Thành phần | Giá trị |
|---|---|
| Nền modal | `#0F1530` → `#0B1128` (gradient dọc nhẹ), viền `1px solid #2A3563`, bo `20px`, bóng `0 24px 60px rgba(0,0,0,0.55)` |
| Lớp phủ nền | `rgba(5,8,20,0.72)` |
| Thanh trạng thái | nền `#141B3C`, viền `1px solid #2B3563`, bo `12px`, chữ `#E6E9F5`; chip "QUAY THỬ" chữ `#F7C928` weight 800 |
| Ô sáng trên vòng | `#FFE98F` |
| Ô đậm trên vòng | `#F7C928` (xen kẽ với ô sáng, 8 ô) |
| Viền vòng ngoài | `#FFD84D`, dày ~10px, có vòng sáng nhẹ `0 0 24px rgba(247,201,40,0.35)` |
| Chấm trên viền | trắng `#FFFFFF`, đường kính ~8px, đều nhau |
| Tâm vòng (giọt nước) | `#F57C1F` nền, highlight `#FF9E3D`, viền `#FFE98F` mảnh, bóng `0 4px 12px rgba(245,124,31,0.5)` |
| Kim chỉ | `#F57C1F` viền `#FFE98F` |
| Icon trên ô | màu tối `#1B1F4A` / tím chàm, nét đậm, nền ô không đổi |
| Nút chính (Quay) | `linear-gradient(135deg, #FFE14D 0%, #F6B21A 100%)`, chữ `#1A1200` weight 800, bo `14px`, glow `0 6px 20px rgba(246,178,26,0.45)`; hover `brightness(1.06)`; trạng thái "Đang Quay..." giảm độ sáng ~35% |
| Nút phụ (Đóng, chi tiết) | nền `#121A3A`, viền `1px solid #2B3563`, chữ trắng |
| Thẻ trong danh sách | cùng kiểu thẻ LV khác của Navy; viền theo nhóm **vàng `#F5A524`** + glow nhẹ như thẻ danh mục; chip "Đặc quyền LV.30" nền `#0B1128`, chữ `#2DD4E6` hoặc vàng |
| Font | giữ **Plus Jakarta Sans** của Navy, không dùng font pixel |
| Màn kết quả | khung ảnh quà nền `#0A0F24`, viền `1.5px solid #2A3563`, bo `22px`, glow vàng nhẹ `0 0 28px rgba(247,201,40,0.35)`; tên quà trắng weight 800 |

## 6. Theme PIXEL (Midnight & Champagne – Soft Pixel): màu, ánh sáng

Phong cách pixel dễ thương nhưng sang: khung bo nhẹ 6–10px, **viền cứng 2–3px**, **bóng đổ cứng (không blur)**, nút nhấn lún 4px.

| Thành phần | Giá trị |
|---|---|
| Nền modal | panel `#161B33`, viền cứng `3px solid #070A15`, bóng cứng `6px 6px 0 #070A15`, bo `8px`; nền chấm pixel nhẹ như các panel khác |
| Lớp phủ nền | `rgba(7,10,21,0.78)` |
| Thanh trạng thái | nền `#1F2650`, viền `2px solid #070A15`, chữ `#F3EFE6`; chip "QUAY THỬ" nền `#E8C27A` chữ `#070A15`, viền ink 2px |
| Ô sáng trên vòng | `#F6E3B0` |
| Ô đậm trên vòng | `#E8C27A` (champagne) |
| Đường chia ô | `#070A15` 2px |
| Viền vòng ngoài | ink `#070A15` 4px, bên trong vành champagne `#E8C27A`; **không blur**, dùng bóng cứng `4px 4px 0 #070A15` |
| Chấm trên viền | **hình vuông** `6×6px` màu `#F3EFE6` |
| Tâm vòng | giọt nước pixel (khối bậc thang) màu san hô `#FF8C6B`, viền ink 3px, highlight `#FFB59E` |
| Kim chỉ | tam giác bậc thang `#FF8C6B` viền ink |
| Icon trên ô | **sprite pixel** màu ink `#070A15` + điểm nhấn `#62B6F7` / `#A99BFF`, vẽ bằng ma trận pixel/SVG `shape-rendering: crispEdges`, `image-rendering: pixelated` |
| Nút chính | nền `#E8C27A`, chữ `#070A15`, viền ink 3px, bóng cứng `0 4px 0 #070A15`; `:active` lún 4px (`transform: translateY(4px)`, bóng về 0) |
| Nút phụ | outline: nền `#1F2650`, viền `2px solid #E8C27A`, chữ `#F3EFE6` |
| Thẻ trong danh sách | cùng kiểu thẻ LV khác của Pixel; viền cứng ink, màu nhấn vàng `#E8C27A`; huy hiệu `LV.30` nền ink, chữ champagne, viền cứng |
| Font | tiêu đề/nhãn **Pixelify Sans**; số "LV.30", "+1" có thể dùng **Press Start 2P**; **chữ tiếng Việt có dấu dùng Pixelify Sans/Nunito** (Press Start 2P không hỗ trợ dấu). Kiểm tra dấu không vỡ |
| Màn kết quả | khung ảnh quà nền `#0C1020`, viền cứng ink 3px, ảnh giữ nguyên (không làm pixel hóa ảnh thật); hạt lấp lánh pixel vuông `#E8C27A`/`#F3EFE6` bay lên ngắn; chỉ trang trí |
| Hiệu ứng tâm/kim | kim "giật" 2–3 bước (steps) khi vòng giảm tốc; vòng quay vẫn dùng easing mượt |

---

## Checklist nghiệm thu
- [ ] Mục "Vòng Quay May Mắn" xuất hiện trong phần thưởng theo cấp của **Thành Tựu**, cùng khuôn với các thẻ LV khác, ở cả 2 theme.
- [ ] Mô tả đúng câu ở mục 1; "Còn N cấp nữa" tính đúng theo level hiện tại; level ≥ 30 đổi nút thành "Quay Ngay".
- [ ] Modal mở/đóng đúng, ESC, focus trap, khóa cuộn nền, trả focus; không đóng giữa lúc đang quay.
- [ ] Vòng xoay 8 ô, kim dừng **đúng giữa ô** trùng với kết quả hiển thị; tỉ lệ theo trọng số trong file cấu hình.
- [ ] Màn kết quả có ảnh đúng quà (tai nghe không lộ chữ "BLACK FRIDAY"/tem), và thông báo **liên hệ qua trang web để nhận thưởng** + nút đến trang Liên Hệ & FAQ hoạt động.
- [ ] Lượt thật chỉ 1 lần (lưu `localStorage`), lượt thử không giới hạn và không lưu.
- [ ] **Không** thay đổi XP/level/streak/giỏ hàng/nhiệm vụ; các trang khác trông và chạy y như cũ ở cả 2 theme.
- [ ] Màu đúng bảng mục 5 (Navy) và mục 6 (Pixel); Pixel có viền cứng + bóng cứng, Navy có bo mềm + glow; dấu tiếng Việt không vỡ.
- [ ] Hoạt động tốt ở mobile/tablet/desktop; không tràn ngang, không CLS; `prefers-reduced-motion` được tôn trọng.
- [ ] Chuyển theme khi modal đang mở: giao diện đổi đúng, trạng thái vòng quay/kết quả không mất.

## Báo cáo cuối
Liệt kê: file đã thêm/sửa, component mới, token/biến mới, file cấu hình quà và trọng số, cách cắt ảnh tai nghe, những giá trị lệch so với bảng trên (kèm lý do), điểm bạn cần tôi quyết định (backend hay client, tỉ lệ trúng thật), và xác nhận bằng ảnh chụp rằng các trang/tính năng khác ở cả 2 theme không đổi.

---

**Lưu ý:** mã màu Navy được ước lượng từ video mẫu, mã màu Pixel lấy từ bảng màu Midnight & Champagne của dự án. Nếu sau khi chạy thấy lệch tông, hãy gửi ảnh kết quả để chỉnh lại giá trị cụ thể.
