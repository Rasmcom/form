/* بطاقة التدخلات العاجلة - قسم النشاط الطلابي: الأجزاء المشتركة بين صفحة المشرف ولوحة التحكم */
window.T = (() => {
const API = window.TADAKHUL_API || 'https://xprifusljdanncducsty.supabase.co/functions/v1/tadakhul';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* الاتصال بالخدمة */
const MSG = {
  bad_phone: 'رقم الجوال غير صحيح، اكتبه بصيغة 05xxxxxxxx', bad_email: 'البريد الإلكتروني غير صحيح', bad_pin: 'الرمز السري ٤ أرقام',
  bad_name: 'اكتب الاسم كاملًا', exists: 'رقم الجوال أو البريد مسجّل من قبل', bad_login: 'البيانات غير صحيحة، تأكد من الجوال والبريد والرمز',
  locked: 'أُوقف الدخول ١٥ دقيقة بعد محاولات خاطئة متكررة', pending: 'حسابك بانتظار التفعيل من رئيس القسم', disabled: 'حسابك موقوف، تواصل مع رئيس القسم',
  auth: 'انتهت الجلسة، سجّل الدخول من جديد', forbidden: 'هذه الصفحة لمسؤولي لوحة التحكم فقط', not_found: 'لم يُعثر على المطلوب',
  locked_status: 'لا يمكن تنفيذ ذلك على الزيارة في حالتها الحالية', has_visits: 'لا يمكن حذف مدرسة لها زيارات مرفوعة', need_note: 'اكتب الملاحظة قبل إعادة الزيارة',
  last_admin: 'لا بد من بقاء مسؤول واحد على الأقل للوحة التحكم', bad_code: 'رمز التفعيل غير صحيح أو سبق استخدامه', ai_off: 'الصياغة الذكية لم تُفعّل بعد',
  rate_limited: 'كثُرت الطلبات، حاول بعد قليل', ai_error: 'تعذّرت الصياغة الآن، حاول مرة أخرى', empty: 'اكتب النص أولًا', bad_school: 'اكتب اسم المدرسة',
  bad_old_pin: 'الرمز الحالي غير صحيح', too_big: 'البيانات أكبر من المسموح', too_many: 'وصلت إلى الحد الأعلى لعدد المدارس',
  net: 'تعذّر الاتصال، تحقق من الإنترنت', server: 'حدث خطأ في الخادم، حاول مرة أخرى', bad_request: 'طلب غير صحيح'
};
const msg = e => MSG[e && e.code] || MSG.server;
async function api(action, body = {}, token) {
  let r;
  try {
    r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) });
  } catch (e) { throw { code: 'net' }; }
  let j = {};
  try { j = await r.json(); } catch (e) {}
  if (!r.ok || j.error) throw { code: j.error || 'server', status: r.status };
  return j;
}
const store = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
};

/* التاريخ الهجري: اليوم / الشهر / السنة بأرقام هندية وفواصل ثابتة الاتجاه */
const NB = String.fromCharCode(0xA0), RLM = String.fromCharCode(0x200F);
const DATE_SEP = NB + RLM + '/' + RLM + NB;
const AR = n => String(n).replace(/[0-9]/g, c => '٠١٢٣٤٥٦٧٨٩'[+c]);
const hijri = (d, m, y, wd) => (wd ? wd + ' ' : '') + [d, m, y].map(x => AR(parseInt(x, 10))).join(DATE_SEP) + 'هـ';
const BLANK_DATE = NB.repeat(7) + DATE_SEP + NB.repeat(7) + DATE_SEP + AR(1448) + 'هـ';
let HF = null;
try { HF = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) {}
const hParts = dt => { const o = {}; for (const p of HF.formatToParts(dt)) if (/^\d+$/.test(p.value)) o[p.type] = +p.value; return o; };
const WD = dt => dt.toLocaleDateString('ar-SA', { weekday: 'long' });
function weekdayOf(d, m, y) {
  d = +d; m = +m; y = +y;
  if (!HF || !(d >= 1 && d <= 30 && m >= 1 && m <= 12 && y > 1400)) return null;
  const now = new Date(); now.setHours(12, 0, 0, 0);
  const h = hParts(now);
  const est = Math.round((y - h.year) * 354.367 + (m - h.month) * 29.53 + (d - h.day));
  for (let off = -4; off <= 4; off++) {
    const t = new Date(now); t.setDate(t.getDate() + est + off);
    const p = hParts(t);
    if (p.day === d && p.month === m && p.year === y) return WD(t);
  }
  return '';
}
function hijriOf(iso, withDay) {
  if (!iso || !HF) return '';
  const t = new Date(iso), p = hParts(t);
  return hijri(p.day, p.month, p.year, withDay ? WD(t) : '');
}
const dateText = v => v && v.d && v.m ? hijri(v.d, v.m, v.y || 1448) : '';

/* مخطط البطاقة كما في الأصل الورقي */
const AREAS = ['مواءمة البرامج بنواتج التعلم', 'البرامج والفترات اللاصفية', 'شمول الطلبة', 'مشاركة الأسرة', 'الشراكة المجتمعية'];
const PRACTICES = ['تحليل نتائج التعلم والاحتياجات', 'مراجعة/تطوير خطة النشاط', 'ربط البرامج بأولويات التحسن', 'تصميم برامج لاصفية داعمة', 'تصميم مسابقات داعمة للمهارات', 'ضمان شمول جميع الطلبة', 'أولوية الطلبة المستهدفين', 'دعم مشاركة الأسرة', 'تفعيل الشراكة المجتمعية', 'تطوير أداة للرصد والزيارة', 'متابعة مؤشرات المشاركة', 'قياس الأثر في نواتج التعلم', 'مراجعة الشواهد والتوثيق', 'متابعة تنفيذ التوصيات', 'معالجة تحديات التنفيذ', 'أخرى'];
const PRI = ['عاجلة', 'مرتفعة', 'متوسطة', 'عادية'];
const MORE = 'أكثر من مجال';
const SECTIONS = [
 {id:'s1', n:'البيانات الأساسية', t:'أولًا - البيانات الأساسية للمدرسة والزيارة', f:[
  {k:'school', l:'اسم المدرسة'}, {k:'minNo', l:'الرقم الوزاري', num:1},
  {k:'gender', l:'الجنس', r:['بنين','بنات']}, {k:'stage', l:'المرحلة التعليمية', r:['ابتدائية','متوسطة','أخرى']},
  {k:'sector', l:'القطاع', r:['مكة','الجموم','الليث','القنفذة']}, {k:'principal', l:'اسم مدير/ة المدرسة'},
  {k:'leader', l:'اسم رائد النشاط'}, {k:'students', l:'عدد طلبة المدرسة', num:1},
  {k:'specialist', l:'اسم أخصائي النشاط الطلابي'}, {k:'vdate', l:'يوم وتاريخ الزيارة', date:1, wd:1},
  {k:'vtype', l:'نوع الزيارة', r:['حضورية','عن بُعد']}, {k:'vno', l:'رقم الزيارة', num:1},
  {k:'phase', l:'مرحلة التدخل الحالية', r:['تشخيص','تخطيط','تنفيذ','متابعة وتحسين','تقويم وقياس أثر'], full:1}]},
 {id:'s2', n:'جاهزية النشاط', t:'ثانيًا - جاهزية النشاط الطلابي لدعم نواتج التعلم', f:[
  {k:'planStatus', l:'حالة خطة النشاط المدرسي', r:['مكتملة','جزئيًا','غير مكتملة']},
  {k:'inclusion', l:'تضمين البرامج والفترات اللاصفية', r:['مكتمل','جزئيًا','غير مكتمل']},
  {k:'linkage', l:'ارتباط البرامج بأولويات التحسن', r:['واضح','جزئي','غير واضح']},
  {k:'progCount', l:'عدد البرامج والمسابقات المخططة', num:1},
  {k:'targetCount', l:'عدد الطلبة المستهدفين بالتدخلات', num:1}, {k:'partRate', l:'نسبة مشاركتهم في الأنشطة', ph:'مثال: 75%'},
  {k:'challenge', l:'أبرز تحديات تفعيل النشاط الداعم للتعلم', ai:1, ph:'مثال: التجهيزات ناقصة، وما فيه وقت كافٍ للنشاط، والطلاب المستهدفون ما يحضرون'},
  {k:'challengeAct', l:'الإجراء المتخذ لمعالجة التحدي', ai:1, from:'challenge', ph:'اكتب ما تم فعله، أو اضغط «اقتراح إجراء»'}]},
 {id:'s3', n:'الاحتياجات', t:'ثالثًا - احتياجات النشاط الطلابي ذات الأولوية', f:[
  {k:'needArea', l:'مجال الاحتياج في النشاط', c:AREAS, printOpts:[...AREAS, MORE], more:MORE, full:1},
  {k:'priority', l:'درجة الأولوية', r:PRI, full:1},
  {k:'needSource', l:'مصدر تحديد الاحتياج', c:['نتائج الاختبارات','خطة النشاط','بيانات المشاركة','التقويم المدرسي'], full:1},
  {k:'targetGroup', l:'الفئة المستهدفة', c:['جميع الطلبة','الطلبة المستهدفون','الأسرة','شركاء المجتمع'], full:1},
  {k:'needDesc', l:'وصف الاحتياج أو التحدي', ai:1, ph:'مثال: طلاب ثالث ضعاف في القراءة والبرامج ما تركز عليهم'},
  {k:'needImpact', l:'أثره في نواتج التعلم', r:['مرتفع','متوسط','محدود']}, {k:'needParty', l:'الجهة ذات العلاقة'},
  {k:'needAct', l:'الإجراء المقترح لمعالجته', ai:1, from:'needDesc', ph:'اكتب الإجراء، أو اضغط «اقتراح إجراء»'}]},
 {id:'s4', n:'نتائج الاختبارات', t:'رابعًا - نتائج الاختبارات المركزية ونسب التحسن المتوقعة والفعلية', tests:1},
 {id:'s5', n:'قراءة النتائج', t:'خامسًا - قراءة النتائج وتحديد أولويات النشاط اللاحقة', f:[
  {k:'topDomain', l:'المجال الأعلى تحسنًا', auto:1}, {k:'lowDomain', l:'المجال الأقل تحسنًا', auto:1},
  {k:'skillsGap', l:'المهارات أو الفئات التي لم تحقق التحسن المتوقع', ai:1, ph:'مثال: الفهم القرائي عند طلاب ثالث، والكسور عند سادس'},
  {k:'priorityProg', l:'البرنامج أو المسابقة ذات الأولوية لدعم التحسن', ai:1, ph:'اكتب اسم البرنامج أو المسابقة وما يركز عليه'}]},
 {id:'s6', n:'الممارسات الإشرافية', t:'سادسًا - الممارسات الإشرافية المقدمة للمدرسة', note:'(يمكن اختيار أكثر من ممارسة مما قام به مشرف النشاط الطلابي فعليًا، ويُحدد خيار واحد لكل مؤشر في القسم السابع، مع توثيق الشاهد دون إدخال بيانات الطلبة الشخصية.)', f:[
  {k:'practices', l:'الممارسات المقدمة', c:PRACTICES, full:1, other:1},
  {k:'supportDesc', l:'وصف مختصر للدعم الإشرافي في النشاط الطلابي المقدم', ai:1},
  {k:'supportNeed', l:'الاحتياج الذي استهدفه الدعم', ai:1}]},
 {id:'s7', n:'المؤشرات', t:'سابعًا: مؤشرات ممارسات أخصائي النشاط الطلابي الداعمة لتحسين نواتج التعلم', ind:1},
 {id:'s8', n:'تفاصيل الدعم', t:'ثامنًا - تفاصيل الدعم الإشرافي في النشاط الطلابي', f:[
  {sub:'أ. خطة وبرامج النشاط الداعمة للتعلم'},
  {k:'planStatus2', l:'حالة خطة النشاط', r:['مكتملة','في طور الاستكمال','غير مكتملة']},
  {k:'domain', l:'المجال المستهدف', c:['قراءة','رياضيات','علوم'], printOpts:['قراءة','رياضيات','علوم', MORE], more:MORE},
  {k:'program', l:'البرنامج أو المسابقة'}, {k:'skills', l:'المهارات المستهدفة', ai:1},
  {k:'verify', l:'كيفية التحقق من الأثر', ai:1},
  {sub:'ب. مشاركة الطلبة والأسرة والمجتمع'},
  {k:'targetPart', l:'نسبة مشاركة الطلبة المستهدفين', ph:'مثال: 80%'},
  {k:'coverage', l:'مدى شمول الطلبة', r:['جميع الطلبة','غالبية الطلبة','فئات محددة']},
  {k:'family', l:'صورة مشاركة الأسرة', ai:1}, {k:'partner', l:'الشريك المجتمعي ونوع الدعم'},
  {k:'partImpact', l:'أثر المشاركة والشراكة', ai:1},
  {sub:'ج. التنسيق والدعم المهني - عند الحاجة'},
  {k:'coordType', l:'نوع الدعم أو التنسيق'}, {k:'coordParty', l:'الجهة ذات العلاقة'},
  {k:'outputs', l:'أبرز المخرجات', ai:1}]},
 {id:'s9', n:'خلاصة الزيارة', t:'تاسعًا - خلاصة الزيارة والإجراءات القادمة', f:[
  {k:'bestPractice', l:'أبرز ممارسة إشرافية في النشاط الطلابي قدمها المشرف', ai:1},
  {k:'impactQuality', l:'أثر الدعم في جودة النشاط ومشاركة الطلبة', ai:1},
  {k:'impactResults', l:'أثر الدعم في نتائج الطلبة', ai:1},
  {k:'stillNeed', l:'الجوانب التي ما زالت بحاجة إلى دعم', ai:1},
  {k:'nextAction', l:'الإجراء المطلوب من المشرف في المرحلة القادمة', ai:1, from:'stillNeed'},
  {k:'supportStatus', l:'حالة الدعم الإشرافي في النشاط الطلابي', r:['يسير وفق المطلوب','يحتاج استكمال','يحتاج تطوير'], full:1},
  {k:'level', l:'مستوى التدخل المطلوب', r:['متابعة عادية','تدخل رئيس القسم','دعم الفريق التنفيذي'], full:1},
  {k:'responsible', l:'المسؤول عن الإجراء'}, {k:'due', l:'الموعد المحدد للإنجاز', date:1},
  {k:'nextVisit', l:'تاريخ الزيارة القادمة', date:1}, {k:'visitPriority', l:'أولوية الزيارة', r:PRI}]},
 {id:'s10', n:'الخط الزمني والاعتماد', t:'عاشرًا – الخط الزمني لتنفيذ التدخلات العاجلة للمدارس الأولى بالتحسين', tl:1, f:[
  {k:'supName', l:'مشرف النشاط الطلابي'}, {k:'headName', l:'رئيس القسم'}]}
];
const FIELDS = {}; SECTIONS.forEach(s => (s.f || []).forEach(f => f.k && (FIELDS[f.k] = f)));
const DOMAINS = [['read','القراءة'],['math','الرياضيات'],['sci','العلوم'],['eng','اللغة الانجليزية']];
const COLS = [['d','درجة الاختبار التشخيصي'],['ti','التحسن المستهدف حتى الفتري'],['f','درجة الاختبار الفتري'],['a','التحسن الفعلي',1],['tf','التحسن المستهدف حتى الختامي'],['fi','درجة الاختبار الختامي'],['p','نسبة التحسن الكلية',1]];
const INDS = [
 ['التخطيط والمواءمة مع نواتج التعلم', 'تحقق المشرف من بناء خطط برامج ومسابقات النشاط الطلابي وفق احتياجات المدرسة وأولويات تحسين نواتج التعلم، وبما يتوافق مع دليل الخطط الدراسية الإصدار السادس.'],
 [null, 'تحقق المشرف من تضمين خطة النشاط البرامج والفترات اللاصفية الموجهة لتنمية المهارات المرتبطة بالقراءة والرياضيات والعلوم.'],
 ['الشمول والمشاركة الطلابية', 'تابع المشرف شمول جميع الطلبة في ممارسات النشاط، مع ضمان مشاركة الطلبة المستهدفين بالتدخلات مشاركة فاعلة.'],
 ['الشراكة الأسرية والمجتمعية', 'دعم المشرف برامج ومسابقات تعزز مشاركة الأسرة في تعلم أبنائها ومساندتهم لتحقيق التحسن المستهدف والاستعداد لمستقبلهم.'],
 [null, 'دعم المشرف تفعيل الشراكات المجتمعية لتوفير خبرات وموارد تسهم في تحسين تعلم الطلبة وتعزز الأثر الإيجابي في المجتمع المحلي.']];
const IND_OPTS = ['متحقق','في طور التنفيذ','غير متحقق','لا ينطبق'];
const TL = [
 ['سبتمبر 2026', '- تنفيذ زيارات تشخيص وتدخلات تدعم المدرسة وفق الاحتياج.\n- متابعة التزام المدرسة بتنفيذ خطة التحسين والتطوير.'],
 ['أكتوبر 2026', '- تحديد المدرسة الأكثر احتياجا.\n- دعم المدرسة في تعميق التدخل وتحسين الممارسات.\n- تهيئة الطلبة لتنفيذ الاختبار المركزي (2).'],
 ['نوفمبر 2026', 'دعم المدرسة في تنفيذ برامج وأنشطة علاجية وتعزيزية.'],
 ['ديسمبر 2026', 'مراجعة منتصف المسار وتقديم دعم تصحيحي لخطة المدرسة وفق مستوى التقدم.'],
 ['يناير 2027', 'إعادة التركيز وتكثيف التدخلات في المهارات الأساسية ودعم المدرسة الأكثر احتياجاً.'],
 ['فبراير - مارس', '- الاستعداد لاختبار نافس من خلال تكثيف الدعم التعليمي.\n- رفع مستوى المتابعة الميدانية.\n- معالجة فجوات الأداء في المواد والمهارات المستهدفة.'],
 ['أبريل - يونيو', 'قياس أثر التدخلات ومتابعة تنفيذ الخطة حتى نهاية العام.']];
const STATUS = { draft: ['مسودة', 'st-draft'], submitted: ['بانتظار الاعتماد', 'st-sub'], returned: ['معادة للتعديل', 'st-ret'], approved: ['معتمدة', 'st-ok'] };
const chip = s => `<span class="st ${(STATUS[s] || STATUS.draft)[1]}">${(STATUS[s] || STATUS.draft)[0]}</span>`;

/* البطاقة الرسمية للطباعة */
function sheetHTML(S, meta = {}) {
  S = S || {}; const t = S.t || {};
  const V = v => esc(v ?? '');
  const boxes = (opts, val, more) => opts.map(o => {
    const arr = Array.isArray(val) ? val : val ? [val] : [];
    const on = arr.includes(o) || (more && o === more && arr.filter(x => x !== more).length >= 2);
    return `<span class="o"><i class="cb${on ? ' on' : ''}"></i>${esc(o)}</span>`;
  }).join(' ');
  const valHTML = f => {
    if (f.r || f.c) {
      let h = boxes(f.printOpts || f.r || f.c, S[f.k], f.more);
      if (f.other && (S.practices || []).includes('أخرى') && S.practices_other) h += ': ' + V(S.practices_other);
      return h;
    }
    if (f.date) { const v = S[f.k] || {}; if (!v.d || !v.m) return BLANK_DATE; const w = f.wd ? weekdayOf(v.d, v.m, v.y || 1448) : ''; return hijri(v.d, v.m, v.y || 1448, w || ''); }
    return V(S[f.k]);
  };
  const rowsHTML = fields => {
    let h = '', q = [];
    const flush = () => { if (q.length) { h += `<tr>${q.map(f => `<th>${esc(f.l)}</th><td${q.length === 1 ? ' colspan="3"' : ''}>${valHTML(f)}</td>`).join('')}</tr>`; q = []; } };
    fields.forEach(f => {
      if (f.sub) { flush(); h += `<tr><td colspan="4" class="subh">${esc(f.sub)}</td></tr>`; return; }
      const wide = f.ai || f.full || (f.printOpts || f.r || f.c || []).length > 3;
      if (wide) { flush(); h += `<tr><th>${esc(f.l)}</th><td colspan="3">${valHTML(f)}</td></tr>`; }
      else { q.push(f); if (q.length === 2) flush(); }
    });
    flush();
    return `<table><colgroup><col style="width:22%"><col style="width:28%"><col style="width:22%"><col style="width:28%"></colgroup>${h}</table>`;
  };
  const approved = meta.status === 'approved';
  let h = `<div class="sheet"><div class="sh-head"><div class="t">الإدارة العامة للتعليم بمنطقة مكة المكرمة<br>الشؤون التعليمية - إدارة أداء التعليم</div><img src="moe-logo.png" alt="وزارة التعليم"></div><div class="sh-bar"></div>
  <div class="sh-title">بطاقة التدخلات العاجلة للمدارس الأولى بالتحسين ومتابعة التنفيذ (قسم النشاط الطلابي)</div>`;
  SECTIONS.forEach(s => {
    h += `<div class="sh-sec">${s.t}:</div>`;
    if (s.note) h += `<p class="sh-note">${s.note}</p>`;
    if (s.tests) {
      h += `<table class="tst"><tr><th>المجال</th>${COLS.map(c => `<th>${c[1]}</th>`).join('')}</tr><tr class="warnrow"><td colspan="8">تنبيه: يتم مراعاة الصفوف المستهدفة في المرحلة الابتدائية (الصف الثالث والصف السادس الابتدائي)</td></tr>${DOMAINS.map(([dk, dn]) => `<tr><td class="dn">${dn}</td>${COLS.map(([ck]) => `<td>${V((t[dk] || {})[ck])}</td>`).join('')}</tr>`).join('')}</table>`;
    } else if (s.ind) {
      h += `<table class="ix"><colgroup><col style="width:5%"><col style="width:41%"><col style="width:8%"><col style="width:9%"><col style="width:8%"><col style="width:8%"><col style="width:21%"></colgroup><tr><th>م</th><th>مؤشر ممارسة مشرف النشاط الطلابي</th>${IND_OPTS.map(o => `<th>${o}</th>`).join('')}<th>الشاهد/الملاحظات</th></tr>${INDS.map(([g, tx], i) => `${g ? `<tr><td colspan="7" class="grp">${g}</td></tr>` : ''}<tr><td class="ctr"><b>${i + 1}</b></td><td>${tx}</td>${IND_OPTS.map(o => `<td class="ctr"><i class="cb${S['ind' + i] === o ? ' on' : ''}"></i></td>`).join('')}<td>${V(S['ind' + i + 'n'])}</td></tr>`).join('')}</table>`;
    } else if (s.tl) {
      h += `<table class="tl"><tr><th style="width:16%">الشهر</th>${TL.map(x => `<th>${x[0]}</th>`).join('')}</tr><tr><th>أنشطة المعلم المطلوب تنفيذها<br><small>(تنفيذ مجموعة من التدخلات تسهم في تحقيق المعلم خلال الفترة الزمنية المحددة)</small></th>${TL.map(x => `<td>${esc(x[1])}</td>`).join('')}</tr><tr><th>عدد الزيارات المطلوب تنفيذها للتدخلات</th>${TL.map(() => '<td class="ctr">2</td>').join('')}</tr></table>
      <table class="sig"><tr><th>مشرف النشاط الطلابي</th><td>${V(S.supName || S.specialist)}</td><th>رئيس القسم</th><td>${V(approved ? meta.reviewer_name || S.headName : S.headName)}</td></tr>
      <tr><th>تاريخ الاطلاع</th><td>${meta.submitted_at ? hijriOf(meta.submitted_at) : BLANK_DATE}</td><th>تاريخ الاعتماد</th><td>${approved && meta.reviewed_at ? hijriOf(meta.reviewed_at) : BLANK_DATE}</td></tr>
      ${approved && meta.review_note ? `<tr><th>ملاحظة رئيس القسم</th><td colspan="3">${V(meta.review_note)}</td></tr>` : ''}
      <tr><th>التوقيع</th><td style="height:12mm"></td><th>التوقيع</th><td></td></tr></table>`;
      return;
    }
    if (s.f) h += rowsHTML(s.f);
  });
  return h + '</div>';
}
const SHEET_CSS = `
@page{size:A4;margin:11mm 10mm}
.sheet{width:190mm;background:#fff;color:#000;font:9.6pt/1.45 Tajawal,"Sakkal Majalla",Tahoma,sans-serif;direction:rtl;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet *{box-sizing:border-box}
.sh-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10mm}
.sh-head .t{font-size:9.6pt;line-height:1.5}
.sh-head img{width:30mm;height:auto}
.sh-bar{height:1.6mm;margin:2mm 0 3mm;background:linear-gradient(90deg,#4fb477,#3a9a9a,#3b7fb8)}
.sh-title{background:#c1f0c8;border:.6pt solid #555;text-align:center;font-weight:700;font-size:12pt;padding:1.6mm;color:#064d5a}
.sh-sec{color:#c00000;font-weight:700;font-size:10.6pt;margin:3.6mm 0 1.4mm;break-after:avoid}
.sh-note{font-size:8.8pt;margin:0 0 1.4mm}
.sheet table{width:100%;border-collapse:collapse;table-layout:fixed}
.sheet th,.sheet td{border:.6pt solid #555;padding:1.2mm 1.6mm;vertical-align:middle;text-align:right;word-wrap:break-word;white-space:pre-line}
.sheet th{background:#f2f2f2;font-weight:700;width:24%}
.sheet tr{break-inside:avoid}
.sheet .subh{background:#e8e8e8;font-weight:700}
.sheet .grp{background:#fae2d5;font-weight:700}
.sheet .ctr{text-align:center}
.sheet .cb{display:inline-block;width:2.6mm;height:2.6mm;border:.6pt solid #000;margin-inline-end:1mm;vertical-align:-.3mm}
.sheet .cb.on{background:#064d5a;box-shadow:inset 0 0 0 .5mm #fff}
.sheet .o{display:inline-block;margin-inline-end:3mm;white-space:nowrap}
.sheet .tst th,.sheet .tst td{text-align:center;font-size:8.8pt}
.sheet .tst th{width:auto}
.sheet .tst td.dn{background:#f2f2f2;font-weight:700}
.sheet .warnrow td{color:#c00000;font-weight:700;text-align:right}
.sheet .ix th{width:auto;text-align:center}
.sheet .tl td,.sheet .tl th{font-size:8.2pt;vertical-align:top}
.sheet .tl th{width:auto}
.sheet .sig{margin-top:5mm}
.sheet .sig th{width:18%}
#printHost{display:none}
@media print{body>*:not(#printHost){display:none!important}#printHost{display:block!important}body{background:#fff!important}}`;
const st = document.createElement('style'); st.textContent = SHEET_CSS; document.head.appendChild(st);

/* معاينة البطاقة بمقاس الشاشة، والطباعة */
function preview(html, title, actionsHTML) {
  let ov = $('#ovPrev');
  if (!ov) {
    ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'ovPrev'; ov.hidden = true;
    ov.innerHTML = `<div class="pv" role="dialog" aria-modal="true" aria-labelledby="pvT"><div class="ph"><h3 id="pvT"></h3><div class="pa"></div><button type="button" class="btn" data-pv="print">طباعة / حفظ PDF</button><button type="button" class="btn ghost" data-pv="close">إغلاق</button></div><div class="pb"><div class="scale"></div></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const b = e.target.closest('[data-pv]'); if (!b) return;
      if (b.dataset.pv === 'close') close(); else print(ov._html);
    });
    const ro = new ResizeObserver(() => fit()); ro.observe($('.pb', ov));
  }
  const fit = () => { const box = $('.scale', ov), paper = $('.paper', box); if (!paper) return; const sc = Math.min(1, ($('.pb', ov).clientWidth - 24) / paper.offsetWidth); box.style.transform = `scale(${sc})`; box.style.width = paper.offsetWidth + 'px'; box.style.height = paper.offsetHeight * sc + 'px'; };
  const close = () => { ov.hidden = true; };
  ov._html = html;
  $('#pvT', ov).textContent = title || 'معاينة البطاقة';
  $('.pa', ov).innerHTML = actionsHTML || '';
  $('.scale', ov).innerHTML = `<div class="paper">${html}</div>`;
  ov.hidden = false; requestAnimationFrame(fit);
  return ov;
}
function print(html) {
  let host = $('#printHost');
  if (!host) { host = document.createElement('div'); host.id = 'printHost'; document.body.appendChild(host); }
  host.innerHTML = html;
  setTimeout(() => { window.print(); }, 60);
}
addEventListener('afterprint', () => { const h = $('#printHost'); if (h) h.innerHTML = ''; });

/* رسائل قصيرة وحوار تأكيد مبني في الصفحة */
function toast(text, bad) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = text; t.className = bad ? 'bad show' : 'show';
  clearTimeout(t._h); t._h = setTimeout(() => { t.className = ''; }, 3600);
}
function confirmBox(title, body, yes = 'تأكيد', danger) {
  return new Promise(res => {
    const ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><h3></h3><p></p><div class="row"><button type="button" class="btn${danger ? ' danger' : ''}" data-y>${esc(yes)}</button><button type="button" class="btn ghost" data-n>إلغاء</button></div></div>`;
    $('h3', ov).textContent = title; $('p', ov).textContent = body;
    document.body.appendChild(ov); $('[data-y]', ov).focus();
    const done = v => { ov.remove(); res(v); };
    ov.addEventListener('click', e => { if (e.target.closest('[data-y]')) done(true); else if (e.target.closest('[data-n]') || e.target === ov) done(false); });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') done(false); });
  });
}
const fmtTime = iso => { if (!iso) return ''; const t = new Date(iso); return hijriOf(iso) + ' ' + t.toLocaleTimeString('ar-SA', { hour: 'numeric', minute: '2-digit' }); };

return { API, $, $$, esc, api, msg, store, hijri, hijriOf, dateText, weekdayOf, BLANK_DATE, AR, SECTIONS, FIELDS, DOMAINS, COLS, INDS, IND_OPTS, TL, PRI, STATUS, chip, sheetHTML, preview, print, toast, confirmBox, fmtTime };
})();
