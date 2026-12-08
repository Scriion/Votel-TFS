/* On Your Own Terms waitlist page.
   When the link carries ?email= (from /masterclass or an email), the form hides the name and
   email boxes (its hidden fields read the address). This adjusts the heading to match and
   offers a way to use a different email (e.g. a shared device or a forwarded link). */
(function () {
  var email = '';
  try { email = (new URLSearchParams(window.location.search).get('email') || '').trim(); } catch (e) { email = ''; }
  if (!email || email.indexOf('@') < 1) return;
  var section = document.getElementById('join');
  if (!section) return;
  var h2 = section.querySelector('h2');
  if (h2) { h2.textContent = 'Join the waitlist'; }
  var note = document.createElement('p');
  note.className = 'known-email';
  note.textContent = "I'll use the email address I already have for you, so there's nothing to type. ";
  var other = document.createElement('a');
  other.href = window.location.pathname;
  other.textContent = 'Use a different email';
  note.appendChild(other);
  if (h2 && h2.nextSibling) { section.insertBefore(note, h2.nextSibling); } else { section.appendChild(note); }
})();
