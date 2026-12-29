// Loads Cloudflare Web Analytics, except for the site owner's own visits.
//   https://pahutyakv.github.io/?stats=off   stop counting this browser
//   https://pahutyakv.github.io/?stats=on    count it again
// The choice is stored in the browser, so open the link once in every browser and on the phone.
(function () {
  var KEY = 'stats-off';
  var HOST = 'pahutyakv.github.io';
  var TOKEN = '604cb13262054c5f866db2d63b106a71';

  function isOff() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function notify(text) {
    var box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.textContent = text;
    box.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;' +
      'max-width:calc(100vw - 32px);padding:12px 18px;border-radius:10px;background:#1f2937;color:#fff;' +
      'font:500 15px/1.4 Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)';
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 6000);
  }

  var url = new URL(location.href);
  var choice = url.searchParams.get('stats');
  if (choice === 'off' || choice === 'on') {
    try {
      if (choice === 'off') localStorage.setItem(KEY, '1');
      else localStorage.removeItem(KEY);
    } catch (e) { /* storage is blocked, reported below */ }

    var saved = isOff() === (choice === 'off');
    notify(!saved ? 'Could not save: this browser blocks site storage.'
      : choice === 'off' ? 'Your visits from this browser are no longer counted.'
      : 'Visits from this browser are counted again.');

    url.searchParams.delete('stats');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  }

  // Local previews are not counted either.
  if (location.hostname !== HOST || isOff()) return;

  var script = document.createElement('script');
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
  document.head.appendChild(script);
})();
