"""The pen: line drawing along edges, and hatching strokes that follow the surface. Shared by pen.py and scenes.py."""
import cv2,numpy as np
from numba import njit
def flow(g,s1,s2):
    b=cv2.GaussianBlur(g,(0,0),s1); gx=cv2.Scharr(b,-1,1,0)/16;gy=cv2.Scharr(b,-1,0,1)/16
    xx,yy,xy=[cv2.GaussianBlur(q,(0,0),s2) for q in(gx*gx,gy*gy,gx*gy)]
    th=.5*np.arctan2(2*xy,xx-yy)+np.pi/2
    coh=np.sqrt((xx-yy)**2+4*xy*xy)/(xx+yy+1e-7)
    return th.astype(np.float32),coh.astype(np.float32),(xx+yy)
@njit(fastmath=True,cache=True)
def bil(I,x,y):
    x0=int(x);y0=int(y);fx=x-x0;fy=y-y0
    return (I[y0,x0]*(1-fx)+I[y0,x0+1]*fx)*(1-fy)+(I[y0+1,x0]*(1-fx)+I[y0+1,x0+1]*fx)*fy
@njit(fastmath=True,cache=True,parallel=False)
def fdog(G,tx,ty,sc,ss,rho,sm):
    h,w=G.shape;H=np.zeros((h,w),np.float32);R=int(3*ss)+1
    for y in range(R+2,h-R-3):
        for x in range(R+2,w-R-3):
            nx=-ty[y,x];ny=tx[y,x];a=b=wa=wb=0.
            for i in range(-R,R+1):
                v=bil(G,x+nx*i,y+ny*i);g1=np.exp(-i*i/(2*sc*sc));g2=np.exp(-i*i/(2*ss*ss));a+=v*g1;wa+=g1;b+=v*g2;wb+=g2
            H[y,x]=a/wa-rho*b/wb
    O=np.zeros((h,w),np.float32);M=int(2*sm)
    for y in range(6,h-6):
        for x in range(6,w-6):
            s=H[y,x];W=1.
            for sg in(-1.,1.):
                px=float(x);py=float(y);dx=tx[y,x]*sg;dy=ty[y,x]*sg
                for i in range(1,M):
                    px+=dx;py+=dy
                    if px<5 or py<5 or px>w-6 or py>h-6:break
                    q=int(py+.5);r=int(px+.5);ux=tx[q,r];uy=ty[q,r]
                    if ux*dx+uy*dy<0:ux=-ux;uy=-uy
                    dx=ux;dy=uy;g=np.exp(-i*i/(2*sm*sm));s+=bil(H,px,py)*g;W+=g
            O[y,x]=s/W
    return O
@njit(fastmath=True,cache=True)
def hatch(C,cov,want,tx,ty,coh,cs,n,seed,wmin,wmax,Lmin,Lmax,rot,floor,op):
    np.random.seed(seed);h,w=C.shape;k=0
    for _ in range(n):
        x=np.random.random()*(w-60)+30;y=np.random.random()*(h-60)+30
        q=int(y);r=int(x);res=want[q//cs,r//cs]-cov[q//cs,r//cs]
        if want[q//cs,r//cs]<floor or res<.03 or np.random.random()>res*2.5:continue
        k+=1;ln=Lmin+(Lmax-Lmin)*np.random.random()*(.25+.75*coh[q,r]);wd=wmin+(wmax-wmin)*min(1.,want[q//cs,r//cs])*(.6+.4*np.random.random())
        j=(np.random.random()-.5)*.16
        ca=np.cos(rot+j);sa=np.sin(rot+j);ux=tx[q,r]*ca-ty[q,r]*sa;uy=tx[q,r]*sa+ty[q,r]*ca
        px=x;py=y;dx=-ux;dy=-uy
        # walk back half, then draw forward
        for i in range(int(ln/2)):
            nx=px+dx;ny=py+dy
            if nx<12 or ny<12 or nx>w-13 or ny>h-13:break
            Q=int(ny);R=int(nx)
            if want[Q//cs,R//cs]<floor*.6:break
            px=nx;py=ny;vx=tx[Q,R]*ca-ty[Q,R]*sa;vy=tx[Q,R]*sa+ty[Q,R]*ca
            s=1. if vx*dx+vy*dy>0 else -1.
            dx=dx*.72+vx*s*.28;dy=dy*.72+vy*s*.28;m=1/np.sqrt(dx*dx+dy*dy);dx*=m;dy*=m
        dx=-dx;dy=-dy
        for i in range(int(ln)):
            t=i/ln;hw=.5*wd*min(1.,min(t/.18,(1-t)/.38))**.6
            B=int(hw+1.6)
            for yy in range(int(py)-B,int(py)+B+2):
                for xx in range(int(px)-B,int(px)+B+2):
                    d=np.sqrt((xx-px)**2+(yy-py)**2);v=min(1.,max(0.,hw+.5-d))*op
                    if v>C[yy,xx]:
                        cov[yy//cs,xx//cs]+=(v-C[yy,xx])/(cs*cs);C[yy,xx]=v
            nx=px+dx;ny=py+dy
            if nx<12 or ny<12 or nx>w-13 or ny>h-13:break
            Q=int(ny);R=int(nx)
            if want[Q//cs,R//cs]<floor*.5:break
            px=nx;py=ny;vx=tx[Q,R]*ca-ty[Q,R]*sa;vy=tx[Q,R]*sa+ty[Q,R]*ca
            s=1. if vx*dx+vy*dy>0 else -1.
            dx=dx*.72+vx*s*.28;dy=dy*.72+vy*s*.28;m=1/np.sqrt(dx*dx+dy*dy);dx*=m;dy*=m
    return k

s01=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fbm(w,h,sc,seed,o=5):
    r=np.random.default_rng(seed);z=np.zeros((h//4,w//4),np.float32);am=1
    for i in range(o):
        n=max(2,int(w/4/sc*2**i));m=max(2,int(h/4/sc*2**i));z+=am*cv2.resize(r.random((m+3,n+3)).astype(np.float32),(w//4,h//4),interpolation=cv2.INTER_CUBIC);am*=.5
    z=(z-z.mean())/z.std();return cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)
