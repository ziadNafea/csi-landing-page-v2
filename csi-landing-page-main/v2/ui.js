const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const tr = (ar, en) => document.documentElement.lang === 'ar' ? ar : en;

const video = $('#film');
const play = $('#play');
play.hidden = false;
const updateVideo = () => {
  play.textContent = video.paused ? tr('شغّل العرض', 'Play animation') : tr('أوقف العرض مؤقتًا', 'Pause animation');
};
video.addEventListener('play', updateVideo);
video.addEventListener('pause', updateVideo);
video.addEventListener('error', () => {
  video.classList.add('failed');
  play.disabled = true;
  play.textContent = tr('العرض غير متاح', 'Animation unavailable');
});
play.addEventListener('click', () => {
  if (!video.paused) { video.pause(); return; }
  if (!video.getAttribute('src')) video.src = video.dataset.src;
  video.play().catch(updateVideo);
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) video.pause();
  }).observe(video);
}

$('#currency').hidden = false;
$('#currency').addEventListener('change', (event) => {
  all('[data-fee]').forEach(price => { price.hidden = price.dataset.fee !== event.target.value; });
});
$('#comparison-link').addEventListener('click', () => { $('#compare').open = true; });

const selected = $('#selected');
const registrationTitle = $('#register h2');
const form = $('#interest');
const result = $('#form-result');
function select(track) {
  selected.value = track;
  result.hidden = true;
  registrationTitle.focus({preventScroll:true});
}
all('[data-track]').forEach(link => link.addEventListener('click', () => select(link.dataset.track)));
form.addEventListener('input', () => { result.hidden = true; });
form.querySelector('button').disabled = false;
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const track = selected.value;
  form.reset();
  selected.value = track;
  result.textContent = tr(`تمت معاينة الخطوة للمسار ${track}. لم يتم إرسال أي بيانات أو حجز مقعد.`, `Preview completed for track ${track}. No details were sent and no seat was reserved.`);
  result.hidden = false;
  result.focus();
});

const quiz = $('#quiz');
const quizForm = $('#quiz-form');
const answer = $('#quiz-result');
const quizTrack = $('#quiz-track');
const quizButton = $('#open-quiz');
if (typeof quiz.showModal === 'function') quizButton.hidden = false;
function resetAnswer() { answer.hidden = quizTrack.hidden = true; }
quizButton.addEventListener('click', () => { quizForm.reset(); resetAnswer(); quiz.showModal(); });
$('#close-quiz').addEventListener('click', () => quiz.close());
quizForm.addEventListener('change', resetAnswer);
quizForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const track = $('#goal').value;
  const check = track === 'C' && $('#experience').value === 'no';
  answer.textContent = check
    ? tr('المسار C أقرب لهدفك، لكن يُفضّل خبرة سابقة. راجع متطلبات المسار قبل ما تختار.', 'Track C is closest to your goal, but prior experience is recommended. Check its requirements before choosing.')
    : tr(`المسار ${track} أقرب لهدفك. الترشيح إرشادي وليس تأكيدًا للأهلية أو الحجز.`, `Track ${track} is closest to your goal. This is guidance, not confirmation of eligibility or a booking.`);
  quizTrack.dataset.recommendation = track;
  quizTrack.href = check ? '#tracks' : '#register';
  quizTrack.textContent = check ? tr('راجع المسارات','Review tracks') : tr('اختار المسار المقترح','Choose suggested track');
  answer.hidden = quizTrack.hidden = false;
  answer.focus();
});
quizTrack.addEventListener('click', () => {
  quiz.close();
  if (quizTrack.hash === '#register') select(quizTrack.dataset.recommendation);
});
