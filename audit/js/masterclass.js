/* The Capacity Audit masterclass: reports how far she has watched.
   Sends {email, event, video} to the Votel webhook (workflow "masterclass_progress")
   once at 20% ("started") and once at 75% ("watched") of the video.
   Counts only the furthest point reached by actually playing: skipping ahead doesn't count.
   No ?email= in the address: the video still plays, nothing is reported. */
(function () {
  var ENDPOINT = 'https://app.votel.ai/api/webhooks/157bd1fc-1975-455f-8ad2-b45bd5a57f2e/eb25da6e-743f-4ec9-82ec-a265c8374920/78fb2679-9da3-43bb-bd1b-eadf631cd4b9';
  var VIDEO_ID = 'masterclass-v1';   // change for a new cut, so earlier flags don't block it
  var MARKS = [
    { event: 'started', at: 0.20 },
    { event: 'watched', at: 0.75 }
  ];

  var email = '';
  try { email = (new URLSearchParams(window.location.search).get('email') || '').trim(); } catch (e) { email = ''; }

  // Cohort waitlist button: carry her email across. The waitlist form's hidden field reads it
  // and hides the name and email boxes, so she only ticks consent.
  var cohortLink = document.getElementById('cohort-link');
  if (cohortLink && email && email.indexOf('@') > 0) {
    cohortLink.href = cohortLink.href.split('?')[0] + '?email=' + encodeURIComponent(email);
  }

  var video = document.getElementById('masterclass-video');
  if (!video || ENDPOINT.indexOf('https://') !== 0) return;
  if (!email || email.indexOf('@') < 1) return;

  var prefix = 'tfs_mc:' + VIDEO_ID + ':' + email.toLowerCase() + ':';
  function load(k) { try { return window.localStorage.getItem(prefix + k); } catch (e) { return null; } }
  function save(k, v) { try { window.localStorage.setItem(prefix + k, v); } catch (e) { /* private mode etc. */ } }

  // The furthest point she has reached by playing (seconds). Kept across refreshes, so
  // resuming from where she left off still counts.
  var furthest = parseFloat(load('furthest')) || 0;
  var last = video.currentTime || 0;
  var pending = {};

  // Votel's webhook sends no CORS headers, so a JSON request (which needs a preflight) is
  // blocked before it leaves the browser. A text/plain POST is a "simple" request: it is
  // sent, and only the reply is hidden from the page. So: sendBeacon (survives the tab
  // closing), else fetch with mode no-cors. We can't read the reply, so it's marked sent
  // once the browser has queued it.
  function send(event) {
    if (pending[event] || load(event) === 'sent') return;
    pending[event] = true;
    var body = JSON.stringify({ email: email, event: event, video: VIDEO_ID });
    var queued = false;
    try {
      if (navigator.sendBeacon) {
        queued = navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
      }
    } catch (e) { queued = false; }
    if (!queued) {
      try {
        window.fetch(ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: body
        });
        queued = true;
      } catch (e) { queued = false; }
    }
    if (queued) { save(event, 'sent'); } else { pending[event] = false; }
  }

  function check() {
    var d = video.duration;
    if (!d || !isFinite(d)) return;
    for (var i = 0; i < MARKS.length; i++) {
      if (furthest >= MARKS[i].at * d) send(MARKS[i].event);
    }
  }

  video.addEventListener('timeupdate', function () {
    var t = video.currentTime;
    var step = t - last;
    var rate = Math.max(1, video.playbackRate || 1);
    // Count it only if this is ordinary playback (a small step forward) that started
    // inside what she has already reached. A seek past that point doesn't move it.
    if (!video.seeking && step > 0 && step <= 1.5 * rate + 0.5 && last <= furthest + 1 && t > furthest) {
      furthest = t;
      save('furthest', String(Math.round(furthest * 10) / 10));
      check();
    }
    last = t;
  });
  video.addEventListener('seeked', function () { last = video.currentTime; });
  video.addEventListener('loadedmetadata', check);
})();
