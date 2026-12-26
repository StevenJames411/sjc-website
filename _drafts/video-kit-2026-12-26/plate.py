from PIL import Image,ImageDraw,ImageFont
def plate(out):
    F=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',33,index=8)
    a,b='STEVEN JAMES ','CONSULTING';wa,wb=F.getlength(a),F.getlength(b)
    W=int(8+20+wa+wb+22);H=62;im=Image.new('RGBA',(W,H),(11,9,6,225));d=ImageDraw.Draw(im)
    d.rectangle([0,0,7,H],fill=(222,134,52,255));y=H/2+1
    d.text((28,y),a,font=F,fill=(255,255,255),anchor='lm');d.text((28+wa,y),b,font=F,fill=(246,188,118),anchor='lm');im.save(out)
