/* Canvas-focused Space toggles the canonical playback control. */
function bindCanvasSpace(stage, control) {
  if (!stage || !control) throw new Error('Canvas Space: missing stage or playback control');
  if (!control.matches('button,input[type="checkbox"]')) {
    throw new Error('Canvas Space: playback control must be a button or checkbox');
  }
  const editable = 'input,textarea,select,button,a[href],label,summary,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="switch"],[role="slider"],[role="textbox"],[role="listbox"],[role="option"]';
  const controller = new AbortController();
  const options = {signal:controller.signal};
  const addedTabIndex = !stage.hasAttribute('tabindex');
  if (addedTabIndex) stage.tabIndex = 0;
  stage.addEventListener('pointerdown', event => {
    if (event.target.closest?.(editable)) return;
    stage.focus({preventScroll:true});
  }, options);
  stage.addEventListener('keydown', event => {
    if (event.target !== stage || stage.ownerDocument.activeElement !== stage) return;
    if (event.code !== 'Space' && event.key !== ' ') return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
    if (event.defaultPrevented || control.disabled || control.getAttribute('aria-disabled') === 'true') return;
    event.preventDefault();
    if (!event.repeat) control.click();
  }, options);
  return () => {
    controller.abort();
    if (addedTabIndex && stage.getAttribute('tabindex') === '0') stage.removeAttribute('tabindex');
  };
}

/* Canonical playback action shared by visible and bare presentations. */
function toggleSpecimenPlayback(host) {
  const clock=host.timeline;
  if(!clock)throw Error("Specimen has no playback capability");
  const state=clock.get();
  if(state.playing){clock.pause();return;}
  if(state.duration!==null&&state.time>=state.duration){
    if(state.seekable)clock.seek(0);else host.reset();
  }
  clock.play();
}
