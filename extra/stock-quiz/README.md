# 오를까 내릴까 (주식 퀴즈)

툴네스트 도구가 아니라 티스토리 블로그(holyfather.tistory.com)용 게임입니다. jsDelivr로 불러오기 위해 이 저장소에 둡니다.

- `questions.js`: 문제은행(`OKN_QUESTIONS`), 날짜별 세트(`OKN_DAYS`), 시작일(`OKN_START`), 직전 20거래일 차트(`OKN_PX`)
- `quiz.js`: 게임 본체. `<div id="okn"></div>`에 그린다.

삽입 코드:

```html
<div id="okn"></div>
<script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@main/extra/stock-quiz/questions.js"></script>
<script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@main/extra/stock-quiz/quiz.js"></script>
```

정답 기준: 뉴스 뒤 첫 거래일 종가를 직전 거래일 종가와 비교. 장중 발표는 당일, 장 마감 후·야간 발표는 다음 거래일.
