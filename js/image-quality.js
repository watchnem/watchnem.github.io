(function () {
  'use strict';
  const key = 'image-quality';
  function readQuality() { try { return localStorage.getItem(key) === 'high'; } catch (_) { return false; } }
  function bloggerUrl(value, high) {
    if (!value) return value;
    let url;
    try { url = new URL(value, document.baseURI); } catch (_) { return value; }
    if (url.hostname !== 'blogger.googleusercontent.com') return value;
    const size = high ? 's0' : 's1600';
    if (url.pathname.startsWith('/img/a/')) {
      url.pathname = url.pathname.replace(/=s\d+$/, '') + '=' + size;
    } else if (url.pathname.startsWith('/img/b/')) {
      if (/\/s\d+\//.test(url.pathname)) url.pathname = url.pathname.replace(/\/s\d+\//, '/' + size + '/');
      else if (/=s\d+$/.test(url.pathname)) url.pathname = url.pathname.replace(/=s\d+$/, '=' + size);
      else return value;
    } else return value;
    return url.href;
  }
  function apply(high) {
    document.querySelectorAll('[data-image-quality]').forEach(function (input) {
      input.checked = high;
      const state = high ? '고화질' : '저화질';
      const action = high ? '저화질로 변경' : '고화질로 변경';
      const description = '사진 화질: ' + state + '. ' + action;
      const stateLabel = input.parentElement.querySelector('[data-image-quality-state]');
      const actionLabel = input.parentElement.querySelector('[data-image-quality-action]');
      if (stateLabel) stateLabel.textContent = '사진 화질: ' + state;
      if (actionLabel) actionLabel.textContent = action;
      input.setAttribute('aria-label', description);
      input.parentElement.title = description;
    });
    document.querySelectorAll('[data-quality-choice]').forEach(function (button) {
      button.setAttribute('aria-pressed', String((button.dataset.qualityChoice === 'high') === high));
    });
    document.querySelectorAll('.post-content img').forEach(function (img) {
      ['data-srcset', 'srcset'].forEach(function (attr) {
        const value = img.getAttribute(attr);
        if (value) {
          const next = value.split(',').map(function (candidate) {
            return candidate.replace(/^(\s*)(\S+)/, function (_, space, url) { return space + bloggerUrl(url, high); });
          }).join(',');
          if (next !== value) img.setAttribute(attr, next);
        }
      });
      ['data-src', 'src'].forEach(function (attr) {
        const value = img.getAttribute(attr);
        if (value) { const next = bloggerUrl(value, high); if (next !== value) img.setAttribute(attr, next); }
      });
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    apply(readQuality());
    document.querySelectorAll('[data-quality-choice]').forEach(function (button) {
      button.addEventListener('click', function () {
        const high = button.dataset.qualityChoice === 'high';
        try { localStorage.setItem(key, high ? 'high' : 'low'); } catch (_) {}
        apply(high);
      });
    });
    document.querySelectorAll('[data-image-quality]').forEach(function (input) {
      input.addEventListener('change', function () {
        try { localStorage.setItem(key, input.checked ? 'high' : 'low'); } catch (_) {}
        apply(input.checked);
      });
    });
  });
  window.addEventListener('storage', function (event) { if (event.key === key) apply(readQuality()); });
}());
