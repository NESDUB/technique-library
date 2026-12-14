from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,base64
root=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':720,'height':900});page.set_content((root/'glass-marquee.html').read_text()); page.evaluate('study.seek(0)')
 cmd=['ffmpeg','-y','-loglevel','error','-f','image2pipe','-vcodec','png','-framerate','30','-i','-','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'recreation.mp4')]
 proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for i in range(279):
  data=page.evaluate('(t)=>{study.seek(t);return document.querySelector("canvas").toDataURL("image/png").split(",")[1]}',i/30)
  proc.stdin.write(base64.b64decode(data))
 proc.stdin.close(); assert proc.wait()==0; b.close()
