"""on/both.png = her photo with her hand on it: PYTHONPATH=py python3 on/both.py"""
import cv2,numpy as np
B=cv2.imread('on/her.png').astype(np.float32)[...,:3]; h=cv2.imread('on/hand.png',-1).astype(np.float32); H=min(len(B),len(h),1682); a=h[:H,:,3:]/255; V=B[:H]*(1-a)+h[:H,:,:3]*a; cv2.imwrite('on/both.png',V.clip(0,255).round().astype(np.uint8)); print(V.shape)
