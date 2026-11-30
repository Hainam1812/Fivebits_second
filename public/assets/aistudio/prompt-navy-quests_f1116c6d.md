# Prompt cho AI coding: chỉnh màu thẻ nhiệm vụ (Quests), chỉ theme Navy Classic

Copy toàn bộ nội dung bên dưới và gửi cho AI coding.

---

## VAI TRÒ & PHẠM VI

Bạn là lập trình viên front-end. Nhiệm vụ: **chỉnh màu sắc, độ blend (pha màu), màu khung/viền, màu chữ, glow** cho các thẻ nhiệm vụ ở trang **Quests**, theme **Navy Classic**, để giống video mong muốn.

Video mong muốn: mỗi thẻ có **viền màu theo danh mục**, nền gradient **pha tint danh mục** ở góc trên-trái rồi chìm dần về navy tối ở góc dưới-phải, glow mờ quanh viền, badge/chip có màu rõ. Web hiện tại: thẻ phẳng, nền navy đồng nhất, viền gần như vô hình, chip và badge xám nhạt.

### Ràng buộc bắt buộc (vi phạm = làm lại)
1. **Chỉ sửa trong theme Navy.** Mọi selector phải nằm dưới `[data-theme="navy"]` (hoặc cơ chế tương đương trong code). **Không đụng** theme Pixel và các theme khác. Không sửa CSS global, token chung hay component dùng chung theo cách làm đổi giao diện theme khác.
2. **Không đổi tính năng:** không đổi logic JS, state, khóa/mở khóa, nút "Bắt đầu" / "Chi tiết", lọc/tìm kiếm, routing, dữ liệu, nội dung chữ, thứ tự thẻ, số cột grid, khoảng cách, hình ảnh.
3. Chỉ thay: màu nền, màu viền, màu chữ, gradient, box-shadow/glow, opacity, transition. Giữ nguyên bố cục, kích thước, padding.
4. **Nhiệm vụ chưa mở khóa (trạng thái "Đang khóa") GIỮ NGUYÊN kiểu sẫm màu, chìm như web hiện tại.** Xem mục 3. Chỉ nhiệm vụ đã mở khóa (đang có nút "Bắt đầu", trạng thái "Chưa bắt đầu") nhận kiểu nhiều màu mới.
5. Làm trên nhánh riêng, không commit thẳng vào nhánh chính.

### Bước 0: Khảo sát trước khi sửa
- Tìm component render thẻ quest (chip gói, nhãn danh mục, badge độ khó, pill XP, badge trạng thái, tiêu đề, mô tả, banner "Cần mở khóa gói nhiệm vụ này để tiếp tục.", nút "Chi tiết", nút "Bắt đầu") và tiêu đề nhóm ("Gym Rat · 0/6" kèm đường kẻ).
- Tìm cách xác định trạng thái khóa (class/attribute/prop). Dùng đúng cơ chế đó để tách style khóa/mở khóa, **không viết lại logic**.
- Tìm nơi gán màu theo danh mục. Nếu chưa có, chỉ thêm **CSS custom property inline** `--q-accent` / `--q-tint` (hoặc `data-category`) lên thẻ. Chỉ thêm attribute, không đổi markup khác, và phải không ảnh hưởng theme Pixel.
- Ưu tiên token có sẵn nếu gần đúng. Nếu lệch, **video mong muốn là chuẩn**.

---

## 1. Màu nền trang và nền thẻ chung

| Vai trò | Màu |
|---|---|
| Nền trang | `#0C1426` bên trái, chuyển nhẹ sang `#151638` bên phải (có thể dùng radial-gradient tím chàm rất nhẹ `rgba(99,102,241,0.08)`) |
| Điểm cuối gradient thẻ (góc dưới-phải) | `#16192B` (xanh navy than, hơi ngả tím) |
| Đường kẻ phân cách trong thẻ | `#272937` / `rgba(255,255,255,0.08)` |
| Chữ tiêu đề quest | `#F3F4F8` (gần trắng), weight 800 |
| Chữ mô tả | `#C8D0D9`, line-height ~1.6 |
| Nhãn danh mục (CODE & TECHNOLOGY, HEALTH & HABITS...) | `#BAA7F0` (lavender), uppercase, weight 700 |
| Chữ nút "Chi tiết" | `#FFFFFF`, weight 700, nền trong suốt |

## 2. Thẻ đã mở khóa: viền, nền gradient, glow theo danh mục

Mỗi thẻ có `--q-accent` (viền/glow/chip) và `--q-tint` (màu pha ở góc trên-trái).

**Nền:** `linear-gradient(155deg, var(--q-tint) 0%, #1E2232 45%, #16192B 100%)`. Phần trên-trái ấm/đậm màu danh mục, phần dưới-phải chìm hẳn về navy. Độ pha tint khoảng 20–25% so với nền navy.

**Viền:** `2px solid var(--q-accent)`, bo góc `20px`. Viền sáng rõ ở trên-trái, hơi tối dần ở dưới-phải (có thể dùng `border-image` hoặc lớp phủ gradient mask, nếu không thì viền một màu là đủ).

**Glow tĩnh nhẹ:**
```css
box-shadow:
  0 0 0 1px color-mix(in srgb, var(--q-accent) 25%, transparent),
  0 0 16px color-mix(in srgb, var(--q-accent) 22%, transparent),
  0 10px 26px rgba(0,0,0,0.35);
```

| Danh mục / gói | `--q-accent` (viền, chấm tiêu đề nhóm) | `--q-tint` (góc trên-trái) |
|---|---|---|
| Health & Habits (Gym Rat) | `#F5A524` (viền đo được `#E09A17`) | `#3F3A39` (xám nâu ấm) |
| Lifestyle & Balance (Touch Grass) | `#FF7F6B` | `#46384B` (mận hồng khói) |
| Code & Technology (Master Python) | `#3B82F6` | `#22407A` (xanh dương đậm) |
| Learning & Knowledge (Nerd Mode) | `#8B5CF6` | `#2E2B63` (tím chàm) |
| University & AI (AI HCMUS-er) | `#06B6D4` | `#15405C` (xanh ngọc đậm) |
| Productivity & Planning (Deadline Survivor) | `#F43F5E` | `#46304F` (đỏ rượu tím) |
| Personal Growth (Main Character Arc) | `#D868F0` | `#3F2C63` (tím hồng) |

## 3. Thẻ chưa mở khóa ("Đang khóa"): GIỮ NHƯ HIỆN TẠI

Trong video mong muốn thẻ khóa cũng có màu, nhưng yêu cầu của dự án là **thẻ khóa vẫn sẫm màu, chìm như web hiện tại**. Vì vậy:
- Nền thẻ: giữ như hiện tại (xấp xỉ `#0E162A` → `#0B1028`, không tint danh mục).
- Viền: giữ như hiện tại (gần như vô hình, `#1B2240`), **không** thêm viền màu, **không** thêm glow.
- Chữ tiêu đề/mô tả: giữ độ mờ hiện tại (không sáng lên).
- Banner "Cần mở khóa gói nhiệm vụ này để tiếp tục.": giữ như hiện tại.
- Hover thẻ khóa: giữ như hiện tại, không glow.

Nói cách khác, **không áp dụng mục 2, 5 và 6 lên thẻ khóa**. Chỉ cho phép các tinh chỉnh nhỏ ở mục 4 nếu chip/badge dùng chung component và việc tách khóa/mở khóa quá phức tạp, khi đó hãy ghi rõ trong báo cáo.

## 4. Chip, badge, pill (áp dụng cho thẻ mở khóa; thẻ khóa giữ như cũ)

| Thành phần | Nền | Viền | Chữ |
|---|---|---|---|
| Chip gói (● Gym Rat) | `color-mix(accent 18%, transparent)` | `1px solid color-mix(accent 70%, transparent)` | `var(--q-accent)`, chấm tròn cùng màu accent; bo pill `999px` |
| Nhãn danh mục | không nền | không | `#BAA7F0` |
| Badge **Easy** | `#0F3A33` (xanh lục tối) | `1px solid #1E9E73` | `#5DCA9A`, icon kim cương cùng màu |
| Badge **Normal** | `#1A2A55` (xanh dương tối) | `1px solid #3B63B8` | `#7DA4D9`, icon đôi kim cương |
| Badge **Hard** | `#4A1F2E` (đỏ rượu tối) | `1px solid #B8456A` | `#F0809E`, icon ba kim cương |
| Pill **+N XP** | `#2A0F5C` (tím đậm) | `1px solid #5B2FB8` | `#DDD0FE`, weight 800, pill `999px` |
| Badge **Chưa bắt đầu** | `#1E2638` | `1px solid #3A4560` | `#D7DAEC` |
| Badge **Đang khóa** | `#3A0F26` (đỏ rượu rất tối) | `1px solid #D03562` | `#F0507E` |
| Badge **BOSS ★ Boss Dungeon** | `rgba(232,160,30,0.12)` | `1px solid #E8A01E` | `#F5C451`, sao cùng màu |
| Banner khóa ("Cần mở khóa…") | `#3A0F26` hơi trong suốt (`rgba(80,15,40,0.7)`) | `1px solid rgba(208,53,98,0.35)` | `#F0809E`, icon khóa cùng màu |

Nếu codebase đã có màu độ khó/trạng thái gần đúng thì dùng, chỉ chỉnh khi lệch rõ so với video.

## 5. Nút

**"Bắt đầu" (chỉ có ở thẻ mở khóa):**
- Nền `linear-gradient(135deg, #14D8B0 0%, #0FB3E9 100%)` (teal → xanh dương), chữ trắng/ink đậm, bo `12px`.
- Glow: `0 6px 18px rgba(20,216,176,0.40)`.
- Hover: `filter: brightness(1.08)` và glow `0 8px 24px rgba(15,179,233,0.55)`.

**"Chi tiết":** chữ trắng weight 700, nền trong suốt, không viền. Hover: chữ `#C4B5FD`.

## 6. Hiệu ứng hover thẻ đã mở khóa (phát sáng khi di chuột)
Khi `:hover` hoặc `:focus-within`:
```css
box-shadow:
  0 0 0 1px var(--q-accent),
  0 0 26px color-mix(in srgb, var(--q-accent) 50%, transparent),
  0 12px 34px color-mix(in srgb, var(--q-accent) 25%, transparent),
  0 10px 26px rgba(0,0,0,0.35);
transform: translateY(-2px);
transition: box-shadow .25s ease, transform .25s ease, border-color .25s ease;
```
- Glow **mềm, lan rộng, nhẹ**, không gắt, không chớp.
- Tôn trọng `prefers-reduced-motion`: bỏ `transform`, giữ glow.
- Hover không làm lệch bố cục, không gây CLS.

## 7. Tiêu đề nhóm gói ("Gym Rat · 0/6" và đường kẻ)
- Chấm tròn `8px` và chữ tên gói dùng đúng `--q-accent` của gói đó (Gym Rat `#F5C431` vàng, Master Python `#5B9DFF` xanh dương, Nerd Mode `#A78BFA` tím, Touch Grass `#FF8C6B` san hô, AI HCMUS-er `#2DD4E6` cyan...). Weight 800.
- Phần "0/6": cùng màu accent, weight 700, độ mờ ~85%.
- Đường kẻ ngang: `linear-gradient(90deg, color-mix(accent 55%, transparent), transparent)` dày `1px`, mờ dần sang phải.

---

## Checklist nghiệm thu
- [ ] Theme Pixel và các theme khác: **không khác biệt** (so ảnh trước/sau).
- [ ] 7 danh mục có đúng viền, tint, glow theo bảng mục 2 (với thẻ đã mở khóa).
- [ ] **Thẻ "Đang khóa" vẫn sẫm màu, chìm như hiện tại**, không viền màu, không glow, không hover sáng.
- [ ] Badge Easy/Normal/Hard, pill XP, "Chưa bắt đầu", "Đang khóa", "BOSS" đúng màu mục 4.
- [ ] Nút "Bắt đầu" gradient teal→xanh dương có glow; "Chi tiết" chữ trắng.
- [ ] Tiêu đề nhóm và đường kẻ theo màu từng gói.
- [ ] Hover thẻ mở khóa phát sáng nhẹ, mượt.
- [ ] Mở khóa gói / bắt đầu nhiệm vụ / lọc / tìm kiếm hoạt động y như cũ.
- [ ] Chữ mô tả tương phản ≥ 4.5:1; mobile/tablet/desktop không tràn, không CLS.

## Báo cáo cuối
Liệt kê: file đã sửa, selector đã thêm, token/biến mới, các giá trị lệch so với bảng trên (kèm lý do), cách bạn tách thẻ khóa/mở khóa, và xác nhận bằng ảnh chụp rằng theme Pixel không đổi.

---

**Lưu ý:** mã màu được đo từ khung hình video (bản nén nên có thể lệch nhẹ). Nếu sau khi chạy thấy lệch tông, hãy gửi ảnh kết quả để chỉnh lại giá trị cụ thể.
