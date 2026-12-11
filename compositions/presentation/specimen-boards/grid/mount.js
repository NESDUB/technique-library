/* A board composes already compatible presentations, never copies renderer code. */
function mountSpecimenBoard(container,registry,entries,options={}){
  if(!container?.ownerDocument||typeof registry?.mount!=="function"||!Array.isArray(entries)||entries.length===0)throw Error("Invalid specimen board");
  const columns=options.columns??2;
  if(!Number.isInteger(columns)||columns<1||columns>12)throw Error("Invalid board column count");
  const doc=container.ownerDocument,shell=doc.createElement("section");
  shell.className="specimen-board";shell.style.setProperty("--board-columns",String(columns));
  shell.setAttribute("aria-label",options.label||"Specimen board");
  container.append(shell);
  const children=[];
  let disposed=false;
  function dispose(){
    if(disposed)return;disposed=true;
    const errors=[];
    for(const child of [...children].reverse())try{child.dispose();}catch(error){errors.push(error);}
    shell.remove();
    if(errors.length)throw new AggregateError(errors,"Board disposal failed");
  }
  try{
    for(const entry of entries){
      const cell=doc.createElement("article");cell.className="specimen-board-cell";
      shell.append(cell);
      if(entry.label){const caption=doc.createElement("h2");caption.className="specimen-board-label";caption.textContent=entry.label;cell.append(caption);}
      children.push(registry.mount(cell,entry.definition,entry.presentation,entry.options||{}));
    }
  }catch(error){try{dispose();}catch(cleanupError){throw new AggregateError([error,cleanupError],"Board mount failed");}throw error;}
  return Object.freeze({shell,children:Object.freeze([...children]),dispose});
}
