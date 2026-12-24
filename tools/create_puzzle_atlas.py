from PIL import Image,ImageDraw
# All original pixel sprites are authored at 48x48 on a common floor anchor.
sheet=Image.new("RGBA",(48*6,48*8))
def cell(row,col):
 im=Image.new("RGBA",(48,48));return im,ImageDraw.Draw(im)
def put(row,col,im):sheet.paste(im,(col*48,row*48))
def rect(d,xy,c):d.rectangle(xy,fill=c)
def poly(d,pts,c):d.polygon(pts,fill=c)
ink="#263042";edge="#465968";metal="#8198a4";light="#c0d3d4";copper="#dbaa60";gold="#ffdd8d";green="#78efd2";red="#f77569"
for row in (0,1):
 for f in range(6):
  im,d=cell(row,f); on=f in (1,2,3); broken=f>=4; accent=("#deb96d" if row==0 else "#c3a1f3") if not on else green
  poly(d,[(2,34),(8,28),(38,28),(46,34),(46,45),(2,45)],ink)
  poly(d,[(4,34),(10,29),(37,29),(44,34),(44,40),(4,40)],metal)
  rect(d,(5,41,43,44),edge);rect(d,(10,32,37,39),"#254e4d")
  for x in (10,36):
   rect(d,(x,34,x+2,38),copper);rect(d,(x+1,31,x+1,33),gold)
  if not broken:
   d.line([(13,36),(18,36),(18,32),(28,32),(28,37),(35,37)],fill=accent,width=2)
   rect(d,(21,33,26,39),ink);rect(d,(22,34,25,37),accent)
   if row==0:rect(d,(23,30,24,32),gold)
   else:poly(d,[(21,31),(23,29),(26,30),(24,32)],"#f0ddff")
  else:
   d.line([(13,36),(19,36),(19,32),(22,32)],fill=copper,width=2)
   d.line([(26,37),(30,37),(30,34),(35,34)],fill=copper,width=2)
   poly(d,[(23,29),(20,36),(24,39),(21,43),(26,39),(24,35),(28,30)],ink)
  if f in (2,3,4):
   for j,(x,y) in enumerate([(10,24),(21,20),(28,25),(37,22)]):
    y-=f*2+(j%2)*2
    rect(d,(x,y,x+1,y+1),gold if j%2 else green)
    if f==3:rect(d,(x-1,y+1,x+2,y+1),red)
  put(row,f,im)
for row in (2,3):
 for f in range(6):
  im,d=cell(row,f); open_=f>=3
  # steel safe / reinforced luggage crate
  poly(d,[(4,12),(10,6),(38,6),(44,12),(44,46),(4,46)],ink)
  rect(d,(7,13,41,43),edge if row==2 else "#805937");poly(d,[(7,12),(12,8),(37,8),(41,12)],light if row==2 else "#d3a068")
  rect(d,(10,16,38,40),"#344450" if row==2 else "#5c4130")
  if not open_:
   rect(d,(11,16,37,40),metal if row==2 else "#bc8249")
   rect(d,(12,17,36,19),light if row==2 else "#e9bd79")
   if row==2:
    for x in (14,32):rect(d,(x,20,x+2,38),edge)
    d.ellipse((19,22,31,34),fill=ink);d.ellipse((21,24,29,32),fill=light);rect(d,(25,23,26,33),edge);rect(d,(21,27,30,28),edge)
    rect(d,(31,35,35,37),copper)
   else:
    for x in (14,31):rect(d,(x,17,x+3,39),edge);rect(d,(x+1,18,x+2,38),metal)
    rect(d,(21,26,27,33),copper);rect(d,(23,28,25,31),ink)
   for i in range(f):
    x=14+i*10; d.line([(x,20),(x+3,24),(x,29),(x+4,34)],fill=ink,width=1)
  else:
   # door/lid swings out, then settles broken with its contents accessible
   if row==2:
    pts=[(8,15),(2 if f==3 else 0,11),(2 if f==3 else 0,40),(8,42)];poly(d,pts,metal);d.line(pts[:3],fill=light,width=1)
    rect(d,(12,36,38,39),edge)
   else:
    poly(d,[(6,13),(10,4 if f==3 else 1),(39,4 if f==3 else 1),(43,13)],"#a67343");d.line([(10,5),(39,5)],fill=gold,width=2)
    rect(d,(11,37,37,40),"#8c653c")
   if f<5:
    for j,(x,y) in enumerate([(3,24),(18,10),(33,13),(43,26),(29,3)]):
     y=max(1,y-(f-3)*4);rect(d,(x,y,min(x+2,47),y+2),gold if j%2 else light)
  put(row,f,im)
for f in range(6):
 im,d=cell(4,f)
 # root warning: striped cracked earth, flashing chevrons.
 poly(d,[(3,43),(9,38),(39,38),(45,43),(40,46),(8,46)],ink)
 rect(d,(5,42,43,45),"#8d553b")
 for x in (7,19,31):poly(d,[(x,42),(x+5,42),(x+8,45),(x+3,45)],gold if f%2==0 else red)
 for x in (10,24,38):
  y=34-(f%3)*3;poly(d,[(x-4,y),(x,y-6),(x+4,y),(x+2,y),(x,y-3),(x-2,y)],gold)
 d.line([(19,43),(24,39),(28,43),(32,40)],fill=ink,width=2)
 put(4,f,im)
 im,d=cell(5,f)
 # branching roots: growing from a fixed base, thick bark, leaves and highlights.
 poly(d,[(12,47),(18,39),(16,31),(21,25),(20,14),(24,2),(29,9),(27,19),(32,25),(29,33),(34,46)],"#453529")
 poly(d,[(19,47),(21,38),(19,31),(25,23),(23,15),(26,5),(27,18),(29,25),(26,35),(30,47)],"#9f7044")
 for s in (-1,1):
  poly(d,[(24,40),(24+s*14,29),(24+s*16,18),(24+s*10,23),(24+s*7,31)],"#62482f")
  poly(d,[(24+s*12,25),(24+s*19,18),(24+s*20,13),(24+s*14,15)],"#929f52")
  rect(d,(min(24+s*14,24+s*11),27,max(24+s*14,24+s*11),28),"#c49a61")
 d.line([(24,41),(24,34),(26,29),(24,24),(26,12)],fill="#d3ab64",width=1)
 poly(d,[(22,10),(17,5),(20,0),(26,5),(30,0),(34,4),(27,10)],"#adbf67")
 put(5,f,im)
 im,d=cell(6,f)
 # assembly capsule: parts snap together; the final robot image is drawn by the game
 poly(d,[(5,45),(11,40),(36,40),(43,45),(37,47),(11,47)],"#293a43");rect(d,(12,43,36,45),green)
 cy=19+min(f,3)*3
 for j,(x,y) in enumerate([(10,32),(34,16),(23,12),(13,12),(35,33)]):
  k=min(1,f/4);x=int(x+(24-x)*k);y=int(y+(cy-y)*k)
  rect(d,(x-4,y-3,x+4,y+3),ink);rect(d,(x-3,y-2,x+3,y+1),metal);rect(d,(x-1,y-1,x+1,y),gold)
 if f>=2:
  rect(d,(15,cy-5,33,cy+8),ink);rect(d,(17,cy-3,31,cy+5),metal);rect(d,(20,cy-1,28,cy+2),green)
 for x,y in [(7,22),(40,25),(24,4)]:
  if (x+f)%3!=0:rect(d,(x,y,x+1,y+4),green);rect(d,(x-2,y+2,x+3,y+2),green)
 put(6,f,im)
 im,d=cell(7,f)
 # target beacon for a charging camera; ring with bolts and bright core
 d.ellipse((5,5,42,42),outline=ink,width=3);d.ellipse((8,8,39,39),outline=gold if f%2 else red,width=2)
 for x,y in [(22,2),(22,39),(2,22),(39,22)]:rect(d,(x,y,x+4,y+4),gold)
 rect(d,(22,15,25,28),red if f%2 else gold);rect(d,(22,32,25,35),gold)
 put(7,f,im)
sheet.save('src/assets/effects/puzzle_atlas.png',optimize=True)
