# Website ôn tập Hóa – Sinh 9 (HKI 2026–2027)

Website tĩnh cho học sinh lớp 9, có thể chạy trực tiếp trên máy tính hoặc đăng miễn phí bằng GitHub Pages. Giao diện tiếng Việt, dùng được trên điện thoại.

## Nội dung

| Môn | Dạng | Số lượng | Nguồn |
| --- | --- | ---: | --- |
| Hóa học | Trắc nghiệm ABCD | 20 câu | **Biên soạn bổ sung** từ phạm vi đề cương Hóa, vì đề gốc chỉ có bài vận dụng |
| Hóa học | Trả lời ngắn / tính toán | 10 bài, 17 ý | **Đề cương Hóa gốc** (ảnh học sinh cung cấp) |
| Sinh học | Trắc nghiệm ABCD | 12 ý | **Đề cương Sinh gốc** |
| Sinh học | Đúng / Sai | 8 nhận định | **Đề cương Sinh gốc** |
| Sinh học | Trả lời ngắn | 6 câu, 15 ý | **Đề cương Sinh gốc** |

**Đặc biệt:** Trong phần bài tập Hóa, khung **Gợi ý trước khi làm bài** luôn nằm *phía trên nội dung đề bài*; gợi ý chỉ chỉ ra hướng làm, không hiển thị đáp án ngay.

## Chức năng

- Chọn A/B/C/D hoặc Đúng/Sai → xuất hiện kết quả và giải thích ngay bên dưới.
- Câu trả lời ngắn → nhập kết quả, nhấn **Kiểm tra** để biết đúng/sai và xem cách giải. Nhận các số thập phân dùng dấu `,` hoặc `.`, đơn vị đi kèm, một số cách viết phương trình hóa học và công thức phân tử.
- **Luyện câu sai** theo từng môn và dạng bài, trả lời lại cho đến khi làm đúng.
- **Chưa làm** để tìm các câu chưa trả lời.
- Tự lưu tiến độ trong `localStorage` của trình duyệt (khi được trình duyệt cho phép).
- Có thể xóa tiến độ của một phần hoặc toàn bộ hai môn.
- Không cần đăng nhập; không có máy chủ, không thu thông tin học sinh.

> Lưu ý chấm câu ngắn: Hệ thống nhận diện đáp số và một số dạng văn bản thông dụng, nhưng không hiểu mọi cách diễn đạt tương đương. Với câu đề thiếu dữ kiện hoặc còn tranh cãi, website giải thích điều kiện đúng thay vì cố ép một đáp án duy nhất.

## Mở thử trên máy tính

1. Giải nén bộ file ZIP.
2. Giữ các file `index.html`, `styles.css`, `app.js`, `data.js`, `favicon.svg` **cùng thư mục**.
3. Nhấp đúp `index.html` để mở trong Chrome/Edge/Firefox. Không cần kết nối Internet.

Nếu trình duyệt không cho lưu tiến độ đối với file mở trực tiếp, đăng lên GitHub Pages để có địa chỉ HTTPS ổn định.

## Đưa lên GitHub Pages để gửi học sinh

1. Đăng nhập GitHub và tạo repository mới, ví dụ `on-tap-hoa-sinh-9`. Với GitHub Free, đặt repository là **Public** để sử dụng GitHub Pages.
2. Vào repository → **Add file** → **Upload files**. Tải **các file đã giải nén** lên ở thư mục gốc của repository, không tải nguyên file ZIP và không để chúng nằm trong một thư mục con.
3. Vào **Settings → Pages**.
4. Tại **Build and deployment**, chọn **Source: Deploy from a branch**.
5. Chọn **Branch: main** và thư mục **/(root)**, sau đó bấm **Save**.
6. Khi GitHub Pages xuất bản thành công, địa chỉ thông thường có dạng:

   `https://TEN-TAI-KHOAN.github.io/on-tap-hoa-sinh-9/`

7. Gửi đường link này vào Zalo hoặc nhóm lớp. Học sinh chỉ cần mở trên điện thoại hoặc máy tính để làm bài.

Hướng dẫn chính thức: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Giới hạn cần biết

- Kết quả chỉ lưu trong **trình duyệt của từng học sinh trên chính thiết bị đó**. Đổi thiết bị hoặc xóa dữ liệu trình duyệt sẽ không chuyển được điểm sang thiết bị mới.
- Website **không cung cấp bảng điểm cho giáo viên**. Nếu cần nhận kết quả tập trung, phải bổ sung dịch vụ lưu trữ và chức năng nộp bài.
- Đề trắc nghiệm Hóa **được tạo thêm**, không phải nguyên văn tài liệu Hóa. Các bài tập Hóa và phần Sinh là từ đề cương; khi cần thiết đã chỉnh dấu câu, ký hiệu cho dễ đọc.
- Sinh Câu 1.3 có hai lựa chọn trùng ý; Sinh Câu 2 về RNA có cách hiểu chưa chặt; hai nhận định Sinh 2a, 2b trong phần Đúng/Sai được đánh dấu cần hỏi giáo viên và không chấm máy như những câu rõ ràng.
- Hóa Bài 2(c) thiếu thông tin lượng Ca(OH)₂; kết quả kết tủa 40 g chỉ đúng nếu nước vôi trong dư.
- Bài đổi đơn vị cồn trong đề Hóa là bài toán số học, không phải khuyến nghị uống rượu.

## Cấu trúc file

```text
index.html     Trang chủ và bố cục
styles.css     Kiểu chữ, màu sắc, giao diện responsive
app.js         Chấm điểm, lưu tiến độ, luyện câu sai
data.js        Ngân hàng câu hỏi và đáp án
favicon.svg    Biểu tượng website
README.md      Hướng dẫn này
.nojekyll      Hỗ trợ GitHub Pages phục vụ nội dung tĩnh
```

Không cần cài thư viện, npm hay chạy lệnh build.
