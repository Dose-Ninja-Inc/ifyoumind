// Hands the question to Release 0 in the URL fragment, which the browser never sends to a server.
document.getElementById('start').addEventListener('submit', function (event) {
  event.preventDefault();
  var input = document.getElementById('question');
  var error = document.getElementById('start-error');
  var q = input.value.trim();
  if (!q) { error.textContent = 'Type your question first. A few words is fine.'; input.focus(); return; }
  error.textContent = '';
  location.href = '/think/#q=' + encodeURIComponent(q.slice(0, 300));
});
