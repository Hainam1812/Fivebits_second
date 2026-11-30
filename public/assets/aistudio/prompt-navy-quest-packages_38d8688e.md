# Prompt cho AI coding: chỉnh màu thẻ Quest Packages, chỉ theme Navy Classic

Copy toàn bộ nội dung bên dưới và gửi cho AI coding.

---

## VAI TRÒ & PHẠM VI

Bạn là lập trình viên front-end. Nhiệm vụ: **chỉnh màu sắc, ánh sáng, độ đậm nhạt và hiệu ứng hover** cho các thẻ gói nhiệm vụ (Quest Packages) ở theme **Navy Classic** để giống ảnh mong muốn. Ảnh mong muốn là các thẻ có viền màu theo danh mục, nền gradient pha màu danh mục, phát sáng nhẹ. Ảnh hiện tại là các thẻ phẳng, viền gần như vô hình, màu xám nhạt.

### Ràng buộc bắt buộc (vi phạm = làm lại)
1. **Chỉ sửa trong theme Navy.** Mọi selector phải nằm dưới `[data-theme="navy"]` (hoặc cơ chế tương đương trong code). **Không đụng** theme Pixel và các theme khác. Không sửa CSS global, token chung hay component dùng chung theo cách làm đổi giao diện theme khác.
2. **Không đổi tính năng:** không đổi logic JS, state, giỏ hàng, nút "Xem Chi Tiết" / "Thêm Vào Giỏ", routing, dữ liệu, nội dung chữ, thứ tự thẻ, số cột grid, khoảng cách grid, hình ảnh/sprite.
3. Chỉ thay: màu nền, màu viền, màu chữ, gradient, box-shadow/glow, transition, và độ sáng/tương phản. Riêng hai mục kích thước nhỏ ở phần 4 (khung icon, bo góc) đã ghi rõ ở dưới và phải **giữ nguyên bố cục tổng thể**.
4. Làm trên nhánh riêng, không commit thẳng vào nhánh chính.

### Bước 0: Khảo sát trước khi sửa
- Tìm file/component render thẻ Quest Package (có nhãn danh mục, giá, khung icon, tên, mô tả, "N nhiệm vụ", "+N XP tiềm năng", 2 nút).
- Tìm cách theme Navy hiện đang style các thẻ này, và nơi gán màu theo danh mục (nếu có).
- Nếu thẻ **chưa có** attribute/class/biến theo danh mục, thêm một **CSS custom property inline** như `--qp-accent` hoặc `data-category` lên thẻ. Chỉ thêm attribute, không đổi markup khác. Phải đảm bảo thêm attribute này không ảnh hưởng theme Pixel.
- Dùng token/biến sẵn có của codebase khi giá trị gần đúng. Nếu lệch, **ảnh mong muốn là chuẩn**.

---

## 1. Bảng màu nền chung (Navy Classic)

| Vai trò | Màu |
|---|---|
| Nền trang | `#0A0F22` (xanh navy đậm, hơi sáng hơn bản hiện tại `#070B1A`; có thể thêm radial-gradient rất nhẹ `rgba(99,102,241,0.08)` ở góc trên) |
| Đáy thẻ (điểm cuối gradient) | `#141A3C` → `#131938` |
| Chữ tiêu đề thẻ | `#FFFFFF` |
| Chữ mô tả | `#C9CDE3` (xám-lavender sáng, rõ hơn bản hiện tại `#8A93B8`) |
| Chữ nhãn danh mục | `#C4B5FD` (lavender, đậm 700) |
| Chữ "N nhiệm vụ" | `#D7DAEC` |
| Chữ "+N XP tiềm năng" | `#C4B5FD` (**đổi từ vàng sang lavender**) |
| Giá (vd. 10.000 đ) | `#FFB020` (vàng hổ phách, đậm 800) |
| Đường kẻ phân cách trong thẻ | `rgba(255,255,255,0.08)` |

## 2. Màu theo danh mục (viền + tint nền)

Mỗi thẻ có `--qp-accent` (màu viền/glow) và nền gradient đi từ **tint danh mục** ở góc trên-trái xuống **đáy navy** `#141A3C`. Hướng gradient: `linear-gradient(155deg, TINT 0%, #141A3C 85%)`.

| Danh mục | Viền / accent | Tint nền (trên-trái) | Cảm giác |
|---|---|---|---|
| Health & Habits | `#F5A524` (cam hổ phách) | `#3D3A3C` | nền xám nâu ấm |
| Lifestyle & Balance | `#FF7F6B` (san hô) | `#46384B` | nền mận hồng khói |
| Code & Technology | `#3B82F6` (xanh dương) | `#22407A` | nền xanh dương đậm |
| Learning & Knowledge | `#8B5CF6` (tím) | `#2E2B63` | nền tím chàm |
| University & AI | `#06B6D4` (cyan) | `#15405C` | nền xanh ngọc đậm |
| Productivity & Planning | `#F43F5E` (đỏ hồng) | `#46304F` | nền đỏ rượu tím |
| Personal Growth | `#D868F0` (hồng-magenta) | `#3F2C63` | nền tím hồng |

Gợi ý triển khai gọn: `background: linear-gradient(155deg, color-mix(in srgb, var(--qp-accent) 22%, #141A3C) 0%, #141A3C 85%)`. Nếu muốn khớp chính xác, dùng bảng hex tint ở trên làm chuẩn.

## 3. Thẻ (card)
- Viền: `2px solid var(--qp-accent)` (hiện tại viền gần như vô hình `#1B2240`, nên đây là thay đổi chính).
- Bo góc: `20px`.
- **Glow tĩnh nhẹ (trạng thái thường):**
  ```css
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--qp-accent) 25%, transparent),
    0 0 18px color-mix(in srgb, var(--qp-accent) 22%, transparent),
    0 10px 28px rgba(0,0,0,0.35);
  ```
  Glow phải **nhẹ**, tỏa mờ quanh viền, không chói.
- Nền gradient theo phần 2.

## 4. Khung icon (ô chứa sprite)
- Nền khung: `#0A0F24` (tối hơn thẻ để icon nổi bật).
- Viền khung: `1.5px solid #2A3563`.
- Bo góc: `22px`.
- Kích thước: ảnh mong muốn có khung ~144×144px, **sprite lấp đầy ~75–80% khung** (to hơn bản hiện tại đang chỉ ~40%). Hãy tăng kích thước hiển thị sprite cho khớp, giữ `image-rendering: pixelated`, **không đổi file ảnh**. Nếu việc này làm đổi bố cục các trang khác, chỉ áp dụng trong phạm vi thẻ Quest Package ở Navy.
- Căn giữa như hiện tại.

## 5. Chữ
- Nhãn danh mục: uppercase, 13px, weight 700, letter-spacing ~0.02em, màu `#C4B5FD`.
- Giá: 17–18px, weight 800, `#FFB020`.
- Tên gói (GYM RAT, TOUCH GRASS...): 20px, weight 800, trắng `#FFFFFF`, uppercase.
- Mô tả: 14px, line-height 1.6, `#C9CDE3`.
- Số trong "6 nhiệm vụ" **không cần in đậm riêng** nữa, cùng màu `#D7DAEC`. Nếu code đang tách số, chỉ đổi màu/weight, không đổi markup.
- Font giữ nguyên Plus Jakarta Sans của Navy.

## 6. Nút
**"Xem Chi Tiết" (phụ):**
- Nền `#121A3A`, viền `1px solid #2B3563`, bo `12px`, chữ `#FFFFFF` weight 700.
- Hover: nền `#18224A`, viền `#4A5599`.

**"Thêm Vào Giỏ" (chính):**
- Nền `linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)` (indigo → violet, **sáng và ít bão hòa hơn** bản hiện tại `#7C3AED`).
- Chữ trắng weight 700, bo `12px`.
- Bóng glow: `0 6px 18px rgba(129,102,246,0.45)`.
- Hover: sáng thêm ~8% (`filter: brightness(1.08)`) và glow `0 8px 24px rgba(139,92,246,0.6)`.

## 7. Hiệu ứng hover thẻ (phát sáng khi di chuột)
Khi `:hover` (và `:focus-within` để hỗ trợ bàn phím), thẻ phát sáng mạnh hơn quanh viền theo màu accent của chính nó:
```css
box-shadow:
  0 0 0 1px var(--qp-accent),
  0 0 28px color-mix(in srgb, var(--qp-accent) 50%, transparent),
  0 12px 36px color-mix(in srgb, var(--qp-accent) 25%, transparent),
  0 10px 28px rgba(0,0,0,0.35);
border-color: color-mix(in srgb, var(--qp-accent) 100%, #fff 12%); /* viền sáng lên nhẹ */
transform: translateY(-2px);
transition: box-shadow .25s ease, border-color .25s ease, transform .25s ease;
```
- Glow phải **mềm, lan rộng, nhẹ**, không gắt hay chớp.
- Khung icon khi hover thẻ: viền đổi sang `color-mix(in srgb, var(--qp-accent) 55%, #2A3563)`.
- Tôn trọng `prefers-reduced-motion`: bỏ `transform`, giữ đổi màu/glow.
- Hover không làm xô lệch bố cục (không đổi kích thước/margin, không gây CLS).

---

## Checklist nghiệm thu
- [ ] Chuyển sang theme Pixel và các theme khác: **không có khác biệt** (so ảnh trước/sau).
- [ ] 7 danh mục có đúng viền, tint nền, glow theo bảng phần 2.
- [ ] Nhãn danh mục màu lavender, giá vàng `#FFB020`, XP màu lavender (không còn vàng).
- [ ] Icon lớn hơn, khung `#0A0F24`, viền `#2A3563`.
- [ ] "Thêm Vào Giỏ" gradient indigo→violet có glow; "Xem Chi Tiết" nền navy viền xanh xám.
- [ ] Hover thẻ phát sáng nhẹ theo màu danh mục, có transition mượt.
- [ ] Giỏ hàng, nút, grid, nội dung, hình ảnh hoạt động y như cũ.
- [ ] Chữ đủ tương phản (mô tả ≥ 4.5:1 trên nền thẻ).
- [ ] Hiển thị tốt ở mobile/tablet/desktop, không tràn, không CLS.

## Báo cáo cuối
Liệt kê: file đã sửa, selector đã thêm, token/biến mới, những giá trị bạn lệch so với bảng trên (và lý do), và xác nhận bằng ảnh chụp rằng theme Pixel không thay đổi.

---

**Lưu ý:** các mã màu trên là ước lượng từ ảnh chụp. Nếu sau khi chạy thấy lệch tông (ví dụ tint nền quá đậm hoặc glow quá mạnh), hãy gửi ảnh kết quả để chỉnh lại các giá trị cụ thể.
