// Shows a short message passed in the URL hash, e.g. /#msg=Post deleted
(function () {
  const params = new URLSearchParams(location.hash.slice(1));
  const msg = params.get('msg');
  if (!msg) return;
  const box = document.getElementById('notice');
  box.textContent = msg;
  box.hidden = false;
})();
