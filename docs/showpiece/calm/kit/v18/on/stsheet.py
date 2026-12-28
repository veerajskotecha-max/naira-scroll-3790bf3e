"""PYTHONPATH=py:../models:../all:on:q python3 on/stsheet.py <out> <per row> <name> ...   on her ear: as packed now | from the sharp photo"""
import sys; out,cols,L=sys.argv[1],int(sys.argv[2]),sys.argv[3:]; sys.argv=['earbig','x','1','300']
import studio as S; S.sheet(L,out,cols)
