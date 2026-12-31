"""The other drawings on the page: the phone off the hook, one house in three stages, and a street of five.
   Run in the folder that holds the photos: python3 scenes.py <photos> <repo>/public/house [phone|stages|street ...]"""
import cv2,sys,numpy as np
from PIL import Image
from strokes import *
SRC,OUT,WHAT=sys.argv[1],sys.argv[2],sys.argv[3:] or ['phone','stages','street']
INK=np.array([36,28,22],np.float32)/255;SEP=np.array([118,102,84],np.float32)/255
def sky(f,poly):
    h,w=f.shape[:2];u=(f*255).astype(np.uint8);H,S,V=cv2.split(cv2.cvtColor(u,cv2.COLOR_BGR2HSV))
    b,g,r=[f[...,i] for i in range(3)]
    m=(((H>85)&(H<125)&(S>28)&(V>95)&(b>r+.05))|((S<48)&(V>150)&(b>=r-.02))).astype(np.uint8)
    solid=np.zeros((h,w),np.uint8);cv2.fillPoly(solid,[(np.array(p)/100*[w,h]).astype(np.int32) for p in poly],1);m[solid>0]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));n,l=cv2.connectedComponents(m)
    top=np.unique(l[:max(3,h//50)]);keep=np.isin(l,top[top>0]).astype(np.float32)
    # small holes of sky between leaves
    keep=np.maximum(keep,m*(cv2.blur(keep,(61,61))>.08))
    return 1-cv2.GaussianBlur(keep,(0,0),.9),cv2.GaussianBlur(solid.astype(np.float32),(0,0),1.5)
def draw(f,a,near,keep,tone=.62,lines=1.,hatchy=True,wash=.4,seed=1,wmax=1.7):
    h,w=a.shape;G=f@np.array([.114,.587,.299],np.float32)
    G8=cv2.createCLAHE(2.2,(8,6)).apply((np.clip(G,0,1)*255).astype(np.uint8)).astype(np.float32)/255;G=.5*G+.5*G8;G=1-(1-G)*a
    t1,c1,e1=flow(G,1.,2.6);t2,c2,e2=flow(G,2,14);k=(c1>.35)&(e1>2e-5);th=np.where(k,t1,t2).astype(np.float32)
    H=fdog(G,np.cos(t1),np.sin(t1),.8,1.35,.985,5.);L=np.where(H>0,0,-np.tanh(H*80));L=(np.clip((L-.14)/.62,0,1)*np.clip(a*1.5,0,1)*(.3+.7*near)*lines).astype(np.float32)
    C=L.copy()
    if hatchy:
        far=(near<.5)&(a>.4);ang=np.deg2rad(-58)+fbm(w,h,260,21,3)*.16
        tx=np.where(far,np.cos(ang),np.cos(th)).astype(np.float32);ty=np.where(far,np.sin(ang),np.sin(th)).astype(np.float32)
        C[far]*=.45;cs=6;want=np.clip((1-G-.2)/.7,0,1)**1.35*tone*(.45+.55*near)
        W=cv2.resize(want.astype(np.float32),(w//cs+1,h//cs+1),interpolation=cv2.INTER_AREA);cov=cv2.resize(C,(w//cs+1,h//cs+1),interpolation=cv2.INTER_AREA).astype(np.float32)*.8
        coh=np.where(k,c1,c2*.7).astype(np.float32);n=int(w*h*.45)
        hatch(C,cov,W,tx,ty,coh,cs,n,seed,.9,wmax,10,64,0.,.05,.8);hatch(C,cov,W,tx,ty,coh,cs,n,seed+1,.8,wmax,8,30,1.05,.36,.85)
    K=np.clip(C-(1-keep)*.45,0,1)*np.clip(keep*1.9,0,1)
    T=np.clip(1-cv2.bilateralFilter(G.astype(np.float32),0,.1,5),0,1)**1.1*a*(.4+.6*near)*wash*keep
    A=1-(1-T)*(1-K);col=(SEP*(T*(1-K))[...,None]+INK*K[...,None])/np.maximum(A,1e-3)[...,None]
    return np.dstack([col*A[...,None],A]).astype(np.float32)          # premultiplied, RGB
def over(t,b):return t+b*(1-t[...,3:])
def save(im,name,sizes,q=52):
    for W in sizes:
        r=cv2.resize(im,(W,round(W*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA);A=r[...,3:];c=np.clip(r[...,:3]/np.maximum(A,1e-3),0,1);c=np.where(A<.004,.8,c)
        Image.fromarray((np.dstack([c,A])*255+.5).astype(np.uint8)).save(f'{OUT}/{name}-{W}.avif',quality=q,speed=5)
    p=np.array([234,225,213],np.float32)/255;r=cv2.resize(im,(1500,round(1500*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA)
    Image.fromarray(((r[...,:3]+p*(1-r[...,3:]))*255).astype(np.uint8)).save(f'see-{name}.png')
def load(i,w,crop=(0,0,100,100)):
    f=cv2.imread(f'{SRC}/{i}.jpg');h0,w0=f.shape[:2];x0,y0,x1,y1=[v/100 for v in crop];f=f[int(y0*h0):int(y1*h0),int(x0*w0):int(x1*w0)]
    return cv2.resize(f,(w,round(w*f.shape[0]/f.shape[1])),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def edge(w,h,l,r,b,seed,t=-50):
    """1 in the picture, 0 on the paper; the sides given in percent, torn by noise."""
    X=np.tile(np.linspace(0,100,w,dtype=np.float32),(h,1));Y=np.tile(np.linspace(0,100,h,dtype=np.float32)[:,None],(1,w))
    sd=np.minimum.reduce([(X-l)/9,(r-X)/9,(b-Y)/8,(Y-t)/9]);sd=np.minimum(sd,1.6)
    return s01(sd+fbm(w,h,w/5,seed,7)*.22+fbm(w,h,w/28,seed+1,5)*.1,.2,.75)

if 'phone' in WHAT:
    f=load('1556474560-501713f158a7',2600);h,w=f.shape[:2];g=f.mean(2);f=np.clip((f-.0)/.86,0,1)**.8
    a=np.clip((.93-cv2.GaussianBlur(g,(0,0),1))/.12,0,1).astype(np.float32);k=np.minimum(1,edge(w,h,-20,120,120,4))
    save(draw(f,a,np.ones((h,w),np.float32),k,tone=.68,wash=.5,wmax=2.),'phone',(2200,1100))
if 'stages' in WHAT:
    c=(16,20,100,99);f=load('1787094468864-c12ea3b491a6',2600,c);h,w=f.shape[:2]
    P=[[(31,62),(36,55.6),(45,50.5),(74,34.6),(78.5,33.6),(91,55),(91,91),(29,91),(29,68)]];B=[(29,60),(40,45),(72,30),(74,22),(78,22),(80,30),(95,56),(91,58),(91,91),(29,91)]
    y0,y1,x0,x1=[int(v) for v in(h*.82,h*.93,w*.69,w*.755)];sh=int(w*.075);m=np.zeros((h,w),np.float32);m[y0:y1,x0:x1]=1;m=cv2.GaussianBlur(m,(0,0),9)[...,None];f=f*(1-m)+np.roll(f,(sh//9,sh),(0,1))*m   # an alarm company's sign
    B=[((x-c[0])/(c[2]-c[0])*w,(y-c[1])/(c[3]-c[1])*h) for x,y in B];bm=np.zeros((h,w),np.uint8);cv2.fillPoly(bm,[np.array(B,np.float32).astype(np.int32)],1)
    P=[[((x-c[0])/(c[2]-c[0])*100,(y-c[1])/(c[3]-c[1])*100) for x,y in p] for p in P]
    a,_=sky(f,P);solid=cv2.GaussianBlur(bm.astype(np.float32),(0,0),1.5)*a;Y=np.linspace(0,1,h,dtype=np.float32)[:,None];near=np.maximum(solid,.35+.4*s01(np.tile(Y,(1,w)),.55,.85));k=edge(w,h,1,99,97,14);k=np.maximum(k,solid*s01(np.tile(1-Y,(1,w)),.1,.16))
    one=draw(f,a,np.maximum(near*0+.25,solid),np.minimum(edge(w,h,1,99,93,14),1)*np.maximum(.35,solid),lines=.8,hatchy=False,wash=0)
    two=draw(f,a,near,k)
    ki=np.maximum(edge(w,h,7,92,90,14),solid*s01(np.tile(1-Y,(1,w)),.1,.16))*a;F=np.clip(f[...,::-1],0,1)**.95*np.array([1.02,.99,.94],np.float32);lu=F@np.array([.3,.59,.11],np.float32);F=np.clip(F*.86+lu[...,None]*.14,0,1)
    three=over(np.dstack([F*ki[...,None],ki]).astype(np.float32),two)
    for n,i in (('stage-1',one),('stage-2',two),('stage-3',three)):save(i,n,(1800,900),54)
if 'street' in WHAT:
    # photo, crop, roofline that must stay solid, share of the street's width, centre, seed
    H=[('1629558010050-7dcdac8ce7ab',(4,24,100,97),[[(10,57),(20,45),(36,45),(36,33),(42,33),(42,46),(50,47),(65,36),(79,51),(88,46),(100,58),(100,95),(10,95)]],.245,.115),
       ('1773427657182-4776c4f5b363',(12,20,93,82),[[(20,53),(31,40),(68,40),(71,42),(80,54),(80,68),(20,68)]],.262,.325),
       ('1792716543476-0758eee6f6b8',(0,5,100,90),[[(6,64),(16,51),(29,52),(30,38),(64,39),(68,54),(75,54),(82,50),(94,67),(94,80),(6,80)]],.262,.525),
       ('1715886936104-33c737f33438',(3,18,98,96),[[(4,53),(14,33),(33,34),(48,22),(63,35),(70,35),(70,22),(75,22),(75,45),(86,34),(95,54),(88,57),(88,84),(12,84),(12,57)]],.215,.725),
       ('1783114481815-f3b64b1aa2c0',(17,35,100,88),[[(24,63),(32,47),(42,47),(44,42.5),(76,42),(78,46),(91,45.5),(98,63),(98,78),(26,78)]],.262,.895)]
    SW,SH=4600,1060;S=np.zeros((SH,SW,4),np.float32);base=[.80,.86,.88,.86,.88]
    for i,(p,c,poly,sh,cx) in enumerate(H):
        w=int(SW*sh);f=load(p,w,c);h=f.shape[0]
        if i==3:y0,y1,x0,x1=[int(v) for v in(h*.80,h*.88,w*.49,w*.58)];f[y0:y1,x0:x1]=cv2.GaussianBlur(f[y0:y1,x0:x1],(0,0),14)   # a house number
        poly=[[((x-c[0])/(c[2]-c[0])*100,(y-c[1])/(c[3]-c[1])*100) for x,y in q] for q in poly]
        a,solid=sky(f,poly);Y=np.tile(np.linspace(0,1,h,dtype=np.float32)[:,None],(1,w));near=np.maximum(solid,.4+.4*s01(Y,.6,.85));k=edge(w,h,2,98,97,30+i);k=np.maximum(k,solid*s01(1-Y,.06,.14))
        d=draw(f,a,near,k,tone=.6,seed=40+i,wmax=1.5);x=int(SW*cx-w/2);y=int(SH*.985-h*(1 if base[i] else 1));ys=max(0,-y);xs=max(0,-x);xe=min(w,SW-x)
        t=S[y+ys:y+h,x+xs:x+xe];S[y+ys:y+h,x+xs:x+xe]=over(d[ys:,xs:xe],t)
    save(S,'street',(3600,1800),50)
