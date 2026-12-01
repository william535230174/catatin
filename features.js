(() => {
  const mark = () => {
    if (typeof slides === "undefined") return;
    slides.forEach((s, k) => {
      s.dataset.pos = k === cur ? "active" : k < cur ? "before" : "after";
    });
  };

  const baseGo = go;
  go = (i) => {
    baseGo(i);
    mark();
  };

  const baseBuild = buildDemo;
  buildDemo = () => {
    baseBuild();
    mark();
  };

  mark();
})();
