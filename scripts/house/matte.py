import cv2,numpy as np
from scipy import ndimage as nd
I=cv2.imread('full-1763326922008.jpg')
# crop in the 1500-wide frame: x 150..1500, y 0..1000 -> work at half of full size
I=I[0:4000,480:6000]; I=cv2.resize(I,None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA)
h,w=I.shape[:2]; print(w,h)
f=I.astype(np.float32)/255
Y,X=np.mgrid[0:h,0:w].astype(np.float32); x=X/w;y=Y/h
hsv=cv2.cvtColor(I,cv2.COLOR_BGR2HSV)
# sure sky: smooth blue
g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); var=cv2.blur(g*g,(15,15))-cv2.blur(g,(15,15))**2
sure=(hsv[...,0]>98)&(hsv[...,0]<122)&(hsv[...,1]>60)&(hsv[...,2]>110)&(var<2e-4)&(y<.45)
A=lambda m:np.stack([np.ones(m.sum()),x[m],y[m],x[m]**2,y[m]**2,x[m]*y[m],y[m]**3,x[m]**3],1)
co=[np.linalg.lstsq(A(sure),f[...,c][sure],rcond=None)[0] for c in range(3)]
al=np.ones((h,w),bool); S=(np.stack([A(al)@k for k in co],1)).reshape(h,w,3).astype(np.float32)
# unmix: how far below the sky colour, on the axis sky -> dark/warm
d=S-f; blue=d[...,0]; a=np.clip((np.maximum(blue,0)*1.0+np.abs(d[...,2])*.25-.035)/.33,0,1)
np.save('S.npy',S)
# everything under the skyline that belongs to the house is solid
P=lambda pts:np.array([[(px-120)/1380*w,py/1000*h] for px,py in pts],np.int32)
solid=np.zeros((h,w),np.uint8)
house=P([(395,480),(522,337),(672,366),(795,312),(828,292),(845,292),(845,318),(957,376),(1165,348),(1258,500),(1262,512),(1236,520),(1238,555),(1210,575),(1210,680),(1283,716),(1262,740),(1262,1000),(120,1000),(120,640),(380,660),(480,632),(480,500)])
cv2.fillPoly(solid,[house],1)
low=(y>.52); solid=np.maximum(solid,low.astype(np.uint8))
solid=nd.gaussian_filter(solid.astype(np.float32),1.2)
a=np.maximum(a,solid)
F=np.clip((f-(1-a[...,None])*S)/np.maximum(a[...,None],.12),0,1)
# despill: branches keep no blue
sp=np.clip(F[...,0]-np.maximum(F[...,1],F[...,2])*1.0,0,1)*(1-solid); F[...,0]-=sp
np.save('a.npy',a.astype(np.float32)); np.save('F.npy',F.astype(np.float32))
paper=np.array([216,227,235],np.float32)/255
cv2.imwrite('m.png',cv2.resize(((F*a[...,None]+paper*(1-a[...,None]))*255).astype(np.uint8),(1518,int(1518*h/w)),interpolation=cv2.INTER_AREA))
