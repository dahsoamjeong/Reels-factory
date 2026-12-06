# 미리보기 이미지에 인스타그램이 가리는 영역을 빨갛게 덧칠해 확인용 이미지를 만듦
# 사용: python3 -I safe-check.py in.png out.jpg
import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920))
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
R = (255, 0, 0, 70)
d.rectangle([0, 0, 1080, 220], fill=R)        # 위: 상태바·릴스 글자
d.rectangle([0, 1540, 1080, 1920], fill=R)    # 아래: 캡션·음악·계정명
d.rectangle([940, 900, 1080, 1540], fill=R)   # 오른쪽: 좋아요·댓글·공유 버튼
d.rectangle([0, 0, 70, 1920], fill=R); d.rectangle([1010, 0, 1080, 1920], fill=R)  # 양옆: 휴대폰에 따라 잘림
Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB').save(sys.argv[2], quality=88)
