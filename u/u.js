/* Study Hub: show a course a learner made (u/?c=<id>), with the same engine and progress tracking as
   every other course. Progress key: studyhub-course-u-<id> (synced and scored like the built-in courses). */
(function () {
  'use strict';
  var U = window.UserCourse, view = document.getElementById('view'), bar = document.getElementById('ubar');
  var id = (new URLSearchParams(location.search).get('c') || '').replace(/[^\w-]/g, '');
  var esc = U.esc;
  function fail(title, body) {
    view.innerHTML = '<section class="uempty"><h1>' + esc(title) + '</h1><p>' + body + '</p><p><a class="btn primary" href="../create/">Make your own course</a> <a class="btn" href="../#community">Browse community courses</a></p></section>';
  }
  if (!id) return fail('No course chosen', 'This link is missing its course. Open a course from your profile or the community list.');

  function wait(cb, n) { if (window.HubAccount) return cb(window.HubAccount); if ((n || 0) > 300) return fail('Could not load', 'The account layer did not start. Reload the page.'); setTimeout(function () { wait(cb, (n || 0) + 1); }, 30); }
  wait(function (A) {
    A.getCourse(id).then(function (c) {
      if (!c) return fail('Course not found', 'It may have been deleted, or the link is wrong.');
      start(A, c);
    }, function (e) {
      var code = e && e.code;
      if (code === 'permission-denied') {
        // private courses are visible only to their owner: wait for sign-in to settle, then retry once
        A.onChange(function once(acc) {
          if (once.done) return; once.done = true;
          if (!acc.user) return fail('This course is private', 'Only its author can open it. If it is yours, <button class="btn primary" type="button" data-signin>sign in</button> to see it.');
          acc.getCourse(id).then(function (c) { c ? start(acc, c) : fail('Course not found', 'It may have been deleted.'); }, function () { fail('This course is private', 'Only its author can open it.'); });
        });
      } else fail('Could not load the course', esc(e && e.message || 'Check your connection and reload.'));
    });
  });

  function start(A, c) {
    document.documentElement.style.setProperty('--fam-accent', c.accent);
    window.COURSE_KEY = 'studyhub-course-u-' + c.id;
    var C = window.COURSE = U.toCourse(c);
    var mine = A.user && A.user.uid === c.owner;
    var vis = { private: 'Private: only you', link: 'Anyone with the link', public: 'Public: listed in the community' }[c.visibility];
    C.onRender = function (where) {
      bar.hidden = false;
      bar.innerHTML = '<div class="ubar-in"><span class="ubar-by">' + (mine ? '<b>Your course</b> · ' + esc(vis) : 'A community course by ' + (c.ownerHandle ? '<a href="../me/#@' + esc(c.ownerHandle) + '">' + esc(c.ownerName) + '</a>' : '<b>' + esc(c.ownerName) + '</b>')) + '</span>' +
        '<span class="ubar-act">' + (c.visibility !== 'private' ? '<button class="ubtn" type="button" data-share>Copy link</button>' : '') + (mine ? '<a class="ubtn primary" href="../create/#' + esc(c.id) + '">Edit course</a>' : '<a class="ubtn" href="../create/">Make your own</a>') + '</span></div>';
      if (where === 'home' && !C.lessons.length) view.insertAdjacentHTML('beforeend', '<p class="uempty">This course has no lessons yet.</p>');
    };
    bar.onclick = function (e) {
      if (!e.target.closest('[data-share]')) return;
      var url = location.origin + location.pathname + '?c=' + c.id;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { e.target.textContent = 'Link copied'; }, function () { prompt('Copy this link', url); });
    };
    var s = document.createElement('script'); s.src = '../shared/course.js'; document.body.appendChild(s);
  }
})();
