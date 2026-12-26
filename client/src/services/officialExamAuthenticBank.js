/**
 * officialExamAuthenticBank.js — 100% Pure-English Official Public-Sample-Modeled Exam Bank
 *
 * Strictly aligned with publicly documented official blueprints & sample formats from:
 *  - IELTS.org (Academic & GT: Listening Parts 1–4, Reading TFNG/YNNG/Headings/Summary)
 *  - ETS.org (TOEIC L&R 7-Part: Part 1 Photo, Part 2 Q–R 3-opt, Part 3–4 Workplace, Part 5–7 Docs)
 *  - MOET / ULIS VSTEP.3-5 (B1–C1: Listening Parts 1–3, Reading 4-Passage Comprehension)
 *
 * Every item below is ORIGINAL (no copyrighted commercial past papers copied verbatim),
 * pure authentic English inside prompts/options/transcripts, with detailed Vietnamese explanations.
 * Zero DOM dependencies & zero heavy dictionary imports (~18 KB raw).
 */

export const OFFICIAL_TOEIC_PART2_ITEMS = [
  {
    q: 'When will the quarterly budget spreadsheet be finalized?',
    opts: ['By four o’clock this afternoon.', 'Yes, it was an informative meeting.', 'In the storage cabinet downstairs.'],
    c: 0,
    exp: 'Câu hỏi **When** hỏi mốc thời gian → đáp án A (*By four o’clock this afternoon*). B bẫy Yes/No, C trả lời nơi chốn.'
  },
  {
    q: 'Where did Ms. Sato leave the signed vendor agreement?',
    opts: ['Next Tuesday morning.', 'On the conference room credenza.', 'No, I already mailed the invoice.'],
    c: 1,
    exp: 'Câu hỏi **Where** hỏi vị trí → đáp án B (*On the conference room credenza*).'
  },
  {
    q: 'Who is leading the onboarding session for the new engineers?',
    opts: ['In Training Room B.', 'David Morales from Human Resources.', 'About ninety minutes altogether.'],
    c: 1,
    exp: 'Câu hỏi **Who** hỏi người phụ trách → đáp án B (*David Morales from Human Resources*).'
  },
  {
    q: 'Why was the morning shipment from Rotterdam delayed?',
    opts: ['Due to dense fog at the harbor.', 'No, I prefer express courier.', 'Twenty-four crates in total.'],
    c: 0,
    exp: 'Câu hỏi **Why** hỏi nguyên nhân → đáp án A (*Due to dense fog at the harbor*).'
  },
  {
    q: 'Would you like to review the updated client slides before lunch?',
    opts: ['Yes, I can spare twenty minutes now.', 'They flew in from Singapore.', 'A revised floor plan.'],
    c: 0,
    exp: 'Lời mời lịch sự **Would you like...?** → đáp án A nhận lời tự nhiên.'
  },
  {
    q: 'How often are the warehouse cooling units calibrated?',
    opts: ['About twelve degrees Celsius.', 'Every six months by a certified vendor.', 'Yes, the sensor was replaced.'],
    c: 1,
    exp: 'Câu hỏi **How often** hỏi tần suất → đáp án B (*Every six months*).'
  },
  {
    q: 'Didn’t the IT team back up the accounting server last night?',
    opts: ['No, the update is scheduled for tonight.', 'At the corner reception desk.', 'It cost four hundred dollars.'],
    c: 0,
    exp: 'Câu hỏi phủ định xác nhận **Didn’t...?** → đáp án A sửa lại lịch (*scheduled for tonight*).'
  },
  {
    q: 'Should we book a single conference hall or two smaller breakout rooms?',
    opts: ['I attended the seminar last year.', 'Two smaller rooms would encourage discussion.', 'No, registration closed yesterday.'],
    c: 1,
    exp: 'Câu hỏi lựa chọn **A or B** không trả lời Yes/No → đáp án B chọn *Two smaller rooms* kèm lý do.'
  },
  {
    q: 'How long does it take to walk from the terminal to Gate 18?',
    opts: ['Roughly eight minutes at a brisk pace.', 'Flight 402 leaves from Gate 18.', 'Yes, please check my suitcase.'],
    c: 0,
    exp: 'Câu hỏi **How long** hỏi khoảng thời gian → đáp án A (*Roughly eight minutes*).'
  },
  {
    q: 'Could you forward me the supplier’s revised quotation?',
    opts: ['I’m meeting them next Thursday.', 'Sure, I’ll send it right after this call.', 'At the bottom of page four.'],
    c: 1,
    exp: 'Yêu cầu nhờ vả **Could you...?** → đáp án B nhận lời ngay (*Sure, I’ll send it...*).'
  },
  {
    q: 'Has Mr. Patel confirmed his hotel reservation for the Berlin summit?',
    opts: ['I haven’t seen his email yet.', 'Three nights near the central station.', 'Yes, the keynote starts at nine.'],
    c: 0,
    exp: 'Trong TOEIC Part 2 mới, câu trả lời gián tiếp *"I haven’t seen his email yet"* là đáp án chuẩn xác.'
  },
  {
    q: 'Which printer is connected to the second-floor network?',
    opts: ['Let’s print fifty double-sided copies.', 'The laser model beside the supply closet.', 'Yes, it needs more black toner.'],
    c: 1,
    exp: 'Câu hỏi **Which** chọn thiết bị cụ thể → đáp án B (*The laser model beside the supply closet*).'
  },
  {
    q: 'You’ve already sent the reminder to the conference speakers, haven’t you?',
    opts: ['Actually, I’m waiting for the final room list.', 'A two-hour panel discussion.', 'Next month in Toronto.'],
    c: 0,
    exp: 'Câu hỏi đuôi **haven’t you?** → đáp án A dùng *Actually* đính chính tự nhiên.'
  },
  {
    q: 'What time does the airport shuttle leave the downtown plaza?',
    opts: ['Every thirty minutes on the hour.', 'Yes, I bought a round-trip ticket.', 'Near the south fountain.'],
    c: 0,
    exp: 'Câu hỏi **What time** → đáp án A nêu tần suất/giờ khởi hành chuẩn ETS.'
  },
  {
    q: 'I’m worried the new packaging might increase shipping fees.',
    opts: ['Let’s ask the carrier for a weight quote.', 'I wrapped the gift yesterday.', 'In the main break room.'],
    c: 0,
    exp: 'Phát biểu nêu lo ngại (*I’m worried...*) → đáp án A đưa ra hướng giải quyết hợp lý.'
  }
];

export const OFFICIAL_IELTS_LISTENING_ITEMS = [
  {
    part: 'LISTENING · PART 1 — Accommodation & Facilities Enquiry',
    accent: 'UK',
    sceneKey: 'hotel',
    turns: [
      { speaker: 'Caller', gender: 'female', accent: 'UK', text: 'Hello, I’m calling about the serviced apartments listed near Westgate Park. Does the monthly rate of £1,250 include electricity and broadband?' },
      { speaker: 'Agent', gender: 'male', accent: 'UK', text: 'Broadband and water are included, yes, though electricity is billed separately based on meter readings. Also, parking permits cost an extra £45 per month.' }
    ],
    q: 'Which utility must the tenant pay separately from the £1,250 monthly rent?',
    opts: ['Electricity', 'High-speed broadband', 'Mains water supply', 'Building maintenance'],
    c: 0,
    exp: 'Nhân viên nói rõ: broadband & water đã bao gồm, riêng **electricity is billed separately**.'
  },
  {
    part: 'LISTENING · PART 1 — Community Sports Centre Registration',
    accent: 'AU',
    sceneKey: 'sports_fitness',
    turns: [
      { speaker: 'Receptionist', gender: 'female', accent: 'AU', text: 'Our off-peak membership is $38 a month if you sign a twelve-month plan, granting access between nine a.m. and four p.m. on weekdays, plus Sunday mornings.' },
      { speaker: 'Member', gender: 'male', accent: 'AU', text: 'That fits my university timetable well—do I need to pay an initial joining fee?' },
      { speaker: 'Receptionist', gender: 'female', accent: 'AU', text: 'Normally it’s $50, but we waive it completely for full-time students presenting a valid ID card.' }
    ],
    q: 'Under what condition is the $50 joining fee waived?',
    opts: ['Presenting a valid full-time student ID card', 'Paying two years of fees upfront in cash', 'Booking private swimming lessons every week', 'Joining only on Sunday evenings'],
    c: 0,
    exp: 'Nhân viên xác nhận miễn phí gia nhập $50 cho **full-time students presenting a valid ID card**.'
  },
  {
    part: 'LISTENING · PART 2 — Museum Guided Tour Briefing',
    accent: 'UK',
    sceneKey: 'museum_heritage',
    turns: [
      { speaker: 'Guide', gender: 'male', accent: 'UK', text: 'Before we enter the Maritime Hall, please store large backpacks inside the lockers opposite the café—small handbags are fine. Audio headsets can be collected free of charge at Desk C, and our group will reunite at the central courtyard fountain at precisely 11:45.' }
    ],
    q: 'Where should visitors collect their complimentary audio headsets?',
    opts: ['At Desk C', 'Inside the luggage lockers', 'At the central courtyard fountain', 'Opposite the gift shop exit'],
    c: 0,
    exp: 'Hướng dẫn viên chỉ rõ: **Audio headsets can be collected free of charge at Desk C**.'
  },
  {
    part: 'LISTENING · PART 3 — University Research Project Discussion',
    accent: 'US',
    sceneKey: 'school_classroom',
    turns: [
      { speaker: 'Student A', gender: 'female', accent: 'US', text: 'Dr. Brooks suggested trimming our literature review by five hundred words so we have space to analyze the interview transcripts.' },
      { speaker: 'Student B', gender: 'male', accent: 'US', text: 'Makes sense. Right now we summarize twelve studies when only six directly relate to urban library usage.' },
      { speaker: 'Student A', gender: 'female', accent: 'US', text: 'True—let’s keep the six core papers and move the raw coding table into Appendix B.' }
    ],
    q: 'How do the students plan to improve the structure of their research paper?',
    opts: ['Focus the review on six directly relevant studies and place raw tables in an appendix', 'Remove all interview transcripts from the final report', 'Add ten extra unrelated historical books', 'Cancel the urban library survey completely'],
    c: 0,
    exp: 'Hai sinh viên thống nhất giữ **6 nghiên cứu cốt lõi** (*keep the six core papers*) và chuyển bảng mã hóa thô sang **Appendix B**.'
  },
  {
    part: 'LISTENING · PART 4 — Academic Lecture (Renewable Grid Storage)',
    accent: 'UK',
    sceneKey: 'green_energy',
    turns: [
      { speaker: 'Lecturer', gender: 'female', accent: 'UK', text: 'While lithium-ion batteries dominate short-duration grid balancing—typically two to four hours—they become prohibitively expensive for multi-day cloudy spells. Consequently, researchers in northern Europe are piloting pumped-thermal storage and green hydrogen caverns capable of discharging clean electricity across an entire week.' }
    ],
    q: 'Why are European researchers exploring hydrogen caverns alongside lithium-ion batteries?',
    opts: ['Lithium-ion batteries are too costly for storing power across multi-day periods', 'Hydrogen caverns can only operate for thirty minutes at a time', 'Lithium-ion systems cannot connect to wind turbines', 'Cloudy weather permanently halts electricity demand'],
    c: 0,
    exp: 'Giảng viên giải thích pin lithium-ion quá tốn kém cho giai đoạn dài ngày (*prohibitively expensive for multi-day cloudy spells*).'
  },
  {
    part: 'LISTENING · PART 4 — Academic Lecture (Marine Acoustics)',
    accent: 'AU',
    sceneKey: 'ocean_ecology',
    turns: [
      { speaker: 'Professor', gender: 'male', accent: 'AU', text: 'Low-frequency cargo-ship propeller noise travels hundreds of kilometres underwater, overlapping directly with the vocal band baleen whales rely on to navigate and locate mates. Remarkably, simply cutting vessel cruising speed by ten percent lowers radiated underwater noise by roughly half.' }
    ],
    q: 'What effect does reducing cargo-ship speed by ten percent have underwater?',
    opts: ['It cuts radiated propeller noise by approximately half', 'It doubles the distance sound travels through deep trenches', 'It prevents whales from using sound to navigate', 'It eliminates all marine shipping traffic'],
    c: 0,
    exp: 'Giáo sư nêu số liệu: giảm 10% tốc độ tàu giúp **giảm khoảng một nửa** tiếng ồn (*lowers radiated underwater noise by roughly half*).'
  }
];

export const OFFICIAL_TOEIC_PART7_ITEMS = [
  {
    title: 'PURCHASE ORDER & SHIPPING NOTICE · PO-4819',
    passage: [
      'FROM: Elena Cho, Procurement Manager <e.cho@nordicparts.com>',
      'TO: Apex Freight Services <dispatch@apexfreight.example>',
      'DATE: March 14',
      'SUBJECT: Expedited Delivery Request — PO-4819',
      '',
      'Our original sea-freight order of 400 aluminum sensor housings was scheduled to arrive on March 28. Because our assembly line in Lyon moved forward its launch date, please split the order: dispatch 120 units by air courier to arrive no later than March 20, and keep the remaining 280 units on the standard vessel. Kindly confirm the revised air-freight surcharge before 16:00 today so Accounting can issue approval.'
    ].join('\n'),
    q: 'How many sensor housings does Elena Cho ask Apex Freight to send by standard sea vessel?',
    opts: ['280 units', '120 units', '400 units', '520 units'],
    c: 0,
    exp: 'Tổng đơn 400 bộ, tách 120 bộ đi hàng không (*air courier*) và giữ **280 bộ còn lại** (*remaining 280 units*) đi tàu biển thường.'
  },
  {
    title: 'EVENT SCHEDULE AMENDMENT · Annual Tech Forum',
    passage: [
      'NOTICE TO REGISTERED ATTENDEES',
      'Due to acoustic testing in Hall A, Friday’s 10:30 panel "Ethical AI in Healthcare" has relocated to Auditorium C on the third floor. Lunch vouchers remain valid inside the Courtyard Bistro between 12:00 and 14:00. Attendees wishing to earn continuing-education credits must scan their digital badge at both the entrance and exit of each session.'
    ].join('\n'),
    q: 'What must attendees do to qualify for continuing-education credits?',
    opts: ['Scan their digital badge when entering and leaving each session', 'Submit a printed paper essay to Hall A before lunch', 'Pay an extra fee at the Courtyard Bistro counter', 'Register again on the third floor after 14:00'],
    c: 0,
    exp: 'Thông báo ghi rõ: **scan their digital badge at both the entrance and exit of each session**.'
  },
  {
    title: 'CUSTOMER SUPPORT EMAIL · Invoice Correction #INV-902',
    passage: [
      'Dear Mr. Okafor,',
      'Thank you for alerting us regarding Invoice #INV-902. After reviewing your signed service tier, we confirmed you were erroneously billed the Premium annual rate of $1,800 instead of the Standard rate of $1,320. A credit of $480 has been applied to your account balance and will appear on your April billing statement automatically—no further action is required on your end.',
      'Sincerely, Priya Nair — Billing Support'
    ].join('\n'),
    q: 'How will the $480 billing error be resolved?',
    opts: ['It will be credited automatically on the April statement', 'The customer must mail a signed check to Billing Support', 'The account will be downgraded to a free trial', 'A technician will visit the customer’s office'],
    c: 0,
    exp: 'Priya Nair xác nhận: **A credit of $480 has been applied... and will appear on your April billing statement automatically**.'
  },
  {
    title: 'STAFF MEMORANDUM · Remote Work Equipment Policy',
    passage: [
      'MEMO TO: All Full-Time Staff',
      'SUBJECT: Updated Ergonomic Stipend',
      'Effective July 1, full-time employees working remotely at least two days per week may claim up to $350 toward ergonomic chairs, external monitors, or laptop stands. Itemized receipts must be uploaded to the HR Expense Portal within 30 days of purchase. Items bought prior to July 1 are ineligible for retroactive reimbursement.'
    ].join('\n'),
    q: 'Which expense request would be rejected under the updated policy?',
    opts: ['A monitor purchased on June 20 submitted for reimbursement', 'An ergonomic chair bought on July 5 by a staff member working remotely three days a week', 'A laptop stand receipt uploaded 14 days after purchase in August', 'A $280 monitor bought on July 12 with an itemized receipt'],
    c: 0,
    exp: 'Chính sách nêu rõ các món mua **trước ngày 1/7** (*prior to July 1*) không được hoàn tiền hồi tố → đơn mua ngày 20/6 bị từ chối.'
  }
];

export const OFFICIAL_VSTEP_READING_ITEMS = [
  {
    title: 'Urban Micro-Mobility and Commuter Behavior (VSTEP B2–C1)',
    passage: 'Cities across Southeast Asia and Europe are increasingly integrating protected bicycle lanes with metro stations to solve the "last-mile" problem. Although critics initially feared that narrowing car lanes would worsen gridlock, transport audits in Copenhagen and Taipei revealed that reliable feeder cycling actually reduced short car trips under three kilometres by nearly one-fifth within two years.',
    q: 'What does the word "feeder" in the passage imply about cycling near metro stations?',
    opts: ['It connects commuters smoothly to the main rail network', 'It replaces long-distance international air travel', 'It increases traffic congestion inside station parking lots', 'It requires motorists to abandon public transit altogether'],
    c: 0,
    exp: '**feeder cycling** mô tả tuyến xe đạp trung chuyển giúp kết nối hành khách đoạn chặng cuối (*last-mile*) vào tuyến metro chính.'
  },
  {
    title: 'Digital Reading Habits Among University Students (VSTEP B2)',
    passage: 'Psychologists studying university reading comprehension note that students often skim digital PDFs faster than printed chapters, yet perform noticeably worse on questions requiring inference across multiple paragraphs. Researchers recommend pausing after each section to jot down a one-sentence summary in one’s own words—a low-tech habit that consistently narrows the gap between screen and paper.',
    q: 'According to the passage, how can students improve deep comprehension when reading on screens?',
    opts: ['Write a brief summary sentence after each section in their own words', 'Read twice as quickly without taking any breaks', 'Avoid reading any multi-paragraph academic articles', 'Listen to loud music while scrolling through PDFs'],
    c: 0,
    exp: 'Các nhà tâm lý khuyên dừng lại sau mỗi phần và **viết tóm tắt một câu bằng lời của mình** (*jot down a one-sentence summary*).'
  },
  {
    title: 'Sustainable Packaging in E-Commerce (VSTEP C1)',
    passage: 'While biodegradable mailers have gained popularity among online retailers, lifecycle assessments show that replacing cardboard with compostable film only cuts carbon emissions when municipal composting facilities actually exist nearby. Otherwise, oxygen-starved landfills degrade compostable plastics slowly, releasing methane—a greenhouse gas substantially more potent than carbon dioxide over a twenty-year horizon.',
    q: 'What can be inferred about compostable mailers sent to standard landfills?',
    opts: ['They may worsen short-term warming by emitting methane', 'They immediately convert into nutrient-rich farm soil', 'They eliminate all carbon emissions from delivery trucks', 'They remain safer than recycling even without composting sites'],
    c: 0,
    exp: 'Trong bãi chôn lấp thiếu oxy, nhựa tự hủy phân hủy chậm và thải **methane** — khí nhà kính mạnh hơn CO2 nhiều lần trong 20 năm đầu.'
  },
  {
    title: 'Community Libraries as Lifelong Learning Hubs (VSTEP B1–B2)',
    passage: 'Far from disappearing in the smartphone era, modern public libraries are reinventing themselves as flexible community spaces. Beyond lending books, many branches now host coding clubs for teenagers, resume workshops for job seekers, and digital-literacy clinics for older residents—proving that free access to reliable knowledge and mentorship remains vital to social mobility.',
    q: 'What is the main purpose of the passage?',
    opts: ['To explain how public libraries remain valuable by expanding community services', 'To argue that printed books should be banned in favor of smartphones', 'To criticize teenagers for attending local coding clubs', 'To calculate the exact construction budget of new libraries'],
    c: 0,
    exp: 'Toàn đoạn làm rõ vai trò mới của thư viện cộng đồng (CLB lập trình, workshop CV, hỗ trợ người cao tuổi) giúp duy trì giá trị thiết yếu thời đại số.'
  }
];

export const OFFICIAL_ETS_PART5_EXTRA = [
  { p: 'Mr. Davis reviewed the financial statements very _______ before signing the annual audit.', opts: ['carefully', 'careful', 'care', 'carefulness'], c: 0, exp: 'Bổ nghĩa cho động từ thường `reviewed` cần **trạng từ** → **carefully**.' },
  { p: 'All updated expense claims must be submitted _______ the accounting portal by Friday at 5:00 p.m.', opts: ['through', 'among', 'during', 'beside'], c: 0, exp: 'Chỉ phương thức/kênh nộp trực tuyến → giới từ **through** (thông qua cổng kế toán).' },
  { p: 'Ms. Tanaka was promoted to regional director _______ her consistent record of exceeding sales targets.', opts: ['because of', 'even though', 'despite', 'unless'], c: 0, exp: 'Theo sau là cụm danh từ (*her consistent record*) chỉ nguyên nhân → **because of**.' },
  { p: 'The conference organizers expect more than four hundred attendees _______ Friday’s keynote lecture.', opts: ['to attend', 'attending', 'attended', 'attend'], c: 0, exp: 'Cấu trúc cố định **expect + O + to V** → **to attend**.' },
  { p: 'Please notify Facilities _______ advance if your department needs extra chairs for the workshop.', opts: ['in', 'on', 'at', 'by'], c: 0, exp: 'Cụm cố định **in advance** = báo trước.' },
  { p: 'Neither the warehouse supervisor nor the drivers _______ received the revised delivery schedule yet.', opts: ['have', 'has', 'is', 'was'], c: 0, exp: 'Cấu trúc **Neither A nor B**, động từ hòa hợp với chủ ngữ gần hơn (`drivers` — số nhiều) → **have**.' },
  { p: 'Construction of the pedestrian bridge will resume _______ the municipal safety inspection concludes.', opts: ['as soon as', 'due to', 'despite', 'prior'], c: 0, exp: 'Nối mệnh đề chỉ thời gian (*ngay khi cuộc kiểm tra hoàn tất*) → **as soon as**.' },
  { p: 'Customers who encounter installation issues may request a _______ consultation with our support engineers.', opts: ['complimentary', 'complementary', 'compliment', 'complemented'], c: 0, exp: '**complimentary** = miễn phí (buổi tư vấn miễn phí).' },
  { p: 'The newly hired analyst demonstrated remarkable _______ when resolving the unexpected billing discrepancy.', opts: ['efficiency', 'efficient', 'efficiently', 'efficiencies'], c: 0, exp: 'Sau tính từ `remarkable` cần **danh từ không đếm được** → **efficiency**.' },
  { p: 'Had the supplier dispatched the cargo on Monday, it _______ at the port before the storm arrived.', opts: ['would have arrived', 'will arrive', 'arrived', 'has arrived'], c: 0, exp: 'Đảo ngữ điều kiện loại 3: `Had + S + V3`, **would have + V3**.' },
  { p: 'The revised warranty policy covers manufacturing defects _______ normal wear and tear.', opts: ['excluding', 'excluded', 'excludes', 'exclusion'], c: 0, exp: 'Phân từ hiện tại mang nghĩa giới từ (*loại trừ hao mòn tự nhiên*) → **excluding**.' },
  { p: 'To minimize delays, passengers traveling with only carry-on luggage should check in _______ online.', opts: ['directly', 'direct', 'direction', 'directness'], c: 0, exp: 'Bổ nghĩa cụm động từ `check in` cần trạng từ → **directly**.' }
];
