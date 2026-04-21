# BaoThuc — Smart Alarm App (iOS + Android)
## Skill File — Hướng dẫn đầy đủ xây dựng dự án

---

## 1. TỔNG QUAN DỰ ÁN

**Tên app:** BaoThuc  
**Platform:** iOS + Android (Flutter)  
**Tính năng chính:** Báo thức thông minh — người dùng PHẢI giải toán hoặc trả lời câu hỏi lịch sử Việt Nam (dạng ABCD) để tắt báo thức.  
**Design:** Dark theme "Nocturne Neon" — tím điện #6C63FF trên nền #0A0E1A  
**Stitch Project:** https://stitch.withgoogle.com/projects/7085963634007875988

---

## 2. TECH STACK

| Thành phần | Công nghệ |
|---|---|
| Framework | Flutter 3.x (Dart) |
| State Management | Riverpod (flutter_riverpod) |
| Local Database | Hive (hive + hive_flutter) |
| Alarm Scheduling | android_alarm_manager_plus (Android) + flutter_local_notifications |
| Audio | just_audio |
| Wake Lock | wakelock_plus |
| Fonts | google_fonts (Space Grotesk + Inter) |
| Navigation | go_router |
| Dependency Injection | Riverpod providers |

---

## 3. CẤU TRÚC THƯ MỤC

```
lib/
├── main.dart                    # Entry point, khởi tạo Hive, Riverpod
├── app.dart                     # MaterialApp + GoRouter setup
├── core/
│   ├── theme/
│   │   ├── app_colors.dart      # Tất cả màu sắc
│   │   ├── app_text_styles.dart # Typography styles
│   │   └── app_theme.dart       # ThemeData dark/light
│   ├── constants/
│   │   └── app_constants.dart   # Hằng số toàn app
│   └── utils/
│       ├── math_generator.dart  # Sinh câu hỏi toán ngẫu nhiên
│       └── extensions.dart      # Dart extensions
├── data/
│   ├── models/
│   │   ├── alarm_model.dart     # Alarm HiveObject
│   │   └── question_model.dart  # Question model
│   ├── repositories/
│   │   ├── alarm_repository.dart
│   │   └── question_repository.dart
│   └── local/
│       └── hive_service.dart    # Khởi tạo và mở Hive boxes
├── features/
│   ├── home/
│   │   ├── home_screen.dart
│   │   ├── home_provider.dart
│   │   └── widgets/
│   │       ├── clock_widget.dart
│   │       └── alarm_card.dart
│   ├── alarm_edit/
│   │   ├── alarm_edit_screen.dart
│   │   ├── alarm_edit_provider.dart
│   │   └── widgets/
│   │       ├── time_picker_widget.dart
│   │       ├── day_selector_widget.dart
│   │       └── question_type_selector.dart
│   ├── alarm_ring/
│   │   ├── alarm_ring_screen.dart  # QUAN TRỌNG NHẤT
│   │   ├── alarm_ring_provider.dart
│   │   └── widgets/
│   │       ├── question_card.dart
│   │       ├── abcd_buttons.dart
│   │       └── countdown_bar.dart
│   └── settings/
│       ├── settings_screen.dart
│       └── settings_provider.dart
├── shared/
│   └── widgets/
│       ├── gradient_button.dart
│       └── glass_card.dart
assets/
├── sounds/
│   ├── alarm_default.mp3
│   ├── alarm_gentle.mp3
│   └── alarm_urgent.mp3
└── data/
    └── questions_history_vn.json
```

---

## 4. DESIGN SYSTEM

### 4.1 Màu sắc — `app_colors.dart`

```dart
class AppColors {
  // Backgrounds
  static const bgDeep         = Color(0xFF0A0E1A);
  static const bgCard         = Color(0xFF141929);
  static const bgElevated     = Color(0xFF1E2538);
  static const bgSurface      = Color(0xFF1B1F2C);

  // Accents
  static const primary        = Color(0xFF6C63FF);
  static const primaryLight   = Color(0xFFC4C0FF);
  static const primaryContainer = Color(0xFF8781FF);
  static const success        = Color(0xFF43E97B);
  static const danger         = Color(0xFFFF6584);
  static const warning        = Color(0xFFF7971E);

  // Text
  static const textPrimary    = Color(0xFFDFE2F3);
  static const textSecondary  = Color(0xFF8892B0);
  static const textMuted      = Color(0xFF4A5568);

  // Borders
  static const border         = Color(0x336C63FF);
  static const borderSubtle   = Color(0x1A464555);
}
```

### 4.2 Typography — `app_text_styles.dart`

```dart
import 'package:google_fonts/google_fonts.dart';

class AppTextStyles {
  // Đồng hồ — Space Grotesk Bold
  static TextStyle clock = GoogleFonts.spaceGrotesk(
    fontSize: 80, fontWeight: FontWeight.w700,
    color: AppColors.textPrimary,
    shadows: [Shadow(color: AppColors.primary.withOpacity(0.6), blurRadius: 20)],
  );

  // Câu hỏi
  static TextStyle question = GoogleFonts.inter(
    fontSize: 20, fontWeight: FontWeight.w600,
    color: AppColors.textPrimary, height: 1.5,
  );

  // Đáp án ABCD
  static TextStyle answer = GoogleFonts.inter(
    fontSize: 17, fontWeight: FontWeight.w500,
    color: AppColors.textPrimary,
  );

  // Heading màn hình
  static TextStyle heading = GoogleFonts.inter(
    fontSize: 24, fontWeight: FontWeight.w700,
    color: AppColors.textPrimary,
  );

  // Label phụ
  static TextStyle label = GoogleFonts.inter(
    fontSize: 13, fontWeight: FontWeight.w400,
    color: AppColors.textSecondary,
  );
}
```

---

## 5. DATA MODELS

### 5.1 Alarm Model — `alarm_model.dart`

```dart
import 'package:hive/hive.dart';

part 'alarm_model.g.dart';

@HiveType(typeId: 0)
class AlarmModel extends HiveObject {
  @HiveField(0) String id;
  @HiveField(1) int hour;
  @HiveField(2) int minute;
  @HiveField(3) List<bool> repeatDays; // [Mon,Tue,Wed,Thu,Fri,Sat,Sun]
  @HiveField(4) String questionType;   // 'math' | 'history' | 'random'
  @HiveField(5) String difficulty;     // 'easy' | 'medium' | 'hard'
  @HiveField(6) bool isEnabled;
  @HiveField(7) String label;
  @HiveField(8) String soundPath;

  AlarmModel({
    required this.id,
    required this.hour,
    required this.minute,
    required this.repeatDays,
    required this.questionType,
    required this.difficulty,
    this.isEnabled = true,
    this.label = '',
    this.soundPath = 'alarm_default',
  });

  String get timeString =>
    '${hour.toString().padLeft(2, '0')}:${minute.toString().padLeft(2, '0')}';
}
```

### 5.2 Question Model — `question_model.dart`

```dart
class QuestionModel {
  final String id;
  final String question;
  final List<String> options;   // [A, B, C, D]
  final int correctIndex;       // 0=A, 1=B, 2=C, 3=D
  final String type;            // 'math' | 'history'
  final String difficulty;

  const QuestionModel({
    required this.id,
    required this.question,
    required this.options,
    required this.correctIndex,
    required this.type,
    required this.difficulty,
  });

  factory QuestionModel.fromJson(Map<String, dynamic> json) => QuestionModel(
    id: json['id'],
    question: json['question'],
    options: List<String>.from(json['options']),
    correctIndex: json['correctIndex'],
    type: json['type'],
    difficulty: json['difficulty'],
  );
}
```

---

## 6. CORE LOGIC

### 6.1 Math Generator — `math_generator.dart`

```dart
import 'dart:math';

class MathGenerator {
  static final _rand = Random();

  static QuestionModel generate({String difficulty = 'easy'}) {
    late int a, b, answer;
    late String expr;
    late String op;

    switch (difficulty) {
      case 'easy':
        op = ['+', '-'][_rand.nextInt(2)];
        a = _rand.nextInt(50) + 1;
        b = _rand.nextInt(50) + 1;
        break;
      case 'medium':
        op = ['×', '+', '-'][_rand.nextInt(3)];
        a = _rand.nextInt(20) + 2;
        b = _rand.nextInt(20) + 2;
        break;
      case 'hard':
        op = ['×', '÷'][_rand.nextInt(2)];
        a = _rand.nextInt(15) + 2;
        b = _rand.nextInt(10) + 2;
        if (op == '÷') { a = a * b; } // đảm bảo chia hết
        break;
    }

    switch (op) {
      case '+': answer = a + b; break;
      case '-':
        if (a < b) { final t = a; a = b; b = t; }
        answer = a - b;
        break;
      case '×': answer = a * b; break;
      case '÷': answer = a ~/ b; break;
      default:  answer = a + b;
    }

    expr = '$a $op $b = ?';

    // Sinh 3 đáp án sai gần đúng
    final wrongAnswers = <int>{};
    while (wrongAnswers.length < 3) {
      int wrong = answer + (_rand.nextInt(21) - 10);
      if (wrong != answer && wrong > 0) wrongAnswers.add(wrong);
    }

    final options = ([answer] + wrongAnswers.toList())..shuffle();
    final correctIndex = options.indexOf(answer);

    return QuestionModel(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      question: expr,
      options: options.map((e) => e.toString()).toList(),
      correctIndex: correctIndex,
      type: 'math',
      difficulty: difficulty,
    );
  }
}
```

### 6.2 Question Repository — `question_repository.dart`

```dart
class QuestionRepository {
  List<QuestionModel> _historyQuestions = [];

  Future<void> loadHistoryQuestions() async {
    final String raw = await rootBundle.loadString('assets/data/questions_history_vn.json');
    final List data = jsonDecode(raw);
    _historyQuestions = data.map((e) => QuestionModel.fromJson(e)).toList();
  }

  QuestionModel getQuestion({
    required String type,
    required String difficulty,
  }) {
    if (type == 'math') {
      return MathGenerator.generate(difficulty: difficulty);
    }

    final filtered = _historyQuestions
        .where((q) => q.difficulty == difficulty)
        .toList()
      ..shuffle();

    if (filtered.isEmpty) return MathGenerator.generate(difficulty: difficulty);
    return filtered.first;
  }
}
```

---

## 7. SCREENS CHI TIẾT

### 7.1 Home Screen — `home_screen.dart`

**Widgets cần build:**
- `ClockWidget`: StreamBuilder cập nhật giờ mỗi giây
- `AlarmCard`: Hiển thị giờ, ngày, loại câu hỏi, toggle bật/tắt
- FAB "+" thêm báo thức mới

**Logic:**
- Đọc danh sách alarm từ Hive Box
- Toggle alarm → update isEnabled → reschedule hoặc cancel notification
- Swipe to delete alarm card

---

### 7.2 Alarm Edit Screen — `alarm_edit_screen.dart`

**Widgets cần build:**
- `TimePickerWidget`: Custom drum-scroll picker (Hour + Minute)
- `DaySelectorWidget`: 7 pill buttons T2–CN
- `QuestionTypeSelector`: 3 card options (Toán / Lịch sử / Ngẫu nhiên)
- `DifficultySelector`: 3 pills (Dễ / Vừa / Khó)
- TextField label
- GradientButton "Lưu báo thức"

**Logic khi lưu:**
1. Validate thời gian
2. Lưu AlarmModel vào Hive
3. Schedule notification với `flutter_local_notifications`
4. Navigate back về Home

---

### 7.3 Alarm Ring Screen — `alarm_ring_screen.dart` ⚠️ QUAN TRỌNG NHẤT

**Yêu cầu đặc biệt:**
- Phải hiển thị kể cả khi màn hình khóa (FullScreenIntent Android)
- Giữ màn hình sáng (wakelock_plus)
- Phát âm thanh vòng lặp (just_audio)
- KHÔNG có nút tắt, KHÔNG có snooze

**Widgets:**
- Nền nhấp nháy đỏ/cam (AnimationController pulse)
- Giờ báo thức to
- `QuestionCard`: Glass card chứa câu hỏi
- `AbcdButtons`: 4 button 2×2 grid

**State machine:**
```
RINGING → QUESTION_SHOWN → [WRONG: shake + new question] → [CORRECT: SUCCESS]
```

**Countdown logic:**
- 30 giây mỗi câu
- Hết giờ → gen câu mới, reset countdown
- Trả lời sai → flash đỏ, shake, giữ câu (hoặc gen câu mới tùy setting)
- Trả lời đúng → dừng audio, release wakelock, navigate Success

---

### 7.4 Shared Widgets

#### GlassCard — `glass_card.dart`
```dart
class GlassCard extends StatelessWidget {
  final Widget child;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(24),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            color: AppColors.bgCard.withOpacity(0.85),
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: AppColors.border, width: 1),
          ),
          child: child,
        ),
      ),
    );
  }
}
```

#### GradientButton — `gradient_button.dart`
```dart
class GradientButton extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        height: 56,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(16),
          gradient: const LinearGradient(
            colors: [Color(0xFF8781FF), Color(0xFFC4C0FF)],
            begin: Alignment.centerLeft,
            end: Alignment.centerRight,
          ),
          boxShadow: [
            BoxShadow(
              color: AppColors.primary.withOpacity(0.4),
              blurRadius: 20, offset: Offset(0, 8),
            ),
          ],
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (icon != null) Icon(icon, color: Colors.white),
            if (icon != null) SizedBox(width: 8),
            Text(label, style: GoogleFonts.inter(
              fontSize: 16, fontWeight: FontWeight.w600,
              color: Colors.white,
            )),
          ],
        ),
      ),
    );
  }
}
```

---

## 8. ANDROID NATIVE SETUP (Wake Alarm)

### 8.1 AndroidManifest.xml — thêm permissions

```xml
<!-- Permissions cần thiết -->
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
<uses-permission android:name="android.permission.WAKE_LOCK"/>
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.USE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>

<!-- Activity cần thêm intent-filter cho alarm -->
<activity
  android:name=".MainActivity"
  android:showWhenLocked="true"
  android:turnScreenOn="true"
  android:exported="true">
  <intent-filter>
    <action android:name="ALARM_RING" />
  </intent-filter>
</activity>
```

### 8.2 Notification Channel (Android)

```dart
// Tạo channel "alarm" với priority max
const AndroidNotificationChannel channel = AndroidNotificationChannel(
  'alarm_channel',
  'Báo thức BaoThuc',
  importance: Importance.max,
  playSound: true,
  enableVibration: true,
  showBadge: true,
);
```

---

## 9. IOS SETUP

### 9.1 Info.plist — thêm các keys

```xml
<key>UIBackgroundModes</key>
<array>
  <string>audio</string>
  <string>fetch</string>
</array>
<key>NSUserNotificationUsageDescription</key>
<string>BaoThuc cần gửi thông báo để báo thức bạn</string>
```

### 9.2 AppDelegate.swift

```swift
// Đảm bảo FlutterLocalNotificationsPlugin được đăng ký
GeneratedPluginRegistrant.register(with: self)
```

---

## 10. PUBSPEC.YAML

```yaml
name: baothuc
description: Smart alarm app - solve quiz to dismiss

dependencies:
  flutter:
    sdk: flutter
  flutter_riverpod: ^2.4.0
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  flutter_local_notifications: ^16.3.0
  android_alarm_manager_plus: ^3.0.3
  just_audio: ^0.9.36
  wakelock_plus: ^1.1.4
  google_fonts: ^6.1.0
  go_router: ^12.1.3
  uuid: ^4.2.1

dev_dependencies:
  flutter_test:
    sdk: flutter
  hive_generator: ^2.0.1
  build_runner: ^2.4.7
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/sounds/
    - assets/data/
  fonts:
    - family: SpaceGrotesk
      fonts:
        - asset: assets/fonts/SpaceGrotesk-Bold.ttf
          weight: 700
```

---

## 11. NGÂN HÀNG CÂU HỎI LỊCH SỬ VN

File: `assets/data/questions_history_vn.json`

**Cấu trúc JSON:**
```json
[
  {
    "id": "hist_001",
    "question": "Chiến thắng Điện Biên Phủ diễn ra vào năm nào?",
    "options": ["1953", "1954", "1955", "1956"],
    "correctIndex": 1,
    "type": "history",
    "difficulty": "easy"
  },
  {
    "id": "hist_002",
    "question": "Hồ Chí Minh đọc Tuyên ngôn Độc lập tại đâu?",
    "options": ["Hà Nội", "Huế", "Sài Gòn", "Hải Phòng"],
    "correctIndex": 0,
    "type": "history",
    "difficulty": "easy"
  },
  {
    "id": "hist_003",
    "question": "Nước Việt Nam Dân chủ Cộng hòa được thành lập vào ngày nào?",
    "options": ["2/9/1945", "30/4/1975", "19/8/1945", "1/1/1946"],
    "correctIndex": 0,
    "type": "history",
    "difficulty": "easy"
  },
  {
    "id": "hist_004",
    "question": "Trận Bạch Đằng năm 938 do ai chỉ huy?",
    "options": ["Lý Thường Kiệt", "Ngô Quyền", "Trần Hưng Đạo", "Đinh Bộ Lĩnh"],
    "correctIndex": 1,
    "type": "history",
    "difficulty": "easy"
  },
  {
    "id": "hist_005",
    "question": "Kinh đô Thăng Long được lập vào năm nào?",
    "options": ["968", "1010", "1054", "1076"],
    "correctIndex": 1,
    "type": "history",
    "difficulty": "medium"
  },
  {
    "id": "hist_006",
    "question": "Chiến dịch Hồ Chí Minh kết thúc vào ngày nào?",
    "options": ["30/4/1975", "29/4/1975", "1/5/1975", "2/9/1975"],
    "correctIndex": 0,
    "type": "history",
    "difficulty": "easy"
  },
  {
    "id": "hist_007",
    "question": "Ai là người lãnh đạo cuộc khởi nghĩa Hai Bà Trưng?",
    "options": ["Trưng Trắc và Trưng Nhị", "Bà Triệu", "Lý Bí", "Ngô Quyền"],
    "correctIndex": 0,
    "type": "history",
    "difficulty": "easy"
  },
  {
    "id": "hist_008",
    "question": "Triều đại phong kiến nào tồn tại lâu nhất trong lịch sử Việt Nam?",
    "options": ["Nhà Lý", "Nhà Trần", "Nhà Lê", "Nhà Nguyễn"],
    "correctIndex": 2,
    "type": "history",
    "difficulty": "medium"
  },
  {
    "id": "hist_009",
    "question": "Hiệp định Giơnevơ được ký kết vào năm nào?",
    "options": ["1952", "1953", "1954", "1955"],
    "correctIndex": 2,
    "type": "history",
    "difficulty": "medium"
  },
  {
    "id": "hist_010",
    "question": "Ai là vị vua đầu tiên của triều đại nhà Nguyễn?",
    "options": ["Gia Long", "Minh Mạng", "Thiệu Trị", "Tự Đức"],
    "correctIndex": 0,
    "type": "history",
    "difficulty": "medium"
  }
]
```

> Cần bổ sung thêm tối thiểu **100 câu** trước khi release. Phân bổ: 40 dễ, 40 vừa, 20 khó.

---

## 12. NAVIGATION (GoRouter)

```dart
final router = GoRouter(routes: [
  GoRoute(path: '/',         builder: (_, __) => HomeScreen()),
  GoRoute(path: '/add',      builder: (_, state) => AlarmEditScreen(alarm: state.extra as AlarmModel?)),
  GoRoute(path: '/ring',     builder: (_, state) => AlarmRingScreen(alarmId: state.extra as String)),
  GoRoute(path: '/settings', builder: (_, __) => SettingsScreen()),
  GoRoute(path: '/success',  builder: (_, __) => SuccessScreen()),
]);
```

---

## 13. KHỞI ĐỘNG DỰ ÁN

```bash
# 1. Tạo Flutter project
flutter create baothuc --org com.yourname
cd baothuc

# 2. Thêm dependencies vào pubspec.yaml (xem mục 10)
flutter pub get

# 3. Sinh Hive adapters
flutter pub run build_runner build

# 4. Chạy thử
flutter run

# 5. Build release iOS
flutter build ios --release

# 6. Build release Android
flutter build apk --release
# hoặc
flutter build appbundle --release
```

---

## 14. ROADMAP PHÁT TRIỂN

| Phase | Nội dung | Ưu tiên |
|---|---|---|
| **P1** | Setup project + Theme + Navigation + Home screen | 🔴 Critical |
| **P2** | Add/Edit Alarm + Time Picker + Hive storage | 🔴 Critical |
| **P3** | Alarm scheduling (Android + iOS) + Wake lock | 🔴 Critical |
| **P4** | Ringing screen + Quiz engine + ABCD buttons | 🔴 Critical |
| **P5** | Math generator + History questions JSON | 🟡 High |
| **P6** | Countdown timer + Wrong/Correct animations | 🟡 High |
| **P7** | Settings screen + Sound picker | 🟢 Medium |
| **P8** | Polish, animations, test thật iOS + Android | 🟢 Medium |
| **P9** | App icon, splash screen, store listing | 🔵 Low |

---

## 15. TESTING

### Unit Tests
- `MathGenerator.generate()`: kiểm tra kết quả đúng, options không lặp
- `AlarmRepository`: CRUD đúng
- `QuestionRepository.getQuestion()`: trả về đúng type và difficulty

### Widget Tests
- `AbcdButtons`: tap đúng/sai → đúng callback
- `CountdownBar`: animate đúng

### Integration Tests (thiết bị thật)
- Đặt báo thức 1 phút sau → kiểm tra hiển thị màn hình ring khi khóa máy
- Trả lời đúng → báo thức tắt, âm thanh dừng
- Trả lời sai → shake, câu hỏi tiếp tục

---

## 16. LƯU Ý QUAN TRỌNG

> ⚠️ **Android**: Từ Android 12+, cần xin quyền `SCHEDULE_EXACT_ALARM` runtime.

> ⚠️ **iOS**: Không thể wake màn hình từ background như Android. Phải dùng Local Notification + user tap để mở alarm screen.

> ⚠️ **Audio loop**: Cần xử lý `just_audio` trong Foreground Service (Android) để nhạc không bị dừng khi app ở background.

> 💡 **UX**: Câu hỏi phải đủ khó để tỉnh ngủ nhưng không quá khó gây frustration. Mặc định "Dễ" là phù hợp nhất.
