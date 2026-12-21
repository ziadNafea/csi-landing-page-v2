import {readFileSync, statSync, mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const originals = ['CSI-v6.html', 'CSI-v6-en.html'].map(name => join(here, '..', name));
let cache;

export function bundle() {
  const stamp = [...originals, join(here, 'style.css'), join(here, 'ui.js')].map(file => statSync(file).mtimeMs).join(':');
  if (cache?.stamp === stamp) return cache.files;
  const [ar, en] = originals.map(file => readFileSync(file, 'utf8'));
  const files = new Map([
    ['style.css', readFileSync(join(here, 'style.css'))],
    ['ui.js', readFileSync(join(here, 'ui.js'))],
    ['index.html', render(ar, false)],
    ['en/index.html', render(en, true)],
  ]);
  const save = (name, data) => {
    if (!data) throw new Error(`Missing original CSI asset: ${name}`);
    files.set(name, Buffer.from(data, 'base64'));
  };
  const assets = pattern => [...ar.matchAll(pattern)].map(match => match[1]);
  const fonts = assets(/data:font\/ttf;base64,([\w+/=]+)/g);
  save('alexandria.ttf', fonts[0]);
  save('manrope.ttf', fonts[2]);
  const poster = /<video[^>]+poster="data:image\/png;base64,([\w+/=]+)/;
  save('hero-ar.png', ar.match(poster)?.[1]);
  save('hero-en.png', en.match(poster)?.[1]);
  const movies = assets(/data:video\/mp4;base64,([\w+/=]+)/g);
  save('film-ar.mp4', movies[0]);
  save('film-en.mp4', movies[1]);
  const logos = [...section(ar, 'venues').matchAll(/src="data:image\/(?:png|jpeg);base64,([\w+/=]+)/g)];
  save('academy.jpg', logos[0]?.[1]);
  save('hospital.png', logos[1]?.[1]);
  cache = {stamp, files};
  return files;
}

function section(html, id) {
  const match = html.match(new RegExp(`<section[^>]* id="${id}"[^>]*>[\\s\\S]*?</section>`));
  if (!match) throw new Error(`Missing original CSI section: ${id}`);
  return match[0];
}

function render(source, english) {
  const tr = (ar, en) => english ? en : ar;
  const lang = tr('ar', 'en');
  const academy = tr('أكاديمية الأميرة فاطمة للتعليم الطبي المهني', 'Princess Fatma Academy for Professional Medical Education');
  const hospital = tr('مستشفى الجولف', 'Golf Hospital');
  const dates = tr('30 يناير – 4 فبراير 2027', '30 January – 4 February 2027');
  const title = tr('كورس التدخلات العلاجية للعمود الفقري', 'Comprehensive Spine Intervention');
  const tracksTitle = tr('اختار المسار المناسب لهدفك', 'Choose the track that fits your goals');
  const compare = tr('قارن المسارات والأسعار', 'Compare tracks and fees');
  const interest = tr('جرّب تسجيل الاهتمام', 'Try the interest form');
  const trackNames = tr(['البرنامج التدريبي المتكامل', 'التدخلات الموجّهة بالسونار', 'التدخلات المتقدمة والورشة التشريحية'], ['Full training programme', 'Ultrasound-guided interventions', 'Advanced interventions and cadaver workshop']);
  const trackDates = tr(['6 أيام · 30 يناير – 4 فبراير', '3 أيام · 30 يناير – 1 فبراير', '3 أيام · 30 يناير و2 و3 فبراير'], ['6 days · 30 Jan–4 Feb', '3 days · 30 Jan–1 Feb', '3 days · 30 Jan and 2–3 Feb']);
  const benefits = tr(['كل أيام البرنامج، بما فيها مشاهدة الحالات الحية والتقييم النهائي وسجل التدريب.', 'قراءة الأشعة والتدريب العملي على التدخلات الموجّهة بالسونار.', 'محاضرات وعروض للتدخلات المتقدمة وتدريب تشريحي باستخدام C-Arm.'], ['All programme days, including live case observation, final assessment and logbook.', 'Imaging interpretation and hands-on practice in ultrasound-guided interventions.', 'Advanced intervention lectures and demonstrations, plus a cadaver workshop using a C-arm.']);
  const requirements = tr(['للأطباء الراغبين في حضور البرنامج الكامل.', 'يُفضّل معرفة أساسية بالسونار.', 'تُفضّل خبرة في التدخلات أو التصوير بالفلوروسكوبي.'], ['For physicians looking for the complete programme.', 'Basic ultrasound knowledge is recommended.', 'Prior intervention or fluoroscopy experience is recommended.']);
  const letters = ['A', 'B', 'C'];
  const fees = [['105,000','2,000'], ['40,000','760'], ['58,000','1,100']];
  const prices = tr(['جنيه مصري', 'دولار أمريكي'], ['EGP', 'USD']);
  const originalDays = [...section(source, 'journey').matchAll(/<details class="day"[\s\S]*?<\/details>/g)];
  const days = originalDays.map(([day], i) => {
    const label = day.match(/<summary>[\s\S]*?<span>(.*?)<\/span>/)?.[1];
    const info = day.match(/<div class="info">([\s\S]*?)<\/div><\/div><\/details>/)?.[1] ??
      day.slice(day.indexOf('<div class="info">') + 18, day.lastIndexOf('</details>')).replace(/(?:<\/div>\s*)+$/, '');
    const topic = info.match(/<\/h3>\s*(?:<p class="topics"[^>]*>.*?<\/p>)?<p>(.*?)<\/p>/)?.[1];
    const date = tr(['30 يناير','31 يناير','1 فبراير','2 فبراير','3 فبراير','4 فبراير'], ['30 Jan','31 Jan','1 Feb','2 Feb','3 Feb','4 Feb'])[i];
    const included = ['A · B · C', 'A · B', 'A · B', 'A · C', 'A · C', 'A'][i];
    return `<details class="day"${i === 0 ? ' open' : ''}><summary><span class="day-num">${String(i+1).padStart(2,'0')}</span><span><small>${date}</small><strong>${label}</strong></span></summary><div class="detail">${topic ? `<p>${topic}</p>` : ''}<p>${i === 5 ? hospital : academy}</p><span class="chip">${tr('المسارات', 'Tracks')} <bdi>${included}</bdi></span></div></details>`;
  }).join('');
  const people = [...section(source, 'team').matchAll(/<div class="av">(.*?)<\/div><h3>(.*?)<\/h3><p>(.*?)<\/p>/g)].map(([,letter,name,bio]) =>
    `<article class="card person"><span class="monogram" aria-hidden="true">${letter}</span><div><h3>${name}</h3><p>${bio}</p></div></article>`).join('');
  const outcomes = tr([
    ['قيّم الحالة', 'راجع التشريح والتقييم الإكلينيكي لأسباب آلام أسفل الظهر.'],
    ['اربط الفحص بالتصوير', 'اقرأ نتائج الأشعة واربطها بالأعراض والفحص الإكلينيكي.'],
    ['تعرّف على خيارات التدخل', 'اختار تدريب السونار، أو التدخلات المتقدمة والورشة التشريحية، أو المسار الكامل.'],
  ], [
    ['Assess the case', 'Review anatomy and clinical assessment of lower back pain.'],
    ['Connect examination with imaging', 'Relate imaging findings to symptoms and clinical examination.'],
    ['Explore intervention options', 'Choose ultrasound training, advanced interventions and the cadaver workshop, or the full programme.'],
  ]);
  const compareRows = tr(['اليوم التأسيسي','قراءة الأشعة','تدريب عملي بالسونار','التدخلات المتقدمة والورشة التشريحية','مشاهدة الحالات الحية','التقييم وسجل التدريب'],['Foundation day','Imaging interpretation','Hands-on ultrasound','Advanced interventions and cadaver workshop','Live case observation','Assessment and logbook']);
  const included = ['ABC','AB','AB','AC','A','A'];
  const faqs = tr([
    ['هل أحصل على شهادة؟','يحصل المشارك على شهادة المسار الذي أتمه. البرنامج الكامل يشمل أيضًا توقيع سجل التدريب العملي.'],
    ['هل أحتاج إلى خبرة سابقة؟','البرنامج مخصص للأطباء. يُفضّل معرفة أساسية بالسونار للمسار B، وخبرة في التدخلات أو الفلوروسكوبي للمسار C.'],
    ['هل تسجيل الاهتمام يؤكد المقعد؟','لا. تسجيل الاهتمام خطوة أولية، وهذه النسخة للمعاينة فقط ولا ترسل طلبات أو تؤكد مقاعد.'],
    ['هل يوجد دعم للأطباء القادمين من خارج مصر؟','يمكن لفريق التنسيق تقديم ترشيحات للإقامة وخطاب دعوة عند الحاجة.'],
  ],[
    ['Will I receive a certificate?','Participants receive a certificate for the track completed. The full programme also includes sign-off on the training logbook.'],
    ['Do I need prior experience?','The programme is for physicians. Basic ultrasound knowledge is recommended for B, and intervention or fluoroscopy experience for C.'],
    ['Does registering interest confirm a seat?','No. It is an initial step. This version is a preview and does not send requests or confirm seats.'],
    ['Is there support for international physicians?','The coordination team can suggest accommodation and provide an invitation letter if needed.'],
  ]);
  const demo = tr('معاينة فقط — لن تُرسل أو تُحفظ أي بيانات، ولن يتم حجز مقعد.', 'Preview only — no details are sent or saved and no seat is reserved.');
  const features = tr(['المسارات','الجدول','المحاضرون','الأسئلة'],['Tracks','Schedule','Faculty','FAQs']);
  const specialties = tr(['التخدير وعلاج الألم','جراحة المخ والأعصاب','جراحة العظام','الطب الطبيعي والتأهيل','تخصص طبي آخر'],['Anaesthesia and pain medicine','Neurosurgery','Orthopaedics','Physical medicine and rehabilitation','Other medical specialty']);
  const logoParts = ['pm', 'pw'].map(id => source.match(new RegExp(`<path id="${id}"[^>]+\\/>`))?.[0]);
  const logo = logoParts.every(Boolean) ? `<svg aria-hidden="true" viewBox="0 0 1124 384">${logoParts.join('')}</svg>` : '<b>CSI</b>';
  return `<!doctype html><html lang="${lang}" dir="${tr('rtl','ltr')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} | CSI V2</title><link rel="stylesheet" href="/v2/style.css"><script defer src="/v2/ui.js"></script></head><body>
  <a class="skip" href="#main">${tr('انتقل للمحتوى','Skip to content')}</a>
  <header class="top"><div class="wrap top-inner"><a class="brand" href="#main" aria-label="CSI">${logo}</a>
  <nav aria-label="${tr('أقسام الصفحة','Page sections')}">${['tracks','schedule','faculty','faq'].map((id,i)=>`<a href="#${id}">${features[i]}</a>`).join('')}</nav>
  <a class="lang" lang="${tr('en','ar')}" href="${tr('/v2/en/','/v2/')}">${tr('English','العربية')}</a></div></header>
  <main id="main" tabindex="-1"><section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><p class="eyebrow">Comprehensive Spine Intervention · CSI</p><h1>${title}</h1>
  <p class="lead">${tr('برنامج تدريبي للأطباء يجمع بين التقييم الإكلينيكي والتدريب العملي. اختار من 3 مسارات، مدتها 3 أو 6 أيام حسب المسار.','A physician training programme combining clinical assessment with hands-on learning. Choose from three tracks lasting three or six days.')}</p>
  <p class="meta"><span>${dates}</span><span>${tr('القاهرة، مصر','Cairo, Egypt')}</span></p>
  <div class="actions"><a class="button primary" href="#tracks">${compare}</a><a class="button secondary" href="#register">${interest}</a></div></div>
  <figure class="media"><div class="screen"><p class="media-fallback">${tr('جهاز C-Arm للتصوير أثناء التدخلات','C-arm imaging for interventions')}</p><video id="film" playsinline muted preload="none" poster="/v2/hero-${lang}.png" data-src="/v2/film-${lang}.mp4" aria-label="${tr('عرض متحرك لجهاز C-Arm والعمود الفقري','Animated view of a C-arm and the spine')}"></video></div>
  <figcaption><span>C-Arm · CSI</span><button type="button" id="play" hidden>${tr('شغّل العرض','Play animation')}</button></figcaption></figure></div></section>
  <section id="tracks" class="section"><div class="wrap"><p class="eyebrow">${tr('المسارات والأسعار','Tracks and fees')}</p><h2>${tracksTitle}</h2><p class="intro">${tr('كل المسارات تبدأ باليوم التأسيسي في 30 يناير. مشاهدة الحالات الحية متاحة في المسار A فقط.','All tracks start with the foundation day on 30 January. Live case observation is only included in track A.')}</p>
  <div class="track-tools"><fieldset id="currency" hidden><legend>${tr('عرض الأسعار بـ','Show fees in')}</legend>${prices.map((text,i)=>`<label><input type="radio" name="currency" value="${i}"${i === 0 ? ' checked' : ''}>${text}</label>`).join('')}</fieldset><a href="#compare" class="text-link" id="comparison-link">${tr('شوف المقارنة جنب بعض','See the side-by-side comparison')}</a></div>
  <div class="cards">${trackNames.map((name,i)=>`<article class="card track${i===0?' full':''}"><p class="eyebrow"><bdi>${tr('المسار','Track')} ${letters[i]}</bdi>${i===0?` · ${tr('الأكثر شمولًا','Most comprehensive')}`:''}</p><h3>${name}</h3><p class="duration">${trackDates[i]}</p><p>${benefits[i]}</p><p class="requirements">${requirements[i]}</p><div class="price" aria-live="polite">${fees[i].map((fee,j)=>`<span data-fee="${j}"${j?' hidden':''}><bdi>${fee}</bdi> <small>${prices[j]}</small></span>`).join('')}</div><a class="button ${i===0?'primary':'outline'}" href="#register" data-track="${letters[i]}">${tr('اختار المسار','Choose track')} ${letters[i]}</a></article>`).join('')}</div>
  <details class="comparison" id="compare"><summary>${tr('قارن المحتوى بين المسارات','Compare what each track includes')}</summary><table><thead><tr><th scope="col">${tr('المحتوى','Content')}</th>${letters.map(l=>`<th scope="col">${l}</th>`).join('')}</tr></thead><tbody>${compareRows.map((row,i)=>`<tr><th scope="row">${row}</th>${letters.map(l=>`<td><span aria-hidden="true">${included[i].includes(l)?'✓':'—'}</span><span class="sr">${included[i].includes(l)?tr('مشمول','Included'):tr('غير مشمول','Not included')}</span></td>`).join('')}</tr>`).join('')}</tbody></table></details>
  <aside class="help"><div><h3>${tr('لسه مش متأكد؟','Still not sure?')}</h3><p>${tr('جاوب على سؤالين عشان تعرف أقرب مسار لهدفك وخبرتك.','Answer two questions to find the track closest to your goals and experience.')}</p></div><button class="button outline" id="open-quiz" hidden>${tr('ساعدني أختار','Help me choose')}</button></aside></div></section>
  <section class="section alt" id="about"><div class="wrap"><p class="eyebrow">${tr('ماذا ستتعلم؟','Learning outcomes')}</p><h2>${tr('من تقييم الحالة إلى اختيار التدخل','From assessment to intervention options')}</h2><div class="cards outcomes">${outcomes.map(([t,p],i)=>`<article class="card"><span class="eyebrow">0${i+1}</span><h3>${t}</h3><p>${p}</p></article>`).join('')}</div><p class="eligibility"><strong>${tr('للأطباء فقط.','For physicians only.')}</strong> ${tr('يشمل التخصصات الطبية ذات الصلة، مثل التخدير وعلاج الألم، وجراحة المخ والأعصاب والعظام، والطب الطبيعي والتأهيل.','Relevant specialties include anaesthesia and pain medicine, neurosurgery, orthopaedics, and physical medicine and rehabilitation.')}</p></div></section>
  <section class="section" id="faculty"><div class="wrap"><p class="eyebrow">${tr('المحاضرون','Faculty')}</p><h2>${tr('تعلّم بإشراف متخصصين','Learn with specialist faculty')}</h2><div class="pair">${people}</div></div></section>
  <section class="section schedule" id="schedule"><div class="wrap schedule-grid"><div><p class="eyebrow">${tr('جدول التدريب','Training schedule')}</p><h2>${tr('البرنامج يوم بيوم','The programme, day by day')}</h2><p class="intro">${tr('افتح أي يوم عشان تشوف تفاصيله، مكانه والمسارات اللي بتشمله.','Open any day to see its details, venue and included tracks.')}</p></div><div class="days">${days}</div></div></section>
  <section class="section alt" id="venues"><div class="wrap"><p class="eyebrow">${tr('أماكن التدريب','Training venues')}</p><h2>${tr('مقرّين للتدريب في القاهرة','Two training venues in Cairo')}</h2><div class="pair">${[[academy,'academy.jpg',tr('الأيام 1–5 · المحاضرات والورش','Days 1–5 · Lectures and workshops')],[hospital,'hospital.png',tr('اليوم 6 · مشاهدة الحالات الحية · المسار A','Day 6 · Live case observation · Track A')]].map(([name,img,text])=>`<article class="card venue"><img src="/v2/${img}" width="68" height="68" loading="lazy" alt=""><div><h3>${name}</h3><p>${text}</p></div></article>`).join('')}</div></div></section>
  <section class="section" id="faq"><div class="wrap schedule-grid"><div><p class="eyebrow">${tr('الأسئلة الشائعة','FAQs')}</p><h2>${tr('قبل ما تختار مسارك','Before you choose a track')}</h2></div><div>${faqs.map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>
  <section class="section registration" id="register"><div class="wrap schedule-grid"><div><p class="eyebrow">${tr('الخطوة التالية','Next step')}</p><h2 tabindex="-1">${tr('تسجيل الاهتمام بالكورس','Register interest in the course')}</h2><p class="intro">${tr('اختيار المسار وتسجيل الاهتمام خطوة أولية، مش تأكيد للحجز.','Choosing a track and registering interest is an initial step, not a confirmed booking.')}</p><p class="preview-note" id="preview-note">${demo}</p></div>
  <form id="interest" class="card form" aria-describedby="preview-note" autocomplete="off"><label>${tr('المسار التدريبي','Training track')}<select id="selected" required><option value="">${tr('اختار المسار','Choose a track')}</option>${trackNames.map((name,i)=>`<option value="${letters[i]}">${letters[i]} · ${name}</option>`).join('')}</select></label>
  <label>${tr('الاسم التجريبي','Sample name')}<input required placeholder="${tr('مثال: طبيب تجريبي','Example: Demo Physician')}" maxlength="90"></label>
  <label>${tr('بريد إلكتروني تجريبي (اختياري)','Sample email (optional)')}<input type="email" dir="ltr" placeholder="doctor@example.com" maxlength="120"></label>
  <label>${tr('التخصص','Specialty')}<select required><option value="">${tr('اختار التخصص','Choose a specialty')}</option>${specialties.map(s=>`<option>${s}</option>`).join('')}</select></label>
  <button class="button primary" type="submit" disabled>${tr('عاين خطوة التقديم','Preview the application step')}</button><p role="status" id="form-result" tabindex="-1" hidden></p></form></div></section>
  </main><footer><div class="wrap footer"><strong>CSI · Comprehensive Spine Intervention</strong><a href="${tr('/','/CSI-v6-en.html')}">${tr('النسخة الأصلية','Original version')}</a></div></footer>
  <dialog id="quiz" aria-labelledby="quiz-title"><div class="dialog-top"><h2 id="quiz-title">${tr('اختار مسارك','Find your track')}</h2><button type="button" id="close-quiz" aria-label="${tr('إغلاق','Close')}">×</button></div><form id="quiz-form"><label>${tr('إيه هدفك الأساسي؟','What is your main goal?')}<select id="goal" required><option value="">${tr('اختار هدف','Choose a goal')}</option>${trackNames.map((name,i)=>`<option value="${letters[i]}">${name}</option>`).join('')}</select></label><label>${tr('عندك خبرة في التدخلات أو الفلوروسكوبي؟','Do you have intervention or fluoroscopy experience?')}<select id="experience" required><option value="">${tr('اختار إجابة','Choose an answer')}</option><option value="yes">${tr('نعم','Yes')}</option><option value="no">${tr('لا / مش متأكد','No / not sure')}</option></select></label><button class="button primary">${tr('اعرض الترشيح','Show recommendation')}</button></form><p id="quiz-result" tabindex="-1" hidden></p><a class="button outline" id="quiz-track" href="#register" hidden>${tr('اختار المسار المقترح','Choose suggested track')}</a></dialog>
  </body></html>`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.argv[2]) throw new Error('Pass the static output directory');
  for (const [name, data] of bundle()) {
    const dest = join(process.argv[2], 'v2', name);
    mkdirSync(join(dest, '..'), {recursive:true});
    writeFileSync(dest, data);
  }
}
