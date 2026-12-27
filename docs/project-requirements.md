# **1\. Mục tiêu**

Xây dựng website thương mại điện tử mini với luồng hoàn chỉnh: xem danh sách sản phẩm → xem chi tiết → thêm vào giỏ → cập nhật giỏ → checkout → xác nhận đơn hàng. Không yêu cầu backend hay thanh toán thật.

# **2\. Chức năng bắt buộc**

- Danh sách sản phẩm: hiển thị ảnh, tên, giá, đánh giá và trạng thái tồn kho; có loading, lỗi và trạng thái không có dữ liệu.
- Tìm kiếm theo tên, lọc danh mục, sắp xếp theo giá, phân trang; đồng bộ bộ lọc với URL.
- Trang chi tiết sản phẩm (/products/:id): ảnh, mô tả, giá, tồn kho, chọn số lượng; xử lý ID không hợp lệ.
- Giỏ hàng: thêm, xóa, thay đổi số lượng; hiển thị tổng số món và tổng tiền; lưu giỏ qua reload bằng localStorage.
- Checkout: form họ tên, email, số điện thoại, địa chỉ giao hàng; kiểm tra dữ liệu nhập và hiển thị tổng thanh toán.
- Đặt hàng mô phỏng: hiển thị trang xác nhận, mã đơn hàng; làm rỗng giỏ sau khi hoàn tất.
- Giao diện responsive cho desktop/mobile; thông báo kết quả thao tác và xử lý lỗi API.

# **3\. Quy tắc nghiệp vụ**

- Mỗi sản phẩm chỉ có một dòng trong giỏ; số lượng là số nguyên từ 1 đến số lượng tồn kho.
- Phí vận chuyển: 5 USD nếu subtotal dưới 100 USD; miễn phí nếu từ 100 USD.
- Mã giảm giá JUNIOR10: giảm 10% tiền hàng, tối đa 20 USD; không giảm phí vận chuyển.
- Tổng thanh toán \= subtotal − discount \+ shipping; hiển thị 2 chữ số thập phân.
- Không cho đặt hàng khi giỏ trống hoặc thông tin checkout không hợp lệ.

# **4\. Công nghệ**

Bắt buộc: React, TypeScript, Vite, React Router, Fetch/Axios, Git. CSS/SCSS hoặc Tailwind CSS. Quản lý giỏ bằng Zustand hoặc Context \+ useReducer. Khuyến khích: React Hook Form \+ Zod, TanStack Query, Vitest.

# **5\. Mock API**

Sử dụng DummyJSON: https\://dummyjson.com (không cần xây dựng backend).

| Endpoint                              | Mục đích              |
| :------------------------------------ | :-------------------- |
| **/products?limit=12\&skip=0**        | Danh sách/phân trang  |
| **/products/:id**                     | Chi tiết              |
| **/products/search?q=phone**          | Tìm kiếm              |
| **/products/categories**              | Danh mục              |
| **/products/category/:slug**          | Lọc danh mục          |
| **/products?sortBy=price\&order=asc** | Sắp xếp               |
| **/carts/1**                          | Tham khảo dữ liệu giỏ |

Tài liệu: https\://dummyjson.com/docs/products \| https\://dummyjson.com/docs/carts

Lưu ý: DummyJSON không lưu vĩnh viễn các thao tác ghi. Giỏ hàng và đơn hàng demo được quản lý tại client/localStorage.

# **6\. Yêu cầu kỹ thuật**

- Tách pages, components, services, hooks, types và utils; định nghĩa TypeScript type/interface rõ ràng.
- Xử lý loading/error/empty state; debounce tìm kiếm, tránh race condition khi gọi API.
- Đồng bộ tìm kiếm/lọc/sắp xếp/phân trang với URL và hỗ trợ Back/Forward.
- Không vượt tồn kho; xử lý dữ liệu localStorage lỗi hoặc sản phẩm không còn tồn tại.
- Có validation, semantic HTML, label cho input, alt cho ảnh và điều hướng bàn phím cơ bản.

# **7\. Chức năng mở rộng (không bắt buộc)**

Wishlist, đăng nhập demo, skeleton loading, dark mode

# [**8\. UI**](http://8.UI) **mẫu** **https\://stitch.withgoogle.com/projects/13354033433111564097**
