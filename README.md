# Flare Dive 홈페이지 (새 시안)

공개 주소: https://byunggilyou-cyber.github.io

아직 시안입니다. 검색엔진에 노출되지 않도록 `robots.txt`로 막아 두었습니다. 정식으로 열 때 이 파일을 지웁니다.

## 파일 구성

```
*.html            완성된 페이지 (메인, 소개, 다이빙 투어, 가격, 예약, 칼럼, FAQ, 환불 정책, 건강 체크리스트)
style.css         디자인
avail.js          공석 달력
avail-sample.json 공석 달력 견본 데이터 (샵 계정 웹 앱 주소가 정해지면 교체)
faq-data.js       FAQ 문구
img/              사진
src/              페이지를 만드는 프로그램 (build.py, columns.py, tours.py, policy.py)
```

## 고치는 방법

문구와 요금은 `src` 폴더의 프로그램 안에 있습니다. 수정은 Claude에게 말씀하시면 프로그램을 고치고 페이지를 다시 만들어 올립니다.

직접 만들 때는 `python3 src/build.py`를 실행하면 저장소 맨 위의 `.html`과 `style.css`가 새로 만들어집니다.

main에 저장하면 1~2분 뒤 공개 주소에 자동으로 반영됩니다. 진행 상황은 저장소 상단 **Actions** 탭에서 볼 수 있습니다.
