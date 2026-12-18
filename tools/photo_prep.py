# 칼럼 사진 준비: 크기 줄이기 + 손님 얼굴 모자이크
# 사용법: python3 tools/photo_prep.py 원본.jpg 결과.jpg [x1,y1,x2,y2 ...]
#   얼굴 영역 좌표(원본 픽셀)를 넣으면 그 부분을 모자이크합니다. 칼럼 사진은 1200px 폭, 위치 정보(EXIF) 없이 저장합니다.
import sys
from PIL import Image, ImageOps, ImageEnhance
src, dst, *boxes = sys.argv[1:]
im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
for b in boxes:
    x1, y1, x2, y2 = map(int, b.split(','))
    pad = int(max(x2 - x1, y2 - y1) * 0.15)
    x1, y1, x2, y2 = max(0, x1 - pad), max(0, y1 - pad), min(im.width, x2 + pad), min(im.height, y2 + pad)
    reg = im.crop((x1, y1, x2, y2))
    n = max(4, (x2 - x1) // 10)  # 한 칸이 얼굴 폭의 약 1/10 이상이 되도록 거칠게
    small = reg.resize((max(1, (x2 - x1) // n), max(1, (y2 - y1) // n)), Image.BILINEAR)
    im.paste(small.resize(reg.size, Image.NEAREST), (x1, y1))
if im.width > 1200:
    im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
im.save(dst, quality=80, optimize=True, progressive=True)
print(dst, im.size)
