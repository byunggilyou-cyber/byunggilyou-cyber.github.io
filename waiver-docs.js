/**
 * FLARE DIVE 온라인 면책서류 — 문구와 판정 규칙 (한 파일로 공유)
 *
 * 이 파일 하나를
 *  - 홈페이지에서는 waiver-docs.js 로,
 *  - Apps Script 에서는 Docs.gs 로 (내용 그대로 붙여넣기)
 * 똑같이 씁니다. 문구를 고치면 두 곳 모두 바꿔 주십시오.
 *
 * 출처: 샵 서류 "2509 강습 면책-국문.pdf", "2509 강습 면책-영문.pdf"
 *  - PADI 10072K 비에이전시·면책 동의서 (국문)
 *  - PADI 10346K 다이버 메디컬 질의서 (Version date 2022-02-01)
 *  - PADI 10060K / 10060 표준 안전 다이빙 수칙 이해 진술서
 *  - 샵 자체: 비상 연락처, 라이센스 발급 정보, 사진 활용 동의, 장비 배상 서약
 *  주의: 영문 면책 동의서는 현재 PDF에 10155(Self-Reliant 단독 다이버용)가 들어 있어
 *        강습용 10072 영문으로 교체가 필요합니다(pending:true 로 표시).
 */
var WAIVER = {
  version: '2026-12-14',
  shop: 'FLARE DIVE',

  // ===== 다이버 메디컬 질의서 (10346K) =====
  medical: {
    intro: {
      ko: '레크레이셔널 스쿠버 다이빙 및 프리다이빙은 양호한 신체적 및 정신적 건강이 필요합니다. 다이빙을 할 때 위험할 수 있는 몇 가지 의학적 상태가 아래에 나열되어 있습니다. 해당 상태이거나 선행 요인이 있다면 반드시 의사의 검진을 받아야 합니다. 만약 당신이 몸이 불편한 것을 느낀다면, 다이빙을 피하십시오. 만약 당신이 전염병에 걸린 것으로 생각된다면, 다이빙 트레이닝 및/또는 다이빙 활동에 참가하지 않음으로써, 당신 자신과 다른 사람들을 보호하십시오. 이 양식에서 “다이빙”은 레크레이셔널 스쿠버 다이빙 및 프리다이빙 모두를 포함합니다. 당신 자신뿐만 아니라 당신과 함께 다이빙을 할 수 있는 다른 사람들의 안전을 위해, 모든 질문에 정직하게 답해 주십시오.',
      en: 'Recreational scuba diving and freediving requires good physical and mental health. There are a few medical conditions which can be hazardous while diving, listed below. Those who have, or are predisposed to, any of these conditions, should be evaluated by a physician. If you are feeling ill, avoid diving. If you think you may have a contagious disease, protect yourself and others by not participating in dive training and/or dive activities. References to “diving” on this form encompass both recreational scuba diving and freediving. For your safety, and that of others who may dive with you, answer all questions honestly.'
    },
    questions: [
      { id: 'q1', box: 'A', ko: '나는 정상적인 신체적 또는 정신적 활동에 영향을 미치는 폐, 호흡, 심장 및/또는 혈액에 문제를 가지고 있었습니다.', en: 'I have had problems with my lungs, breathing, heart and/or blood affecting my normal physical or mental performance.' },
      { id: 'q2', box: 'B', ko: '나는 45세 이상입니다.', en: 'I am over 45 years of age.' },
      { id: 'q3', star: true, ko: '나는 보통 정도의 운동을 수행하기 힘듭니다. (예를 들어, 1.6km를 14분에 걷기 또는 200미터/야드를 쉬지 않고 수영하기), 또는 지난 12개월 이내에 피트니스 또는 건강상의 이유로 정상적인 신체 활동에 참가할 수 없었습니다.', en: 'I struggle to perform moderate exercise (for example, walk 1.6 kilometer/one mile in 14 minutes or swim 200 meters/yards without resting), OR I have been unable to participate in a normal physical activity due to fitness or health reasons within the past 12 months.' },
      { id: 'q4', box: 'C', ko: '나는 눈, 귀, 또는 비도/부비동 문제를 가지고 있습니다.', en: 'I have had problems with my eyes, ears, or nasal passages/sinuses.' },
      { id: 'q5', star: true, ko: '나는 지난 12개월 이내에 수술을 받았거나, 또는 과거 수술과 관련된 문제를 지속적으로 가지고 있습니다.', en: 'I have had surgery within the last 12 months, OR I have ongoing problems related to past surgery.' },
      { id: 'q6', box: 'D', ko: '나는 의식 상실, 편두통, 발작, 뇌졸중, 심각한 머리 부상을 가졌거나, 또는 지속적인 신경학적 부상 또는 질환을 앓고 있습니다.', en: 'I have lost consciousness, had migraine headaches, seizures, stroke, significant head injury, or suffer from persistent neurologic injury or disease.' },
      { id: 'q7', box: 'E', ko: '나는 현재 심리적인 문제, 인격 장애, 공황 발작, 또는 약물이나 알코올 중독에 대한 치료를 받고 있습니다(또는 지난 5년 이내에 치료가 필요했습니다); 또는 학습 장애 또는 발달 장애 진단을 받았습니다.', en: 'I am currently undergoing treatment (or have required treatment within the last five years) for psychological problems, personality disorder, panic attacks, or an addiction to drugs or alcohol; or, I have been diagnosed with a learning or developmental disability.' },
      { id: 'q8', box: 'F', ko: '나는 등/허리 문제, 탈장, 궤양 또는 당뇨병을 가지고 있습니다.', en: 'I have had back problems, hernia, ulcers, or diabetes.' },
      { id: 'q9', box: 'G', ko: '나는 최근 설사를 포함한 위장관 질환을 가지고 있습니다.', en: 'I have had stomach or intestine problems, including recent diarrhea.' },
      { id: 'q10', star: true, ko: '나는 처방약을 복용하고 있습니다(경구 피임약 또는 메플로퀸(mefloquine)/라이암(Lariam) 이외의 항말라리아제 제외).', en: 'I am taking prescription medications (with the exception of birth control or anti-malarial drugs other than mefloquine (Lariam)).' }
    ],
    boxes: {
      A: { ko: '박스 A – 나는 현재 또는 과거에:', en: 'BOX A – I HAVE/HAVE HAD:', items: [
        { ko: '흉부 수술, 심장 수술, 심장 판막 수술, 이식형 의료 기기(예: 스텐트, 심박 조율기, 신경 자극기), 기흉(붕괴된 폐) 및/또는 만성 폐 질환.', en: 'Chest surgery, heart surgery, heart valve surgery, an implantable medical device (eg, stent, pacemaker, neurostimulator), pneumothorax, and/or chronic lung disease.' },
        { ko: '지난 12개월 이내에 천식, 쌕쌕거림(wheezing), 심한 알레르기, 건초열 또는 울혈성 기도로 인한 신체 활동/운동 제한.', en: 'Asthma, wheezing, severe allergies, hay fever or congested airways within the last 12 months that limits my physical activity/exercise.' },
        { ko: '협심증, 운동유발성 흉통, 심부전, 침수성 폐부종, 심장 마비, 또는 뇌졸중과 같은 심장 문제 또는 질병, 또는 심장 질환에 관련된 약을 복용합니다.', en: 'A problem or illness involving my heart such as: angina, chest pain on exertion, heart failure, immersion pulmonary edema, heart attack or stroke, OR am taking medication for any heart condition.' },
        { ko: '지난 12개월 이내에 기침을 하거나 재발성 기관지염, 또는 폐기종 진단을 받았습니다.', en: 'Recurrent bronchitis and currently coughing within the past 12 months, OR have been diagnosed with emphysema.' },
        { ko: '지난 30일 동안 폐, 호흡, 심장 및/또는 혈액에 영향을 미치는 신체적 또는 정신적 실행 능력을 손상시키는 증상.', en: 'Symptoms affecting my lungs, breathing, heart and/or blood in the last 30 days that impair my physical or mental performance.' }
      ]},
      B: { ko: '박스 B – 나는 45세 이상이며 또:', en: 'BOX B – I AM OVER 45 YEARS OF AGE AND:', items: [
        { ko: '현재 흡연하거나 또는 다른 방법으로 니코틴을 흡입합니다.', en: 'I currently smoke or inhale nicotine by other means.' },
        { ko: '콜레스테롤 수치가 높습니다.', en: 'I have a high cholesterol level.' },
        { ko: '고혈압입니다.', en: 'I have high blood pressure.' },
        { ko: '내 혈족 중 50세 이전에 돌연사하거나 심장 질환 또는 뇌졸중으로 사망한 사람이 있습니다. 또는 50세 이전 심장 질환 가족력이 있습니다(부정맥, 관상 동맥 질환, 심근 병증 포함).', en: 'I have had a close blood relative die suddenly or of cardiac disease or stroke before the age of 50, OR have a family history of heart disease before age 50 (including abnormal heart rhythms, coronary artery disease or cardiomyopathy).' }
      ]},
      C: { ko: '박스 C – 나는 현재 또는 과거에:', en: 'BOX C – I HAVE/HAVE HAD:', items: [
        { ko: '지난 6개월 이내에 부비동 수술.', en: 'Sinus surgery within the last 6 months.' },
        { ko: '귀 질환 또는 귀 수술, 청각 상실, 또는 균형 문제.', en: 'Ear disease or ear surgery, hearing loss, or problems with balance.' },
        { ko: '지난 12개월 이내 재발성 부비동염.', en: 'Recurrent sinusitis within the past 12 months.' },
        { ko: '지난 3개월 이내 안과 수술.', en: 'Eye surgery within the past 3 months.' }
      ]},
      D: { ko: '박스 D – 나는 현재 또는 과거에:', en: 'BOX D – I HAVE/HAVE HAD:', items: [
        { ko: '지난 5년 이내에 의식 상실을 동반한 머리 부상.', en: 'Head injury with loss of consciousness within the past 5 years.' },
        { ko: '지속적인 신경학적 부상 또는 질병.', en: 'Persistent neurologic injury or disease.' },
        { ko: '지난 12개월 이내 재발성 편두통, 또는 이를 예방하기 위한 약물 복용.', en: 'Recurring migraine headaches within the past 12 months, or take medications to prevent them.' },
        { ko: '지난 5년 이내에 블랙아웃 또는 실신(전체/부분적 의식 상실).', en: 'Blackouts or fainting (full/partial loss of consciousness) within the last 5 years.' },
        { ko: '간질, 발작 또는 경련, 또는 이를 예방하기 위한 약물 복용.', en: 'Epilepsy, seizures, or convulsions, OR take medications to prevent them.' }
      ]},
      E: { ko: '박스 E – 나는 현재 또는 과거에:', en: 'BOX E – I HAVE/HAVE HAD:', items: [
        { ko: '약물/심리 치료가 필요한 행동 건강, 정신적 또는 심리적 문제.', en: 'Behavioral health, mental or psychological problems requiring medical/psychiatric treatment.' },
        { ko: '약물/심리 치료가 필요한 주요 우울증, 자살 관념, 공황 발작, 조절되지 않는 양극성 성격 장애.', en: 'Major depression, suicidal ideation, panic attacks, uncontrolled bipolar disorder requiring medication/psychiatric treatment.' },
        { ko: '지속적인 치료 또는 특별 수용이 필요한 정신 건강 상태 또는 학습/발달 장애 진단을 받았음.', en: 'Been diagnosed with a mental health condition or a learning/developmental disorder that requires ongoing care or special accommodation.' },
        { ko: '지난 5년 이내에 치료가 필요한 약물 또는 알코올 중독.', en: 'An addiction to drugs or alcohol requiring treatment within the last 5 years.' }
      ]},
      F: { ko: '박스 F – 나는 현재 또는 과거에:', en: 'BOX F – I HAVE/HAVE HAD:', items: [
        { ko: '지난 6개월 동안 재발성 등/허리 질환으로 일상 활동의 제한.', en: 'Recurrent back problems in the last 6 months that limit my everyday activity.' },
        { ko: '지난 12개월 이내에 등/허리/척추 수술.', en: 'Back or spinal surgery within the last 12 months.' },
        { ko: '지난 12개월 이내에 약물 또는 식이 조절형 당뇨병, 또는 임신성 당뇨병.', en: 'Diabetes, either drug or diet controlled, OR gestational diabetes within the last 12 months.' },
        { ko: '신체적 활동을 제한하는 교정되지 않은 탈장.', en: 'An uncorrected hernia that limits my physical abilities.' },
        { ko: '지난 6개월 이내에 활동성 또는 치료받지 않은 궤양, 상처 문제, 또는 궤양 수술을 받았음.', en: 'Active or untreated ulcers, problem wounds, or ulcer surgery within the last 6 months.' }
      ]},
      G: { ko: '박스 G – 나는 과거에:', en: 'BOX G – I HAVE HAD:', items: [
        { ko: '누설치술(Ostomy)을 받았고 수영 또는 신체적 활동을 위해 의학적 승인을 받지 않았음.', en: 'Ostomy surgery and do not have medical clearance to swim or engage in physical activity.' },
        { ko: '지난 7일 이내에 병원 치료가 필요한 탈수증.', en: 'Dehydration requiring medical intervention within the last 7 days.' },
        { ko: '지난 6개월 이내에 활동성 또는 치료받지 않은 위 또는 장 궤양 또는 궤양 수술.', en: 'Active or untreated stomach or intestinal ulcers or ulcer surgery within the last 6 months.' },
        { ko: '빈번한 속쓰림, 위산 역류, 또는 위식도 역류 질환(GERD).', en: 'Frequent heartburn, regurgitation, or gastroesophageal reflux disease (GERD).' },
        { ko: '활동성 또는 난치성의 궤양성 대장염 또는 크론병.', en: 'Active or uncontrolled ulcerative colitis or Crohn’s disease.' },
        { ko: '지난 12개월 이내 비만 수술.', en: 'Bariatric surgery within the last 12 months.' }
      ]}
    },
    pregnancy: { ko: '현재 임신 중이거나 임신을 시도하고 있습니다. (여성을 위한 참고 사항: 임신 중이거나 임신하려고 시도하는 중이라면 다이빙하지 마십시오.)', en: 'I am pregnant, or attempting to become pregnant. (Note to women: If you are pregnant, or attempting to become pregnant, do not dive.)' },
    statement: {
      ko: '참가자 진술서: 나는 모든 질문에 정직하게 답을 했으며, 부정확하게 답했을 수도 있는 질문으로 인해 발생하거나 현재 또는 과거의 건강 상태를 공개하지 않아서 발생하는 결과에 대한 책임을 진다는 것을 이해합니다.',
      en: 'Participant Statement: I have answered all questions honestly, and understand that I accept responsibility for any consequences resulting from any questions I may have answered inaccurately or for my failure to disclose any existing or past health conditions.'
    },
    source: { ko: 'PADI 10346K 다이버 메디컬 참가자 질의서 (Version date 2022-02-01)', en: 'PADI Diver Medical Participant Questionnaire 10346 (Version date 2022-02-01)' }
  },

  // ===== 동의서 (순서대로 표시, 각각 '읽고 동의' 체크) =====
  docs: [
    {
      id: 'nonagency',
      title: { ko: '비-에이전시 고지 및 인정 동의서', en: 'Non-Agency Disclosure and Acknowledgment Agreement' },
      ko: [
        '본인은 본인이 참가하는 프로그램과 관련된 FLARE DIVE 및/또는 모든 개인 PADI Instructor 및 Divemasters를 포함한 PADI Members (“회원들”)가 다양한 PADI 등록상표 사용, PADI 훈련 실시를 허가 받았으나 PADI Americas, Inc, 또는 그 모회사, 자회사 및 계열사 (“PADI”)의 에이전트, 직원 또는 프랜차이즈가 아니라는 점을 이해하며 이에 동의한다. 본인은 또한 회원의 비즈니스 활동이 독립적이며 PADI는 이를 소유하지도 운영하지도 않는다는 것을 이해하며 PADI가 PADI 다이버 훈련 프로그램의 기준을 수립하는 반면, 회원들의 비즈니스 활동 및 매일의 PADI 프로그램 수행, 회원들 또는 그들의 직원에 의한 다이버들의 감독에는 책임도 통제할 권리도 없다는 점을 이해한다. 본인은 또한 본인, 본인의 재산과 본인의 상속인을 대신해, 이 활동 중 부상 또는 사망을 한 경우, 본인도 본인의 재산도 활동과 관련된 FLARE DIVE 및/또는 Instructor 및 Divemaster의 행동, 행동하지 않음 또는 방임에 대해 PADI에 책임을 구하지 않을 것임을 이해하고 동의한다.'
      ],
      en: [
        'I understand and agree that PADI Members (“Members”), including FLARE DIVE and/or any individual PADI Instructors and Divemasters associated with the program in which I am participating, are licensed to use various PADI Trademarks and to conduct PADI training, but are not agents, employees or franchisees of PADI Americas, Inc, or its parent, subsidiary and affiliated corporations (“PADI”). I further understand that Member business activities are independent, and are neither owned nor operated by PADI, and that while PADI establishes the standards for PADI diver training programs, it is not responsible for, nor does it have the right to control, the operation of the Members’ business activities and the day-to-day conduct of PADI programs and supervision of divers by the Members or their associated staff. I further understand and agree on behalf of myself, my heirs and my estate that in the event of an injury or death during this activity, neither I nor my estate shall seek to hold PADI liable for the actions, inactions or negligence of FLARE DIVE and/or the instructors and divemasters associated with the activity.'
      ],
      source: { ko: 'PADI 10072K (Rev. 06/15) Version 4.03', en: 'PADI 10155 (Rev. 12/12) Version 1.01' }
    },
    {
      id: 'release',
      title: { ko: '책임 면제와 위험 가정 동의서', en: 'Liability Release and Assumption of Risk Agreement' },
      ko: [
        '나, {name}, 은/는 스킨 다이빙과 스쿠버 다이빙의 잠재적인 위험성이 존재하며 그것이 심각한 상해와 사망을 초래할 수 있다는 것을 알고 있음을 여기에 증명한다.',
        '나는 압축 공기로 다이빙하는 것이 어떤 고유의 위험성을 수반함을 이해한다; 즉, 감압병, 공기 색전증 혹은 다른 재압실에서 치료를 받아야 하는 고압에 의한 상해 등이다. 나는 더 나아가 훈련과 자격증을 발급받기 위해 필요한 개방 수역 다이빙 여행이 시간상, 거리상으로 혹은 둘 다 재압실과 먼 장소에서 실행될 수 있다는 것도 이해한다. 그러면서도 나는 재압 챔버실이 다이빙 사이트의 근처에 없을 가능성에도 불구하고 이러한 훈련 다이브에 참가할 것을 선택한다.',
        '나는 나의 강사(들), 내가 강습을 받는 센터 FLARE DIVE, 또 PADI Americas, Inc., 혹은 그에 소속된 회사나 지사, 또는 그 고용인들, 직원들, 대리인들, 계약자들 또는 위탁자들 (이하 면제된 측이라 칭함) 중 누구도 내 자신, 가족, 상속자 혹은 위탁자에게 생긴 부상, 사망, 또는 다른 손상에 대한 책임이나 의무가 없으며 이 다이빙 훈련에 참여함으로서 생길 수 있는 일과 혹은 면제된 측을 포함하여 자의든 타의든 간에 어떤 누구의 부주의로 인한 결과로서 일어날 수 있는 일에 대해서도 면제된 측에 책임과 의무가 없다는 것을 이해하고 동의한다.',
        '이 코스에 (그리고 선택적인 어드벤처 다이브와 이 이후로부터 “프로그램”이라 칭함), 참여하면서 나는 이론, 제한 수역과/혹은 개방 수역의 활동들을 포함하여 이 프로그램에 참여자로 있는 동안 나에게 생길 수 있는, 예견하거나 예측하지 못한 이 프로그램의 모든 위험들을 스스로 부담한다.',
        '더 나아가 나는 이 프로그램의 참여와 등록으로 인하여 이 프로그램 중에 혹은 나의 자격증을 발급받은 후에 생길 수 있는 내 자신이나 가족, 재산 상속자, 위탁자에 의하여 제기되는 손해 배상이나 법적 소송 사건에서 이 프로그램과 면제된 측의 책임을 면제하고 피해를 입히지 않는다.',
        '또한 나는 스킨 다이빙과 스쿠버다이빙이 신체적으로 힘든 활동이며 다이빙 프로그램 동안 나 스스로를 과로될 것임을 이해하며 이로 인한 심장 발작이나 공포심, 과도 호흡 익사 혹은 다른 어떤 이유의 결과로 부상당할 수 있다는 것을 이해하며. 나는 위에 열거한 부상의 위험에 대해 명백히 가정하며 위의 열거한 면제된 측에게 위의 책임을 지게하지 않을 것이다.',
        '나는 나아가서 이 책임 면제에 대해 서명할 자격이 있는 법적인 연령이거나 법적 자격이 있으며 혹은 부모나 보호자로부터 받은 서면 승낙서를 지니고 있다. 나는 이 문서의 조건들은 계약적이며 단순한 서술한 것이 아니며 또 나는 이 서류에 서명하는 것은 나의 자유 의사의 행동이며 이로서 나의 법적인 권리를 포기한다는 것을 동의함을 알고 있다. 더 나아가 만약 이 동의서의 어떤 규정이 무효이거나 시행할 수 없음이 발견되었을 때는 그 규정은 이 동의서로부터 취급될 것임을 동의 한다. 그러므로서 이 동의서의 암시점은 전혀 이 문서 안에 포함되지 않은 것으로 시행할 수 없는 것 처럼 해석될 것이다.',
        '나는 면제된 측들을 소송할 나의 권리를 포기할 뿐만 아니라 또한 나의 죽음으로 인하여 내 상속자, 대리인, 혹은 신탁 수취인자들이 면제된 측을 소송할 수 있는 권리를 포기한다는 것을 이해하고 동의한다. 더 나아가 나는 내가 나의 상속자, 대리인, 혹은 신탁 수취인들이 면제된 측에 나를 대신하여 손해 보상을 요구하는 것을 정지할 권한을 가지고 있으며 또 그렇게 할 것을 진술한다.',
        '본인 {name} 은/는 이 문서에 나의 강사들, 내가 훈련을 받는 교육 시설 FLARE DIVE, 그리고 PADI America, INC., 또 위에 정의된 모든 관련인들도 발생한 개인적인 상해, 재산 피해 혹은 어떤 이유에서던 일어난 부당한 사망을 포함한 모든 것을 면책된 측의 적극적이거나 소극적인 실수로 인한 모든 책임 혹은 의무에 대하여 면제하고 해제할 것을 동의한다.'
      ],
      en: [
        'This is a release of your rights to sue.',
        'I acknowledge that I am a certified Self-Reliant (solo) Diver trained in safe dive practices and know that scuba diving has inherent risks which may result in serious injury or death. I further acknowledge that choosing to dive without a buddy has additional inherent risks and hazards, including but not limited to, the absence of a buddy to assist me should I experience any problem while diving and the likelihood that others will not be able to affect a timely assist or rescue.',
        'I understand and agree that neither the facility, FLARE DIVE, nor the dive professional(s) associated with this activity, nor PADI Americas, Inc., nor its affiliate and subsidiary corporations, nor any of their respective employees, officers, agents, contractors and assigns (hereinafter “Released Parties”), may be held responsible in any way for any injury, death or other damages to me, my family, estate, heirs or assigns that may occur as a result of my participation in diving activities, or as a result of the negligence of the Released Parties, whether passive or active.',
        'I understand that diving with compressed air involves certain inherent risks including but not limited to decompression sickness, embolism or other hyperbaric/air expansion injury that require treatment in a recompression chamber. I further understand that the scuba diving activities may be conducted at a site that is remote, either by time or distance or both, from such a recompression chamber. I still choose to proceed with these activities in spite of the absence of a recompression chamber in proximity to the dive site(s). I further understand that by choosing to dive alone, I will not have a buddy to assist me should any of these or other issues occur.',
        'I affirm I am in good mental and physical fitness for diving and I am not under the influence of alcohol, nor am I under the influence of any drugs that are contraindicated to diving. If I am taking medication, I declare that I have seen a physician and have approval to dive while under the influence of the medication/drugs.',
        'I understand that scuba diving is a physically strenuous activity and that I will be exerting myself during this activity and that if I am injured as a result of heart attack, panic, hyperventilation, etc. that I assume the risk of said injuries and that I will not hold the Released Parties responsible for the same.',
        'I acknowledge that I will be diving without a buddy and it will be my responsibility to plan my dive allowing for my diving limitations and the prevailing water conditions and environment. I will not hold the Released Parties responsible for my failure to safely plan my dive.',
        'I will inspect all of my equipment prior to the activity and will notify the Released Parties if any of my equipment is not working properly. I will not hold the Released Parties responsible for my failure to inspect my equipment prior to diving.',
        'I further state that I am of lawful age and legally competent to sign this liability release, or that I have acquired the written consent of my parent or guardian. I understand the terms herein are contractual and not a mere recital, and that I have signed this Agreement of my own free act and with the knowledge that I hereby agree to waive my legal rights. I further agree that if any provision of this Agreement is found to be unenforceable or invalid, that provision shall be severed from this Agreement. The remainder of this Agreement will then be construed as though the unenforceable provision had never been contained herein.',
        'I understand and agree that I am not only giving up my right to sue the Released Parties but also any rights my heirs, assigns, or beneficiaries may have to sue the Released Parties resulting from my death. I further represent I have the authority to do so and that my heirs, assigns, or beneficiaries will be estopped from claiming otherwise because of my representations to the Released Parties.',
        'I, {name}, BY THIS INSTRUMENT AGREE TO EXEMPT AND RELEASE ALL RELATED ENTITIES AS DEFINED ABOVE FROM ALL LIABILITY OR RESPONSIBILITY WHATSOEVER FOR PERSONAL INJURY, PROPERTY DAMAGE OR WRONGFUL DEATH HOWEVER CAUSED, INCLUDING BUT NOT LIMITED TO THE NEGLIGENCE OF THE RELEASED PARTIES, WHETHER PASSIVE OR ACTIVE.'
      ],
      pending: { en: '영문 면책 동의서는 현재 단독 다이버용 10155입니다. 강습용 10072 영문으로 교체해야 합니다.' },
      source: { ko: 'PADI 10072K (Rev. 06/15) Version 4.03', en: 'PADI 10155 (Rev. 12/12) Version 1.01' }
    },
    {
      id: 'safe',
      title: { ko: '표준 안전 다이빙 수칙 이해 진술서', en: 'Standard Safe Diving Practices Statement of Understanding' },
      ko: [
        '이 진술서는 스킨과 스쿠버 다이빙의 안전 다이빙 수칙을 확립하기 위해 당신에게 알려주는 정보입니다. 이 수칙들은 당신이 검토하고 또 인정을 해야 하는 것이 요구되는 것으로 당신이 다이빙 할 때 편안과 안전을 증가하기 위한 것입니다.',
        '본인, {name}, 은/는, 다이버로서 다음의 수칙을 지킬 것을 이해합니다.',
        '1. 다이빙을 하기 위해서는 정신적, 신체적 건강을 유지합니다. 다이빙 할 때는 술이나 위험한 약물의 영향을 피할 것입니다. 훌륭한 다이빙 기술을 유지하며 연속 교육을 통해 다이빙 스킬을 향상하도록 노력할 것이며 또 한동안 다이빙 활동을 하지 않았던 후에는 제한된 환경에서 스킬을 복습할 것이며 또 최신으로 머물기 위해 나의 교재를 참고하고 나 스스로를 중요한 정보를 통해 리프레셔 합니다.',
        '2. 나의 다이브 사이트를 잘 알고 있습니다. 만약 그렇지 않다면 그 지역의 전문가에게서 공식적인 다이빙 오리엔테이션을 받을 것입니다. 내가 경험한 다이빙 환경에 비해 조건이 좋지 않으면 다이빙을 연기하거나 보다 더 좋은 조건인 장소를 선택합니다. 나의 훈련 및 경험에 적합한 다이빙 활동에만 참가할 것입니다. 특별한 교육을 받지 않고서는 동굴 또는 테크니컬 다이빙을 하지 않을 것입니다.',
        '3. 내가 익숙해져 있고 완전하고 잘 관리되었으며 또 믿을 수 있는 장비를 사용합니다; 매번 다이빙을 하기 전에 장비가 잘 맞고 또 잘 작동되는지를 검사합니다. 스쿠버 다이빙을 할 때는 부력 조절 기구, 저압 부력 조절 인플레이터 시스템, 잔압계, 예비 공기 공급원 또 다이빙 계획/모니터링 기구(다이브 컴퓨터, RDP/다이브 테이블 - 어느 것이나 당신이 사용하도록 교육받은 것)를 소지합니다. 자격이 없는 다이버에게 내 장비를 사용하는 것을 거절합니다.',
        '4. 다이빙 브리핑과 지시 사항을 주의하여 듣고 내 다이빙 활동을 감독하는 사람의 조언을 존중합니다. 스페셜티 다이빙 활동에 참여할 때나 다른 지역에서 다이빙 할 때나 또한 6개월 이상 다이빙 활동을 하지 않았던 기간 후에는 추가적인 트레이닝이 필요함을 인식합니다.',
        '5. 매번 다이빙하는 동안에 버디 시스템을 따릅니다. 수신호, 버디와 헤어졌을 때의 재결합 방법, 또 긴급 절차를 포함한 다이빙 계획을 버디와 함께 계획합니다.',
        '6. 다이빙 계획(다이브 컴퓨터 또는 다이브 테이블 사용)에 능숙합니다. 모든 다이빙은 무감압 다이빙으로 하며 안전의 여유를 둡니다. 수중에서 수심과 시간을 측정할 수 있는 도구를 가집니다. 최대 수심을 나의 트레이닝 수준과 경험에 제한합니다. 상승 속도는 분당 18미터/60피트를 초과하지 않습니다. SAFE 다이버가 됩니다 - Slowly Ascend From Every dive. 추가적인 예방 조치로 보통 5미터/15피트에서 3분 이상의 안전 정지를 합니다.',
        '7. 적절한 부력을 유지합니다. 수면에서 부력 조절 기구에 공기가 없는 상태에서 중성 부력을 확보하기 위해 웨이트를 조절합니다. 수중에서도 중성 부력을 유지합니다. 수면에서 수영할 때와 쉴 때는 양성 부력을 유지합니다. 다이빙 중 어려움에 처할 때는 부력을 확보를 위해 웨이트를 쉽게 제거할 수 있도록 명확하게 합니다. 최소 한 개의 수면 신호용 기구(신호용 튜브, 호루라기, 거울 등과 같은)를 지참합니다.',
        '8. 다이빙 할 때는 적절하게 호흡합니다. 압축 공기로 호흡할 때는 절대로 호흡을 멈추거나 거르지 않을 것이며 또 호흡 정지의 스킨 다이빙을 할 때는 지나친 초과 호흡을 하지 않습니다. 수중이나 수면에서 지나친 과로를 피하며 나의 한계 이내에서 다이빙을 합니다.',
        '9. 가능하면 보트, 부표, 또는 다른 수면 보조 시설을 사용합니다.',
        '10. 낚시와 해양 사냥, 그리고 다이빙 깃발에 대한 법을 포함한 현지의 다이빙 법칙과 규칙을 알고 지킬 것입니다.',
        '나는 이 수칙을 설립한 중요성과 목적을 이해합니다. 나는 이 수칙들이 내가 다이빙 하는 동안 내 스스로의 안전과 편안을 위한 것임을 이해하고 위의 수칙을 지키지 않을 때는 위험에 처할 수 있을 것을 인식합니다.'
      ],
      en: [
        'This is a statement in which you are informed of the established safe diving practices for skin and scuba diving. These practices have been compiled for your review and acknowledgement and are intended to increase your comfort and safety in diving.',
        'I, {name}, understand that as a diver I should:',
        '1. Maintain good mental and physical fitness for diving. Avoid being under the influence of alcohol or dangerous drugs when diving. Keep proficient in diving skills, striving to increase them through continuing education and reviewing them in controlled conditions after a period of diving inactivity, and refer to my course materials to stay current and refresh myself on important information.',
        '2. Be familiar with my dive sites. If not, obtain a formal diving orientation from a knowledgeable, local source. If diving conditions are worse than those in which I am experienced, postpone diving or select an alternate site with better conditions. Engage only in diving activities consistent with my training and experience. Do not engage in cave or technical diving unless specifically trained to do so.',
        '3. Use complete, well-maintained, reliable equipment with which I am familiar; and inspect it for correct fit and function prior to each dive. Have a buoyancy control device, low-pressure buoyancy control inflation system, submersible pressure gauge and alternate air source and dive planning/monitoring device (dive computer, RDP/dive tables—whichever you are trained to use) when scuba diving. Deny use of my equipment to uncertified divers.',
        '4. Listen carefully to dive briefings and directions and respect the advice of those supervising my diving activities. Recognize that additional training is recommended for participation in specialty diving activities, in other geographic areas and after periods of inactivity that exceed six months.',
        '5. Adhere to the buddy system throughout every dive. Plan dives – including communications, procedures for reuniting in case of separation and emergency procedures – with my buddy.',
        '6. Be proficient in dive planning (dive computer or dive table use). Make all dives no decompression dives and allow a margin of safety. Have a means to monitor depth and time underwater. Limit maximum depth to my level of training and experience. Ascend at a rate of not more than 18 metres/60 feet per minute. Be a SAFE diver – Slowly Ascend From Every dive. Make a safety stop as an added precaution, usually at 5 metres/15 feet for three minutes or longer.',
        '7. Maintain proper buoyancy. Adjust weighting at the surface for neutral buoyancy with no air in my buoyancy control device. Maintain neutral buoyancy while underwater. Be buoyant for surface swimming and resting. Have weights clear for easy removal, and establish buoyancy when in distress while diving. Carry at least one surface signaling device (such as signal tube, whistle, mirror).',
        '8. Breathe properly for diving. Never breath-hold or skip-breathe when breathing compressed air, and avoid excessive hyperventilation when breath-hold diving. Avoid overexertion while in and underwater and dive within my limitations.',
        '9. Use a boat, float or other surface support station, whenever feasible.',
        '10. Know and obey local dive laws and regulations, including fish and game and dive flag laws.',
        'I understand the importance and purposes of these established practices. I recognize they are for my own safety and well-being, and that failure to adhere to them can place me in jeopardy when diving.'
      ],
      source: { ko: 'PADI 10060K (Rev. 06/15) Version 2.0', en: 'PADI 10060 (Rev. 06/15) Version 2.01' }
    },
    {
      id: 'equipment',
      title: { ko: '장비 파손 및 분실에 따른 배상책임 서약서', en: 'Liability for Equipment Damage and Compensation for Damage' },
      ko: [
        'FLARE DIVE의 스쿠버 다이빙 교육 및 펀 다이빙 투어가 원활하게 진행되기 위하여 장비의 파손 및 분실을 방지하기 위해 아래 사항을 준수할 것을 서약합니다.',
        '본인은 FLARE DIVE에서 진행하는 스쿠버 다이빙 교육 및 펀 다이빙 투어 활동에 사용되는 장비에 관하여, 본인의 부주의 및 올바르지 못한 취급/사용방법으로 인한 파손 및 분실 등에 대한 책임을 지며, 간단히 복구할 수 없을 만큼 심각한 파손 혹은 분실 시 해당 장비를 다시 구입하는 데에 필요한 금액을 전액 배상할 것에 동의합니다.'
      ],
      en: [
        'At FLARE DIVE, we ask you to pledge the following terms to prevent damage or loss of equipment to run scuba diving training and/or fun diving activities more smoothly.',
        'I am responsible for any damage or loss of equipment used in scuba diving training and/or fun diving activities conducted by FLARE DIVE due to my carelessness or incorrect handling/use. In the event of damage or loss, I agree to fully compensate for the necessary amount of cost to purchase the damaged equipment.'
      ],
      source: { ko: 'FLARE DIVE', en: 'FLARE DIVE' }
    }
  ],

  final: {
    ko: '나는 본 건강 진술서, 대리관계 비공개 및 비인정 협약서, 표준 안전 다이빙 수칙 이해 진술서, 면책 및 위험 수용 동의서를 읽고 그 내용을 충분히 이해한 후 나와 내 법정 상속인을 대신해 아래에 서명했습니다.',
    en: 'I HAVE ALSO FULLY INFORMED MYSELF AND MY HEIRS OF THE CONTENTS OF THIS NON-AGENCY DISCLOSURE AND ACKNOWLEDGEMENT AGREEMENT AND LIABILITY RELEASE AND ASSUMPTION OF RISK AGREEMENT BY READING BOTH BEFORE SIGNING BELOW ON BEHALF OF MYSELF AND MY HEIRS.'
  },

  photo: {
    q: { ko: '플레어 다이브에서 촬영한 사진 및 영상을 당사의 SNS(인스타그램, 블로그 등)의 마케팅 자료로 활용하는 것에 동의하십니까?', en: 'I agree to Flare Dive using photos and/or videos taken during my dive for marketing purposes on the company’s social media platforms (e.g., Instagram, blog).' },
    options: [
      { id: 'yes', ko: '네', en: 'Yes, I agree' },
      { id: 'underwater', ko: '수중 사진만 OK', en: 'Yes, but underwater photos only' },
      { id: 'no', ko: '아니요', en: 'No, I do not agree' }
    ]
  },

  courses: [
    { id: 'fun', ko: '펀다이빙', en: 'Fun diving' },
    { id: 'padi', ko: 'PADI 강습', en: 'PADI course' },
    { id: 'free', ko: '프리다이빙', en: 'Freediving' }
  ],

  // 샵 자체 규칙 (health.html 안내와 같음)
  shopRules: { doctorAge: 60, adultAge: 18 }
};

/**
 * 판정 (홈페이지와 Apps Script가 같은 함수를 씀)
 * answers: { q1:'y'|'n', ..., A1:'y'|'n', ..., preg:'y'|'n' }
 * birth, tourDate: 'YYYY-MM-DD'
 * 결과: { status:'ok'|'doctor'|'stop', reasons:[{code, ko, en}], age, minor, missing:[ids] }
 */
function judgeWaiver(answers, birth, tourDate) {
  var M = WAIVER.medical, out = { status: 'ok', reasons: [], missing: [], age: null, minor: false };
  answers = answers || {};
  var age = ageOn_(birth, tourDate);
  out.age = age;
  // 질문 2(45세 이상)는 생년월일로 자동 결정 (손님이 잘못 고르는 일 방지)
  if (age !== null) answers = Object.assign({}, answers, { q2: age >= 45 ? 'y' : 'n' });
  function yes(id) { return answers[id] === 'y'; }
  function need(id) { if (answers[id] !== 'y' && answers[id] !== 'n') out.missing.push(id); }

  M.questions.forEach(function (q, i) {
    need(q.id);
    if (q.star && yes(q.id)) {
      out.reasons.push({ code: q.id, ko: '질문 ' + (i + 1) + ': ' + q.ko, en: 'Question ' + (i + 1) + ': ' + q.en });
    }
    if (q.box && yes(q.id)) {
      var box = M.boxes[q.box];
      box.items.forEach(function (it, j) {
        var id = q.box + (j + 1);
        need(id);
        if (yes(id)) out.reasons.push({ code: id, ko: '박스 ' + q.box + '-' + (j + 1) + ': ' + it.ko, en: 'Box ' + q.box + '-' + (j + 1) + ': ' + it.en });
      });
    }
  });
  need('preg');

  if (age !== null) {
    out.minor = age < WAIVER.shopRules.adultAge;
    if (age >= WAIVER.shopRules.doctorAge) {
      out.reasons.push({ code: 'age60', ko: '만 ' + WAIVER.shopRules.doctorAge + '세 이상 (샵 규정: 의사 소견서 지참)', en: 'Age ' + WAIVER.shopRules.doctorAge + ' or over (shop policy: physician’s approval required)' });
    }
  }
  out.answers = answers;   // 질문 2 자동 반영된 답 (PDF 기록용)
  if (out.reasons.length) out.status = 'doctor';
  if (yes('preg')) {
    out.status = 'stop';
    out.reasons.unshift({ code: 'preg', ko: '임신 중 또는 임신 시도 중 (다이빙 불가)', en: 'Pregnant or attempting to become pregnant (no diving)' });
  }
  return out;
}

function ageOn_(birth, onDate) {
  var b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth || ''), d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(onDate || '');
  if (!b || !d) return null;
  var a = +d[1] - +b[1];
  if (+d[2] < +b[2] || (+d[2] === +b[2] && +d[3] < +b[3])) a--;
  return a;
}

if (typeof module !== 'undefined') module.exports = { WAIVER: WAIVER, judgeWaiver: judgeWaiver, ageOn_: ageOn_ };
