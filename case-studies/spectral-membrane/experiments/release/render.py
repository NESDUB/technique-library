import numpy as np
from pathlib import Path
shader=Path(__file__).with_name("candidate.frag").read_text()
import ctypes as C, ctypes.util, os
os.environ.setdefault("EGL_PLATFORM","surfaceless")
egl=C.CDLL(ctypes.util.find_library("EGL"))
gl=C.CDLL(ctypes.util.find_library("GL"))
EGLDisplay=C.c_void_p; EGLint=C.c_int; EGLBoolean=C.c_uint
def bind(lib,name,ret,args):
    fn=getattr(lib,name); fn.restype=ret; fn.argtypes=args; return fn
get_display=bind(egl,'eglGetDisplay',EGLDisplay,[C.c_void_p])
initialize=bind(egl,'eglInitialize',EGLBoolean,[EGLDisplay,C.POINTER(EGLint),C.POINTER(EGLint)])
dpy=get_display(None); major=EGLint(); minor=EGLint()
ok=initialize(dpy,C.byref(major),C.byref(minor))
print('Surfaceless EGL initialization:',bool(ok),f'{major.value}.{minor.value}')
print('Desktop OpenGL shader functions present:',hasattr(gl,'glCreateShader'))
# Render the final shader in a real headless OpenGL ES context.
# This does not require browser navigation.
choose=bind(egl,'eglChooseConfig',EGLBoolean,[EGLDisplay,C.POINTER(EGLint),C.POINTER(C.c_void_p),EGLint,C.POINTER(EGLint)])
bind_api=bind(egl,'eglBindAPI',EGLBoolean,[C.c_uint])
pbuffer=bind(egl,'eglCreatePbufferSurface',C.c_void_p,[EGLDisplay,C.c_void_p,C.POINTER(EGLint)])
create_ctx=bind(egl,'eglCreateContext',C.c_void_p,[EGLDisplay,C.c_void_p,C.c_void_p,C.POINTER(EGLint)])
make_current=bind(egl,'eglMakeCurrent',EGLBoolean,[EGLDisplay,C.c_void_p,C.c_void_p,C.c_void_p])
def ia(*x):return (EGLint*len(x))(*x)
cfg=C.c_void_p(); count=EGLint()
assert choose(dpy,ia(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3038),C.byref(cfg),1,C.byref(count)) and count.value
assert bind_api(0x30A0)
surf=pbuffer(dpy,cfg,ia(0x3057,500,0x3056,500,0x3038))
ctx=create_ctx(dpy,cfg,None,ia(0x3098,2,0x3038))
assert surf and ctx and make_current(dpy,surf,surf,ctx)
getstr=bind(gl,'glGetString',C.c_char_p,[C.c_uint])
print("Renderer:",getstr(0x1F01).decode(),"|",getstr(0x1F02).decode())
def compile_gl(kind,src):
    handle=bind(gl,'glCreateShader',C.c_uint,[C.c_uint])(kind)
    text=C.c_char_p(src.encode())
    bind(gl,'glShaderSource',None,[C.c_uint,C.c_int,C.POINTER(C.c_char_p),C.c_void_p])(handle,1,C.byref(text),None)
    bind(gl,'glCompileShader',None,[C.c_uint])(handle)
    status=C.c_int()
    bind(gl,'glGetShaderiv',None,[C.c_uint,C.c_uint,C.POINTER(C.c_int)])(handle,0x8B81,C.byref(status))
    log=C.create_string_buffer(4096)
    bind(gl,'glGetShaderInfoLog',None,[C.c_uint,C.c_int,C.c_void_p,C.c_void_p])(handle,4096,None,log)
    print('Shader compilation:',bool(status.value),log.value.decode())
    assert status.value
    return handle
vertex='attribute vec2 a_pos; void main(){gl_Position=vec4(a_pos,0.,1.);}'
vs=compile_gl(0x8B31,vertex); fs=compile_gl(0x8B30,shader)
program=bind(gl,'glCreateProgram',C.c_uint,[])()
attach=bind(gl,'glAttachShader',None,[C.c_uint,C.c_uint])
attach(program,vs);attach(program,fs)
bind(gl,'glLinkProgram',None,[C.c_uint])(program)
status=C.c_int()
bind(gl,'glGetProgramiv',None,[C.c_uint,C.c_uint,C.POINTER(C.c_int)])(program,0x8B82,C.byref(status))
print('Program link:',bool(status.value))
assert status.value
# Execute the linked shader, with the selected material parameters.
use=bind(gl,'glUseProgram',None,[C.c_uint]); use(program)
loc=bind(gl,'glGetUniformLocation',C.c_int,[C.c_uint,C.c_char_p])
uni=bind(gl,'glUniform1f',None,[C.c_int,C.c_float])
uni2=bind(gl,'glUniform2f',None,[C.c_int,C.c_float,C.c_float])
attrib=bind(gl,'glGetAttribLocation',C.c_int,[C.c_uint,C.c_char_p])(program,b'a_pos')
buf=C.c_uint()
bind(gl,'glGenBuffers',None,[C.c_int,C.POINTER(C.c_uint)])(1,C.byref(buf))
bind(gl,'glBindBuffer',None,[C.c_uint,C.c_uint])(0x8892,buf)
vertices=np.array([-1,-1,3,-1,-1,3],dtype=np.float32)
bind(gl,'glBufferData',None,[C.c_uint,C.c_ssize_t,C.c_void_p,C.c_uint])(0x8892,vertices.nbytes,vertices.ctypes.data,0x88E4)
bind(gl,'glEnableVertexAttribArray',None,[C.c_uint])(attrib)
bind(gl,'glVertexAttribPointer',None,[C.c_uint,C.c_int,C.c_uint,C.c_ubyte,C.c_int,C.c_void_p])(attrib,2,0x1406,0,0,None)
viewport=bind(gl,'glViewport',None,[C.c_int,C.c_int,C.c_int,C.c_int])
draw=bind(gl,'glDrawArrays',None,[C.c_uint,C.c_int,C.c_int])
read=bind(gl,'glReadPixels',None,[C.c_int,C.c_int,C.c_int,C.c_int,C.c_uint,C.c_uint,C.c_void_p])
params=dict(radius=.412,scale=5.5,radial=1.1,warp=20,dispersion=.85,gain=1.2,grain=.045,duration=1.92,seed=17,motion=1.,twist=.055,exposure=.25,spread=.11,detail=.45)
def gpu_frame(t,w=500,h=500, overrides={}):
    viewport(0,0,w,h); uni2(loc(program,b'u_res'),w,h)
    for k,v in {**params,**overrides,'time':t}.items():
        uni(loc(program,('u_'+k).encode()),v)
    draw(4,0,3)
    pixels=np.empty((h,w,4),dtype=np.uint8)
    read(0,0,w,h,0x1908,0x1401,pixels.ctypes.data)
    return pixels[::-1,:,:3].copy()


import sys,json
from PIL import Image
cfg=json.loads(sys.argv[1]);params=cfg['params'];frames=np.stack([gpu_frame(t,w=cfg.get('size',360),h=cfg.get('size',360)) for t in cfg['times']]);np.save(sys.argv[2],frames)
