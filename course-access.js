/* Weekly navigation. Viewing the material list leaves the active lesson unchanged. */
(function () {
  'use strict';
  const app = window.CourseApp;
  const mirror = location.hostname.endsWith('github.io');
  const origin = mirror ? 'https://kamu-diplomasisi-yumusak-guc.mtoman.chatgpt.site' : '';
  const copy = {
    tr: {
      week: 'Hafta', choose: 'Haftalık materyaller', lesson: 'Dersi aç', notes: 'Ders notu',
      pdf: 'PDF indir', sources: 'Kaynaklar ve ödev', media: 'Video ve podcast', submit: 'Ödev teslimi',
      slides: 'Sunum (PPTX)', previous: 'Önceki hafta', next: 'Sonraki hafta',
      clear: 'Aramayı ve filtreleri temizle', instructor: 'Dr Murat Toman · Hitit Üniversitesi',
      account: 'Süre kaydı ve ödev teslimi için öğrenci hesabınıza giriş yapın.',
      publicPage: 'Bu sayfada süre kaydedilmez. Süre kaydı ve ödev teslimi için öğrenci alanına geçin.',
      startCourse: 'Haftalık program', courseMapTitle: 'Derse doğrudan geçiş',
      courseEyebrow: '0467519 · Lisansüstü ders', metaLevel: 'Yüksek lisans', metaInteractive: '7,5 AKTS'
    },
    en: {
      week: 'Week', choose: 'Weekly materials', lesson: 'Open lesson', notes: 'Lecture notes',
      pdf: 'Download PDF', sources: 'Sources and assignment', media: 'Video and podcast', submit: 'Submit assignment',
      slides: 'Slides (PPTX)', previous: 'Previous week', next: 'Next week',
      clear: 'Clear search and filters', instructor: 'Dr Murat Toman · Hitit University',
      account: 'Sign in to your student account to record study time and submit work.',
      publicPage: 'This page does not record study time. Use the student workspace to record time and submit work.',
      startCourse: 'Weekly programme', courseMapTitle: 'Go to a lesson',
      courseEyebrow: '0467519 · Graduate course', metaLevel: 'Master’s level', metaInteractive: '7.5 ECTS'
    }
  };
  for (const lang of ['tr','en']) {
    const { startCourse, courseMapTitle, courseEyebrow, metaLevel, metaInteractive } = copy[lang];
    Object.assign(app.UI_TEXT[lang], { startCourse, courseMapTitle, courseEyebrow, metaLevel, metaInteractive });
  }
  const byId = id => document.getElementById(id);
  const current = () => app.state.openWeek || 1;
  let selected = current();
  let lastOpen = current();

  function updateLinks() {
    const lang = app.state.language;
    const base = window.CourseSimple.notePath(selected);
    const links = document.querySelector('#courseAccess .access-links');
    byId('accessTitle').textContent = byId('accessWeek').selectedOptions[0].text;
    links.querySelector('.access-notes').href = base + '.html';
    links.querySelector('.access-pdf').href = base + '.pdf';
    links.querySelector('.access-submit').href = origin + '/classroom?course=pd&unit=' + selected + '&lang=' + lang;
    byId('classJoin').href = links.querySelector('.access-submit').href;
    byId('classJoin').textContent = lang === 'tr' ? 'Derse kaydol ve ödev teslim et' : 'Enrol and submit work';
    byId('classReview').href = origin + '/instructor?course=pd&lang=' + lang;
    byId('classReview').textContent = lang === 'tr' ? 'Öğretim elemanı girişi' : 'Instructor access';
    // Reuse the language-specific filename from the existing downloads section.
    const deck = document.querySelectorAll('#downloadGrid .download-week-card')[selected-1]
      ?.querySelector('a.presentation-download[hreflang="'+lang+'"]');
    const slides = links.querySelector('.access-slides');
    slides.hidden = !deck;
    if (deck) slides.href = deck.getAttribute('href');
    else slides.removeAttribute('href');
  }
  function updateActive() {
    if (!byId('accessWeek')) return;
    if (current() !== lastOpen) {
      selected = lastOpen = current();
      byId('accessWeek').value = String(selected);
      updateLinks();
    }
    byId('continueCourse').textContent = app.t('continueWeek',{week:current()});
    document.querySelectorAll('[data-map-week]').forEach(button => {
      if (Number(button.dataset.mapWeek) === current()) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
  }
  function render() {
    const toolbar = byId('courseAccess');
    if (!toolbar) return;
    const lang = app.state.language, t = copy[lang];
    toolbar.setAttribute('aria-label', t.choose);
    toolbar.innerHTML = `
      <div class="access-heading">
        <label for="accessWeek">${t.choose}</label>
        <div class="access-select">
          <span id="accessTitle" aria-hidden="true"></span>
          <select id="accessWeek"></select>
        </div>
      </div>
      <nav class="access-links" aria-label="${t.choose}">
        <button type="button" data-access="lesson">${t.lesson}</button>
        <a class="access-notes">${t.notes}</a>
        <a class="access-pdf" download>${t.pdf}</a>
        <button type="button" data-access="sources">${t.sources}</button>
        <button type="button" data-access="media">${t.media}</button>
        <a class="access-submit">${t.submit}</a>
        <a class="access-slides" download>${t.slides}</a>
      </nav>
      <p class="access-account">${mirror ? t.publicPage : t.account}</p>`;
    const select = byId('accessWeek');
    for (const item of window.COURSE_SYLLABUS[lang].weeks) {
      select.add(new Option(t.week+' '+item.week+' · '+item.title, item.week, false, item.week === selected));
    }
    select.addEventListener('change', () => {
      selected = Number(select.value);
      updateLinks();
    });
    updateLinks();
    byId('courseInstructor').textContent = t.instructor;
    const logo = document.querySelector('.hitit-logo');
    if (logo) {
      logo.src = '../brand/hitit-' + lang + '.png';
      logo.alt = lang === 'en' ? 'Hitit University' : 'Hitit Üniversitesi';
    }
    byId('clearCourseFilters').textContent = t.clear;
    document.querySelectorAll('.week-card').forEach(card => {
      const n = Number(card.dataset.week);
      let links = card.querySelector('.week-pagination');
      if (!links) {
        links = document.createElement('nav');
        links.className = 'week-pagination';
        card.appendChild(links);
      }
      links.setAttribute('aria-label', t.week+' '+n);
      links.innerHTML = (n>1 ? '<button type="button" data-access-week="'+(n-1)+'">'+t.previous+'</button>' : '<span></span>') +
        '<a href="#haftalar">'+t.week+' '+n+' / 14</a>' +
        (n<14 ? '<button type="button" data-access-week="'+(n+1)+'">'+t.next+'</button>' : '<span></span>');
    });
    updateActive();
  }
  function openMedia(week) {
    window.CourseSite.openWeek(week, 'resources', true);
    const card = document.querySelector('.week-card[data-week="'+week+'"]');
    const media = card?.querySelector('.optional-media');
    if (media) {
      media.open = true;
      window.requestAnimationFrame(() => {
        const recommended = card.querySelector('.weekly-external-media');
        const target = recommended || media;
        target.scrollIntoView({block:'start',behavior:'auto'});
        const heading = recommended ? recommended.querySelector('h3') : media.querySelector('summary');
        if (recommended) heading.tabIndex = -1;
        heading.focus({preventScroll:true});
      });
    }
  }
  function revealHash(hash) {
    let target;
    try { target = byId(decodeURIComponent(hash.slice(1))); } catch { return; }
    for (let node=target; node; node=node.parentElement) if (node.tagName === 'DETAILS') node.open = true;
  }
  document.addEventListener('DOMContentLoaded', () => {
    const enrol = document.createElement('a');
    enrol.id = 'classJoin';
    enrol.className = 'button primary';
    document.querySelector('.intro-actions').prepend(enrol);
    const instructorLink = document.createElement('a');
    instructorLink.id = 'classReview';
    (document.querySelector('.site-footer .footer-links') || byId('main')).append(instructorLink);
    const section = document.createElement('section');
    section.id = 'courseAccess';
    section.className = 'course-access';
    const snapshot = document.querySelector('.course-snapshot');
    snapshot.before(section);
    const help = document.createElement('details');
    help.className = 'access-guide';
    const title = document.createElement('summary');
    title.dataset.i18n = 'courseWorkspace';
    help.append(title, snapshot.querySelector('p'), snapshot.querySelector('ol'));
    snapshot.removeAttribute('aria-labelledby');
    byId('snapshotTitle').replaceWith(help);
    document.querySelector('.intro-copy').append(snapshot);
    const instructor = document.createElement('p');
    instructor.id = 'courseInstructor';
    instructor.className = 'course-instructor';
    byId('course-title').after(instructor);
    const clear = document.createElement('button');
    clear.id = 'clearCourseFilters';
    clear.className = 'clear-course-filters';
    clear.type = 'button';
    document.querySelector('.filter-row').after(clear);
    clear.addEventListener('click', () => {
      const search = byId('weekSearch');
      search.value = '';
      byId('searchBothLanguages').checked = false;
      document.querySelector('[data-filter="all"]').click();
      search.focus();
    });
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-access], [data-access-week]');
      if (button) {
        if (button.dataset.accessWeek) window.CourseSite.openWeek(Number(button.dataset.accessWeek),'lesson',true);
        else if (button.dataset.access === 'media') openMedia(selected);
        else window.CourseSite.openWeek(selected,button.dataset.access === 'sources' ? 'resources' : 'lesson',true);
      }
      const anchor = event.target.closest('a[href^="#"]');
      if (anchor) revealHash(anchor.getAttribute('href'));
    });
    app.translateStatic();
    render();
    revealHash(location.hash);
  });
  app.subscribe(render);
  window.addEventListener('course-view-change', updateActive);
  window.addEventListener('hashchange', () => revealHash(location.hash));
})();
