// ローディング: ファーストビュー（.p-hero）の画像がすべて読み込まれ、かつ最低表示時間が過ぎたら終える。
// 読み込みが終わらなくても、最長時間で打ち切る（画像が壊れていても画面が出なくならないように）。
(() => {
  const loading = document.querySelector('.l-loading');
  if (!loading) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MIN_MS = reduced ? 300 : 1400; // 輪が寄って重なるのを見せる時間
  const MAX_MS = 5000;
  const EXIT_MS = reduced ? 300 : 1300; // 板が抜け終わるまで（CSS の transition の最長 = 0.35s 遅延 + 0.7s）

  const waitImage = (img) =>
    img.complete
      ? Promise.resolve()
      : new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });

  // <picture> の img は現在の画面幅に合う 1 枚だけを待つ（loading="lazy" のものはファーストビューにない）
  const images = [...document.querySelectorAll('.p-hero img, .l-header img')].filter((img) => img.loading !== 'lazy');
  const loaded = Promise.all(images.map(waitImage));
  const minimum = new Promise((resolve) => setTimeout(resolve, MIN_MS));
  const timeout = new Promise((resolve) => setTimeout(resolve, MAX_MS));

  Promise.race([Promise.all([loaded, minimum]), timeout]).then(() => {
    loading.classList.add('is-done');
    setTimeout(() => loading.classList.add('is-hidden'), EXIT_MS);
  });
})();

// 04 TIMETABLE の日付タブ（5/15 SAT / 5/16 SUN）の切り替え。
// 選んだタブに is-active を付け、aria-selected と、対応する表（パネル）の hidden を切り替える。
(() => {
  const tabs = document.querySelectorAll('.p-timetable__tab');
  if (!tabs.length) return;

  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });
})();
