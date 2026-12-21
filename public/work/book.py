from browser import window as W
class math:
    pi=3.141592653589793
    @staticmethod
    def radians(d): return d*math.pi/180
pi=math.pi
def cos(x): return W.Math.cos(x)
def sin(x): return W.Math.sin(x)
class Pen:
    """The same drawing calls the print program uses, on a web canvas."""
    def __init__(s,x): s.x=x
    def set_line_cap(s,v): s.x.lineCap='round'
    def set_line_join(s,v): s.x.lineJoin='round'
    def set_source_rgb(s,r,g,b): s.k='rgb(%d,%d,%d)'%(r*255,g*255,b*255); s.x.fillStyle=s.k; s.x.strokeStyle=s.k
    def set_line_width(s,w): s.x.lineWidth=w
    def fill(s): s.x.fill(); s.x.beginPath()
    def fill_preserve(s): s.x.fill()
    def stroke(s): s.x.stroke(); s.x.beginPath()
    def clip(s): s.x.clip(); s.x.beginPath()
    def new_path(s): s.x.beginPath()
    def move_to(s,x,y): s.x.moveTo(x,y)
    def line_to(s,x,y): s.x.lineTo(x,y)
    def curve_to(s,a,b,c,d,e,f): s.x.bezierCurveTo(a,b,c,d,e,f)
    def close_path(s): s.x.closePath()
    def rectangle(s,a,b,c,d): s.x.rect(a,b,c,d)
    def arc(s,x,y,r,a,b): s.x.arc(x,y,r,a,b)
    def save(s): s.x.save()
    def restore(s): s.x.restore()
    def translate(s,x,y): s.x.translate(x,y)
    def rotate(s,a): s.x.rotate(a)
    def scale(s,a,b): s.x.scale(a,b)
    def paint(s): s.x.fillRect(-3000,-3000,9000,9000)
"""Line-art drawing kit. Original characters and scenes, drawn as vectors so print is always sharp."""
class Art:
    def __init__(s,c,lw=3.2): s.c=c; s.lw=lw; c.set_line_cap(1); c.set_line_join(1)
    def ink(s,fill=True,lw=None,shade=None):
        c=s.c
        if fill:
            c.set_source_rgb(*( (1,1,1) if shade is None else shade if isinstance(shade,tuple) else (shade,)*3)); c.fill_preserve()
        c.set_source_rgb(0,0,0); c.set_line_width(lw or s.lw); c.stroke()
    def ell(s,x,y,rx,ry=None,rot=0,**k):
        c=s.c; ry=ry or rx; c.save(); c.translate(x,y); c.rotate(rot); c.scale(rx,ry); c.new_path(); c.arc(0,0,1,0,2*pi); c.restore(); s.ink(**k)
    def dot(s,x,y,r): s.c.new_path(); s.c.arc(x,y,r,0,2*pi); s.c.set_source_rgb(0,0,0); s.c.fill()
    def smooth(s,pts,close=True,**k):
        """closed or open curve through points (Catmull-Rom)"""
        c=s.c; n=len(pts); c.new_path(); c.move_to(*pts[0]); R=range(n if close else n-1)
        g=(lambda i:pts[i%n]) if close else (lambda i:pts[max(0,min(n-1,i))])
        for i in R:
            a,b,d,e=g(i-1),g(i),g(i+1),g(i+2)
            c.curve_to(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,*d)
        if close: c.close_path()
        s.ink(fill=k.pop('fill',close),**k)
    def poly(s,pts,close=True,**k):
        c=s.c; c.new_path(); [c.line_to(*p) for p in pts]
        if close: c.close_path()
        s.ink(fill=k.pop('fill',close),**k)
    def rrect(s,x,y,w,h,r,**k):
        c=s.c; c.new_path()
        for a,(cx,cy) in enumerate(((x+w-r,y+r),(x+w-r,y+h-r),(x+r,y+h-r),(x+r,y+r))): c.arc(cx,cy,r,(a-1)*pi/2,a*pi/2)
        c.close_path(); s.ink(**k)
    def limb(s,x1,y1,x2,y2,w,lw=None):
        c=s.c; lw=lw or s.lw
        for ww,col in ((w,0),(w-2*lw,1)): c.new_path(); c.move_to(x1,y1); c.line_to(x2,y2); c.set_line_width(ww); c.set_source_rgb(col,col,col); c.stroke()
    def smile(s,x,y,r,lw=None): s.c.new_path(); s.c.arc(x,y,r,.18*pi,.82*pi); s.ink(False,lw)
    # ---- things
    def star(s,x,y,r,rot=0,face=False,**k):
        p=[]
        for i in range(10):
            q=r if i%2==0 else r*.55; a=-pi/2+i*pi/5+rot; p.append((x+q*cos(a),y+q*sin(a)))
        c=s.c; c.new_path(); n=10; mid=lambda a,b,t=.5:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t); c.move_to(*mid(p[-1],p[0]))
        for i in range(n):
            t=.72 if i%2==0 else .9; a=mid(p[i-1],p[i],t); b=mid(p[i],p[(i+1)%n],1-t); c.line_to(*a); c.curve_to(*p[i],*p[i],*b)
        c.close_path(); s.ink(**k)
        if face:
            for d in(-1,1): s.dot(x+d*r*.2,y-r*.05,r*.065); s.ell(x+d*r*.36,y+r*.14,r*.08,r*.05,lw=s.lw*.6)
            s.smile(x,y+r*.06,r*.15,s.lw*.8)
    def cloud(s,x,y,w):
        h=w*.42; s.smooth([(x-w*.5,y),(x-w*.46,y-h*.45),(x-w*.27,y-h*.55),(x-w*.12,y-h*1.0),(x+w*.12,y-h*.95),(x+w*.25,y-h*.62),(x+w*.44,y-h*.55),(x+w*.5,y-h*.08),(x+w*.3,y+h*.08),(x,y+h*.02),(x-w*.3,y+h*.08)])
    def flower(s,x,y,r,h,n=6):
        s.c.new_path(); s.c.move_to(x,y+h); s.c.curve_to(x-6,y+h*.6,x+6,y+h*.3,x,y); s.ink(False)
        for d in(-1,1): s.ell(x+d*r*.75,y+h*.62,r*.65,r*.27,rot=-d*.5)
        for i in range(n): a=i*2*pi/n; s.ell(x+r*.72*cos(a),y+r*.72*sin(a),r*.48,r*.36,rot=a)
        s.ell(x,y,r*.42)
    def tree(s,x,y,h):
        w=h*.12; s.poly([(x-w*1.3,y),(x-w*.8,y-h*.5),(x+w*.8,y-h*.5),(x+w*1.3,y)])
        R=h*.33; cy=y-h*.66; c=s.c
        B=[(R*.72*cos(i*2*pi/8),R*.66*sin(i*2*pi/8),R*.4) for i in range(8)]
        for q in B: c.new_path(); c.arc(x+q[0],cy+q[1],q[2],0,2*pi); s.ink()
        c.new_path(); c.save(); c.translate(x,cy); c.scale(R*.9,R*.84); c.arc(0,0,1,0,2*pi); c.restore(); c.set_source_rgb(1,1,1); c.fill()
        for a,b in((-.35,-.2),(.3,.1),(-.1,.4)): s.ell(x+R*a,cy+R*b,R*.11,lw=s.lw*.75)
    def pine(s,x,y,h):
        s.rrect(x-h*.05,y-h*.16,h*.1,h*.16,2)
        for i,(w,t) in enumerate(((.34,.12),(.28,.36),(.2,.6))): b=y-h*t; s.smooth([(x,b-h*.36),(x+h*w*.5,b-h*.12),(x+h*w,b),(x+h*w*.5,b+h*.035),(x,b),(x-h*w*.5,b+h*.035),(x-h*w,b),(x-h*w*.5,b-h*.12)])
    def hill(s,x0,x1,y,peak,seed=0):
        s.c.new_path(); s.c.move_to(x0,900); s.c.line_to(x0,y); s.c.curve_to(x0+(x1-x0)*.3,y-peak,x0+(x1-x0)*.65,y-peak*.9,x1,y); s.c.line_to(x1,900); s.c.close_path(); s.ink()
    def moon(s,x,y,r):
        c=s.c; c.new_path(); c.arc(x,y,r,.32*pi,1.68*pi); c.curve_to(x-r*.12,y-r*.5,x-r*.12,y+r*.5,x+r*cos(.32*pi),y+r*sin(.32*pi)); c.close_path(); s.ink(); s.dot(x-r*.52,y-r*.12,r*.05); s.smile(x-r*.45,y+r*.12,r*.17,s.lw*.8)
    def waves(s,x0,x1,y,amp=9,step=46,fill=True):
        c=s.c; c.new_path(); c.move_to(x0,y); x=x0
        while x<x1: c.curve_to(x+step*.25,y-amp*1.6,x+step*.75,y-amp*1.6,x+step,y); x+=step
        if fill: c.line_to(x,900); c.line_to(x0,900); c.close_path()
        s.ink(fill)
    # ---- people and animals. (x,y) = feet
    def kid(s,x,y,k,o,arms=(35,35),legs=True,helmet=False,look=0):
        c=s.c; c.save(); c.translate(x,y); c.scale(k,k); L=s.lw; s.lw=L/k; hair=o['hair']; hy=-222
        if hair=='long': s.smooth([(-60,hy-20),(-40,hy-62),(0,hy-72),(40,hy-62),(60,hy-20),(70,hy+45),(62,hy+88),(30,hy+80),(-30,hy+80),(-62,hy+88),(-70,hy+45)])
        if hair=='curly':
            s.smooth([((84+7*(i%2))*cos(a:=pi*.93+i*pi*1.14/15),hy-6+(78+7*(i%2))*sin(a)) for i in range(16)]+[(48,hy+42),(-48,hy+42)])
        if hair=='puffs':
            for d in(-1,1):
                px,py=d*70,hy-30
                for q in range(9): s.ell(px+21*cos(q*2*pi/9),py+21*sin(q*2*pi/9),10.5)
                c.new_path(); c.arc(px,py,22,0,2*pi); c.set_source_rgb(1,1,1); c.fill()
                for u,v in((-8,-7),(8,-3),(-3,10)): c.new_path(); c.arc(px+u,py+v,5,.2*pi,1.5*pi); s.ink(False,s.lw*.65)
        if hair=='ponytail': s.smooth([(38,hy-46),(78,hy-64),(108,hy-30),(104,hy+22),(88,hy+58),(80,hy+16),(62,hy-12)])
        if legs:
            for d in(-1,1): s.limb(d*17,-82,d*18,-16,30); s.smooth([(d*18-16,-20),(d*18+16,-20),(d*18+18+d*7,-6),(d*18+14+d*7,0),(d*18-14+d*7,0),(d*18-18+d*7,-6)])
        for d,a in zip((-1,1),arms):
            r=math.radians(a); ex,ey=d*(34+66*sin(r)),-150+66*cos(r); s.limb(d*30,-150,ex,ey,24); s.ell(ex+d*7*sin(r),ey+7*cos(r),13)
        if o['outfit']=='dress':
            s.smooth([(-26,-168),(0,-172),(26,-168),(38,-132),(60,-66),(30,-56),(0,-61),(-30,-56),(-60,-66),(-38,-132)]); s.poly([(-40,-120),(40,-120)],False)
            for i in(-28,0,28): s.star(i,-86,9,lw=s.lw*.7)
        else:
            s.smooth([(-30,-168),(0,-172),(30,-168),(40,-140),(39,-78),(0,-74),(-39,-78),(-40,-140)]); s.star(0,-120,19)
            for yy in(-88,): s.poly([(-38,yy),(38,yy)],False,lw=s.lw*.7)
        if hair!='long':
            for d in(-1,1): s.ell(d*62,hy+8,11,13)
        s.smooth([(0,hy-60),(42,hy-46),(62,hy),(48,hy+42),(0,hy+58),(-48,hy+42),(-62,hy),(-42,hy-46)])
        # fringe
        T=[(-62,hy-2),(-56,hy-36),(-30,hy-60),(0,hy-66),(30,hy-60),(56,hy-36),(62,hy-2)]
        F={'long':[(46,hy-24),(20,hy-38),(2,hy-46),(-20,hy-38),(-46,hy-24)],'short':[(50,hy-22),(34,hy-20),(26,hy-32),(8,hy-20),(-4,hy-34),(-22,hy-20),(-34,hy-32),(-50,hy-20)],'ponytail':[(48,hy-26),(24,hy-22),(-6,hy-28),(-34,hy-42),(-52,hy-20)],'puffs':[(44,hy-32),(20,hy-42),(0,hy-36),(-20,hy-42),(-44,hy-32)],'curly':[(50,hy-20),(38,hy-34),(24,hy-24),(10,hy-38),(-6,hy-26),(-22,hy-38),(-36,hy-24),(-50,hy-28)]}[hair]
        s.smooth(T+F)
        if hair=='puffs': s.poly([(0,hy-64),(0,hy-38)],False,lw=s.lw*.7)
        for d in(-1,1):
            s.ell(d*23+look,hy+4,6.5,8.5,shade=0); c.new_path(); c.arc(d*23+look+2,hy+1,2.2,0,2*pi); c.set_source_rgb(1,1,1); c.fill()
            s.ell(d*39+look*.5,hy+24,8,5,lw=s.lw*.55); c.new_path(); c.arc(d*23+look,hy-3,14,1.25*pi,1.75*pi); s.ink(False,s.lw*.7)
            if o.get('glasses'): c.new_path(); c.arc(d*23+look,hy+4,17,0,2*pi); s.ink(False,s.lw*.95)
        if o.get('glasses'): s.poly([(-6+look,hy+3),(6+look,hy+3)],False,lw=s.lw*.95)
        s.smile(look,hy+18,14,s.lw*.95); c.new_path(); c.arc(look,hy+13,3.5,.1*pi,.9*pi); s.ink(False,s.lw*.6)
        if helmet: c.new_path(); c.arc(0,hy,96,0,2*pi); s.ink(False); c.new_path(); c.arc(0,hy,82,1.1*pi,1.35*pi); s.ink(False,s.lw*.8); s.rrect(-46,hy+82,92,15,7)
        s.lw=L; c.restore()
    def pet(s,x,y,k,kind,flip=False):
        c=s.c; c.save(); c.translate(x,y); c.scale(-k if flip else k,k); L=s.lw; s.lw=L/k
        if kind=='cat': s.smooth([(34,-22),(62,-30),(70,-62),(60,-84),(72,-88),(84,-60),(74,-18),(40,-6)])
        elif kind=='dog': s.smooth([(34,-30),(56,-46),(64,-66),(74,-62),(68,-36),(40,-14)])
        else: s.ell(42,-20,13)
        s.smooth([(-22,-70),(22,-70),(38,-34),(38,-4),(0,0),(-38,-4),(-38,-34)])
        for d in(-1,1): s.ell(d*17,-5,15,8); s.poly([(d*12,-34),(d*13,-14)],False,lw=s.lw*.7)
        if kind=='cat': [s.poly([(d*40,-98),(d*38,-140),(d*10,-122)]) for d in(-1,1)]
        if kind=='rabbit': [(s.ell(d*17,-150,12,36,rot=d*.14),s.ell(d*17,-148,5,24,rot=d*.14,lw=s.lw*.6)) for d in(-1,1)]
        s.smooth([(0,-128),(34,-118),(46,-92),(32,-66),(0,-60),(-32,-66),(-46,-92),(-34,-118)])
        if kind=='dog': [s.smooth([(d*30,-122),(d*52,-112),(d*60,-80),(d*48,-64),(d*38,-86)]) for d in(-1,1)]
        for d in(-1,1):
            s.dot(d*17,-94,5); 
            if kind!='dog': [s.poly([(d*26,-80+j*5),(d*50,-84+j*11)],False,lw=s.lw*.55) for j in(0,1)]
        s.ell(0,-82,6,4.5,shade=0)
        for d in(-1,1): c.new_path(); c.arc(d*6,-78,6,.1*pi,.95*pi); s.ink(False,s.lw*.75)
        s.rrect(-20,-64,40,7,3); s.star(0,-52,8,lw=s.lw*.7)
        s.lw=L; c.restore()
def bg_stars(a,pts):
    for x,y,r in pts: a.star(x,y,r,rot=r*.3,lw=a.lw*.75)
X0,X1=45,585
def window(a,o):
    a.rrect(130,105,370,400,18); a.rrect(150,125,330,360,8); a.moon(230,210,45); bg_stars(a,[(320,160,13),(430,190,16),(200,300,11),(350,280,10),(440,340,13)])
    for i,(dx,dy) in enumerate(((-70,-52),(-88,-30),(-58,-66))): a.poly([(392+dx*.45,255+dy*.45),(392+dx,255+dy)],False)
    a.star(400,262,36,rot=.25,face=True); a.poly([(315,125),(315,485)],False); a.poly([(150,325),(480,325)],False)
    for d in(-1,1):
        x=315+d*200; a.smooth([(x-d*2,90),(x+d*62,92),(x+d*58,300),(x+d*40,430),(x+d*62,540),(x-d*2,540),(x-d*10,420),(x-d*24,300)]); 
        for q in(16,36): a.smooth([(x+d*q,96),(x+d*(q-6),300),(x+d*(q-10),420),(x+d*q,536)],False,lw=2)
    a.rrect(70,78,490,20,10); a.poly([(45,600),(585,600)],False); a.rrect(110,505,410,20,6)
    for x in range(75,585,70): a.poly([(x,600),(x,765)],False,lw=1.6)
    a.ell(300,722,185,30); a.kid(265,722,1.02,o,(28,150)); a.pet(430,726,.95,o['pet'])
def garden(a,o):
    a.ell(505,140,46); [a.poly([(505+58*cos(i*pi/6),140+58*sin(i*pi/6)),(505+80*cos(i*pi/6),140+80*sin(i*pi/6))],False) for i in range(12)]
    a.cloud(180,170,170); a.cloud(360,235,110); a.hill(20,420,480,120); a.hill(300,640,500,90); a.tree(125,560,250); a.hill(0,640,580,40)
    for x in range(330,585,42): a.poly([(x,470),(x+14,452),(x+28,470),(x+28,560),(x,560)])
    [a.rrect(322,y,270,14,4) for y in(488,528)]
    a.kid(215,735,1.02,o,(40,78),look=6); a.pet(95,742,.72,o['pet'],True)
    a.star(425,640,58,rot=-.12,face=True)
    for x,y,r,h in((345,665,24,90),(500,655,26,95),(405,712,20,55),(465,722,18,45),(550,700,22,65)): a.flower(x,y,r,h)
def balloon(a,o):
    a.cloud(140,160,150); a.cloud(500,250,140); a.cloud(110,470,130); bg_stars(a,[(500,120,14),(90,280,11)])
    c=a.c; a.smooth([(315,75),(420,105),(465,205),(430,310),(365,392),(315,398),(265,392),(200,310),(165,205),(210,105)])
    for w in(95,38): 
        for d in(-1,1): a.smooth([(315,76),(315+d*w*.8,115),(315+d*w,215),(315+d*w*.72,320),(315+d*20,396)],False)
    for x in(200,315,430): pass
    a.star(315,215,30,face=False)
    for d in(-1,1): a.poly([(315+d*38,396),(315+d*78,545)],False); 
    a.kid(275,668,.72,o,(5,140),legs=False); a.pet(368,592,.58,o['pet']); a.star(445,470,30,rot=.2,face=True); a.poly([(372,560),(436,492)],False,lw=1.8)
    a.smooth([(232,560),(398,560),(388,640),(366,672),(264,672),(242,640)]); [a.poly([(236+j*2,y),(394-j*2,y)],False,lw=2) for j,y in enumerate((588,616,644))]; [a.poly([(x,562),(315+(x-315)*.72,670)],False,lw=2) for x in(262,297,333,368)]; a.rrect(222,548,186,20,9)
    a.hill(0,330,745,40); a.hill(260,640,750,55); a.pine(100,745,75); a.pine(530,735,85); a.pine(480,745,60)
def forest(a,o):
    a.moon(480,150,48); bg_stars(a,[(370,120,12),(560,240,11),(330,200,9)]); a.pine(330,520,250); a.pine(550,540,280); a.hill(0,640,560,45)
    a.poly([(70,765),(98,480),(92,45),(205,45),(200,470),(240,765)]); a.smooth([(185,310),(290,285),(400,300),(405,322),(290,318),(190,350)]); a.ell(145,250,24,34); a.ell(145,250,14,22,lw=2)
    [a.smooth([(120+j*22,400),(114+j*24,520),(122+j*20,650)],False,lw=2) for j in range(4)]
    a.smooth([(318,300),(290,255),(292,190),(320,168),(350,180),(380,168),(408,190),(410,255),(382,300)])
    [(a.ell(350+d*25,212,24),a.ell(350+d*25,212,10,shade=0),a.smooth([(350+d*56,235),(350+d*70,265),(350+d*46,292),(350+d*42,250)])) for d in(-1,1)]; a.poly([(342,226),(358,226),(350,242)]); [a.smooth([(328+i*15,262+j*14),(335+i*15,270+j*14),(343+i*15,262+j*14)],False,lw=2) for i in range(3) for j in range(2)]
    a.kid(350,735,.98,o,(120,35),look=-5); a.pet(500,742,.8,o['pet']); a.star(225,560,38,rot=.1,face=True)
    for x,y in((270,742),(560,752),(425,755)): a.smooth([(x-10,y),(x-8,y-16),(x+8,y-16),(x+10,y)]); a.smooth([(x-24,y-14),(x-14,y-34),(x+14,y-34),(x+24,y-14),(x,y-10)]); a.ell(x-6,y-24,4,lw=1.8); a.ell(x+8,y-20,3,lw=1.8)
def sea(a,o):
    a.ell(120,140,42); a.cloud(300,150,150); a.cloud(500,205,120); a.waves(20,640,440)
    a.smooth([(380,470),(395,405),(460,372),(530,385),(575,430),(600,400),(640,390),(610,450),(600,500)]); a.dot(425,432,5); a.smile(430,446,18); a.smooth([(480,372),(478,338),(455,322),(440,334)],False); a.smooth([(480,372),(484,338),(505,322),(522,334)],False)
    a.waves(20,640,490); a.poly([(262,590),(262,300)],False,lw=6); a.smooth([(270,305),(395,420),(410,535),(272,535)]); a.star(325,460,30); a.poly([(262,300),(215,318),(262,338)])
    a.kid(195,668,.82,o,(140,60)); a.star(125,520,34,rot=-.2,face=True); a.pet(375,612,.62,o['pet'])
    a.smooth([(70,585),(300,602),(505,580),(470,668),(410,700),(170,700),(110,668)]); a.smooth([(86,622),(290,638),(490,618)],False); [a.ell(x,662,11) for x in(200,290,380)]
    a.waves(20,640,690); a.waves(0,640,732,8,58); a.smooth([(500,720),(530,702),(560,720),(530,736)]); a.poly([(558,720),(578,706),(578,734)]); a.dot(516,717,3)
def island(a,o):
    a.ell(490,130,44); a.cloud(180,130,150); a.waves(20,640,395,7,40)
    a.smooth([(430,640),(445,520),(440,400),(415,290),(432,284),(465,395),(472,520),(470,640)]); [a.poly([(434+i*2.4,330+i*34),(460+i*1.6,326+i*34)],False,lw=2) for i in range(9)]
    for dx,dy in((-150,40),(-120,-45),(-10,-85),(95,-50),(120,40)):
        ex,ey=424+dx,288+dy; nx,ny=-dy*.18,dx*.18; mx,my=424+dx*.55,288+dy*.55-24; a.smooth([(424,288),(mx+nx,my+ny),(ex,ey),(mx-nx*.6,my-ny*.6+12)]); a.smooth([(424,288),(mx,my+5),(ex,ey)],False,lw=1.8)
    [a.ell(x,y,13) for x,y in((410,303),(436,308))]; a.hill(-60,700,640,70)
    a.smooth([(70,690),(90,632),(150,606),(212,632),(232,690)]); a.smooth([(228,682),(262,640),(290,652),(285,682),(240,702)]); a.dot(270,660,4); a.smile(272,668,8); [a.ell(x,702,20,12) for x in(100,200)]
    a.poly([(110,640),(150,655),(190,640)],False); a.poly([(150,655),(150,690)],False); a.poly([(110,640),(100,688)],False); a.poly([(190,640),(204,688)],False)
    a.kid(355,740,.92,o,(70,150)); a.pet(510,745,.78,o['pet']); a.star(150,570,36,face=True)
    a.smooth([(260,748),(276,728),(292,748)]); a.star(440,745,13)
def castle(a,o):
    a.cloud(120,130,130); a.cloud(500,110,120); a.hill(-20,680,520,60)
    for x,h in((95,250),(255,320),(395,250)):
        a.rrect(x,520-h,82,h+20,3); a.poly([(x-14,520-h),(x+41,520-h-88),(x+96,520-h)]); a.poly([(x+41,520-h-88),(x+41,520-h-120)],False); a.poly([(x+41,520-h-120),(x+72,520-h-108),(x+41,520-h-96)])
        a.smooth([(x+28,520-h+85),(x+28,520-h+55),(x+41,520-h+38),(x+54,520-h+55),(x+54,520-h+85)])
    for x in(177,337): a.rrect(x-2,370,62 if x>200 else 80,170,2)
    [a.rrect(x,354,18,20,2) for x in(178,206,234,338,366)]; a.smooth([(262,560),(262,470),(296,436),(330,470),(330,560)]); [a.poly([(x,452),(x,560)],False,lw=2) for x in(279,296,313)]
    a.hill(-40,700,600,45)
    # friendly dragon
    a.smooth([(560,560),(605,600),(560,690),(420,718),(392,690),(400,620),(440,560)]); a.smooth([(470,585),(520,470),(575,480),(560,520),(585,545),(545,560),(530,610)])
    a.smooth([(405,640),(400,560),(385,520),(345,515),(330,480),(352,452),(400,440),(440,455),(462,500),(470,575),(450,650)]); a.dot(396,478,5.5); a.ell(345,484,3,lw=2); a.smooth([(338,500),(365,506),(385,498)],False); [a.poly([(x,y),(x+4,y-26),(x+18,y+3)]) for x,y in((402,442),(428,450))]
    [a.smooth([(420+i*2,555+i*24),(436+i*3,560+i*24),(455+i*2,553+i*24)],False,lw=2) for i in range(5)]; [a.ell(x,712,24,13) for x in(430,520)]
    a.kid(215,742,.95,o,(35,85),look=6); a.star(312,625,32,rot=.1,face=True); a.pet(95,745,.74,o['pet'],True)
def snow(a,o):
    for x,y in((90,110),(200,190),(330,100),(450,170),(545,100),(60,250),(385,250),(570,235),(255,60)):
        for i in range(3): r=i*pi/3; a.poly([(x-14*cos(r),y-14*sin(r)),(x+14*cos(r),y+14*sin(r))],False,lw=2.4)
    a.poly([(20,470),(130,300),(200,400),(285,250),(400,440),(480,330),(640,480),(640,560),(20,560)]); [a.poly([(x-d1,y+q1),(x-d1*.4,y+q1-10),(x,y+q1+8),(x+d2*.4,y+q1-8),(x+d2,y+q1)],False) for x,y,d1,d2,q1 in((130,300,32,34,50),(285,250,34,34,56),(480,330,34,40,46))]
    a.hill(-30,420,540,60); a.hill(250,680,560,70)
    a.smooth([(345,560),(345,480),(425,410),(505,480),(505,560)]); [a.smooth([(348+j*6,520-j*36),(425,532-j*38),(502-j*6,520-j*36)],False,lw=2) for j in range(3)]; a.smooth([(395,560),(395,520),(425,495),(455,520),(455,560)],shade=None)
    a.hill(-50,700,600,30)
    for x,y,k in((490,735,1),(560,745,.72)):
        a.smooth([(x-38*k,y-8),(x-44*k,y-70*k),(x-28*k,y-132*k),(x,y-146*k),(x+28*k,y-132*k),(x+44*k,y-70*k),(x+38*k,y-8)]); a.smooth([(x-24*k,y-8),(x-28*k,y-62*k),(x-22*k,y-112*k),(x,y-100*k),(x+22*k,y-112*k),(x+28*k,y-62*k),(x+24*k,y-8)],lw=2.4)
        [(a.dot(x+d*10*k,y-108*k,3.5*k),a.ell(x+d*17*k,y-4,16*k,7*k),a.smooth([(x+d*40*k,y-90*k),(x+d*60*k,y-62*k),(x+d*52*k,y-40*k),(x+d*42*k,y-56*k)])) for d in(-1,1)]; a.poly([(x-8*k,y-100*k),(x+8*k,y-100*k),(x,y-88*k)])
    a.kid(260,738,1.0,o,(30,95)); a.smooth([(222,565),(262,575),(302,565),(306,585),(262,596),(218,585)]); a.smooth([(280,590),(302,590),(308,645),(286,645)]); a.star(385,640,34,face=True); a.pet(105,745,.8,o['pet'],True)
def rocket(a,o):
    bg_stars(a,[(90,110,15),(180,230,10),(540,110,17),(470,210,10),(100,400,12),(560,440,14),(80,620,11),(545,650,12)])
    a.ell(500,300,44); a.ell(500,300,74,15,rot=-.3); a.c.new_path(); a.c.arc(500,300,42.4,1.02*pi,1.86*pi); a.c.close_path(); a.c.set_source_rgb(1,1,1); a.c.fill(); a.c.new_path(); a.c.arc(500,300,44,.97*pi,1.88*pi); a.ink(False)
    for d in(-1,1): a.smooth([(290+d*92,420),(290+d*165,500),(290+d*160,610),(290+d*86,560)])
    a.smooth([(290,85),(360,170),(394,300),(396,440),(372,580),(290,592),(208,580),(184,440),(186,300),(220,170)]); a.smooth([(222,170),(290,186),(358,170)],False); a.smooth([(203,555),(290,570),(377,555)],False)
    a.ell(290,345,88); c=a.c; c.save(); c.new_path(); c.arc(290,345,72,0,2*pi); c.clip(); c.set_source_rgb(1,1,1); c.paint(); a.kid(290,533,.82,o,(20,20)); c.restore(); c.new_path(); c.arc(290,345,72,0,2*pi); a.ink(False)
    a.ell(290,500,36); c.save(); c.new_path(); c.arc(290,500,34,0,2*pi); c.clip(); a.pet(290,546,.52,o['pet']); c.restore(); c.new_path(); c.arc(290,500,36,0,2*pi); a.ink(False)
    a.smooth([(225,588),(250,640),(236,690),(272,668),(290,735),(308,668),(344,690),(330,640),(355,588)]); a.smooth([(258,592),(272,630),(290,672),(308,630),(322,592)]); a.star(450,560,42,rot=.2,face=True); a.cloud(130,765,190); a.cloud(330,785,220); a.cloud(520,765,190)
def home(a,o):
    a.moon(120,150,52); bg_stars(a,[(230,110,13),(210,230,10),(520,110,15),(550,260,11),(90,300,11),(330,85,10)])
    a.star(385,215,72,rot=.1,face=True); [a.poly([(385+92*cos(i*pi/7),215+92*sin(i*pi/7)),(385+(112+10*(i%2))*cos(i*pi/7),215+(112+10*(i%2))*sin(i*pi/7))],False) for i in range(14)]
    a.hill(-20,420,560,110); a.hill(240,700,585,95); a.rrect(75,430,130,110,4); a.poly([(55,432),(140,350),(225,432)]); a.rrect(122,480,36,60,4); a.rrect(88,455,24,24,3); a.rrect(168,455,24,24,3); a.rrect(175,362,20,38,2)
    a.hill(-40,700,650,60); a.kid(290,742,1.02,o,(35,152),look=4); a.pet(435,745,.9,o['pet']); a.tree(540,690,190); a.flower(80,705,22,50); a.flower(140,725,17,30)
SCENES=[window,garden,balloon,forest,sea,island,castle,snow,rocket,home]

def draw_page(ctx,i,hair,outfit,glasses,pet):
    o={'hair':hair,'outfit':outfit,'glasses':glasses,'pet':pet}; c=Pen(ctx); a=Art(c); c.set_source_rgb(1,1,1); c.paint()
    c.save(); c.rectangle(45,45,540,720); c.clip(); SCENES[i](a,o); c.restore(); a.rrect(45,45,540,720,2,fill=False)
W.drawPage=draw_page
W.document.dispatchEvent(W.Event.new('penready'))
