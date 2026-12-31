import os,cv2,numpy as np,time,sys
from numba import njit

F=np.load('F.npy');a=np.load('a.npy');h,w=a.shape
if not os.path.exists('F2.npy'):
    u8=(np.clip(F,0,1)*255).astype(np.uint8);mk=np.zeros((h,w),np.uint8)
    for x0,y0,x1,y1 in[(866,786,886,828),(891,776,911,832),(914,792,932,832)]:cv2.rectangle(mk,(x0*2,y0*2),(x1*2,y1*2),255,-1)
    b=mk>0; src=np.roll(u8,-74*2,0) # siding just above/below, same board spacing
    sub=cv2.inpaint(u8[1500:1720,1700:1900],mk[1500:1720,1700:1900],5,cv2.INPAINT_TELEA);u8[1500:1720,1700:1900]=sub
    F=u8.astype(np.float32)/255;np.save('F2.npy',F)
F=np.load('F2.npy')
G=(F@np.array([.114,.587,.299],np.float32)); 
G8=cv2.createCLAHE(2.2,(10,8)).apply((np.clip(G,0,1)*255).astype(np.uint8)).astype(np.float32)/255
G=.45*G+.55*G8; a=a.copy();a[int(120*h/1100):int(180*h/1100),int(1270*w/1518):int(1330*w/1518)]=0;a[int(188*h/1100):int(222*h/1100),int(806*w/1518):int(835*w/1518)]=0
G=1-(1-G)*a
def flow(g,s1,s2):
    b=cv2.GaussianBlur(g,(0,0),s1); gx=cv2.Scharr(b,-1,1,0)/16;gy=cv2.Scharr(b,-1,0,1)/16
    xx,yy,xy=[cv2.GaussianBlur(q,(0,0),s2) for q in(gx*gx,gy*gy,gx*gy)]
    th=.5*np.arctan2(2*xy,xx-yy)+np.pi/2
    coh=np.sqrt((xx-yy)**2+4*xy*xy)/(xx+yy+1e-7)
    return th.astype(np.float32),coh.astype(np.float32),(xx+yy)
t1,c1,e1=flow(G,1.0,2.6); t2,c2,e2=flow(G,2,14)
k=((c1>.35)&(e1>2e-5)); th=np.where(k,t1,t2).astype(np.float32)
tx,ty=np.cos(th),np.sin(th)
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
import os
if not os.path.exists('L.npy'):
    H=fdog(G,np.cos(t1),np.sin(t1),.8,1.35,.985,5.); np.save('L.npy',H)
H=np.load('L.npy'); L=np.where(H>0,0,-np.tanh(H*80)); L=(np.clip((L-.14)/.62,0,1)*np.clip(a*1.5,0,1)).astype(np.float32)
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
cs=6
Y,X=np.mgrid[0:h,0:w].astype(np.float32);X=X/w*1518;Y=Y/h*1100
def fbm(sc,seed,o=5):
    r=np.random.default_rng(seed);z=np.zeros((h//4,w//4),np.float32);am=1
    for i in range(o):
        n=max(2,int(w/4/sc*2**i));m=max(2,int(h/4/sc*2**i));z+=am*cv2.resize(r.random((m+3,n+3)).astype(np.float32),(w//4,h//4),interpolation=cv2.INTER_CUBIC);am*=.5
    z=(z-z.mean())/z.std();return cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)
pts=np.array([(300,535),(440,368),(608,403),(750,340),(800,345),(920,412),(1150,378),(1258,560),(1230,615),(1195,620),(1195,745),(1282,790),(1262,880),(1240,960),(270,960),(270,735),(395,690),(395,545)])
hm=np.zeros((h,w),np.uint8);cv2.fillPoly(hm,[(pts/np.array([1518,1100])*np.array([w,h])).astype(np.int32)],1);hm=cv2.GaussianBlur(hm.astype(np.float32),(0,0),1.5)
s01=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
hm=hm*(1-.2*s01(Y,865,935));near=.8*s01(Y,850,910)                       # hedges, wall, grass
oak=s01(X,255,300)*(1-s01(X,815,850))*(1-s01(Y,330,420))
depth=np.maximum.reduce([hm,near,oak*.72,np.full_like(hm,.42)])
maple=np.exp(-(((X-155)/150)**2+((Y-790)/190)**2)**2);depth=np.maximum(depth,maple*.75)
depth=np.maximum(depth,np.exp(-(((X-1420)/130)**2+((Y-770)/190)**2)**2)*.6)
bg=np.clip(1-hm-near-oak,0,1)*(1-s01(X,930,960)*s01(520-Y,0,30))   # hill and undergrowth, not the bare branches
ang=np.deg2rad(-58)+fbm(260,21,3)*.16
bx=cv2.GaussianBlur((bg>.5).astype(np.float32),(0,0),3)
tx=np.where(bx>.5,np.cos(ang),tx).astype(np.float32);ty=np.where(bx>.5,np.sin(ang),ty).astype(np.float32)
D=1-cv2.GaussianBlur(G,(0,0),2.2)*bx-G*(1-bx); want=np.clip((D-.2)/.7,0,1)**1.35*.66*depth
W=cv2.resize(want.astype(np.float32),(w//cs+1,h//cs+1),interpolation=cv2.INTER_AREA)
C=(L*(.35+.6*depth)*(1-.72*bx)).astype(np.float32); cov=cv2.resize(C,(w//cs+1,h//cs+1),interpolation=cv2.INTER_AREA).astype(np.float32)*.8
coh=np.where(bx>.5,.45,np.where(k,c1,c2*.7)).astype(np.float32)
n1=hatch(C,cov,W,tx,ty,coh,cs,3000000,1,.9,1.7,10,64,0.,.05,.8)
n2=hatch(C,cov,W,tx,ty,coh,cs,2500000,2,.8,1.6,8,30,1.05,.36,.85)
print(n1,n2)
# the edge where the drawing turns into paper: torn cloud, not an airbrushed oval
def warp(z,amt,seed):
    u=fbm(260,seed,4)*amt;v=fbm(260,seed+1,4)*amt
    return cv2.remap(z,(np.tile(np.arange(w,dtype=np.float32),(h,1))+u).astype(np.float32),(np.tile(np.arange(h,dtype=np.float32)[:,None],(1,w))+v).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
cl=warp(fbm(330,3,7),60,40); fine=fbm(60,8,5); gr=fbm(14,77,4)
left=np.where(X>250,60,60+75*s01(Y,300,520)-20*s01(Y,560,760)).astype(np.float32); base=1082-np.maximum(0,X-640)*.052
sd=np.minimum.reduce([(X-left)/150,(1475-X)/150,(base-Y)/75+np.minimum(0,(np.minimum(X-190,1400-X))/140),(Y+80)/90]);sd=np.minimum(sd,1.6)
keep=s01(sd+cl*.20+fine*.10+gr*.07,.22,.74)
keep=np.maximum(keep,hm*s01(980-Y,0,60)*s01(X,250,330))
np.save('keep.npy',keep.astype(np.float32))
g3=cv2.bilateralFilter(G.astype(np.float32),0,.1,5)
wash=np.clip(1-g3,0,1)**1.1*a*(.30+.32*depth)
halo=np.clip(cv2.GaussianBlur((sd>.1).astype(np.float32),(0,0),110),0,1)
stain=(s01(cl,.1,1.9)*.55+s01(np.abs(fine+cl)*-1+.5,.1,.5)*.0)*halo*(1-keep*.8)*.26
paper=np.array([213,225,234],np.float32)/255;ink=np.array([22,28,36],np.float32)/255;sep=np.array([84,102,118],np.float32)/255
fade=np.exp(-((np.minimum(X,1518-X))/60)**2)+np.exp(-((np.minimum(Y+20,1100-Y))/22)**2); stain=stain*s01(np.minimum.reduce([X,1518-X,Y,1100-Y]),6,190); keep=keep*np.clip(1-fade*(Y>60),0,1)
T=np.clip(wash*keep+stain,0,1)[...,None]
o=paper*(1-T)+sep*T
K=(np.clip(C-(1-keep)*.45,0,1)*np.clip(keep*1.9,0,1))[...,None]; o=o*(1-K)+ink*K
np.save('ink_rgb.npy',o.astype(np.float32))
S=lambda n,im:cv2.imwrite(n,cv2.resize((np.clip(im,0,1)*255).astype(np.uint8),(1518,1100),interpolation=cv2.INTER_AREA))
S('ink-s.png',o);cv2.imwrite('ink-z.png',(o*255).astype(np.uint8)[700:1500,300:1700])
# colour
F3=F.copy();b,g_,r_=[F3[...,i] for i in range(3)]
tree=(1-hm)*(1-s01(Y,600,700))
g2=np.minimum(g_,r_*1.0);b2=np.minimum(b,g2*.86);g_=g_*(1-tree)+g2*tree;b=b*(1-tree)+b2*tree
lum=.114*b+.587*g_+.299*r_; blu=s01(b-np.maximum(r_,g_),.01,.12)*.55
F3=np.stack([b*(1-blu)+lum*blu,g_*(1-blu)+lum*blu,r_*(1-blu)+lum*blu],-1)
F3=np.clip(F3,0,1)**.86*np.array([.955,.99,1.02],np.float32);F3=np.clip(F3,0,1)
F3=np.clip(F3+(F3-cv2.GaussianBlur(F3,(0,0),1.6))*.35,0,1)
kp=s01(sd+cl*.22+fine*.12+gr*.05,.42,1.08);kp=np.maximum(kp,hm/np.maximum(hm.max(),1e-3)*s01(985-Y,0,50)*s01(X,250,330));al=(a*kp)[...,None];ph=paper*(1-stain[...,None])+sep*stain[...,None];ph=ph*(1-al)+F3*al
np.save('ph_rgb.npy',ph.astype(np.float32));S('ph-s.png',ph)
m=s01(X+fine*7+cl*4,814,834)[...,None];S('both.png',o*(1-m)+ph*m)

# layers for the page
from PIL import Image
Ti=T[...,0];Ki=K[...,0];Ai=1-(1-Ti)*(1-Ki);col=(sep*(Ti*(1-Ki))[...,None]+ink*Ki[...,None])/np.maximum(Ai,1e-3)[...,None]
al1=al[...,0];Ap=1-(1-al1)*(1-Ai);cp=(F3*al+col*(Ai*(1-al1))[...,None])/np.maximum(Ap,1e-3)[...,None]   # colour runs out into the drawing
O=sys.argv[1]
for n,c,A in(('ink',col,Ai),('home',cp,Ap)):
    im=np.dstack([np.clip(c,0,1)*A[...,None],A]).astype(np.float32)
    for W_ in(2600,1300):
        r=cv2.resize(im,(W_,round(W_*h/w)),interpolation=cv2.INTER_AREA);A_=r[...,3:];rgb=np.clip(r[...,:3]/np.maximum(A_,1e-3),0,1)[...,::-1]
        rgb=np.where(A_<.004,.88,rgb)
        Image.fromarray((np.dstack([rgb,A_])*255+.5).astype(np.uint8)).save(f'{O}/{n}-{W_}.avif',quality=(50 if n=='ink' else 58)+(5 if W_<2000 else 0),speed=5)
# torn seam: transparent on the left, solid on the right
sw,sh=240,1600;r=np.random.default_rng(5);z=np.zeros((sh,sw),np.float32);am=1
for i in range(6):
    z+=am*cv2.resize(r.random((8*2**i+2,2+2**i)).astype(np.float32),(sw,sh),interpolation=cv2.INTER_CUBIC);am*=.62
z=(z-z.mean())/z.std();xx=np.linspace(-1,1,sw)[None];m=s01(xx+z*.22,-.14,.14);m[:,:2]=0;m[:,-6:]=1
Image.fromarray(np.dstack([np.zeros((sh,sw,3),np.uint8),(m*255).astype(np.uint8)])).save(f'{O}/seam.webp',lossless=True)
