# 칼럼 사진 준비: 크기 줄이기 + 손님 얼굴 가리기
# 사용법: python3 tools/photo_prep.py 원본.jpg 결과.jpg [--fine] [x1,y1,x2,y2 ...]
#   얼굴 영역 좌표(원본 픽셀)를 넣으면 그 자리에 스마일 스티커를 붙입니다(기본).
#   --fine 을 붙이면 스티커 대신 알아보기 어려울 정도의 고운 모자이크를 합니다.
#   12/19 유님: 거친 모자이크는 범죄 사진 같아 보여서 쓰지 않음.
#   칼럼 사진은 1200px 폭, 위치 정보(EXIF) 없이 저장합니다.
import sys
from PIL import Image, ImageOps, ImageDraw, ImageFilter

args = sys.argv[1:]
fine = '--fine' in args
args = [a for a in args if a != '--fine']
src, dst, *boxes = args
im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')


def smile(im, x1, y1, x2, y2):
    cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
    r = max(x2 - x1, y2 - y1) * 0.62  # 얼굴보다 조금 크게
    S = 4  # 매끄러운 테두리를 위해 크게 그린 뒤 줄임
    d = int(r * 2 * S)
    st = Image.new('RGBA', (d, d), (0, 0, 0, 0))
    g = ImageDraw.Draw(st)
    w = max(2, d // 28)
    g.ellipse((w, w, d - w, d - w), fill=(255, 214, 74, 255), outline=(120, 80, 0, 255), width=w)
    ex, ey, er = d * 0.18, d * 0.38, d * 0.065
    for x in (d / 2 - ex, d / 2 + ex):
        g.ellipse((x - er, ey - er * 1.3, x + er, ey + er * 1.3), fill=(70, 45, 0, 255))
    m = d * 0.26
    g.arc((d / 2 - m, d * 0.36, d / 2 + m, d * 0.36 + m * 1.45), 20, 160, fill=(70, 45, 0, 255), width=int(w * 1.6))
    st = st.resize((int(r * 2), int(r * 2)), Image.LANCZOS)
    im.paste(st, (int(cx - r), int(cy - r)), st)


def fine_mosaic(im, x1, y1, x2, y2):
    reg = im.crop((x1, y1, x2, y2))
    n = max(3, (x2 - x1) // 22)  # 얼굴 폭의 약 1/22 칸: 형태는 남고 생김새는 알아보기 어렵게
    small = reg.resize((max(1, (x2 - x1) // n), max(1, (y2 - y1) // n)), Image.BILINEAR)
    im.paste(small.resize(reg.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(n / 3)), (x1, y1))


for b in boxes:
    x1, y1, x2, y2 = map(int, b.split(','))
    if fine:
        pad = int(max(x2 - x1, y2 - y1) * 0.1)
        fine_mosaic(im, max(0, x1 - pad), max(0, y1 - pad), min(im.width, x2 + pad), min(im.height, y2 + pad))
    else:
        smile(im, x1, y1, x2, y2)
if im.width > 1200:
    im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
im.save(dst, quality=80, optimize=True, progressive=True)
print(dst, im.size)
