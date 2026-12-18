// Embedded players report playback only. The top document owns the UI and title lookup.
if (window !== window.top) {
  const report = video => {
    if (video?.tagName !== 'VIDEO' || document.hidden || video.clientWidth < 280 ||
        video.clientHeight < 150 || (video.duration > 0 && video.duration <= 25) ||
        (video.muted && video.loop)) return;
    chrome.runtime.sendMessage({ type: 'wos:embed-playback', playing: !video.paused }).catch(() => {});
  };
  for (const type of ['playing', 'pause', 'ended']) {
    document.addEventListener(type, event => report(event.target), true);
  }
  for (const video of document.querySelectorAll('video')) if (!video.paused) report(video);
}
