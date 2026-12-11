/* Native Canvas metrics; caller supplies font, columns and layout calibration. */
function layoutTextPhrases(ctx,paragraphs,cfg,maxPhraseWords=3){
  const lines=[],nodes=[];
  for(let col=0;col<paragraphs.length;col++){
    const x=cfg.columnX?cfg.columnX[col]:(col?cfg.right:cfg.left);let y=cfg.baseline;
    for(const paragraph of paragraphs[col].trim().split(/\n\s*\n/)){
      const words=paragraph.trim().split(/\s+/).filter(Boolean);
      let row=[];
      function flush(){
        if(!row.length)return;
        const text=row.join(' '),line={text,x,y,col,index:lines.length};lines.push(line);
        // Generate semantic word and phrase candidates from live text.
        for(let a=0;a<row.length;a++)for(let n=1;n<=Math.min(maxPhraseWords,row.length-a);n++){
          const label=row.slice(a,a+n).join(' ');
          const prefix=a?row.slice(0,a).join(' ')+' ':'';
          const left=x+ctx.measureText(prefix).width;
          const m=ctx.measureText(label),w=m.width;
          if(n>1&&w>(cfg.maxPhraseWidth??205))continue;
          const stop=/^(the|a|an|in|of|to|and|or|it|is|at|we|our|with|on|but|as)$/i.test(label.replace(/[.,:]/g,''));
          const [padX,above,below]=cfg.phrasePadding??[2.5,15.5,4.0];
          const b=[left-padX,y-above,left+w+padX,y+below];
          nodes.push({id:nodes.length,line:line.index,col,a,n,label,x:left,y,b,
                      weight:(stop?.32:1)*(n>1?.63:1)});
        }
        y+=cfg.lineHeight;row=[];
      }
      for(const token of words){
        const proposed=[...row,token].join(' ');
        if(row.length&&ctx.measureText(proposed).width>cfg.columnWidths[col])flush();
        row.push(token);
      }
      flush();y+=cfg.paragraphGap*cfg.lineHeight;
    }
  }
  return {lines,nodes};
}
