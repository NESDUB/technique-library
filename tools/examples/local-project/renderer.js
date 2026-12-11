/* Deliberately project-local; this is a resolver example, not a registered specimen. */
function createLocalRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {render(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillRect((Math.sin(time) + 1) * (canvas.width - 10) / 2, canvas.height / 2, 10, 10);
  }};
}
