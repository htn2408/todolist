const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

async function runComprehensiveTests() {
  console.log('========================================================');
  console.log('   BẮT ĐẦU KIỂM THỬ TOÀN DIỆN HỆ THỐNG SMART TODOLIST   ');
  console.log('========================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, name, details = '') {
    total++;
    if (condition) {
      console.log(`[PASS] [${total}] ${name}`);
      if (details) console.log(`       -> ${details}`);
      passed++;
    } else {
      console.error(`[FAIL] [${total}] ${name}`);
      if (details) console.error(`       -> ${details}`);
    }
  }

  // ----------------------------------------------------
  // TEST SUITE 1: KIỂM THỬ CÚ PHÁP VÀ BIÊN DỊCH BABEL REACT NATIVE
  // ----------------------------------------------------
  console.log('--- TEST SUITE 1: BIÊN DỊCH VÀ CÚ PHÁP REACT NATIVE ---');
  const filesToVerify = [
    'services/geminiService.js',
    'services/taskDecompositionEngine.js',
    'services/aiChatEngine.js',
    'components/EditTaskModal.jsx',
    'components/AIChatModal.jsx',
  ];

  for (const f of filesToVerify) {
    try {
      const code = fs.readFileSync(path.join(__dirname, f), 'utf8');
      babel.transformSync(code, {
        presets: ['module:@react-native/babel-preset'],
        filename: f,
      });
      assert(true, `Biên dịch Babel hợp lệ: ${f}`);
    } catch (err) {
      assert(false, `Biên dịch Babel lỗi: ${f}`, err.message);
    }
  }

  // ----------------------------------------------------
  // TEST SUITE 2: THUẬT TOÁN PHÂN LOẠI MỤC TIÊU isComplexTask
  // ----------------------------------------------------
  console.log('\n--- TEST SUITE 2: THUẬT TOÁN NHẬN DIỆN isComplexTask ---');
  // Load ES module code through dynamic import or evaluation
  const taskDecompCode = fs.readFileSync(path.join(__dirname, 'services/taskDecompositionEngine.js'), 'utf8');
  
  // Transform to CJS for Node execution
  const transformedDecomp = babel.transformSync(taskDecompCode, {
    presets: ['module:@react-native/babel-preset'],
    filename: 'taskDecompositionEngine.js',
  }).code;

  const mDecomp = { exports: {} };
  const fnDecomp = new Function('module', 'exports', 'require', transformedDecomp);
  
  // Provide mock for aiChatEngine and geminiService
  const mockRequire = (id) => {
    if (id === './aiChatEngine.js') {
      return {
        removeVietnameseTones: (str) => {
          return (str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .toLowerCase();
        },
      };
    }
    if (id === './geminiService.js') {
      const geminiCode = fs.readFileSync(path.join(__dirname, 'services/geminiService.js'), 'utf8');
      const transformedGemini = babel.transformSync(geminiCode, {
        presets: ['module:@react-native/babel-preset'],
        filename: 'geminiService.js',
      }).code;
      const mGemini = { exports: {} };
      new Function('module', 'exports', 'require', transformedGemini)(mGemini, mGemini.exports, require);
      return mGemini.exports;
    }
    if (id === './smartDateParser.js' || id === './smartDateParser') {
      const code = fs.readFileSync(path.join(__dirname, 'services/smartDateParser.js'), 'utf8');
      const transformed = babel.transformSync(code, {
        presets: ['module:@react-native/babel-preset'],
        filename: 'smartDateParser.js',
      }).code;
      const m = { exports: {} };
      new Function('module', 'exports', 'require', transformed)(m, m.exports, mockRequire);
      return m.exports;
    }
    if (id === './taskDateUtils.js' || id === './taskDateUtils') {
      const code = fs.readFileSync(path.join(__dirname, 'services/taskDateUtils.js'), 'utf8');
      const transformed = babel.transformSync(code, {
        presets: ['module:@react-native/babel-preset'],
        filename: 'taskDateUtils.js',
      }).code;
      const m = { exports: {} };
      new Function('module', 'exports', 'require', transformed)(m, m.exports, mockRequire);
      return m.exports;
    }
    if (id === './taskDecompositionEngine.js' || id === './taskDecompositionEngine') {
      return mDecomp.exports;
    }
    return require(id);
  };

  fnDecomp(mDecomp, mDecomp.exports, mockRequire);
  const { decomposeTask, isComplexTask, decomposeTaskHybrid } = mDecomp.exports;

  // Case 1: Simple tasks should return false
  assert(!isComplexTask('Rửa bát'), 'Việc đơn giản ("Rửa bát") -> isComplexTask = false');
  assert(!isComplexTask('Mua bánh mì'), 'Việc đơn giản ("Mua bánh mì") -> isComplexTask = false');
  assert(!isComplexTask('Đổ rác'), 'Việc đơn giản ("Đổ rác") -> isComplexTask = false');

  // Case 2: Complex tasks with domain keywords
  assert(isComplexTask('Làm bài tập lớn môn học'), 'Mục tiêu BTL -> isComplexTask = true');
  assert(isComplexTask('Ôn thi cuối kỳ Giải tích'), 'Mục tiêu Ôn thi -> isComplexTask = true');
  assert(isComplexTask('Chuẩn bị chuyến đi du lịch Đà Lạt'), 'Mục tiêu Du lịch -> isComplexTask = true');
  assert(isComplexTask('Luyện thi chứng chỉ tiếng Anh IELTS 6.5'), 'Mục tiêu Tiếng Anh -> isComplexTask = true');

  // ----------------------------------------------------
  // TEST SUITE 3: BỘ MÁY QUY TẮC CỤC BỘ (LOCAL ENGINE 10 MIỀN + PDCA)
  // ----------------------------------------------------
  console.log('\n--- TEST SUITE 3: BỘ QUY TẮC CỤC BỘ LOCAL ENGINE (OFFLINE) ---');
  const btlRes = decomposeTask('Hoàn thành bài tập lớn React Native');
  assert(
    btlRes.canDecompose && btlRes.subtasks.length >= 5,
    'Khớp mẫu miền Bài tập lớn',
    `Sinh ${btlRes.subtasks.length} subtasks: "${btlRes.subtasks[0]}"`
  );

  const onThiRes = decomposeTask('Ôn thi môn Lập trình Di động');
  assert(
    onThiRes.canDecompose && onThiRes.subtasks.length >= 5,
    'Khớp mẫu miền Ôn thi',
    `Sinh ${onThiRes.subtasks.length} subtasks: "${onThiRes.subtasks[0]}"`
  );

  const fallbackRes = decomposeTask('Xây dựng hồ bơi gia đình');
  assert(
    fallbackRes.canDecompose && fallbackRes.subtasks.length === 4,
    'Khớp khung 4 bước PDCA fallback cho mục tiêu tùy ý',
    `Sinh 4 bước PDCA: "${fallbackRes.subtasks[0]}"`
  );

  // ----------------------------------------------------
  // TEST SUITE 4: HYBRID DECOMPOSITION (PROXY-DEPENDENT / LOCAL FALLBACK)
  // ----------------------------------------------------
  console.log('\n--- TEST SUITE 4: KIỂM TRA HYBRID (PROXY HOẶC LOCAL FALLBACK) ---');
  console.log('Đường cloud chỉ được dùng khi backend proxy đã cấu hình; mặc định kiểm tra local fallback.');
  
  const testGoal = 'Chuẩn bị phỏng vấn xin việc vị trí React Native Developer';
  const startTime = Date.now();
  
  try {
    const hybridRes = await decomposeTaskHybrid(testGoal, 'Cần chuẩn bị kiến thức kỹ thuật và phong thái');
    const latency = Date.now() - startTime;
    
    assert(
      hybridRes.canDecompose && hybridRes.subtasks.length >= 4,
      `Phân rã thành công: "${testGoal}"`,
      `Nguồn: ${hybridRes.source} | Số bước: ${hybridRes.subtasks.length} | Thời gian: ${latency}ms`
    );

    console.log('\n--- CÁC BƯỚC CON DO AI TẠO RA ---');
    hybridRes.subtasks.forEach((step, idx) => {
      console.log(`  [${idx + 1}] ${step}`);
    });
    console.log('--------------------------------\n');
  } catch (err) {
    assert(false, 'Lỗi khi gọi decomposeTaskHybrid', err.message);
  }

  // ----------------------------------------------------
  // TEST SUITE 5: KIỂM THỬ TRỢ LÝ AI CHAT ENGINE
  // ----------------------------------------------------
  console.log('--- TEST SUITE 5: KIỂM THỬ TRỢ LÝ AI CHAT ENGINE ---');
  const chatEngineCode = fs.readFileSync(path.join(__dirname, 'services/aiChatEngine.js'), 'utf8');
  const transformedChat = babel.transformSync(chatEngineCode, {
    presets: ['module:@react-native/babel-preset'],
    filename: 'aiChatEngine.js',
  }).code;
  const mChat = { exports: {} };
  new Function('module', 'exports', 'require', transformedChat)(mChat, mChat.exports, mockRequire);
  const { processAIChatMessage } = mChat.exports;

  const mockTasks = [
    { id: '1', title: 'Task quá hạn 1', date: { dayNum: 1, month: 10, year: 2026 }, completed: false },
    { id: '2', title: 'Task quá hạn 2', date: { dayNum: 2, month: 10, year: 2026 }, completed: false },
    { id: '3', title: 'Task tương lai', date: { dayNum: 25, month: 11, year: 2026 }, completed: false },
  ];

  const overdueRes = processAIChatMessage('Tôi có việc gì quá hạn không?', mockTasks);
  assert(
    overdueRes.tasksToShow && overdueRes.tasksToShow.length === 2 && overdueRes.actionButton,
    'AI nhận diện ý định tra cứu việc quá hạn & kích hoạt nút dời lịch',
    `Tìm thấy ${overdueRes.tasksToShow.length} việc quá hạn | Nút hành động: "${overdueRes.actionButton.text}"`
  );

  const planRes = processAIChatMessage('Lập kế hoạch làm bài tập lớn', mockTasks);
  assert(
    planRes.replyText && planRes.actionButton && planRes.actionButton.actionType === 'CREATE_PROJECT_PLAN',
    'AI nhận diện ý định lập kế hoạch mục tiêu (Planning Intent)',
    `Phản hồi: "${planRes.replyText.slice(0, 50)}..." | Hành động: "${planRes.actionButton.text}"`
  );

  console.log('\n========================================================');
  console.log(`   KẾT QUẢ KIỂM THỬ: ${passed}/${total} ASSERTION ĐẠT   `);
  console.log('========================================================\n');
  if (passed !== total) process.exitCode = 1;
}

runComprehensiveTests().catch(err => {
  console.error('Lỗi khi chạy kiểm thử:', err);
  process.exit(1);
});
