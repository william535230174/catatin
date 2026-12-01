(() => {
  const button = document.getElementById("ftUp");
  if (!button) return;
  button.addEventListener("click", () => {
    const floating = document.querySelector(".to-top");
    if (floating) floating.click();
    else scrollTo({ top: 0, behavior: "smooth" });
  });
})();
