# Smart TodoList - Ứng dụng Quản lý Công việc Thông minh tích hợp Generative AI

<div align="center">

[![React Native](https://img.shields.io/badge/React%20Native-0.87.1-61DAFB?logo=react&logoColor=black)](https://reactnative.dev/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-4285F4?logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Storage](https://img.shields.io/badge/Storage-AsyncStorage%20Key--Value-4E73DF)](https://react-native-async-storage.github.io/async-storage/)
[![Notifications](https://img.shields.io/badge/Notification-Notifee%20Timestamp-FF6F00)](https://notifee.app/)
[![Harness](https://img.shields.io/badge/Harness-18%20Assertions-success)](#-kiểm-thử-có-thể-truy-vết)

**Dự án Bài tập lớn Tốt nghiệp Đại học - Hệ thống Quản lý Thời gian và Năng suất Cá nhân Hiện đại**

</div>

---

## 📌 Giới thiệu Tổng quan

**Smart TodoList** là giải pháp ứng dụng di động quản trị công việc và thời gian cá nhân, được xây dựng trên nền tảng **React Native 0.87.1** kết hợp công nghệ **Trí tuệ Nhân tạo Tạo sinh (Generative AI)** thông qua mô hình **Google Gemini 2.5 Flash**.

Hệ thống hỗ trợ người dùng xử lý các mục tiêu lớn thông qua **Bộ máy Phân rã Mục tiêu Lai (Hybrid AI Task Breakdown Engine)**: ưu tiên dịch vụ Gemini khi có backend proxy và chuyển sang bộ quy tắc cục bộ khi dịch vụ không khả dụng. Các thao tác công việc và lưu trữ cục bộ được thiết kế theo hướng **Offline-First**; khả năng gửi thông báo phụ thuộc vào quyền và môi trường Android thực tế.

---

## 🌟 Tính năng Cốt lõi (Key Features)

### 1. Phân rã mục tiêu Thông minh bằng Generative AI (AI Task Breakdown)
* **Mô hình Cloud LLM:** Ứng dụng có thể gửi yêu cầu tới Gemini thông qua backend proxy do người triển khai cấu hình; khóa bí mật không được nhúng trong client. Proxy chịu trách nhiệm giữ secret, gọi Gemini và trả về danh sách subtasks.
* **On-Device Heuristic Fallback:** Bộ máy quy tắc cục bộ cung cấp các mẫu theo miền và khung fallback bốn bước; đường đi này được dùng khi proxy không cấu hình hoặc yêu cầu cloud thất bại.
* **Interactive Preview Modal:** Hộp thoại xem trước cho phép người dùng kiểm tra và chọn từng bước trước khi thêm vào danh sách việc con.

### 2. Thêm nhanh bằng Ngôn ngữ Tự nhiên (Smart NLP Quick Add)
* Thuật toán bóc tách Regex tiếng Việt Client-side, không phụ thuộc dịch vụ mạng; báo cáo không đưa ra số đo latency khi chưa có phép đo độc lập.
* Tự động trích xuất ngữ cảnh thời gian (`hôm nay`, `ngày mai`, `thứ 6`, `@09:00`, `@20:30`, `@chiều`, `@tối`) và dự án (`#congviec`, `#hoc_tap`).
* Tự động làm sạch chuỗi tiêu đề sau khi bóc tách thực thể.

### 3. Cảnh báo Quá hạn & Dời lịch 1 Chạm (Overdue Banner & Smart Reschedule)
* Bộ quét ngầm tự động đối chiếu hạn chót công việc với mốc `00:00` ngày hiện tại.
* Banner cảnh báo màu cam đỏ nổi bật trên màn hình Today.
* Nút bấm **⚡ Dời toàn bộ về Hôm nay** hoặc **Dời sang Ngày mai** với 1 chạm duy nhất.

### 4. Quản lý Dự án & Danh sách Việc con (Projects & Subtasks)
* Phân loại công việc theo dự án với bảng màu nhận diện trực quan.
* Hỗ trợ danh sách việc con và cập nhật trạng thái hoàn thành.
* Thanh tiến độ phần trăm (Progress Bar) được tính từ trạng thái các việc con.

### 5. Lịch trình 7 Ngày Trực quan (Upcoming Week Strip & Agenda)
* Dải lịch tuần 7 ngày với huy hiệu đếm số lượng việc trên từng ngày.
* Lọc công việc theo ngày đã chọn và hỗ trợ điều hướng theo tuần.

### 6. Chuông Báo thức & Nhắc việc Chính xác (Notifee Exact Alarms)
* Đặt lịch thông báo cục bộ Android với cơ chế báo thức chính xác (Exact Alarm).
* Tự động đặt lịch reo chuông và rung thiết bị tại 3 mốc: trước 30 phút, trước 10 phút và đúng giờ hẹn.

### 7. Báo cáo Thống kê Năng suất (Productivity Analytics)
* Vòng tròn tiến độ hoàn thành mục tiêu trong ngày (Circular Goal Ring).
* Biểu đồ cột hiệu suất theo Tuần (7 ngày) và theo Tháng (4 tuần); mã nguồn kết hợp dữ liệu công việc với giá trị mẫu cho phần biểu đồ, nên README không coi mọi giá trị hiển thị là số liệu đo độc lập từ AsyncStorage.

### 8. Trợ lý ảo Đối thoại Thông minh (AI Assistant Chat)
* Giao diện hội thoại tự nhiên với cơ chế phân loại ý định (Intent Classification).
* Tra cứu tiến độ, phát hiện việc quá hạn, tạo việc tự động và tạo dự án mới từ chat.

---

## 🏗 Kiến trúc Hệ thống (System Architecture)

```
┌─────────────────────────────────────────────────────────────────┐
│               1. TẦNG GIAO DIỆN (PRESENTATION LAYER)            │
│  today.jsx     │  upcomming.jsx   │  statistic.jsx  │ AIChatModal │
│  EditTaskModal (AI phân rã)       │ QuickAddTaskModal (NLP)    │
└────────────────────────────────┬────────────────────────────────┘
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│             2. TẦNG QUẢN TRỊ TRẠNG THÁI (STATE CONTEXT)         │
│                     TaskContext / TaskProvider                  │
│       (Quản trị RAM State, React Hooks, UI Re-rendering)        │
└───────┬────────────────────────┬────────────────────────┬───────┘
        │                        │                        │
┌───────▼───────────────┐ ┌──────▼──────────────┐ ┌───────▼───────┐
│ 3. HYBRID AI ENGINE   │ │ 4. DỊCH VỤ CỤC BỘ   │ │ 5. NOTIFICATION│
│ Cloud qua backend proxy │ │ Smart NLP Parser    │ │ Notifee Trigger│
│ Local: Heuristic PDCA │ │ Date & Math Utils   │ │ Exact Trigger │
└───────┬───────────────┘ └──────┬──────────────┘ └───────┬───────┘
        │                        │                        │
┌───────▼────────────────────────▼────────────────────────▼───────┐
│              6. TẦNG LƯU TRỮ BỀN VỮNG (STORAGE LAYER)            │
│              AsyncStorage Key-Value JSON Storage               │
│              + Data Healing Engine (Tự phục hồi lỗi)            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧪 Kiểm thử có thể truy vết

Dự án có hai lớp kiểm tra mã nguồn. Tệp `__tests__/dateAndReschedule.test.js` là bộ Jest deterministic với **15 test đã chạy đạt**, còn `test_full_system.js` là **custom Node.js/Babel smoke harness** với **18 assertion**; không lớp nào được diễn giải thành kiểm thử UI, integration đầy đủ hoặc device.

Bộ Jest bao phủ các mẫu ngày/giờ tiếng Việt, trạng thái hôm nay/ngày mai/quá hạn và hàm thuần dời task quá hạn về hôm nay hoặc ngày mai. Các test này không đo hiệu năng và không thay thế kiểm thử trên thiết bị Android.

1. 5 assertion kiểm tra Babel transform của các mô-đun JavaScript/JSX.
2. 7 assertion kiểm tra nhận diện tác vụ đơn giản/phức tạp bằng `isComplexTask`.
3. 3 assertion kiểm tra bộ phân rã cục bộ, gồm hai mẫu miền và fallback bốn bước.
4. 1 assertion kiểm tra `decomposeTaskHybrid`; đường đi có thể dùng Gemini hoặc fallback tùy trạng thái dịch vụ.
5. 2 assertion kiểm tra intent quá hạn và intent lập kế hoạch của `aiChatEngine`.

Kết quả này không chứng minh FPS, RAM, thời gian phản hồi, độ ổn định của thông báo trong Doze Mode, khả năng tương thích nhiều thiết bị hoặc điểm SUS. Những nội dung đó cần kịch bản chạy, log và dữ liệu gốc riêng.

---

## 🚀 Hướng dẫn Cài đặt và Khởi chạy

### Yêu cầu Tiền đề (Prerequisites)
* **Node.js:** Phiên bản `>= 18.0.0`
* **NPM:** Phiên bản `>= 9.0.0`
* **JDK:** OpenJDK 17
* **Android Studio:** Android SDK Platform 34, Android Build-Tools 34.0.0

### Bước 1: Khởi tạo và Cài đặt Thư viện
```bash
# Di chuyển vào thư mục dự án
cd c:\Users\Sony\Desktop\todolist

# Cài đặt các gói phụ thuộc
npm install
```

### Bước 2: Chạy test deterministic và smoke harness
```bash
# Chạy 15 Jest test cho parser, trạng thái ngày, dời lịch, mốc nhắc và helper thống kê
npm test -- --runInBand

# Chạy smoke harness Node.js/Babel với 18 assertion
npm run test:harness
```

### Bước 3: Khởi chạy Ứng dụng trên Android
```bash
# Cửa sổ dòng lệnh 1: Khởi động Metro Bundler
npm start

# Cửa sổ dòng lệnh 2: Biên dịch và cài đặt lên máy ảo hoặc thiết bị thật
npm run android
```

### Bước 4: Đóng gói Bản phát hành Release APK
```bash
# Di chuyển vào thư mục android và build APK
cd android
gradlew assembleRelease
# File APK xuất xưởng tại: android/app/build/outputs/apk/release/app-release.apk
```

---

## 📁 Cấu trúc Thư mục Dự án

```
todolist/
├── android/                        # Dự án Android Native (Gradle, Keystore, Proguard)
├── components/                     # Các thành phần giao diện người dùng React Native
│   ├── AIChatModal.jsx             # Hộp thoại Trợ lý ảo AI & Lập kế hoạch
│   ├── EditTaskModal.jsx           # Chỉnh sửa việc & Nút AI phân rã mục tiêu
│   └── QuickAddTaskModal.jsx       # Modal thêm việc nhanh với bóc tách NLP
├── services/                       # Tầng xử lý nghiệp vụ và thuật toán
│   ├── geminiService.js            # Gọi backend proxy Gemini khi được cấu hình
│   ├── taskDecompositionEngine.js  # Bộ máy Hybrid AI (Gemini + On-Device PDCA)
│   ├── aiChatEngine.js             # Bộ máy xử lý hội thoại Trợ lý AI
│   ├── smartDateParser.js          # Thuật toán NLP bóc tách ngày giờ tiếng Việt
│   ├── storage.js                  # Tầng lưu trữ AsyncStorage & Data Healing
│   └── notification.js             # Quản lý chuông báo thức Notifee
├── context/                        # Quản trị trạng thái tập trung
│   └── TaskContext.jsx             # State Provider điều phối toàn bộ ứng dụng
├── screens/                        # Các màn hình chính
│   ├── today.jsx                   # Màn hình việc Hôm nay & Banner Overdue
│   ├── upcomming.jsx               # Màn hình Lịch trình tương lai
│   └── statistic.jsx               # Màn hình Duyệt & Thống kê
├── thesis_parts/                   # Mã nguồn biên soạn Bài tập lớn chuẩn hóa
│   ├── part0_front_matter.js       # Bìa, Mục lục, Danh mục Viết tắt, Hình, Bảng
│   ├── part1_introduction.js       # Lời mở đầu, Mục tiêu, Phạm vi nghiên cứu
│   ├── part2_chapter1.js           # Chương 1: Cơ sở lý thuyết & Công nghệ GenAI
│   ├── part3_chapter2.js           # Chương 2: Phân tích & Thiết kế hệ thống
│   ├── part4_chapter3.js           # Chương 3: Cài đặt và kiểm thử có thể truy vết
│   └── part5_conclusion_and_references.js # Kết luận & Tài liệu tham khảo
├── test_full_system.js             # Custom Node.js/Babel harness với 18 assertion
└── README.md                       # Tài liệu hướng dẫn dự án (File này)
```

---

## 🔐 Cấu hình cloud và bảo mật

Khóa Gemini không được lưu trong mã nguồn client. Khi triển khai cloud, ứng dụng cần gọi một backend proxy qua HTTPS; backend giữ secret, giới hạn request, xác thực dữ liệu đầu vào và trả về danh sách subtasks đã kiểm tra schema. Nếu proxy chưa được cấu hình hoặc không khả dụng, ứng dụng dùng bộ máy local fallback. Biến trong `.env.example` chỉ là placeholder cho môi trường server, không phải cơ chế bảo mật cho mobile bundle.

Trước khi phát hành, cần revoke/rotate khóa đã từng xuất hiện trong lịch sử hoặc bản build cũ tại Google AI Studio/Google Cloud. Repository không tự xác nhận thao tác thu hồi này đã hoàn tất.

## 📚 Hồ sơ Báo cáo Bài tập lớn Tốt nghiệp Đi kèm

1. **Bài tập lớn Hoàn chỉnh:**
   * [`BAI_TAP_LON_TODOLIST_HOAN_CHINH.docx`](./BAI_TAP_LON_TODOLIST_HOAN_CHINH.docx) — bản gốc được giữ nguyên.
   * [`BAI_TAP_LON_TODOLIST_HOAN_CHINH_updated.docx`](./BAI_TAP_LON_TODOLIST_HOAN_CHINH_updated.docx) — bản đã loại bỏ số liệu và kiểm thử chưa được xác minh.
   * [`BAI_TAP_LON_TODOLIST_HOAN_CHINH.md`](./BAI_TAP_LON_TODOLIST_HOAN_CHINH.md) — Markdown toàn văn.

Bản báo cáo không chứa số liệu SUS, benchmark, FPS/RAM hoặc log thiết bị vì repository chưa có dữ liệu gốc tương ứng. Các tài liệu Brooke và Bangor chỉ được giữ như tài liệu nền về SUS, không phải kết quả đánh giá của ứng dụng.

---

## 📄 Bản quyền và Giấy phép

Đồ án Bài tập lớn Tốt nghiệp được thực hiện phục vụ mục đích nghiên cứu học thuật và ứng dụng thực tiễn. Phát hành theo giấy phép **MIT License**.
