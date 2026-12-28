/* MalPop Spanish — Travel Survival (240 = 7 categories: airport 40 · hotel 40 · food 40 · shop 30 · transport 30 · health 30 · emergency 30).
   Fields: id, cat, es, t{en,ko,ja,zh}, tip{en,ko,ja,zh}, tier(sample|pro). 100% original. */
window.MALPOP_ES_SURVIVAL = {
"version": 1,
"packId": "survival-240",
"counts": {
"total": 240,
"sample": 35,
"pro": 205
},
"sampleRule": "first 5 phrases in every category are SAMPLE",
"categories": [
{
"id": "airport",
"icon": "✈️",
"tint": "sky",
"name": {
"en": "Airport & Flights",
"ko": "공항·비행",
"ja": "空港・フライト",
"zh": "机场与航班"
},
"desc": {
"en": "Check-in, security, gates and the baggage belt.",
"ko": "체크인·보안검색·탑승구·수하물 벨트.",
"ja": "チェックイン、保安検査、ゲート、手荷物ベルト。",
"zh": "值机、安检、登机口和行李转盘。"
}
},
{
"id": "hotel",
"icon": "🏨",
"tint": "violet",
"name": {
"en": "Hotel",
"ko": "호텔",
"ja": "ホテル",
"zh": "酒店"
},
"desc": {
"en": "Check-in, the room and everything you need from reception.",
"ko": "체크인·객실·프런트에 부탁할 모든 것.",
"ja": "チェックイン、部屋、フロントへのお願い。",
"zh": "入住、房间和向前台提出的请求。"
}
},
{
"id": "food",
"icon": "🥘",
"tint": "coral",
"name": {
"en": "Restaurant & Tapas",
"ko": "식당·타파스",
"ja": "レストラン・タパス",
"zh": "餐厅与塔帕斯"
},
"desc": {
"en": "Ordering, allergies, tapas and the bill.",
"ko": "주문·알레르기·타파스·계산.",
"ja": "注文、アレルギー、タパス、会計。",
"zh": "点餐、过敏、塔帕斯和结账。"
}
},
{
"id": "shop",
"icon": "🛍️",
"tint": "pink",
"name": {
"en": "Shopping",
"ko": "쇼핑",
"ja": "買い物",
"zh": "购物"
},
"desc": {
"en": "Sizes, prices, trying things on and paying.",
"ko": "사이즈·가격·입어 보기·결제.",
"ja": "サイズ、値段、試着、支払い。",
"zh": "尺码、价格、试穿和付款。"
}
},
{
"id": "transport",
"icon": "🚌",
"tint": "mint",
"name": {
"en": "Transport & Directions",
"ko": "교통·길 찾기",
"ja": "交通・道案内",
"zh": "交通与问路"
},
"desc": {
"en": "Metro, bus, taxi, train and asking the way.",
"ko": "지하철·버스·택시·기차·길 묻기.",
"ja": "地下鉄、バス、タクシー、電車、道案内。",
"zh": "地铁、公交、出租车、火车和问路。"
}
},
{
"id": "health",
"icon": "💊",
"tint": "sand",
"name": {
"en": "Doctor & Pharmacy",
"ko": "병원·약국",
"ja": "病院・薬局",
"zh": "医院与药店"
},
"desc": {
"en": "Symptoms, allergies and getting medicine.",
"ko": "증상·알레르기·약 사기.",
"ja": "症状、アレルギー、薬の購入。",
"zh": "症状、过敏和买药。"
}
},
{
"id": "emergency",
"icon": "🚨",
"tint": "amber",
"name": {
"en": "Emergency",
"ko": "긴급 상황",
"ja": "緊急時",
"zh": "紧急情况"
},
"desc": {
"en": "Police, lost things, and asking for help fast.",
"ko": "경찰·분실물·빠른 도움 요청.",
"ja": "警察、紛失物、すぐ助けを求める。",
"zh": "警察、失物和紧急求助。"
}
}
],
"items": [
{
"id": "sv-airport-01",
"cat": "airport",
"es": "¿Dónde está la facturación?",
"t": {
"en": "Where is check-in?",
"ko": "체크인 카운터가 어디예요?",
"ja": "チェックインカウンターはどこですか？",
"zh": "值机柜台在哪里？"
},
"tip": {
"en": "facturación = check-in desk at the airport.",
"ko": "facturación은 공항 체크인 카운터.",
"ja": "facturación は空港のチェックインカウンター。",
"zh": "facturación 是机场值机柜台。"
},
"tier": "sample"
},
{
"id": "sv-airport-02",
"cat": "airport",
"es": "Vuelo a Madrid, por favor.",
"t": {
"en": "Flight to Madrid, please.",
"ko": "마드리드행 항공편이요.",
"ja": "マドリード行きのフライトです。",
"zh": "去马德里的航班。"
},
"tip": {
"en": "Say the destination when you reach the counter.",
"ko": "카운터에서 목적지를 말해요.",
"ja": "カウンターで行き先を伝えます。",
"zh": "到柜台时说出目的地。"
},
"tier": "sample"
},
{
"id": "sv-airport-03",
"cat": "airport",
"es": "Aquí tiene mi pasaporte y mi billete.",
"t": {
"en": "Here is my passport and my ticket.",
"ko": "여권과 티켓 여기 있습니다.",
"ja": "パスポートとチケットです。",
"zh": "这是我的护照和机票。"
},
"tip": {
"en": "Hand over both together.",
"ko": "두 개를 같이 건네요.",
"ja": "二つ一緒に渡します。",
"zh": "两样一起递过去。"
},
"tier": "sample"
},
{
"id": "sv-airport-04",
"cat": "airport",
"es": "¿Puedo ver su pasaporte?",
"t": {
"en": "Can I see your passport?",
"ko": "여권 좀 보여 주시겠어요?",
"ja": "パスポートを見せていただけますか？",
"zh": "可以看一下您的护照吗？"
},
"tip": {
"en": "What staff will ask you — keep it handy.",
"ko": "직원이 묻는 말 — 손에 들고 있어요.",
"ja": "係員が聞く言葉——手元に置いて。",
"zh": "工作人员会这样问——放随手。"
},
"tier": "sample"
},
{
"id": "sv-airport-05",
"cat": "airport",
"es": "¿Cuántas maletas factura?",
"t": {
"en": "How many bags are you checking?",
"ko": "짐 몇 개 부치세요?",
"ja": "お荷物はいくつ預けますか？",
"zh": "您要托运几件行李？"
},
"tip": {
"en": "facturar equipaje = to check a bag.",
"ko": "facturar equipaje = 짐을 부치다.",
"ja": "facturar equipaje ＝荷物を預ける。",
"zh": "facturar equipaje 表示托运行李。"
},
"tier": "sample"
},
{
"id": "sv-airport-06",
"cat": "airport",
"es": "Una maleta y una mochila de mano.",
"t": {
"en": "One suitcase and one carry-on backpack.",
"ko": "캐리어 하나, 기내용 배낭 하나요.",
"ja": "スーツケース一つと機内持ち込みのリュック一つです。",
"zh": "一个行李箱和一个随身背包。"
},
"tip": {
"en": "de mano = carry-on.",
"ko": "de mano = 기내용.",
"ja": "de mano ＝機内持ち込み。",
"zh": "de mano 表示随身携带。"
},
"tier": "pro"
},
{
"id": "sv-airport-07",
"cat": "airport",
"es": "¿Me da el asiento de pasillo?",
"t": {
"en": "Could I have an aisle seat?",
"ko": "통로 쪽 자리로 주시겠어요?",
"ja": "通路側の席にしていただけますか？",
"zh": "能给我靠走道的座位吗？"
},
"tip": {
"en": "pasillo = aisle · ventana = window.",
"ko": "pasillo = 통로 · ventana = 창가.",
"ja": "pasillo＝通路・ventana＝窓側。",
"zh": "pasillo 是过道，ventana 是靠窗。"
},
"tier": "pro"
},
{
"id": "sv-airport-08",
"cat": "airport",
"es": "¿Me da el asiento de ventana?",
"t": {
"en": "Could I have a window seat?",
"ko": "창가 자리로 주시겠어요?",
"ja": "窓側の席にしていただけますか？",
"zh": "能给我靠窗的座位吗？"
},
"tip": {
"en": "Window seats go fast — ask early.",
"ko": "창가 자리는 빨리 없어요 — 일찍 물어보세요.",
"ja": "窓側はすぐ埋まります——早めに。",
"zh": "靠窗位很快没了——早点问。"
},
"tier": "pro"
},
{
"id": "sv-airport-09",
"cat": "airport",
"es": "¿Dónde está el control de seguridad?",
"t": {
"en": "Where is the security check?",
"ko": "보안검색대가 어디예요?",
"ja": "保安検査場はどこですか？",
"zh": "安检在哪里？"
},
"tip": {
"en": "control de seguridad = security checkpoint.",
"ko": "control de seguridad = 보안검색대.",
"ja": "control de seguridad ＝保安検査場。",
"zh": "control de seguridad 是安检口。"
},
"tier": "pro"
},
{
"id": "sv-airport-10",
"cat": "airport",
"es": "¿Tengo que sacar el portátil?",
"t": {
"en": "Do I have to take out my laptop?",
"ko": "노트북 꺼내야 해요?",
"ja": "ノートパソコンは出す必要がありますか？",
"zh": "笔记本电脑要拿出来吗？"
},
"tip": {
"en": "Usually yes, along with liquids.",
"ko": "보통 액체류와 함께 꺼내요.",
"ja": "たいてい液体物と一緒に出します。",
"zh": "通常要和液体一起拿出来。"
},
"tier": "pro"
},
{
"id": "sv-airport-11",
"cat": "airport",
"es": "¿Dónde está la puerta de embarque?",
"t": {
"en": "Where is the boarding gate?",
"ko": "탑승구가 어디예요?",
"ja": "搭乗口はどこですか？",
"zh": "登机口在哪里？"
},
"tip": {
"en": "Look for a letter + number (A12, B7…).",
"ko": "알파벳+숫자(A12, B7…)를 찾아요.",
"ja": "アルファベット＋数字（A12、B7…）を探します。",
"zh": "找字母加数字（A12、B7……）。"
},
"tier": "pro"
},
{
"id": "sv-airport-12",
"cat": "airport",
"es": "¿A qué hora empieza el embarque?",
"t": {
"en": "What time does boarding start?",
"ko": "탑승은 몇 시에 시작해요?",
"ja": "搭乗開始は何時ですか？",
"zh": "几点开始登机？"
},
"tip": {
"en": "embarque = boarding.",
"ko": "embarque = 탑승.",
"ja": "embarque ＝搭乗。",
"zh": "embarque 是登机。"
},
"tier": "pro"
},
{
"id": "sv-airport-13",
"cat": "airport",
"es": "¿El vuelo sale a tiempo?",
"t": {
"en": "Is the flight on time?",
"ko": "항공편 정시에 출발해요?",
"ja": "フライトは定刻ですか？",
"zh": "航班准点吗？"
},
"tip": {
"en": "a tiempo = on time · retrasado = delayed.",
"ko": "a tiempo = 정시 · retrasado = 지연.",
"ja": "a tiempo＝定刻・retrasado＝遅延。",
"zh": "a tiempo 准点，retrasado 延误。"
},
"tier": "pro"
},
{
"id": "sv-airport-14",
"cat": "airport",
"es": "El vuelo lleva dos horas de retraso.",
"t": {
"en": "The flight is two hours late.",
"ko": "항공편이 두 시간 지연됐어요.",
"ja": "フライトは2時間遅れています。",
"zh": "航班延误了两小时。"
},
"tip": {
"en": "llevar + tiempo de retraso = to be late by…",
"ko": "llevar + 시간 de retraso = 지연되다.",
"ja": "llevar ＋時間 de retraso ＝〜遅れている。",
"zh": "llevar + 时间 + de retraso 表示延误多久。"
},
"tier": "pro"
},
{
"id": "sv-airport-15",
"cat": "airport",
"es": "¿Han cambiado la puerta?",
"t": {
"en": "Has the gate changed?",
"ko": "탑승구 바뀌었어요?",
"ja": "ゲートは変わりましたか？",
"zh": "登机口变了吗？"
},
"tip": {
"en": "Listen for announcements: “cambio de puerta”.",
"ko": "'cambio de puerta' 안내를 들어요.",
"ja": "「cambio de puerta」のアナウンスに注目。",
"zh": "听广播里的 cambio de puerta。"
},
"tier": "pro"
},
{
"id": "sv-airport-16",
"cat": "airport",
"es": "¿Han salido ya las maletas?",
"t": {
"en": "Has the baggage come out yet?",
"ko": "짐 나왔어요?",
"ja": "荷物はもう出ましたか？",
"zh": "行李出来了吗？"
},
"tip": {
"en": "After landing, ask at the belt.",
"ko": "착륙 후 벨트에서 물어요.",
"ja": "到着後、ベルトで聞きます。",
"zh": "落地后在行李转盘问。"
},
"tier": "pro"
},
{
"id": "sv-airport-17",
"cat": "airport",
"es": "¿En qué cinta está el equipaje?",
"t": {
"en": "Which belt is the baggage on?",
"ko": "짐은 몇 번 벨트예요?",
"ja": "荷物は何番のベルトですか？",
"zh": "行李在几号转盘？"
},
"tip": {
"en": "cinta / cinturón = baggage belt.",
"ko": "cinta / cinturón = 수하물 벨트.",
"ja": "cinta／cinturón ＝手荷物ベルト。",
"zh": "cinta／cinturón 是行李转盘。"
},
"tier": "pro"
},
{
"id": "sv-airport-18",
"cat": "airport",
"es": "No ha llegado mi maleta.",
"t": {
"en": "My suitcase hasn't arrived.",
"ko": "제 가방이 안 나왔어요.",
"ja": "私のスーツケースが届いていません。",
"zh": "我的行李箱没到。"
},
"tip": {
"en": "Say it at the baggage desk (mostrador de equipajes).",
"ko": "수하물 데스크(mostrador de equipajes)에서 말해요.",
"ja": "手荷物デスク（mostrador de equipajes）で伝えます。",
"zh": "在行李服务台（mostrador de equipajes）说。"
},
"tier": "pro"
},
{
"id": "sv-airport-19",
"cat": "airport",
"es": "Mi maleta está rota.",
"t": {
"en": "My suitcase is broken.",
"ko": "제 가방이 망가졌어요.",
"ja": "私のスーツケースが壊れています。",
"zh": "我的行李箱坏了。"
},
"tip": {
"en": "You can ask for a report: “parte de incidencia”.",
"ko": "'parte de incidencia'를 요청할 수 있어요.",
"ja": "「parte de incidencia」を頼めます。",
"zh": "可以要一份 parte de incidencia。"
},
"tier": "pro"
},
{
"id": "sv-airport-20",
"cat": "airport",
"es": "Soy el pasajero del vuelo IB 312.",
"t": {
"en": "I'm the passenger on flight IB 312.",
"ko": "IB 312편 승객이에요.",
"ja": "IB 312便の乗客です。",
"zh": "我是 IB 312 航班的乘客。"
},
"tip": {
"en": "Flight numbers are read letter by letter.",
"ko": "항공편 번호는 알파벳 하나씩 읽어요.",
"ja": "便名は一文字ずつ読みます。",
"zh": "航班号按字母逐个读。"
},
"tier": "pro"
},
{
"id": "sv-airport-21",
"cat": "airport",
"es": "¿Dónde recojo el equipaje?",
"t": {
"en": "Where do I pick up the luggage?",
"ko": "짐은 어디서 찾아요?",
"ja": "荷物はどこで受け取りますか？",
"zh": "在哪里取行李？"
},
"tip": {
"en": "recojer / recoger = to pick up.",
"ko": "recoger = 찾다.",
"ja": "recoger ＝受け取る。",
"zh": "recoger 表示取。"
},
"tier": "pro"
},
{
"id": "sv-airport-22",
"cat": "airport",
"es": "¿Hay que rellenar este formulario?",
"t": {
"en": "Do I have to fill in this form?",
"ko": "이 양식 써야 해요?",
"ja": "この用紙に記入する必要がありますか？",
"zh": "这张表要填吗？"
},
"tip": {
"en": "rellenar = to fill in (Spain).",
"ko": "rellenar = 작성하다(스페인).",
"ja": "rellenar ＝記入する（スペイン）。",
"zh": "rellenar 是填写（西班牙）。"
},
"tier": "pro"
},
{
"id": "sv-airport-23",
"cat": "airport",
"es": "Es mi primera vez en España.",
"t": {
"en": "It's my first time in Spain.",
"ko": "스페인이 처음이에요.",
"ja": "スペインは初めてです。",
"zh": "我第一次来西班牙。"
},
"tip": {
"en": "A friendly line for immigration or small talk.",
"ko": "입국심사·스몰토크에 좋아요.",
"ja": "入国審査や世間話にも。",
"zh": "入境审查或闲聊都能用。"
},
"tier": "pro"
},
{
"id": "sv-airport-24",
"cat": "airport",
"es": "Vengo de vacaciones, diez días.",
"t": {
"en": "I'm here on holiday for ten days.",
"ko": "휴가로 10일 왔어요.",
"ja": "休暇で10日間来ました。",
"zh": "我来度假十天。"
},
"tip": {
"en": "Simple immigration answers: reason + days.",
"ko": "입국심사 답은 간단히: 이유 + 일수.",
"ja": "入国審査の答えは理由＋日数で簡単に。",
"zh": "入境回答要说清原因和天数。"
},
"tier": "pro"
},
{
"id": "sv-airport-25",
"cat": "airport",
"es": "Me alojo en este hotel.",
"t": {
"en": "I'm staying at this hotel.",
"ko": "이 호텔에 묵어요.",
"ja": "このホテルに泊まります。",
"zh": "我住在这家酒店。"
},
"tip": {
"en": "alojarse = to stay (lodging).",
"ko": "alojarse = 묵다.",
"ja": "alojarse ＝泊まる。",
"zh": "alojarse 表示住宿。"
},
"tier": "pro"
},
{
"id": "sv-airport-26",
"cat": "airport",
"es": "¿Dónde está la parada del aerobús?",
"t": {
"en": "Where is the airport bus stop?",
"ko": "공항 버스 정류장이 어디예요?",
"ja": "空港バスのりばはどこですか？",
"zh": "机场大巴站在哪里？"
},
"tip": {
"en": "Madrid: Aerobús · Barcelona: Aerobús BCN.",
"ko": "마드리드·바르셀로나 모두 Aerobús.",
"ja": "マドリードもバルセロナも Aerobús。",
"zh": "马德里、巴塞罗那都有 Aerobús。"
},
"tier": "pro"
},
{
"id": "sv-airport-27",
"cat": "airport",
"es": "¿Cuánto cuesta el billete de metro?",
"t": {
"en": "How much is the metro ticket?",
"ko": "지하철 표가 얼마예요?",
"ja": "地下鉄の切符はいくらですか？",
"zh": "地铁票多少钱？"
},
"tip": {
"en": "Major airports have metro or train links.",
"ko": "큰 공항은 지하철·기차로 연결돼요.",
"ja": "主要空港は地下鉄か電車でつながっています。",
"zh": "大机场有地铁或火车连接。"
},
"tier": "pro"
},
{
"id": "sv-airport-28",
"cat": "airport",
"es": "¿Hay una máquina para comprar billetes?",
"t": {
"en": "Is there a machine to buy tickets?",
"ko": "표 사는 기계 있어요?",
"ja": "切符の券売機はありますか？",
"zh": "有售票机吗？"
},
"tip": {
"en": "máquina = vending ticket machine.",
"ko": "máquina = 발권기.",
"ja": "máquina ＝券売機。",
"zh": "máquina 是售票机。"
},
"tier": "pro"
},
{
"id": "sv-airport-29",
"cat": "airport",
"es": "¿Dónde puedo comprar una tarjeta de transporte?",
"t": {
"en": "Where can I buy a transit card?",
"ko": "교통카드는 어디서 사요?",
"ja": "交通系ICカードはどこで買えますか？",
"zh": "在哪里买交通卡？"
},
"tip": {
"en": "Tarjeta Multi (Madrid) · T-Casual (Barcelona).",
"ko": "마드리드 Tarjeta Multi · 바르셀로나 T-Casual.",
"ja": "マドリード Tarjeta Multi・バルセロナ T-Casual。",
"zh": "马德里 Tarjeta Multi、巴塞罗那 T-Casual。"
},
"tier": "pro"
},
{
"id": "sv-airport-30",
"cat": "airport",
"es": "¿Dónde está la sala de espera?",
"t": {
"en": "Where is the waiting lounge?",
"ko": "대기실이 어디예요?",
"ja": "待合室はどこですか？",
"zh": "候机室在哪里？"
},
"tip": {
"en": "sala de espera = waiting area.",
"ko": "sala de espera = 대기실.",
"ja": "sala de espera ＝待合エリア。",
"zh": "sala de espera 是候机区。"
},
"tier": "pro"
},
{
"id": "sv-airport-31",
"cat": "airport",
"es": "¿Hay wifi en el aeropuerto?",
"t": {
"en": "Is there Wi-Fi in the airport?",
"ko": "공항에 와이파이 있어요?",
"ja": "空港にWi-Fiはありますか？",
"zh": "机场有 Wi-Fi 吗？"
},
"tip": {
"en": "Most Spanish airports offer Wi-Fi.",
"ko": "스페인 공항 대부분이 와이파이를 제공해요.",
"ja": "スペインの空港はほぼWi-Fiがあります。",
"zh": "西班牙机场大多有 Wi-Fi。"
},
"tier": "pro"
},
{
"id": "sv-airport-32",
"cat": "airport",
"es": "¿Dónde puedo cargar el móvil?",
"t": {
"en": "Where can I charge my phone?",
"ko": "휴대폰은 어디서 충전해요?",
"ja": "スマホはどこで充電できますか？",
"zh": "哪里能给手机充电？"
},
"tip": {
"en": "Look for “enchufe” (socket).",
"ko": "'enchufe'(콘센트)를 찾아요.",
"ja": "「enchufe」（コンセント）を探します。",
"zh": "找 enchufe（插座）。"
},
"tier": "pro"
},
{
"id": "sv-airport-33",
"cat": "airport",
"es": "¿Hay un baño por aquí?",
"t": {
"en": "Is there a restroom around here?",
"ko": "이 근처 화장실 있어요?",
"ja": "この辺りにトイレはありますか？",
"zh": "这附近有洗手间吗？"
},
"tip": {
"en": "baño / aseos / servicios = restroom.",
"ko": "baño·aseos·servicios = 화장실.",
"ja": "baño・aseos・servicios ＝トイレ。",
"zh": "baño、aseos、servicios 都是洗手间。"
},
"tier": "pro"
},
{
"id": "sv-airport-34",
"cat": "airport",
"es": "¿Dónde está la oficina de objetos perdidos?",
"t": {
"en": "Where is the lost and found office?",
"ko": "분실물 센터가 어디예요?",
"ja": "遺失物取扱所はどこですか？",
"zh": "失物招领处在哪里？"
},
"tip": {
"en": "objetos perdidos = lost property.",
"ko": "objetos perdidos = 분실물.",
"ja": "objetos perdidos ＝遺失物。",
"zh": "objetos perdidos 是失物。"
},
"tier": "pro"
},
{
"id": "sv-airport-35",
"cat": "airport",
"es": "He perdido mi tarjeta de embarque.",
"t": {
"en": "I've lost my boarding pass.",
"ko": "탑승권을 잃어버렸어요.",
"ja": "搭乗券をなくしました。",
"zh": "我的登机牌丢了。"
},
"tip": {
"en": "The airline can print another one.",
"ko": "항공사에서 다시 발급해 줘요.",
"ja": "航空会社で再発行できます。",
"zh": "航空公司能补打。"
},
"tier": "pro"
},
{
"id": "sv-airport-36",
"cat": "airport",
"es": "¿Puedo llevar esta maleta como equipaje de mano?",
"t": {
"en": "Can I take this bag as hand luggage?",
"ko": "이 가방을 기내 수하물로 돼요?",
"ja": "このバッグは機内持ち込みできますか？",
"zh": "这个包能作为随身行李吗？"
},
"tip": {
"en": "Size limits vary by airline.",
"ko": "크기 제한은 항공사마다 달라요.",
"ja": "サイズ制限は航空会社ごとに違います。",
"zh": "尺寸限制因航空公司而异。"
},
"tier": "pro"
},
{
"id": "sv-airport-37",
"cat": "airport",
"es": "¿Dónde está la aduana?",
"t": {
"en": "Where is customs?",
"ko": "세관이 어디예요?",
"ja": "税関はどこですか？",
"zh": "海关在哪里？"
},
"tip": {
"en": "After baggage claim.",
"ko": "수하물 찾는 곳 다음에 있어요.",
"ja": "手荷物受け取りの後にあります。",
"zh": "在行李提取之后。"
},
"tier": "pro"
},
{
"id": "sv-airport-38",
"cat": "airport",
"es": "No tengo nada que declarar.",
"t": {
"en": "I have nothing to declare.",
"ko": "신고할 게 없어요.",
"ja": "申告するものはありません。",
"zh": "我没有要申报的。"
},
"tip": {
"en": "The standard customs answer.",
"ko": "세관의 기본 대답.",
"ja": "税関の定番の答え。",
"zh": "海关的标准回答。"
},
"tier": "pro"
},
{
"id": "sv-airport-39",
"cat": "airport",
"es": "¿Hay un taxi disponible?",
"t": {
"en": "Is there a taxi available?",
"ko": "택시 있어요?",
"ja": "タクシーはいますか？",
"zh": "有出租车吗？"
},
"tip": {
"en": "Official taxi ranks only — avoid unlicensed cars.",
"ko": "공식 택시 승강장만 이용해요.",
"ja": "公式のタクシー乗り場だけを使います。",
"zh": "只用正规出租车站。"
},
"tier": "pro"
},
{
"id": "sv-airport-40",
"cat": "airport",
"es": "¿Cuánto cuesta ir al centro en taxi?",
"t": {
"en": "How much is a taxi to the center?",
"ko": "시내까지 택시비 얼마예요?",
"ja": "中心街までタクシーでいくらですか？",
"zh": "打车去市中心多少钱？"
},
"tip": {
"en": "Flat rates exist at big airports.",
"ko": "큰 공항은 정액 요금이 있어요.",
"ja": "大きな空港には定額料金があります。",
"zh": "大机场有固定价格。"
},
"tier": "pro"
},
{
"id": "sv-hotel-01",
"cat": "hotel",
"es": "Tengo una reserva a nombre de Kim.",
"t": {
"en": "I have a reservation under Kim.",
"ko": "김 이름으로 예약했어요.",
"ja": "キムの名前で予約しています。",
"zh": "我用 Kim 的名字预订了。"
},
"tip": {
"en": "a nombre de = under the name of.",
"ko": "a nombre de = ~라는 이름으로.",
"ja": "a nombre de ＝〜の名前で。",
"zh": "a nombre de 表示以……的名字。"
},
"tier": "sample"
},
{
"id": "sv-hotel-02",
"cat": "hotel",
"es": "Quisiera hacer el check-in.",
"t": {
"en": "I would like to check in.",
"ko": "체크인하고 싶어요.",
"ja": "チェックインしたいのですが。",
"zh": "我想办理入住。"
},
"tip": {
"en": "check-in is understood everywhere in Spain.",
"ko": "check-in은 스페인 어디서나 통해요.",
"ja": "check-in はスペイン中で通じます。",
"zh": "check-in 在西班牙到处都通。"
},
"tier": "sample"
},
{
"id": "sv-hotel-03",
"cat": "hotel",
"es": "¿Me puede dar la llave?",
"t": {
"en": "Can I have the key?",
"ko": "열쇠 좀 주시겠어요?",
"ja": "鍵をもらえますか？",
"zh": "能给我钥匙吗？"
},
"tip": {
"en": "Or the key card: “la tarjeta llave”.",
"ko": "키 카드는 'la tarjeta llave'.",
"ja": "キーカードは「la tarjeta llave」。",
"zh": "房卡说 la tarjeta llave。"
},
"tier": "sample"
},
{
"id": "sv-hotel-04",
"cat": "hotel",
"es": "¿A qué hora es el desayuno?",
"t": {
"en": "What time is breakfast?",
"ko": "아침 식사는 몇 시예요?",
"ja": "朝食は何時ですか？",
"zh": "早餐几点？"
},
"tip": {
"en": "Spain often eats dinner late — breakfast usually 8–10.",
"ko": "스페인은 저녁이 늦어요. 아침은 보통 8~10시.",
"ja": "スペインは夕食が遅め。朝食はふつう8〜10時。",
"zh": "西班牙晚餐较晚，早餐通常 8–10 点。"
},
"tier": "sample"
},
{
"id": "sv-hotel-05",
"cat": "hotel",
"es": "¿El desayuno está incluido?",
"t": {
"en": "Is breakfast included?",
"ko": "아침 식사 포함이에요?",
"ja": "朝食は含まれていますか？",
"zh": "包含早餐吗？"
},
"tip": {
"en": "Check whether it is buffet or “café y tostada”.",
"ko": "뷔페인지 'café y tostada'인지 확인.",
"ja": "ビュッフェか「café y tostada」か確認。",
"zh": "确认是自助还是 café y tostada。"
},
"tier": "sample"
},
{
"id": "sv-hotel-06",
"cat": "hotel",
"es": "¿A qué hora hay que dejar la habitación?",
"t": {
"en": "What time is check-out?",
"ko": "방은 몇 시까지 비워야 해요?",
"ja": "部屋は何時に出る必要がありますか？",
"zh": "几点退房？"
},
"tip": {
"en": "Check-out is often 11:00 or 12:00.",
"ko": "체크아웃은 보통 11시·12시.",
"ja": "チェックアウトはたいてい11時か12時。",
"zh": "退房通常是 11 点或 12 点。"
},
"tier": "pro"
},
{
"id": "sv-hotel-07",
"cat": "hotel",
"es": "¿Puedo dejar el equipaje aquí?",
"t": {
"en": "Can I leave my luggage here?",
"ko": "여기 짐 좀 맡길 수 있어요?",
"ja": "ここに荷物を預かってもらえますか？",
"zh": "行李能寄存在这里吗？"
},
"tip": {
"en": "Hotels usually store bags after check-out.",
"ko": "호텔은 보통 체크아웃 후 짐을 맡아 줘요.",
"ja": "ホテルはたいていチェックアウト後に荷物を預かります。",
"zh": "酒店通常可以在退房后寄存。"
},
"tier": "pro"
},
{
"id": "sv-hotel-08",
"cat": "hotel",
"es": "¿Me puede llamar a un taxi?",
"t": {
"en": "Can you call me a taxi?",
"ko": "택시 좀 불러 주시겠어요?",
"ja": "タクシーを呼んでいただけますか？",
"zh": "能帮我叫辆出租车吗？"
},
"tip": {
"en": "Reception will call one for you.",
"ko": "프런트에서 불러 줘요.",
"ja": "フロントで呼んでくれます。",
"zh": "前台会帮你叫。"
},
"tier": "pro"
},
{
"id": "sv-hotel-09",
"cat": "hotel",
"es": "¿Cuál es la contraseña del wifi?",
"t": {
"en": "What is the Wi-Fi password?",
"ko": "와이파이 비밀번호가 뭐예요?",
"ja": "Wi-Fiのパスワードは何ですか？",
"zh": "Wi-Fi 密码是多少？"
},
"tip": {
"en": "Also “la clave del wifi”.",
"ko": "'la clave del wifi'도 같은 말.",
"ja": "「la clave del wifi」も同じ。",
"zh": "la clave del wifi 也一样。"
},
"tier": "pro"
},
{
"id": "sv-hotel-10",
"cat": "hotel",
"es": "No funciona el aire acondicionado.",
"t": {
"en": "The air conditioning doesn't work.",
"ko": "에어컨이 안 돼요.",
"ja": "エアコンが動きません。",
"zh": "空调不工作。"
},
"tip": {
"en": "Report it at reception right away.",
"ko": "바로 프런트에 알려요.",
"ja": "すぐフロントに伝えます。",
"zh": "马上告诉前台。"
},
"tier": "pro"
},
{
"id": "sv-hotel-11",
"cat": "hotel",
"es": "No hay agua caliente.",
"t": {
"en": "There is no hot water.",
"ko": "온수가 안 나와요.",
"ja": "お湯が出ません。",
"zh": "没有热水。"
},
"tip": {
"en": "Ask when it will be fixed.",
"ko": "언제 고쳐지는지 물어보세요.",
"ja": "いつ直るか聞きましょう。",
"zh": "问什么时候修好。"
},
"tier": "pro"
},
{
"id": "sv-hotel-12",
"cat": "hotel",
"es": "La habitación es un poco ruidosa.",
"t": {
"en": "The room is a bit noisy.",
"ko": "방이 좀 시끄러워요.",
"ja": "部屋が少しうるさいです。",
"zh": "房间有点吵。"
},
"tip": {
"en": "Ask politely: “¿Puede cambiarme de habitación?”.",
"ko": "정중히: '¿Puede cambiarme de habitación?'.",
"ja": "丁寧に「¿Puede cambiarme de habitación?」。",
"zh": "礼貌地说 ¿Puede cambiarme de habitación?。"
},
"tier": "pro"
},
{
"id": "sv-hotel-13",
"cat": "hotel",
"es": "¿Puede cambiarme de habitación?",
"t": {
"en": "Can you change me to another room?",
"ko": "다른 방으로 바꿔 주실 수 있어요?",
"ja": "別の部屋に替えていただけますか？",
"zh": "能给我换个房间吗？"
},
"tip": {
"en": "habitación = room. Add \"por favor\" to keep it soft.",
"ko": "habitación = 방. 끝에 por favor를 붙이면 더 부드러워요.",
"ja": "habitación＝部屋。por favor を付けると丁寧。",
"zh": "habitación 是房间。加上 por favor 更客气。"
},
"tier": "pro"
},
{
"id": "sv-hotel-14",
"cat": "hotel",
"es": "¿Me puede traer otra toalla?",
"t": {
"en": "Can you bring me another towel?",
"ko": "수건 하나 더 주시겠어요?",
"ja": "タオルをもう一枚もらえますか？",
"zh": "能再给一条毛巾吗？"
},
"tip": {
"en": "toalla = towel · manta = blanket · almohada = pillow.",
"ko": "toalla = 수건 · manta = 담요 · almohada = 베개.",
"ja": "toalla＝タオル・manta＝毛布・almohada＝枕。",
"zh": "toalla 毛巾，manta 毛毯，almohada 枕头。"
},
"tier": "pro"
},
{
"id": "sv-hotel-15",
"cat": "hotel",
"es": "¿Me puede traer una manta?",
"t": {
"en": "Can you bring me a blanket?",
"ko": "담요 하나 주시겠어요?",
"ja": "毛布をもらえますか？",
"zh": "能给条毯子吗？"
},
"tip": {
"en": "manta = extra blanket · also \"¿me trae…?\" sounds natural.",
"ko": "manta = 담요. ¿me trae…?도 자연스러워요.",
"ja": "manta＝毛布。¿me trae…? も自然。",
"zh": "manta 是毛毯，¿me trae…? 也很自然。"
},
"tier": "pro"
},
{
"id": "sv-hotel-16",
"cat": "hotel",
"es": "¿Tiene un enchufe ?",
"t": {
"en": "Do you have a plug adaptor?",
"ko": "어댑터 있어요?",
"ja": "変換プラグはありますか？",
"zh": "有转换插头吗？"
},
"tip": {
"en": "Spain uses type C/F, 230 V.",
"ko": "스페인은 C/F형, 230V.",
"ja": "スペインはC/F型、230V。",
"zh": "西班牙用 C/F 型，230 伏。"
},
"tier": "pro"
},
{
"id": "sv-hotel-17",
"cat": "hotel",
"es": "¿Dónde está el ascensor?",
"t": {
"en": "Where is the elevator?",
"ko": "엘리베이터가 어디예요?",
"ja": "エレベーターはどこですか？",
"zh": "电梯在哪里？"
},
"tip": {
"en": "ascensor = elevator (Spain) · elevador (Latin America).",
"ko": "ascensor = 엘리베이터(스페인) · elevador(중남미).",
"ja": "ascensor＝エレベーター（スペイン）・elevador（中南米）。",
"zh": "ascensor 电梯（西班牙），elevador（拉美）。"
},
"tier": "pro"
},
{
"id": "sv-hotel-18",
"cat": "hotel",
"es": "¿Hay caja fuerte en la habitación?",
"t": {
"en": "Is there a safe in the room?",
"ko": "방에 금고 있어요?",
"ja": "部屋に金庫はありますか？",
"zh": "房间里有保险箱吗？"
},
"tip": {
"en": "caja fuerte = safe. Literally “strong box”.",
"ko": "caja fuerte = 금고. 직역하면 '튼튼한 상자'.",
"ja": "caja fuerte＝金庫。直訳は「頑丈な箱」。",
"zh": "caja fuerte 是保险箱，字面是“结实的箱子”。"
},
"tier": "pro"
},
{
"id": "sv-hotel-19",
"cat": "hotel",
"es": "¿Hay que dejar una fianza?",
"t": {
"en": "Do we have to leave a deposit?",
"ko": "보증금 내야 해요?",
"ja": "保証金を預ける必要がありますか？",
"zh": "需要交押金吗？"
},
"tip": {
"en": "fianza = deposit (Spain) · depósito (LatAm).",
"ko": "fianza = 보증금(스페인) · depósito(중남미).",
"ja": "fianza＝保証金（スペイン）・depósito（中南米）。",
"zh": "fianza 是押金（西班牙），depósito（拉美）。"
},
"tier": "pro"
},
{
"id": "sv-hotel-20",
"cat": "hotel",
"es": "¿Se puede pagar con tarjeta?",
"t": {
"en": "Can we pay by card?",
"ko": "카드로 계산돼요?",
"ja": "カードで払えますか？",
"zh": "能刷卡吗？"
},
"tip": {
"en": "tarjeta = card · \"en efectivo\" = in cash.",
"ko": "tarjeta = 카드 · en efectivo = 현금.",
"ja": "tarjeta＝カード・en efectivo＝現金。",
"zh": "tarjeta 是卡，en efectivo 是现金。"
},
"tier": "pro"
},
{
"id": "sv-hotel-21",
"cat": "hotel",
"es": "¿Me puede dar la factura?",
"t": {
"en": "Can I have the invoice?",
"ko": "영수증 주시겠어요?",
"ja": "請求書をもらえますか？",
"zh": "能给我发票吗？"
},
"tip": {
"en": "factura = invoice · recibo = receipt.",
"ko": "factura = 영수증(인보이스) · recibo = 영수증.",
"ja": "factura＝請求書・recibo＝レシート。",
"zh": "factura 是发票，recibo 是收据。"
},
"tier": "pro"
},
{
"id": "sv-hotel-22",
"cat": "hotel",
"es": "Necesito dos llaves.",
"t": {
"en": "I need two keys.",
"ko": "열쇠 두 개 필요해요.",
"ja": "鍵を二つ必要です。",
"zh": "我需要两把钥匙。"
},
"tip": {
"en": "llave = key · tarjeta llave = key card.",
"ko": "llave = 열쇠 · tarjeta llave = 카드 키.",
"ja": "llave＝鍵・tarjeta llave＝カードキー。",
"zh": "llave 是钥匙，tarjeta llave 是房卡。"
},
"tier": "pro"
},
{
"id": "sv-hotel-23",
"cat": "hotel",
"es": "¿Hay una habitación doble libre?",
"t": {
"en": "Do you have a double room available?",
"ko": "더블룸 빈방 있어요?",
"ja": "空いているダブルルームはありますか？",
"zh": "有空的双人房吗？"
},
"tip": {
"en": "habitación doble = double room · libre = free/available.",
"ko": "habitación doble = 2인실 · libre = 빈(사용 가능한).",
"ja": "habitación doble＝ダブルルーム・libre＝空いている。",
"zh": "habitación doble 是双人房，libre 是空着的。"
},
"tier": "pro"
},
{
"id": "sv-hotel-24",
"cat": "hotel",
"es": "¿Cuánto cuesta una noche?",
"t": {
"en": "How much is one night?",
"ko": "하룻밤 얼마예요?",
"ja": "一泊いくらですか？",
"zh": "住一晚多少钱？"
},
"tip": {
"en": "noche = night. Madrid hostels start around €20–25.",
"ko": "noche = 밤(1박). 마드리드 호스텔은 €20~25부터.",
"ja": "noche＝泊数。マドリードのホステルは€20〜25から。",
"zh": "noche 是一晚。马德里青旅约 20–25 欧起。"
},
"tier": "pro"
},
{
"id": "sv-hotel-25",
"cat": "hotel",
"es": "¿Puedo ver la habitación primero?",
"t": {
"en": "Can I see the room first?",
"ko": "방 먼저 볼 수 있어요?",
"ja": "先に部屋を見せてもらえますか？",
"zh": "能先看看房间吗？"
},
"tip": {
"en": "Smart for walk-ins: siempre \"¿puedo ver…?\" antes de pagar.",
"ko": "예약 없이 갈 때 좋아요: 내기 전에 ¿puedo ver…?.",
"ja": "飛び込みなら支払い前に ¿puedo ver…?。",
"zh": "没预订时好用：付钱前先 ¿puedo ver…?。"
},
"tier": "pro"
},
{
"id": "sv-hotel-26",
"cat": "hotel",
"es": "¿A qué hora hay que desalojar?",
"t": {
"en": "What time do we have to vacate?",
"ko": "몇 시까지 나가야 해요?",
"ja": "何時までに出なければいけませんか？",
"zh": "几点必须退房？"
},
"tip": {
"en": "desalojar = to vacate — “dejar la habitación” is more common.",
"ko": "dejar la habitación이 더 흔해요.",
"ja": "「dejar la habitación」の方が一般的。",
"zh": "更常说 dejar la habitación。"
},
"tier": "pro"
},
{
"id": "sv-hotel-27",
"cat": "hotel",
"es": "¿Hay servicio de habitaciones?",
"t": {
"en": "Is there room service?",
"ko": "룸서비스 있어요?",
"ja": "ルームサービスはありますか？",
"zh": "有客房服务吗？"
},
"tip": {
"en": "servicio de habitaciones = room service.",
"ko": "servicio de habitaciones = 룸서비스.",
"ja": "servicio de habitaciones＝ルームサービス。",
"zh": "servicio de habitaciones 是客房送餐。"
},
"tier": "pro"
},
{
"id": "sv-hotel-28",
"cat": "hotel",
"es": "¿A qué hora cierra la piscina?",
"t": {
"en": "What time does the pool close?",
"ko": "수영장은 몇 시에 닫아요?",
"ja": "プールは何時に閉まりますか？",
"zh": "泳池几点关门？"
},
"tip": {
"en": "piscina = pool. Hours are usually on the lobby board.",
"ko": "piscina = 수영장. 시간은 보통 로비 게시판에.",
"ja": "piscina＝プール。時間はロビーの掲示板に。",
"zh": "piscina 是泳池，时间通常贴在堂告示上。"
},
"tier": "pro"
},
{
"id": "sv-hotel-29",
"cat": "hotel",
"es": "¿Hay aparcamiento en el hotel?",
"t": {
"en": "Is there parking at the hotel?",
"ko": "호텔에 주차장 있어요?",
"ja": "ホテルに駐車場はありますか？",
"zh": "酒店有停车场吗？"
},
"tip": {
"en": "aparcamiento = parking (Spain) · estacionamiento (LatAm).",
"ko": "aparcamiento = 주차장(스페인) · estacionamiento(중남미).",
"ja": "aparcamiento＝駐車場（スペイン）・estacionamiento（中南米）。",
"zh": "aparcamiento 是停车场（西班牙），estacionamiento（拉美）。"
},
"tier": "pro"
},
{
"id": "sv-hotel-30",
"cat": "hotel",
"es": "¿Dónde se puede aparcar?",
"t": {
"en": "Where can we park?",
"ko": "어디에 주차할 수 있어요?",
"ja": "どこに駐車できますか？",
"zh": "可以在哪里停车？"
},
"tip": {
"en": "aparcar = to park · \"aparcamiento público\" = public garage.",
"ko": "aparcar = 주차하다 · aparcamiento público = 공영 주차장.",
"ja": "aparcar＝駐車する・aparcamiento público＝公営駐車場。",
"zh": "aparcar 是停车，aparcamiento público 是公共停车场。"
},
"tier": "pro"
},
{
"id": "sv-hotel-31",
"cat": "hotel",
"es": "Me gustaría una habitación con vistas.",
"t": {
"en": "I would like a room with a view.",
"ko": "뷰가 좋은 방이 좋아요.",
"ja": "眺めのいい部屋がいいです。",
"zh": "我想要一间有景观的房间。"
},
"tip": {
"en": "con vistas = with a view · \"con vistas al mar\" = sea view.",
"ko": "con vistas = 전망 좋은 · con vistas al mar = 바다 전망.",
"ja": "con vistas＝眺めのいい・con vistas al mar＝海が見える。",
"zh": "con vistas 是有景观，con vistas al mar 是海景。"
},
"tier": "pro"
},
{
"id": "sv-hotel-32",
"cat": "hotel",
"es": "¿Tiene una habitación más tranquila?",
"t": {
"en": "Do you have a quieter room?",
"ko": "더 조용한 방 있어요?",
"ja": "もっと静かな部屋はありますか？",
"zh": "有更安静的房间吗？"
},
"tip": {
"en": "tranquila = quiet (room is feminine → -a).",
"ko": "tranquila = 조용한 (habitación이 여성형이라 -a).",
"ja": "tranquila＝静かな（habitación が女性名詞なので -a）。",
"zh": "tranquila 是安静的（habitación 是阴性，所以用 -a）。"
},
"tier": "pro"
},
{
"id": "sv-hotel-33",
"cat": "hotel",
"es": "El wifi no funciona en la habitación.",
"t": {
"en": "The Wi-Fi doesn't work in the room.",
"ko": "방에서 와이파이가 안 돼요.",
"ja": "部屋でWi-Fiが使えません。",
"zh": "房间里 Wi-Fi 不能用。"
},
"tip": {
"en": "no funciona = doesn't work · wifi ≈ wee-fee.",
"ko": "no funciona = 작동 안 해요 · wifi는 '위피'처럼.",
"ja": "no funciona＝動かない・wifi は「ウィフィ」に近い。",
"zh": "no funciona 是不工作，wifi 读起来像 “wi-fi”。"
},
"tier": "pro"
},
{
"id": "sv-hotel-34",
"cat": "hotel",
"es": "¿Cuál es el número de mi habitación?",
"t": {
"en": "What is my room number?",
"ko": "제 방 번호가 뭐예요?",
"ja": "私の部屋番号は何ですか？",
"zh": "我的房间号是多少？"
},
"tip": {
"en": "número = number · \"llave de la 304\" …",
"ko": "número = 번호 · 304호 열쇠.",
"ja": "número＝番号・304 号室の鍵。",
"zh": "número 是号码，304 号房的钥匙。"
},
"tier": "pro"
},
{
"id": "sv-hotel-35",
"cat": "hotel",
"es": "¿Hay un supermercado cerca del hotel?",
"t": {
"en": "Is there a supermarket near the hotel?",
"ko": "호텔 근처에 슈퍼 있어요?",
"ja": "ホテルの近くにスーパーはありますか？",
"zh": "酒店附近有超市吗？"
},
"tip": {
"en": "cerca de = near · supermercado = supermarket (also \"súper\").",
"ko": "cerca de = ~근처 · supermercado = 슈퍼(줄여서 súper).",
"ja": "cerca de＝〜の近く・supermercado＝スーパー（súper とも）。",
"zh": "cerca de 是……附近，supermercado 是超市（也简称 súper）。"
},
"tier": "pro"
},
{
"id": "sv-hotel-36",
"cat": "hotel",
"es": "¿Me puede recomendar un restaurante?",
"t": {
"en": "Can you recommend a restaurant?",
"ko": "식당 좀 추천해 주시겠어요?",
"ja": "レストランを紹介していただけますか？",
"zh": "能推荐一家餐厅吗？"
},
"tip": {
"en": "recomendar = to recommend · \"¿qué me recomienda?\" = what do you suggest?",
"ko": "recomendar = 추천하다 · ¿qué me recomienda? = 뭘 추천하세요?",
"ja": "recomendar＝勧める・¿qué me recomienda?＝おすすめは？",
"zh": "recomendar 是推荐，¿qué me recomienda? 是你推荐什么？"
},
"tier": "pro"
},
{
"id": "sv-hotel-37",
"cat": "hotel",
"es": "¿Hay que reservar para cenar?",
"t": {
"en": "Do we need to book for dinner?",
"ko": "저녁은 예약해야 해요?",
"ja": "夕食は予約が必要ですか？",
"zh": "晚餐需要预订吗？"
},
"tip": {
"en": "reservar = to book · \"cenar\" = to have dinner.",
"ko": "reservar = 예약하다 · cenar = 저녁을 먹다.",
"ja": "reservar＝予約する・cenar＝夕食をとる。",
"zh": "reservar 是预订，cenar 是吃晚饭。"
},
"tier": "pro"
},
{
"id": "sv-hotel-38",
"cat": "hotel",
"es": "Quiero poner una queja.",
"t": {
"en": "I want to make a complaint.",
"ko": "항의하고 싶어요.",
"ja": "苦情を言いたいです。",
"zh": "我要投诉。"
},
"tip": {
"en": "poner una queja = to complain (formal, firm).",
"ko": "poner una queja = 불만을 제기하다(격식, 단호).",
"ja": "poner una queja＝苦情を言う（フォーマルで強め）。",
"zh": "poner una queja 是投诉（正式、坚定）。"
},
"tier": "pro"
},
{
"id": "sv-hotel-39",
"cat": "hotel",
"es": "¿Puedo quedarme una hora más?",
"t": {
"en": "Can I stay one more hour?",
"ko": "한 시간 더 있을 수 있어요?",
"ja": "もう1時間いられますか？",
"zh": "我能多待一小时吗？"
},
"tip": {
"en": "quedarse = to stay · \"hora más\" = one more hour.",
"ko": "quedarse = 머무르다 · hora más = 한 시간 더.",
"ja": "quedarse＝滞在する・hora más＝あと1時間。",
"zh": "quedarse 是呆着，hora más 是再多一小时。"
},
"tier": "pro"
},
{
"id": "sv-hotel-40",
"cat": "hotel",
"es": "¿Hay toallas de repuesto?",
"t": {
"en": "Are there extra towels?",
"ko": "여분 수건 있어요?",
"ja": "予備のタオルはありますか？",
"zh": "有备用毛巾吗？"
},
"tip": {
"en": "de repuesto = spare / extra.",
"ko": "de repuesto = 예비의, 여분의.",
"ja": "de repuesto＝予備の・余分の。",
"zh": "de repuesto 是备用的。"
},
"tier": "pro"
},
{
"id": "sv-food-01",
"cat": "food",
"es": "¿Tienen mesa para dos?",
"t": {
"en": "Do you have a table for two?",
"ko": "두 명 자리 있어요?",
"ja": "二人用の席はありますか？",
"zh": "有两人桌吗？"
},
"tip": {
"en": "mesa para dos = table for two · \"¿tienen…?\" = do you have…?",
"ko": "mesa para dos = 2인용 테이블 · ¿tienen…? = ~있어요?",
"ja": "mesa para dos＝2人用のテーブル・¿tienen…?＝〜ありますか？",
"zh": "mesa para dos 是两人桌，¿tienen…? 是有……吗？"
},
"tier": "sample"
},
{
"id": "sv-food-02",
"cat": "food",
"es": "¿Se puede comer en la terraza?",
"t": {
"en": "Can we eat on the terrace?",
"ko": "테라스에서 먹을 수 있어요?",
"ja": "テラスで食べられますか？",
"zh": "能在露台吃吗？"
},
"tip": {
"en": "terraza = outdoor terrace · \"en la calle\" = outside.",
"ko": "terraza = 야외 테라스 · en la calle = 길거리 자리.",
"ja": "terraza＝テラス席・en la calle＝外の席。",
"zh": "terraza 是露台，en la calle 是路边座位。"
},
"tier": "sample"
},
{
"id": "sv-food-03",
"cat": "food",
"es": "¿Me trae la carta, por favor?",
"t": {
"en": "Could you bring me the menu, please?",
"ko": "메뉴 좀 가져다 주시겠어요?",
"ja": "メニューを持ってきていただけますか？",
"zh": "能给我菜单吗？"
},
"tip": {
"en": "carta = menu · la cuenta = the bill.",
"ko": "carta = 메뉴 · la cuenta = 계산서.",
"ja": "carta＝メニュー・la cuenta＝お会計。",
"zh": "carta 是菜单，la cuenta 是账单。"
},
"tier": "sample"
},
{
"id": "sv-food-04",
"cat": "food",
"es": "¿Tienen menú del día?",
"t": {
"en": "Do you have a set lunch menu?",
"ko": "오늘의 정식 있어요?",
"ja": "日替わりランチはありますか？",
"zh": "有每日套餐吗？"
},
"tip": {
"en": "menú del día = starter + main + drink + dessert.",
"ko": "menú del día = 전채+메인+음료+디저트.",
"ja": "menú del día ＝前菜＋メイン＋飲み物＋デザート。",
"zh": "menú del día 是前菜+主菜+饮料+甜点。"
},
"tier": "sample"
},
{
"id": "sv-food-05",
"cat": "food",
"es": "¿Qué me recomienda?",
"t": {
"en": "What do you recommend?",
"ko": "뭐 추천해 주세요?",
"ja": "おすすめは何ですか？",
"zh": "您推荐什么？"
},
"tip": {
"en": "The safest question in any restaurant.",
"ko": "어느 식당에서든 가장 안전한 질문.",
"ja": "どのレストランでも一番安全な質問。",
"zh": "任何餐厅里最稳的一句提问。"
},
"tier": "sample"
},
{
"id": "sv-food-06",
"cat": "food",
"es": "¿Qué lleva la paella?",
"t": {
"en": "What's in the paella?",
"ko": "파에야에 뭐가 들어가요?",
"ja": "パエリアには何が入っていますか？",
"zh": "海鲜饭里有什么？"
},
"tip": {
"en": "llevar = to contain (food) · e.g. \"¿qué lleva?\"",
"ko": "llevar = (음식에) 들어 있다 · ¿qué lleva?",
"ja": "llevar＝（料理に）入っている・¿qué lleva?。",
"zh": "llevar 是（食物里）含，¿qué lleva? 是里面有什么？"
},
"tier": "pro"
},
{
"id": "sv-food-07",
"cat": "food",
"es": "Soy alérgico al marisco.",
"t": {
"en": "I'm allergic to seafood.",
"ko": "해산물 알레르기가 있어요.",
"ja": "シーフードアレルギーがあります。",
"zh": "我对海鲜过敏。"
},
"tip": {
"en": "Women: alérgica.",
"ko": "여성은 alérgica.",
"ja": "女性は alérgica。",
"zh": "女性说 alérgica。"
},
"tier": "pro"
},
{
"id": "sv-food-08",
"cat": "food",
"es": "Soy alérgica a los frutos secos.",
"t": {
"en": "I'm allergic to nuts.",
"ko": "견과류 알레르기가 있어요.",
"ja": "ナッツアレルギーがあります。",
"zh": "我对坚果过敏。"
},
"tip": {
"en": "alérgica (-a for a woman) · frutos secos = nuts.",
"ko": "alérgica(여성형) · frutos secos = 견과류.",
"ja": "alérgica（女性形）・frutos secos＝ナッツ。",
"zh": "alérgica（女性用）frutos secos 是坚果。"
},
"tier": "pro"
},
{
"id": "sv-food-09",
"cat": "food",
"es": "No puedo comer gluten.",
"t": {
"en": "I can't eat gluten.",
"ko": "글루텐 못 먹어요.",
"ja": "グルテンが食べられません。",
"zh": "我不能吃麸质。"
},
"tip": {
"en": "gluten = gluten · celíaco = coeliac.",
"ko": "gluten = 글루텐 · celíaco = 셀리악.",
"ja": "gluten＝グルテン・celíaco＝セリアック。",
"zh": "gluten 是麸质，celíaco 是乳糜泻。"
},
"tier": "pro"
},
{
"id": "sv-food-10",
"cat": "food",
"es": "¿Esto lleva cerdo?",
"t": {
"en": "Does this contain pork?",
"ko": "이거 돼지고기 들어가요?",
"ja": "これに豚肉は入っていますか？",
"zh": "这个有猪肉吗？"
},
"tip": {
"en": "jamón = ham · chorizo = sausage.",
"ko": "jamón = 햄 · chorizo = 초리조.",
"ja": "jamón＝ハム・chorizo＝チョリソ。",
"zh": "jamón 是火腿，chorizo 是香肠。"
},
"tier": "pro"
},
{
"id": "sv-food-11",
"cat": "food",
"es": "¿Esto lleva cilantro?",
"t": {
"en": "Does this contain cilantro?",
"ko": "이거 고수 들어가요?",
"ja": "これに香菜は入っていますか？",
"zh": "这个有香菜吗？"
},
"tip": {
"en": "cilantro is rare in Spain, common in Latin America.",
"ko": "고수는 스페인엔 드물고 중남미엔 흔해요.",
"ja": "香菜はスペインでは少なく中南米では一般的。",
"zh": "香菜在西班牙少见，在拉美常见。"
},
"tier": "pro"
},
{
"id": "sv-food-12",
"cat": "food",
"es": "¿Es muy picante?",
"t": {
"en": "Is it very spicy?",
"ko": "많이 매워요?",
"ja": "とても辛いですか？",
"zh": "很辣吗？"
},
"tip": {
"en": "picante = spicy · \"poco picante\" = mild.",
"ko": "picante = 매운 · poco picante = 덜 매운.",
"ja": "picante＝辛い・poco picante＝少し辛い。",
"zh": "picante 是辣，poco picante 是微辣。"
},
"tier": "pro"
},
{
"id": "sv-food-13",
"cat": "food",
"es": "Sin cebolla, por favor.",
"t": {
"en": "Without onion, please.",
"ko": "양파 빼 주세요.",
"ja": "玉ねぎなしでお願いします。",
"zh": "请不要放洋葱。"
},
"tip": {
"en": "sin + ingredient = without · cebolla = onion.",
"ko": "sin + 재료 = ~빼고 · cebolla = 양파.",
"ja": "sin＋材料＝〜抜き・cebolla＝玉ねぎ。",
"zh": "sin + 食材 = 不要，cebolla 是洋葱。"
},
"tier": "pro"
},
{
"id": "sv-food-14",
"cat": "food",
"es": "Sin ajo, por favor.",
"t": {
"en": "Without garlic, please.",
"ko": "마늘 빼 주세요.",
"ja": "ニンニクなしでお願いします。",
"zh": "请不要放大蒜。"
},
"tip": {
"en": "ajo = garlic (pronounced “a-ho”).",
"ko": "ajo = 마늘('아호'처럼 발음).",
"ja": "ajo＝にんにく（「アホ」と読む）。",
"zh": "ajo 是大蒜（读作 “a-ho”）。"
},
"tier": "pro"
},
{
"id": "sv-food-15",
"cat": "food",
"es": "Para mí, una ración de calamares.",
"t": {
"en": "For me, a portion of squid.",
"ko": "저는 오징어 한 접시요.",
"ja": "私はイカの一皿を。",
"zh": "我要一份炸鱿鱼。"
},
"tip": {
"en": "ración = full plate · media ración = half.",
"ko": "ración = 한 접시 · media ración = 반 접시.",
"ja": "ración＝一皿・media ración＝半皿。",
"zh": "ración 是一盘，media ración 是半份。"
},
"tier": "pro"
},
{
"id": "sv-food-16",
"cat": "food",
"es": "Una tapa de tortilla, por favor.",
"t": {
"en": "One tortilla tapa, please.",
"ko": "토르티야 타파스 하나 주세요.",
"ja": "トルティージャのタパスを一つ。",
"zh": "请来一份土豆煎蛋塔帕斯。"
},
"tip": {
"en": "tapa = small plate · tortilla = Spanish omelette.",
"ko": "tapa = 작은 접시 요리 · tortilla = 스페인식 오믈렛.",
"ja": "tapa＝小皿料理・tortilla＝スペイン風オムレツ。",
"zh": "tapa 是小份菜，tortilla 是西班牙土豆蛋饼。"
},
"tier": "pro"
},
{
"id": "sv-food-17",
"cat": "food",
"es": "¿Tienen tapas variadas?",
"t": {
"en": "Do you have an assorted tapas plate?",
"ko": "모듬 타파스 있어요?",
"ja": "タパスの盛り合わせはありますか？",
"zh": "有什锦塔帕斯吗？"
},
"tip": {
"en": "tapas variadas = a mixed tapas plate.",
"ko": "tapas variadas = 모둠 타파스.",
"ja": "tapas variadas＝タパスの盛り合わせ。",
"zh": "tapas variadas 是什锦塔帕斯拼盘。"
},
"tier": "pro"
},
{
"id": "sv-food-18",
"cat": "food",
"es": "¿El pan está incluido?",
"t": {
"en": "Is bread included?",
"ko": "빵 포함이에요?",
"ja": "パンは含まれていますか？",
"zh": "面包包含在内吗？"
},
"tip": {
"en": "In Spain bread is often charged separately.",
"ko": "스페인에선 빵 값을 따로 받는 경우가 많아요.",
"ja": "スペインではパン代を別に取ることが多いです。",
"zh": "西班牙常单独收面包钱。"
},
"tier": "pro"
},
{
"id": "sv-food-19",
"cat": "food",
"es": "¿Qué es el gazpacho?",
"t": {
"en": "What is gazpacho?",
"ko": "가스파초가 뭐예요?",
"ja": "ガスパチョとは何ですか？",
"zh": "西班牙冷汤是什么？"
},
"tip": {
"en": "A cold tomato soup — a summer classic.",
"ko": "차가운 토마토 수프 — 여름 별미.",
"ja": "冷たいトマトのスープ——夏の定番。",
"zh": "冰镇番茄汤——夏日经典。"
},
"tier": "pro"
},
{
"id": "sv-food-20",
"cat": "food",
"es": "Para beber, agua sin gas.",
"t": {
"en": "To drink, still water.",
"ko": "음료는 생수요.",
"ja": "飲み物はミネラルウォーターで。",
"zh": "饮料要普通水。"
},
"tip": {
"en": "sin gas = still · con gas = sparkling.",
"ko": "sin gas = 탄산 없는 물 · con gas = 탄산수.",
"ja": "sin gas＝炭酸なし・con gas＝炭酸入り。",
"zh": "sin gas 是不带气，con gas 是带气。"
},
"tier": "pro"
},
{
"id": "sv-food-21",
"cat": "food",
"es": "Un vino de la casa, por favor.",
"t": {
"en": "A house wine, please.",
"ko": "하우스 와인 한 잔 주세요.",
"ja": "ハウスワインを一つ。",
"zh": "请来一杯店酒。"
},
"tip": {
"en": "de la casa = house (wine) · \"vino tinto\" = red.",
"ko": "de la casa = 집에서 만든(하우스 와인) · vino tinto = 레드와인.",
"ja": "de la casa＝ハウス（ワイン）・vino tinto＝赤。",
"zh": "de la casa 是招牌（酒），vino tinto 是红酒。"
},
"tier": "pro"
},
{
"id": "sv-food-22",
"cat": "food",
"es": "Una caña, por favor.",
"t": {
"en": "A small draft beer, please.",
"ko": "생맥주 한 잔 주세요.",
"ja": "生ビールを一つ。",
"zh": "请来一小杯生啤。"
},
"tip": {
"en": "caña = small · doble = large · tercio = bottled.",
"ko": "caña = 작은 것 · doble = 큰 것.",
"ja": "caña＝小・doble＝大。",
"zh": "caña 小杯，doble 大杯。"
},
"tier": "pro"
},
{
"id": "sv-food-23",
"cat": "food",
"es": "¿Me trae la cuenta?",
"t": {
"en": "Could you bring me the bill?",
"ko": "계산서 가져다 주시겠어요?",
"ja": "お会計を持ってきていただけますか？",
"zh": "能把账单拿来吗？"
},
"tip": {
"en": "la cuenta = the bill · \"¿me trae…?\" = could you bring…?",
"ko": "la cuenta = 계산서 · ¿me trae…? = 가져다 주시겠어요?",
"ja": "la cuenta＝お会計・¿me trae…?＝持ってきてもらえますか？",
"zh": "la cuenta 是账单，¿me trae…? 是能给我拿来……吗？"
},
"tier": "pro"
},
{
"id": "sv-food-24",
"cat": "food",
"es": "¿Aceptan tarjeta?",
"t": {
"en": "Do you accept cards?",
"ko": "카드 되세요?",
"ja": "カードは使えますか？",
"zh": "能刷卡吗？"
},
"tip": {
"en": "aceptar = to accept · tarjeta = card.",
"ko": "aceptar = 받다 · tarjeta = 카드.",
"ja": "aceptar＝受け入れる・tarjeta＝カード。",
"zh": "aceptar 是接受，tarjeta 是卡。"
},
"tier": "pro"
},
{
"id": "sv-food-25",
"cat": "food",
"es": "¿Se puede pagar por separado?",
"t": {
"en": "Can we pay separately?",
"ko": "따로 계산할 수 있어요?",
"ja": "別々に払えますか？",
"zh": "可以分开付吗？"
},
"tip": {
"en": "por separado = separately · \"a la vez\" = together.",
"ko": "por separado = 따로따로 · a la vez = 같이.",
"ja": "por separado＝別々に・a la vez＝一緒に。",
"zh": "por separado 是分开付，a la vez 是一起。"
},
"tier": "pro"
},
{
"id": "sv-food-26",
"cat": "food",
"es": "La propina no está incluida, ¿verdad?",
"t": {
"en": "The tip isn't included, right?",
"ko": "팁은 별도죠?",
"ja": "チップは別ですよね？",
"zh": "小费不包含在内吧？"
},
"tip": {
"en": "Tipping in Spain is small and optional.",
"ko": "스페인 팁은 적고 선택이에요.",
"ja": "スペインのチップは少額で任意です。",
"zh": "西班牙小费少且自愿。"
},
"tier": "pro"
},
{
"id": "sv-food-27",
"cat": "food",
"es": "¿Tienen algo vegetariano?",
"t": {
"en": "Do you have anything vegetarian?",
"ko": "채식 메뉴 있어요?",
"ja": "ベジタリアン向けのものはありますか？",
"zh": "有素食的吗？"
},
"tip": {
"en": "vegetariano (-a for a woman) · vegano = vegan.",
"ko": "vegetariano(여성형 -a) · vegano = 비건.",
"ja": "vegetariano（女性は -a）・vegano＝ヴィーガン。",
"zh": "vegetariano（女性用 -a）vegano 是纯素。"
},
"tier": "pro"
},
{
"id": "sv-food-28",
"cat": "food",
"es": "¿Hay menú infantil?",
"t": {
"en": "Is there a kids' menu?",
"ko": "어린이 메뉴 있어요?",
"ja": "お子さまメニューはありますか？",
"zh": "有儿童套餐吗？"
},
"tip": {
"en": "menú infantil = kids' menu · \"menú del día\" = set lunch.",
"ko": "menú infantil = 어린이 메뉴 · menú del día = 오늘의 점심 세트.",
"ja": "menú infantil＝子どもメニュー・menú del día＝日替わりランチ。",
"zh": "menú infantil 是儿童餐，menú del día 是今日套餐。"
},
"tier": "pro"
},
{
"id": "sv-food-29",
"cat": "food",
"es": "Está buenísimo.",
"t": {
"en": "It's delicious.",
"ko": "정말 맛있어요.",
"ja": "とてもおいしいです。",
"zh": "非常好吃。"
},
"tip": {
"en": "-ísimo = very … · buenísimo = super tasty.",
"ko": "-ísimo = 아주 ~ · buenísimo = 엄청 맛있다.",
"ja": "-ísimo＝とても〜・buenísimo＝すごくおいしい。",
"zh": "-ísimo 表示“非常……”，buenísimo 是超好吃。"
},
"tier": "pro"
},
{
"id": "sv-food-30",
"cat": "food",
"es": "La sopa está un poco salada.",
"t": {
"en": "The soup is a bit salty.",
"ko": "수프가 조금 짜요.",
"ja": "スープが少し塩辛いです。",
"zh": "汤有点咸。"
},
"tip": {
"en": "salada = salty (sopa is feminine → -a).",
"ko": "salada = 짠 (sopa가 여성형이라 -a).",
"ja": "salada＝塩辛い（sopa が女性名詞なので -a）。",
"zh": "salada 是咸的（sopa 是阴性，用 -a）。"
},
"tier": "pro"
},
{
"id": "sv-food-31",
"cat": "food",
"es": "¿Me lo pone para llevar?",
"t": {
"en": "Can I have it to go?",
"ko": "포장해 주시겠어요?",
"ja": "持ち帰りにしてもらえますか？",
"zh": "能打包吗？"
},
"tip": {
"en": "para llevar = to go · \"para aquí\" = to eat in.",
"ko": "para llevar = 포장 · para aquí = 매장에서 먹을게요.",
"ja": "para llevar＝持ち帰り・para aquí＝店内で。",
"zh": "para llevar 是打包，para aquí 是堂吃。"
},
"tier": "pro"
},
{
"id": "sv-food-32",
"cat": "food",
"es": "¿Dónde está el baño?",
"t": {
"en": "Where is the restroom?",
"ko": "화장실이 어디예요?",
"ja": "トイレはどこですか？",
"zh": "洗手间在哪里？"
},
"tip": {
"en": "baño = restroom · \"aseos\" = toilets (Spain).",
"ko": "baño = 화장실 · aseos = 화장실(스페인).",
"ja": "baño＝トイレ・aseos＝お手洗い（スペイン）。",
"zh": "baño 是洗手间，aseos 是厕所（西班牙）。"
},
"tier": "pro"
},
{
"id": "sv-food-33",
"cat": "food",
"es": "Reserva para las nueve, a nombre de Park.",
"t": {
"en": "A reservation for nine, under Park.",
"ko": "9시 박 이름으로 예약했어요.",
"ja": "9時にパクの名前で予約しています。",
"zh": "九点，用 Park 的名字预订了。"
},
"tip": {
"en": "a nombre de = under the name of.",
"ko": "a nombre de = ~의 이름으로.",
"ja": "a nombre de＝〜の名前で。",
"zh": "a nombre de 是以……的名字。"
},
"tier": "pro"
},
{
"id": "sv-food-34",
"cat": "food",
"es": "¿Cuánto hay que esperar?",
"t": {
"en": "How long is the wait?",
"ko": "얼마나 기다려야 해요?",
"ja": "どのくらい待ちますか？",
"zh": "要等多久？"
},
"tip": {
"en": "esperar = to wait · \"¿cuánto hay que esperar?\" = how long's the wait?",
"ko": "esperar = 기다리다 · ¿cuánto hay que esperar? = 얼마나 기다려요?",
"ja": "esperar＝待つ・¿cuánto hay que esperar?＝どれくらい待つ？",
"zh": "esperar 是等，¿cuánto hay que esperar? 是要等多久？"
},
"tier": "pro"
},
{
"id": "sv-food-35",
"cat": "food",
"es": "Un café solo y un cortado.",
"t": {
"en": "An espresso and a cortado.",
"ko": "에스프레소 하나, 꼬르따도 하나요.",
"ja": "エスプレッソとコルタドを一つずつ。",
"zh": "一杯浓缩咖啡，一杯小牛奶咖啡。"
},
"tip": {
"en": "café solo = espresso · cortado = espresso with a splash of milk.",
"ko": "café solo = 에스프레소 · cortado = 우유 조금 넣은 에스프레소.",
"ja": "café solo＝エスプレッソ・cortado＝少量のミルク入り。",
"zh": "café solo 是浓缩，cortado 是加一点奶的浓缩。"
},
"tier": "pro"
},
{
"id": "sv-food-36",
"cat": "food",
"es": "¿Tienen menú en inglés?",
"t": {
"en": "Do you have an English menu?",
"ko": "영어 메뉴 있어요?",
"ja": "英語のメニューはありますか？",
"zh": "有英文菜单吗？"
},
"tip": {
"en": "en inglés = in English · \"en español, por favor\".",
"ko": "en inglés = 영어로 · en español, por favor.",
"ja": "en inglés＝英語で・en español, por favor。",
"zh": "en inglés 是英文的，en español, por favor 是请说西语。"
},
"tier": "pro"
},
{
"id": "sv-food-37",
"cat": "food",
"es": "¿Qué es lo más típico de aquí?",
"t": {
"en": "What is the most typical dish here?",
"ko": "여기 대표 음식이 뭐예요?",
"ja": "ここの名物は何ですか？",
"zh": "这里最地道的菜是什么？"
},
"tip": {
"en": "lo más típico = the most typical · \"de aquí\" = of here.",
"ko": "lo más típico = 가장 전통적인 · de aquí = 이 지역의.",
"ja": "lo más típico＝一番名物の・de aquí＝ここの。",
"zh": "lo más típico 是最地道的，de aquí 是这里的。"
},
"tier": "pro"
},
{
"id": "sv-food-38",
"cat": "food",
"es": "¿Tienen postre casero?",
"t": {
"en": "Do you have homemade dessert?",
"ko": "수제 디저트 있어요?",
"ja": "手作りデザートはありますか？",
"zh": "有自制甜点吗？"
},
"tip": {
"en": "postre = dessert · casero = homemade.",
"ko": "postre = 디저트 · casero = 집에서 만든.",
"ja": "postre＝デザート・casero＝手作り。",
"zh": "postre 是甜点，casero 是自制的。"
},
"tier": "pro"
},
{
"id": "sv-food-39",
"cat": "food",
"es": "¿Puedo cambiar la guarnición?",
"t": {
"en": "Can I change the side?",
"ko": "사이드 변경할 수 있어요?",
"ja": "付け合わせを変えられますか？",
"zh": "能换配菜吗？"
},
"tip": {
"en": "guarnición = side dish · cambiar = to swap.",
"ko": "guarnición = 사이드 · cambiar = 바꾸다.",
"ja": "guarnición＝付け合わせ・cambiar＝替える。",
"zh": "guarnición 是配菜，cambiar 是换。"
},
"tier": "pro"
},
{
"id": "sv-food-40",
"cat": "food",
"es": "Estoy lleno, gracias.",
"t": {
"en": "I'm full, thank you.",
"ko": "배불러요, 감사합니다.",
"ja": "お腹いっぱいです、ありがとう。",
"zh": "我饱了，谢谢。"
},
"tip": {
"en": "A woman: “Estoy llena”.",
"ko": "여성은 'Estoy llena'.",
"ja": "女性は「Estoy llena」。",
"zh": "女性说 Estoy llena。"
},
"tier": "pro"
},
{
"id": "sv-shop-01",
"cat": "shop",
"es": "¿Cuánto cuesta esto?",
"t": {
"en": "How much does this cost?",
"ko": "이거 얼마예요?",
"ja": "これはいくらですか？",
"zh": "这个多少钱？"
},
"tip": {
"en": "esto = this · \"¿cuánto es?\" = how much is it (total)?",
"ko": "esto = 이것 · ¿cuánto es? = 얼마예요?",
"ja": "esto＝これ・¿cuánto es?＝いくら？",
"zh": "esto 是这个，¿cuánto es? 是总共多少？"
},
"tier": "sample"
},
{
"id": "sv-shop-02",
"cat": "shop",
"es": "¿Tiene esto en otra talla?",
"t": {
"en": "Do you have this in another size?",
"ko": "이거 다른 사이즈 있어요?",
"ja": "これの別サイズはありますか？",
"zh": "这个有别的尺码吗？"
},
"tip": {
"en": "talla = clothing size · número = shoe size.",
"ko": "talla = 옷 사이즈 · número = 신발 사이즈.",
"ja": "talla＝服のサイズ・número＝靴のサイズ。",
"zh": "talla 是衣服尺码，número 是鞋码。"
},
"tier": "sample"
},
{
"id": "sv-shop-03",
"cat": "shop",
"es": "¿Puedo probármelo?",
"t": {
"en": "Can I try it on?",
"ko": "입어 봐도 돼요?",
"ja": "試着してもいいですか？",
"zh": "可以试穿吗？"
},
"tip": {
"en": "probárselo = to try it on (for yourself).",
"ko": "probárselo = (자신이) 입어 보다.",
"ja": "probárselo＝（自分で）試着する。",
"zh": "probárselo 是自己试穿。"
},
"tier": "sample"
},
{
"id": "sv-shop-04",
"cat": "shop",
"es": "¿Dónde está el probador?",
"t": {
"en": "Where is the fitting room?",
"ko": "피팅룸이 어디예요?",
"ja": "試着室はどこですか？",
"zh": "试衣间在哪里？"
},
"tip": {
"en": "probador = fitting room.",
"ko": "probador = 피팅룸.",
"ja": "probador＝試着室。",
"zh": "probador 是试衣间。"
},
"tier": "sample"
},
{
"id": "sv-shop-05",
"cat": "shop",
"es": "¿Es muy caro?",
"t": {
"en": "Is it very expensive?",
"ko": "많이 비싸요?",
"ja": "とても高いですか？",
"zh": "很贵吗？"
},
"tip": {
"en": "caro = expensive · barato = cheap.",
"ko": "caro = 비싼 · barato = 싼.",
"ja": "caro＝高い・barato＝安い。",
"zh": "caro 是贵，barato 是便宜。"
},
"tier": "sample"
},
{
"id": "sv-shop-06",
"cat": "shop",
"es": "¿Tiene algo más barato?",
"t": {
"en": "Do you have anything cheaper?",
"ko": "더 싼 거 있어요?",
"ja": "もっと安いものはありますか？",
"zh": "有更便宜的吗？"
},
"tip": {
"en": "más barato = cheaper.",
"ko": "más barato = 더 싼.",
"ja": "más barato＝もっと安い。",
"zh": "más barato 是更便宜的。"
},
"tier": "pro"
},
{
"id": "sv-shop-07",
"cat": "shop",
"es": "¿Me hace un descuento?",
"t": {
"en": "Can you give me a discount?",
"ko": "깎아 주실 수 있어요?",
"ja": "まけてもらえますか？",
"zh": "能便宜点吗？"
},
"tip": {
"en": "descuento = discount · \"¿me hace…?\" = will you give me…?",
"ko": "descuento = 할인 · ¿me hace…? = ~해 주시겠어요?",
"ja": "descuento＝割引・¿me hace…?＝〜してもらえますか？",
"zh": "descuento 是折扣，¿me hace…? 是能给我……吗？"
},
"tier": "pro"
},
{
"id": "sv-shop-08",
"cat": "shop",
"es": "¿Esto está de oferta?",
"t": {
"en": "Is this on offer?",
"ko": "이거 할인 중이에요?",
"ja": "これは特売ですか？",
"zh": "这个在打折吗？"
},
"tip": {
"en": "de oferta = on offer / on sale.",
"ko": "de oferta = 세일 중.",
"ja": "de oferta＝セール中。",
"zh": "de oferta 是打折中。"
},
"tier": "pro"
},
{
"id": "sv-shop-09",
"cat": "shop",
"es": "¿Dónde está la caja?",
"t": {
"en": "Where is the checkout?",
"ko": "계산대가 어디예요?",
"ja": "レジはどこですか？",
"zh": "收银台在哪里？"
},
"tip": {
"en": "caja = checkout / till.",
"ko": "caja = 계산대.",
"ja": "caja＝レジ。",
"zh": "caja 是收银台。"
},
"tier": "pro"
},
{
"id": "sv-shop-10",
"cat": "shop",
"es": "Solo estoy mirando, gracias.",
"t": {
"en": "I'm just looking, thanks.",
"ko": "그냥 구경하는 거예요, 감사해요.",
"ja": "見ているだけです、ありがとう。",
"zh": "我只是看看，谢谢。"
},
"tip": {
"en": "The polite way to say no to a shop assistant.",
"ko": "점원에게 정중히 거절하는 말.",
"ja": "店員への丁寧な断り方。",
"zh": "礼貌回绝店员的话。"
},
"tier": "pro"
},
{
"id": "sv-shop-11",
"cat": "shop",
"es": "¿Me lo puede envolver para regalo?",
"t": {
"en": "Can you gift-wrap it?",
"ko": "선물 포장해 주실 수 있어요?",
"ja": "ギフト包装してもらえますか？",
"zh": "能包成礼物吗？"
},
"tip": {
"en": "envolver = to wrap · para regalo = as a gift.",
"ko": "envolver = 포장하다 · para regalo = 선물용.",
"ja": "envolver＝包む・para regalo＝プレゼント用。",
"zh": "envolver 是包起来，para regalo 是送礼用。"
},
"tier": "pro"
},
{
"id": "sv-shop-12",
"cat": "shop",
"es": "¿Puedo pagar con tarjeta?",
"t": {
"en": "Can I pay by card?",
"ko": "카드로 계산할 수 있어요?",
"ja": "カードで払えますか？",
"zh": "可以刷卡吗？"
},
"tip": {
"en": "Same as hotel: \"¿puedo pagar con tarjeta?\"",
"ko": "호텔과 같아요: ¿puedo pagar con tarjeta?",
"ja": "ホテルと同じ：¿puedo pagar con tarjeta?",
"zh": "和酒店一样：¿puedo pagar con tarjeta?"
},
"tier": "pro"
},
{
"id": "sv-shop-13",
"cat": "shop",
"es": "¿Aceptan efectivo?",
"t": {
"en": "Do you accept cash?",
"ko": "현금 받으세요?",
"ja": "現金は使えますか？",
"zh": "收现金吗？"
},
"tip": {
"en": "efectivo = cash.",
"ko": "efectivo = 현금.",
"ja": "efectivo＝現金。",
"zh": "efectivo 是现金。"
},
"tier": "pro"
},
{
"id": "sv-shop-14",
"cat": "shop",
"es": "¿Me da el recibo?",
"t": {
"en": "Can I have the receipt?",
"ko": "영수증 주시겠어요?",
"ja": "レシートをもらえますか？",
"zh": "能给我收据吗？"
},
"tip": {
"en": "recibo = receipt (the Spanish “b” sounds like “v”).",
"ko": "recibo = 영수증 (스페인어 b는 v처럼).",
"ja": "recibo＝レシート（b は v のように発音）。",
"zh": "recibo 是收据（b 发音像 v）。"
},
"tier": "pro"
},
{
"id": "sv-shop-15",
"cat": "shop",
"es": "¿Tienen bolsas de papel?",
"t": {
"en": "Do you have paper bags?",
"ko": "종이봉투 있어요?",
"ja": "紙袋はありますか？",
"zh": "有纸袋吗？"
},
"tip": {
"en": "bolsa = bag · papel = paper.",
"ko": "bolsa = 봉투 · papel = 종이.",
"ja": "bolsa＝袋・papel＝紙。",
"zh": "bolsa 是袋子，papel 是纸。"
},
"tier": "pro"
},
{
"id": "sv-shop-16",
"cat": "shop",
"es": "¿Se puede cambiar si no me queda bien?",
"t": {
"en": "Can I exchange it if it doesn't fit?",
"ko": "안 맞으면 교환돼요?",
"ja": "合わなければ交換できますか？",
"zh": "不合适能换吗？"
},
"tip": {
"en": "cambiar = to exchange · quedar bien = to fit.",
"ko": "cambiar = 교환하다 · quedar bien = 맞다.",
"ja": "cambiar＝交換する・quedar bien＝似合う／合う。",
"zh": "cambiar 是换，quedar bien 是合身。"
},
"tier": "pro"
},
{
"id": "sv-shop-17",
"cat": "shop",
"es": "¿Cuál es la política de devolución?",
"t": {
"en": "What is the return policy?",
"ko": "반품 정책이 뭐예요?",
"ja": "返品規定はどうなっていますか？",
"zh": "退货政策是什么？"
},
"tip": {
"en": "devolución = return (devolver = to return).",
"ko": "devolución = 반품 · devolver = 돌려주다.",
"ja": "devolución＝返品・devolver＝返す。",
"zh": "devolución 是退货，devolver 是退还。"
},
"tier": "pro"
},
{
"id": "sv-shop-18",
"cat": "shop",
"es": "Busco un regalo para mi madre.",
"t": {
"en": "I'm looking for a gift for my mother.",
"ko": "어머니 선물을 찾고 있어요.",
"ja": "母への贈り物を探しています。",
"zh": "我在给我妈妈找礼物。"
},
"tip": {
"en": "buscar = to look for · regalo = gift.",
"ko": "buscar = 찾다 · regalo = 선물.",
"ja": "buscar＝探す・regalo＝プレゼント。",
"zh": "buscar 是找，regalo 是礼物。"
},
"tier": "pro"
},
{
"id": "sv-shop-19",
"cat": "shop",
"es": "¿Tienen algo típico de aquí?",
"t": {
"en": "Do you have something typical from here?",
"ko": "여기 전통적인 거 있어요?",
"ja": "ここの名物になるものはありますか？",
"zh": "有当地特色的东西吗？"
},
"tip": {
"en": "algo típico = something local · \"¿qué es típico?\"",
"ko": "algo típico = 이 지역 특산 · ¿qué es típico?",
"ja": "algo típico＝名物・¿qué es típico?。",
"zh": "algo típico 是当地特产，¿qué es típico? 是什么有名？"
},
"tier": "pro"
},
{
"id": "sv-shop-20",
"cat": "shop",
"es": "¿Es de cuero?",
"t": {
"en": "Is it leather?",
"ko": "가죽이에요?",
"ja": "革ですか？",
"zh": "是真皮的吗？"
},
"tip": {
"en": "cuero = leather · piel = skin/leather.",
"ko": "cuero = 가죽 · piel = 피부/가죽.",
"ja": "cuero＝革・piel＝肌／革。",
"zh": "cuero 是皮革，piel 是皮。"
},
"tier": "pro"
},
{
"id": "sv-shop-21",
"cat": "shop",
"es": "¿Es artesanal?",
"t": {
"en": "Is it handmade?",
"ko": "수공예품이에요?",
"ja": "手作りですか？",
"zh": "是手工做的吗？"
},
"tip": {
"en": "artesanal = handmade · a mano = by hand.",
"ko": "artesanal = 수제의 · a mano = 손으로.",
"ja": "artesanal＝手作りの・a mano＝手で。",
"zh": "artesanal 是手工的，a mano 是手做。"
},
"tier": "pro"
},
{
"id": "sv-shop-22",
"cat": "shop",
"es": "¿Puedo pagar sin IVA?",
"t": {
"en": "Can I pay tax-free?",
"ko": "면세로 계산할 수 있어요?",
"ja": "免税で払えますか？",
"zh": "可以免税付款吗？"
},
"tip": {
"en": "sin IVA = tax-free (IVA = VAT) · \"¿puedo…?\" = can I…?",
"ko": "sin IVA = 면세(IVA = 부가세) · ¿puedo…? = ~해도 돼요?",
"ja": "sin IVA＝免税（IVA＝付加価値税）・¿puedo…?。",
"zh": "sin IVA 是免税（IVA 是增值税）。"
},
"tier": "pro"
},
{
"id": "sv-shop-23",
"cat": "shop",
"es": "¿Dónde hay un cajero automático?",
"t": {
"en": "Where is there an ATM?",
"ko": "현금 인출기 어디 있어요?",
"ja": "ATMはどこにありますか？",
"zh": "哪里有取款机？"
},
"tip": {
"en": "cajero automático = ATM · banco = bank.",
"ko": "cajero automático = ATM · banco = 은행.",
"ja": "cajero automático＝ATM・banco＝銀行。",
"zh": "cajero automático 是自动取款机，banco 是银行。"
},
"tier": "pro"
},
{
"id": "sv-shop-24",
"cat": "shop",
"es": "¿A qué hora cierran?",
"t": {
"en": "What time do you close?",
"ko": "몇 시에 닫아요?",
"ja": "何時に閉まりますか？",
"zh": "几点关门？"
},
"tip": {
"en": "cerrar = to close (irregular: cierran).",
"ko": "cerrar = 닫다 (불규칙: cierran).",
"ja": "cerrar＝閉める（不規則：cierran）。",
"zh": "cerrar 是关门（变位 cierran）。"
},
"tier": "pro"
},
{
"id": "sv-shop-25",
"cat": "shop",
"es": "¿Está abierto los domingos?",
"t": {
"en": "Are you open on Sundays?",
"ko": "일요일에 열어요?",
"ja": "日曜日は開いていますか？",
"zh": "周日营业吗？"
},
"tip": {
"en": "Many shops in Spain close on Sundays.",
"ko": "스페인은 일요일에 쉬는 가게가 많아요.",
"ja": "スペインは日曜休みの店が多いです。",
"zh": "西班牙很多店周日休息。"
},
"tier": "pro"
},
{
"id": "sv-shop-26",
"cat": "shop",
"es": "¿Tiene esto en otro color?",
"t": {
"en": "Do you have this in another colour?",
"ko": "이거 다른 색 있어요?",
"ja": "これの別の色はありますか？",
"zh": "这个有别的颜色吗？"
},
"tip": {
"en": "color = colour · otro = another.",
"ko": "color = 색 · otro = 다른.",
"ja": "color＝色・otro＝別の。",
"zh": "color 是颜色，otro 是另一个。"
},
"tier": "pro"
},
{
"id": "sv-shop-27",
"cat": "shop",
"es": "¿Me lo puede enseñar?",
"t": {
"en": "Can you show it to me?",
"ko": "좀 보여 주시겠어요?",
"ja": "見せてもらえますか？",
"zh": "能给我看看吗？"
},
"tip": {
"en": "enseñar = to show (LatAm also \"mostrar\").",
"ko": "enseñar = 보여 주다 (중남미는 mostrar도).",
"ja": "enseñar＝見せる（中南米では mostrar も）。",
"zh": "enseñar 是拿给看（拉美也说 mostrar）。"
},
"tier": "pro"
},
{
"id": "sv-shop-28",
"cat": "shop",
"es": "¿Cuál me recomienda?",
"t": {
"en": "Which one do you recommend?",
"ko": "뭐 추천해 주세요?",
"ja": "どれがおすすめですか？",
"zh": "您推荐哪个？"
},
"tip": {
"en": "cuál = which one (not \"qué\" for a choice).",
"ko": "cuál = 어느 것 (선택에는 qué가 아니라 cuál).",
"ja": "cuál＝どれ（選択では qué ではなく cuál）。",
"zh": "cuál 是哪一个（选择时不用 qué）。"
},
"tier": "pro"
},
{
"id": "sv-shop-29",
"cat": "shop",
"es": "¿Me lo envía a mi hotel?",
"t": {
"en": "Can you send it to my hotel?",
"ko": "제 호텔로 보내 주실 수 있어요?",
"ja": "私のホテルまで送ってもらえますか？",
"zh": "能寄到我酒店吗？"
},
"tip": {
"en": "enviar = to send · a mi hotel = to my hotel.",
"ko": "enviar = 보내다 · a mi hotel = 내 호텔로.",
"ja": "enviar＝送る・a mi hotel＝私のホテルへ。",
"zh": "enviar 是寄，a mi hotel 是到我酒店。"
},
"tier": "pro"
},
{
"id": "sv-shop-30",
"cat": "shop",
"es": "Me lo llevo.",
"t": {
"en": "I'll take it.",
"ko": "이걸로 할게요.",
"ja": "これにします。",
"zh": "我要这个。"
},
"tip": {
"en": "me lo llevo = I'll take it · \"lo\" refers to the item.",
"ko": "me lo llevo = 이걸로 할게요(lo는 그 물건).",
"ja": "me lo llevo＝これにします（lo はその品物）。",
"zh": "me lo llevo 是“我买了”，lo 指那件东西。"
},
"tier": "pro"
},
{
"id": "sv-transport-01",
"cat": "transport",
"es": "¿Dónde está la estación de metro?",
"t": {
"en": "Where is the metro station?",
"ko": "지하철역이 어디예요?",
"ja": "地下鉄の駅はどこですか？",
"zh": "地铁站在哪里？"
},
"tip": {
"en": "estación de metro = metro station · \"¿dónde está…?\"",
"ko": "estación de metro = 지하철역 · ¿dónde está…?",
"ja": "estación de metro＝地下鉄の駅・¿dónde está…?。",
"zh": "estación de metro 是地铁站，¿dónde está…? 是……在哪？"
},
"tier": "sample"
},
{
"id": "sv-transport-02",
"cat": "transport",
"es": "¿Qué línea va al centro?",
"t": {
"en": "Which line goes to the center?",
"ko": "시내 가는 노선이 뭐예요?",
"ja": "中心街へは何線ですか？",
"zh": "哪条线去市中心？"
},
"tip": {
"en": "línea = line · al centro = to the centre.",
"ko": "línea = 노선 · al centro = 시내로.",
"ja": "línea＝路線・al centro＝中心部へ。",
"zh": "línea 是线路，al centro 是去市中心。"
},
"tier": "sample"
},
{
"id": "sv-transport-03",
"cat": "transport",
"es": "Un billete sencillo, por favor.",
"t": {
"en": "A one-way ticket, please.",
"ko": "편도 표 한 장 주세요.",
"ja": "片道切符を一枚ください。",
"zh": "请给一张单程票。"
},
"tip": {
"en": "billete = ticket · sencillo = one-way; ida y vuelta = return.",
"ko": "billete = 표 · sencillo = 편도; ida y vuelta = 왕복.",
"ja": "billete＝切符・sencillo＝片道、ida y vuelta＝往復。",
"zh": "billete 是票，sencillo 是单程，ida y vuelta 是往返。"
},
"tier": "sample"
},
{
"id": "sv-transport-04",
"cat": "transport",
"es": "¿Cuántas paradas son?",
"t": {
"en": "How many stops is it?",
"ko": "몇 정거장이에요?",
"ja": "何駅ですか？",
"zh": "有几站？"
},
"tip": {
"en": "parada = stop · \"¿cuántas…?\" = how many…?",
"ko": "parada = 정류장/역 · ¿cuántas…? = 몇 개?",
"ja": "parada＝停留所・¿cuántas…?＝いくつ？",
"zh": "parada 是站，¿cuántas…? 是几站？"
},
"tier": "sample"
},
{
"id": "sv-transport-05",
"cat": "transport",
"es": "¿Dónde hay que hacer transbordo?",
"t": {
"en": "Where do we have to change?",
"ko": "어디서 갈아타야 해요?",
"ja": "どこで乗り換えますか？",
"zh": "在哪里换乘？"
},
"tip": {
"en": "transbordo = transfer · \"hacer transbordo\" = to change lines.",
"ko": "transbordo = 환승 · hacer transbordo = 갈아타다.",
"ja": "transbordo＝乗り換え・hacer transbordo＝乗り換える。",
"zh": "transbordo 是换乘，hacer transbordo 是换车。"
},
"tier": "sample"
},
{
"id": "sv-transport-06",
"cat": "transport",
"es": "¿Me avisa cuando lleguemos?",
"t": {
"en": "Will you tell me when we arrive?",
"ko": "도착하면 알려 주시겠어요?",
"ja": "着いたら教えていただけますか？",
"zh": "到了您能告诉我吗？"
},
"tip": {
"en": "avisar = to let (someone) know · \"cuando lleguemos\" = when we arrive.",
"ko": "avisar = 알려 주다 · cuando lleguemos = 도착하면.",
"ja": "avisar＝知らせる・cuando lleguemos＝着いたら。",
"zh": "avisar 是通知，cuando lleguemos 是等我们到了。"
},
"tier": "pro"
},
{
"id": "sv-transport-07",
"cat": "transport",
"es": "¿Este autobús va a la playa?",
"t": {
"en": "Does this bus go to the beach?",
"ko": "이 버스 해변 가요?",
"ja": "このバスはビーチに行きますか？",
"zh": "这路公交去海滩吗？"
},
"tip": {
"en": "\"¿este autobús va a…?\" works for any bus line.",
"ko": "¿este autobús va a…? 는 어떤 버스에도 통해요.",
"ja": "¿este autobús va a…? はどのバスにも使える。",
"zh": "¿este autobús va a…? 任何公交都能用。"
},
"tier": "pro"
},
{
"id": "sv-transport-08",
"cat": "transport",
"es": "¿Dónde se compran los billetes de autobús?",
"t": {
"en": "Where do you buy bus tickets?",
"ko": "버스 표는 어디서 사요?",
"ja": "バスの切符はどこで買いますか？",
"zh": "在哪里买公交车票？"
},
"tip": {
"en": "comprar = to buy · billetes de autobús = bus tickets.",
"ko": "comprar = 사다 · billetes de autobús = 버스 표.",
"ja": "comprar＝買う・billetes de autobús＝バスの切符。",
"zh": "comprar 是买，billetes de autobús 是公交票。"
},
"tier": "pro"
},
{
"id": "sv-transport-09",
"cat": "transport",
"es": "¿A qué hora pasa el próximo?",
"t": {
"en": "What time does the next one come?",
"ko": "다음 차는 몇 시에 와요?",
"ja": "次の便は何時に来ますか？",
"zh": "下一班几点来？"
},
"tip": {
"en": "el próximo = the next one.",
"ko": "el próximo = 다음 것.",
"ja": "el próximo＝次の（便）。",
"zh": "el próximo 是下一班。"
},
"tier": "pro"
},
{
"id": "sv-transport-10",
"cat": "transport",
"es": "¿Cuánto tarda en llegar?",
"t": {
"en": "How long does it take to get there?",
"ko": "거기까지 얼마나 걸려요?",
"ja": "そこまでどれくらいかかりますか？",
"zh": "到那里要多久？"
},
"tip": {
"en": "tardar = to take (time) · \"¿cuánto tarda?\"",
"ko": "tardar = (시간이) 걸리다 · ¿cuánto tarda?",
"ja": "tardar＝（時間が）かかる・¿cuánto tarda?。",
"zh": "tardar 是花（时间），¿cuánto tarda? 是要多久？"
},
"tier": "pro"
},
{
"id": "sv-transport-11",
"cat": "transport",
"es": "Parada, por favor.",
"t": {
"en": "Stop here, please.",
"ko": "여기서 세워 주세요.",
"ja": "ここで停めてください。",
"zh": "请在这里停车。"
},
"tip": {
"en": "For buses: press the button; for taxis: “Aquí, por favor”.",
"ko": "버스는 버튼을, 택시는 'Aquí, por favor'.",
"ja": "バスはボタン、タクシーは「Aquí, por favor」。",
"zh": "公交按铃；出租车说 Aquí, por favor。"
},
"tier": "pro"
},
{
"id": "sv-transport-12",
"cat": "transport",
"es": "¿Me puede llevar a esta dirección?",
"t": {
"en": "Can you take me to this address?",
"ko": "이 주소로 가 주실 수 있어요?",
"ja": "この住所まで行っていただけますか？",
"zh": "您能带我去这个地址吗？"
},
"tip": {
"en": "llevar a alguien a un lugar = to take someone to a place.",
"ko": "llevar a alguien a = ~를 ~로 데려가다.",
"ja": "llevar a alguien a…＝（人）を…へ連れて行く。",
"zh": "llevar a… 是带（人）去……。"
},
"tier": "pro"
},
{
"id": "sv-transport-13",
"cat": "transport",
"es": "¿Cuánto cuesta hasta el aeropuerto?",
"t": {
"en": "How much is it to the airport?",
"ko": "공항까지 얼마예요?",
"ja": "空港までいくらですか？",
"zh": "到机场多少钱？"
},
"tip": {
"en": "hasta = up to / as far as.",
"ko": "hasta = ~까지.",
"ja": "hasta＝〜まで。",
"zh": "hasta 是到……为止。"
},
"tier": "pro"
},
{
"id": "sv-transport-14",
"cat": "transport",
"es": "¿Puede poner el taxímetro?",
"t": {
"en": "Could you put the meter on?",
"ko": "미터기 켜 주시겠어요?",
"ja": "メーターを入れてください。",
"zh": "请打表好吗？"
},
"tip": {
"en": "taxímetro = taxi meter · \"¿puede…?\" = could you…?",
"ko": "taxímetro = 미터기 · ¿puede…? = ~해 주시겠어요?",
"ja": "taxímetro＝メーター・¿puede…?。",
"zh": "taxímetro 是计价器，¿puede…? 是能……吗？"
},
"tier": "pro"
},
{
"id": "sv-transport-15",
"cat": "transport",
"es": "¿Me da un recibo?",
"t": {
"en": "Can I have a receipt?",
"ko": "영수증 주시겠어요?",
"ja": "レシートをもらえますか？",
"zh": "能给我收据吗？"
},
"tip": {
"en": "Same word as the shop: recibo = receipt.",
"ko": "가게와 같은 단어: recibo = 영수증.",
"ja": "店と同じ言葉：recibo＝レシート。",
"zh": "和商店一样：recibo 是收据。"
},
"tier": "pro"
},
{
"id": "sv-transport-16",
"cat": "transport",
"es": "¿Está libre?",
"t": {
"en": "Are you free? (taxi)",
"ko": "택시 비었어요?",
"ja": "空いていますか？（タクシー）",
"zh": "有空吗？（出租车）"
},
"tip": {
"en": "What you ask a taxi driver — or the green light on the roof.",
"ko": "택시 기사에게 묻는 말 — 지붕의 초록불.",
"ja": "タクシーの運転手に聞く言葉——屋根の緑ランプ。",
"zh": "问出租车司机的话——看车顶绿灯。"
},
"tier": "pro"
},
{
"id": "sv-transport-17",
"cat": "transport",
"es": "Al aeropuerto, por favor.",
"t": {
"en": "To the airport, please.",
"ko": "공항으로 가 주세요.",
"ja": "空港までお願いします。",
"zh": "请去机场。"
},
"tip": {
"en": "Also \"al centro\" · the driver just nods.",
"ko": "al centro도 돼요 · 기사는 고개만 끄덕여요.",
"ja": "al centro も可・運転手はうなずくだけ。",
"zh": "al centro 也行，司机点点头就走。"
},
"tier": "pro"
},
{
"id": "sv-transport-18",
"cat": "transport",
"es": "¿Cómo llego a la catedral?",
"t": {
"en": "How do I get to the cathedral?",
"ko": "대성당에는 어떻게 가요?",
"ja": "大聖堂へはどう行きますか？",
"zh": "去大教堂怎么走？"
},
"tip": {
"en": "llegar = to arrive · \"¿cómo llego a…?\" = how do I get to…?",
"ko": "llegar = 도착하다 · ¿cómo llego a…? = ~에 어떻게 가요?",
"ja": "llegar＝着く・¿cómo llego a…?＝…へどう行く？",
"zh": "llegar 是到达，¿cómo llego a…? 是怎么去……？"
},
"tier": "pro"
},
{
"id": "sv-transport-19",
"cat": "transport",
"es": "Siga todo recto y gire a la derecha.",
"t": {
"en": "Go straight on and turn right.",
"ko": "곧장 가서 오른쪽으로 도세요.",
"ja": "まっすぐ進んで右に曲がってください。",
"zh": "直走然后右转。"
},
"tip": {
"en": "todo recto = straight ahead · gire = turn (usted form).",
"ko": "todo recto = 쭉 직진 · gire = 도세요(존댓말).",
"ja": "todo recto＝まっすぐ・gire＝曲がる（usted 形）。",
"zh": "todo recto 是直走，gire 是拐弯（usted 形）。"
},
"tier": "pro"
},
{
"id": "sv-transport-20",
"cat": "transport",
"es": "¿Está cerca de aquí?",
"t": {
"en": "Is it near here?",
"ko": "여기서 가까워요?",
"ja": "ここから近いですか？",
"zh": "离这儿近吗？"
},
"tip": {
"en": "cerca de aquí = near here · lejos = far.",
"ko": "cerca de aquí = 여기서 가까운 · lejos = 먼.",
"ja": "cerca de aquí＝ここから近い・lejos＝遠い。",
"zh": "cerca de aquí 是离这儿近，lejos 是远。"
},
"tier": "pro"
},
{
"id": "sv-transport-21",
"cat": "transport",
"es": "¿Se puede ir a pie?",
"t": {
"en": "Can you go on foot?",
"ko": "걸어서 갈 수 있어요?",
"ja": "歩いて行けますか？",
"zh": "能走路去吗？"
},
"tip": {
"en": "a pie = on foot · \"¿se puede…?\" = can you…?",
"ko": "a pie = 걸어서 · ¿se puede…?",
"ja": "a pie＝徒歩で・¿se puede…?。",
"zh": "a pie 是步行，¿se puede…? 是可以……吗？"
},
"tier": "pro"
},
{
"id": "sv-transport-22",
"cat": "transport",
"es": "¿Dónde está la parada de autobús?",
"t": {
"en": "Where is the bus stop?",
"ko": "버스 정류장이 어디예요?",
"ja": "バス停はどこですか？",
"zh": "公交站在哪里？"
},
"tip": {
"en": "parada de autobús = bus stop · estación = station.",
"ko": "parada de autobús = 버스 정류장 · estación = 역.",
"ja": "parada de autobús＝バス停・estación＝駅。",
"zh": "parada de autobús 是公交站，estación 是车站。"
},
"tier": "pro"
},
{
"id": "sv-transport-23",
"cat": "transport",
"es": "¿Este tren para en Sevilla?",
"t": {
"en": "Does this train stop in Seville?",
"ko": "이 기차 세비야에 서요?",
"ja": "この電車はセビリアに停まりますか？",
"zh": "这趟火车在塞维利亚停吗？"
},
"tip": {
"en": "parar = to stop · en Sevilla = in Seville.",
"ko": "parar = 멈추다 · en Sevilla = 세비야에.",
"ja": "parar＝止まる・en Sevilla＝セビリアで。",
"zh": "parar 是停，en Sevilla 是在塞维利亚。"
},
"tier": "pro"
},
{
"id": "sv-transport-24",
"cat": "transport",
"es": "¿En qué andén está el tren?",
"t": {
"en": "Which platform is the train on?",
"ko": "기차가 몇 번 승강장이에요?",
"ja": "電車は何番ホームですか？",
"zh": "火车在几号站台？"
},
"tip": {
"en": "andén = platform · \"¿en qué andén…?\" = which platform…?",
"ko": "andén = 승강장 · ¿en qué andén…? = 몇 번 타는 곳?",
"ja": "andén＝ホーム・¿en qué andén…?＝何番ホーム？",
"zh": "andén 是站台，¿en qué andén…? 是哪个站台？"
},
"tier": "pro"
},
{
"id": "sv-transport-25",
"cat": "transport",
"es": "¿Hay que validar el billete?",
"t": {
"en": "Do I have to validate the ticket?",
"ko": "표를 개찰해야 해요?",
"ja": "切符を改札に通す必要がありますか？",
"zh": "需要检票吗？"
},
"tip": {
"en": "validar = to stamp / validate a ticket before boarding.",
"ko": "validar = (탑승 전) 개찰·날인하다.",
"ja": "validar＝乗車前に刻印する。",
"zh": "validar 是乘车前打卡/盖章。"
},
"tier": "pro"
},
{
"id": "sv-transport-26",
"cat": "transport",
"es": "¿Dónde está el baño de la estación?",
"t": {
"en": "Where is the station restroom?",
"ko": "역 화장실이 어디예요?",
"ja": "駅のトイレはどこですか？",
"zh": "车站洗手间在哪里？"
},
"tip": {
"en": "baño de la estación = station restroom.",
"ko": "baño de la estación = 역 화장실.",
"ja": "baño de la estación＝駅のトイレ。",
"zh": "baño de la estación 是车站洗手间。"
},
"tier": "pro"
},
{
"id": "sv-transport-27",
"cat": "transport",
"es": "Estoy perdido, ¿me ayuda?",
"t": {
"en": "I'm lost, can you help me?",
"ko": "길을 잃었어요, 도와주실 수 있어요?",
"ja": "道に迷いました、手伝っていただけますか？",
"zh": "我迷路了，您能帮我吗？"
},
"tip": {
"en": "perdido = lost (perdida if you're a woman).",
"ko": "perdido = 길을 잃은(여성은 perdida).",
"ja": "perdido＝迷った（女性は perdida）。",
"zh": "perdido 是迷路了（女性用 perdida）。"
},
"tier": "pro"
},
{
"id": "sv-transport-28",
"cat": "transport",
"es": "¿Me puede enseñar en el mapa?",
"t": {
"en": "Can you show me on the map?",
"ko": "지도에서 보여 주실 수 있어요?",
"ja": "地図で見せてもらえますか？",
"zh": "能在地图上指给我看吗？"
},
"tip": {
"en": "en el mapa = on the map.",
"ko": "en el mapa = 지도에서.",
"ja": "en el mapa＝地図の上で。",
"zh": "en el mapa 是在地图上。"
},
"tier": "pro"
},
{
"id": "sv-transport-29",
"cat": "transport",
"es": "¿Hay un tren más tarde?",
"t": {
"en": "Is there a later train?",
"ko": "더 늦은 기차 있어요?",
"ja": "もっと遅い電車はありますか？",
"zh": "有晚一点的火车吗？"
},
"tip": {
"en": "más tarde = later · \"¿hay…?\" = is there…?",
"ko": "más tarde = 나중 · ¿hay…? = ~있어요?",
"ja": "más tarde＝もっと後の・¿hay…?＝ある？",
"zh": "más tarde 是晚一点，¿hay…? 是有……吗？"
},
"tier": "pro"
},
{
"id": "sv-transport-30",
"cat": "transport",
"es": "¿Dónde puedo coger un taxi?",
"t": {
"en": "Where can I get a taxi?",
"ko": "택시는 어디서 잡아요?",
"ja": "タクシーはどこで拾えますか？",
"zh": "哪里能打到出租车？"
},
"tip": {
"en": "coger = to take / catch (Spain; Latin America prefers tomar).",
"ko": "coger = 타다·잡다(스페인; 중남미는 tomar).",
"ja": "coger＝乗る・つかまえる（スペイン、中南米は tomar）。",
"zh": "coger 是乘、抓到（西班牙，拉美用 tomar）。"
},
"tier": "pro"
},
{
"id": "sv-health-01",
"cat": "health",
"es": "Necesito un médico.",
"t": {
"en": "I need a doctor.",
"ko": "의사가 필요해요.",
"ja": "医者が必要です。",
"zh": "我需要医生。"
},
"tip": {
"en": "médico = doctor · \"necesito\" = I need.",
"ko": "médico = 의사 · necesito = 필요해요.",
"ja": "médico＝医者・necesito＝必要だ。",
"zh": "médico 是医生，necesito 是我需要。"
},
"tier": "sample"
},
{
"id": "sv-health-02",
"cat": "health",
"es": "¿Dónde está el centro de salud?",
"t": {
"en": "Where is the health centre?",
"ko": "보건소가 어디예요?",
"ja": "保健所はどこですか？",
"zh": "社区卫生中心在哪里？"
},
"tip": {
"en": "centro de salud = health centre (Spain).",
"ko": "centro de salud = 보건소(스페인).",
"ja": "centro de salud＝保健センター（スペイン）。",
"zh": "centro de salud 是社区卫生中心（西班牙）。"
},
"tier": "sample"
},
{
"id": "sv-health-03",
"cat": "health",
"es": "Me duele la cabeza.",
"t": {
"en": "I have a headache.",
"ko": "머리가 아파요.",
"ja": "頭が痛いです。",
"zh": "我头疼。"
},
"tip": {
"en": "me duele = it hurts me · cabeza = head.",
"ko": "me duele = 아파요 · cabeza = 머리.",
"ja": "me duele＝痛い・cabeza＝頭。",
"zh": "me duele 是……痛，cabeza 是头。"
},
"tier": "sample"
},
{
"id": "sv-health-04",
"cat": "health",
"es": "Me duele el estómago.",
"t": {
"en": "My stomach hurts.",
"ko": "배가 아파요.",
"ja": "お腹が痛いです。",
"zh": "我肚子疼。"
},
"tip": {
"en": "estómago = stomach (pronounced “es-TÓ-ma-go”).",
"ko": "estómago = 위(에스토마고).",
"ja": "estómago＝胃（es-TÓ-ma-go）。",
"zh": "estómago 是胃（读 es-TÓ-ma-go）。"
},
"tier": "sample"
},
{
"id": "sv-health-05",
"cat": "health",
"es": "Tengo fiebre.",
"t": {
"en": "I have a fever.",
"ko": "열이 나요.",
"ja": "熱があります。",
"zh": "我发烧了。"
},
"tip": {
"en": "tengo fiebre = I have a fever · \"tengo…\" = I have…",
"ko": "tengo fiebre = 열이 나요 · tengo… = ~있어요.",
"ja": "tengo fiebre＝熱がある・tengo…＝…がある。",
"zh": "tengo fiebre 是发烧，tengo… 是我有……。"
},
"tier": "sample"
},
{
"id": "sv-health-06",
"cat": "health",
"es": "Me duele la garganta.",
"t": {
"en": "My throat hurts.",
"ko": "목이 아파요.",
"ja": "喉が痛いです。",
"zh": "我喉咙疼。"
},
"tip": {
"en": "garganta = throat.",
"ko": "garganta = 목.",
"ja": "garganta＝のど。",
"zh": "garganta 是喉咙。"
},
"tier": "pro"
},
{
"id": "sv-health-07",
"cat": "health",
"es": "Tengo tos y me cuesta respirar.",
"t": {
"en": "I have a cough and it's hard to breathe.",
"ko": "기침이 나고 숨쉬기 힘들어요.",
"ja": "咳が出て息がしにくいです。",
"zh": "我咳嗽，而且呼吸困难。"
},
"tip": {
"en": "tos = cough · me cuesta respirar = it's hard to breathe.",
"ko": "tos = 기침 · me cuesta respirar = 숨쉬기 힘들다.",
"ja": "tos＝咳・me cuesta respirar＝息が苦しい。",
"zh": "tos 是咳嗽，me cuesta respirar 是呼吸困难。"
},
"tier": "pro"
},
{
"id": "sv-health-08",
"cat": "health",
"es": "Soy alérgico a la penicilina.",
"t": {
"en": "I'm allergic to penicillin.",
"ko": "페니실린 알레르기가 있어요.",
"ja": "ペニシリンアレルギーがあります。",
"zh": "我对青霉素过敏。"
},
"tip": {
"en": "alérgico (alérgica for a woman) · penicilina = penicillin.",
"ko": "alérgico(여성은 alérgica) · penicilina = 페니실린.",
"ja": "alérgico（女性は alérgica）・penicilina＝ペニシリン。",
"zh": "alérgico（女性 alérgica）penicilina 是青霉素。"
},
"tier": "pro"
},
{
"id": "sv-health-09",
"cat": "health",
"es": "Tomo esta medicación.",
"t": {
"en": "I take this medication.",
"ko": "이 약을 먹고 있어요.",
"ja": "この薬を飲んでいます。",
"zh": "我在吃这个药。"
},
"tip": {
"en": "medicación = medication · \"tomo…\" = I take…",
"ko": "medicación = 복용 중인 약 · tomo… = ~를 먹어요.",
"ja": "medicación＝服用中の薬・tomo…＝…を飲んでいる。",
"zh": "medicación 是药物，tomo… 是我吃……。"
},
"tier": "pro"
},
{
"id": "sv-health-10",
"cat": "health",
"es": "¿Dónde está la farmacia más cercana?",
"t": {
"en": "Where is the nearest pharmacy?",
"ko": "가장 가까운 약국이 어디예요?",
"ja": "一番近い薬局はどこですか？",
"zh": "最近的药店在哪里？"
},
"tip": {
"en": "farmacia = pharmacy · más cercana = nearest.",
"ko": "farmacia = 약국 · más cercana = 가장 가까운.",
"ja": "farmacia＝薬局・más cercana＝一番近い。",
"zh": "farmacia 是药房，más cercana 是最近的。"
},
"tier": "pro"
},
{
"id": "sv-health-11",
"cat": "health",
"es": "¿Tienen algo para el dolor?",
"t": {
"en": "Do you have something for the pain?",
"ko": "진통제 있어요?",
"ja": "痛み止めはありますか？",
"zh": "有止痛药吗？"
},
"tip": {
"en": "el dolor = the pain · \"algo para el dolor\" = pain relief.",
"ko": "el dolor = 통증 · algo para el dolor = 진통제.",
"ja": "el dolor＝痛み・algo para el dolor＝痛み止め。",
"zh": "el dolor 是疼痛，algo para el dolor 是止痛药。"
},
"tier": "pro"
},
{
"id": "sv-health-12",
"cat": "health",
"es": "¿Venden antibióticos sin receta?",
"t": {
"en": "Do you sell antibiotics without a prescription?",
"ko": "처방전 없이 항생제 팔아요?",
"ja": "処方箋なしで抗生物質を売っていますか？",
"zh": "没有处方能买抗生素吗？"
},
"tip": {
"en": "sin receta = without prescription.",
"ko": "sin receta = 처방전 없이.",
"ja": "sin receta＝処方箋なしで。",
"zh": "sin receta 是不用处方。"
},
"tier": "pro"
},
{
"id": "sv-health-13",
"cat": "health",
"es": "Necesito una receta médica.",
"t": {
"en": "I need a prescription.",
"ko": "처방전이 필요해요.",
"ja": "処方箋が必要です。",
"zh": "我需要处方。"
},
"tip": {
"en": "receta médica = prescription.",
"ko": "receta médica = 처방전.",
"ja": "receta médica＝処方箋。",
"zh": "receta médica 是处方。"
},
"tier": "pro"
},
{
"id": "sv-health-14",
"cat": "health",
"es": "¿Aceptan el seguro de viaje?",
"t": {
"en": "Do you accept travel insurance?",
"ko": "여행자 보험 받으세요?",
"ja": "旅行保険は使えますか？",
"zh": "接受旅行保险吗？"
},
"tip": {
"en": "seguro de viaje = travel insurance.",
"ko": "seguro de viaje = 여행자 보험.",
"ja": "seguro de viaje＝旅行保険。",
"zh": "seguro de viaje 是旅行保险。"
},
"tier": "pro"
},
{
"id": "sv-health-15",
"cat": "health",
"es": "Tengo seguro médico.",
"t": {
"en": "I have health insurance.",
"ko": "의료보험이 있어요.",
"ja": "医療保険を持っています。",
"zh": "我有医疗保险。"
},
"tip": {
"en": "seguro médico = health insurance.",
"ko": "seguro médico = 의료 보험.",
"ja": "seguro médico＝医療保険。",
"zh": "seguro médico 是医疗保险。"
},
"tier": "pro"
},
{
"id": "sv-health-16",
"cat": "health",
"es": "¿Puede llamar a un médico?",
"t": {
"en": "Can you call a doctor?",
"ko": "의사 좀 불러 주시겠어요?",
"ja": "医者を呼んでいただけますか？",
"zh": "您能叫个医生吗？"
},
"tip": {
"en": "llamar a un médico = to call a doctor.",
"ko": "llamar a un médico = 의사를 부르다.",
"ja": "llamar a un médico＝医者を呼ぶ。",
"zh": "llamar a un médico 是叫医生。"
},
"tier": "pro"
},
{
"id": "sv-health-17",
"cat": "health",
"es": "Me he caído y me duele la pierna.",
"t": {
"en": "I fell and my leg hurts.",
"ko": "넘어져서 다리가 아파요.",
"ja": "転んで脚が痛いです。",
"zh": "我摔倒了，腿疼。"
},
"tip": {
"en": "me he caído = I fell · la pierna = the leg.",
"ko": "me he caído = 넘어졌다 · la pierna = 다리.",
"ja": "me he caído＝転んだ・la pierna＝脚。",
"zh": "me he caído 是摔倒了，la pierna 是腿。"
},
"tier": "pro"
},
{
"id": "sv-health-18",
"cat": "health",
"es": "Me he cortado.",
"t": {
"en": "I've cut myself.",
"ko": "베였어요.",
"ja": "切りました。",
"zh": "我割伤了。"
},
"tip": {
"en": "me he cortado = I've cut myself.",
"ko": "me he cortado = 베였다.",
"ja": "me he cortado＝切った。",
"zh": "me he cortado 是割伤了。"
},
"tier": "pro"
},
{
"id": "sv-health-19",
"cat": "health",
"es": "Tengo quemaduras de sol.",
"t": {
"en": "I have sunburn.",
"ko": "햇볕에 탔어요.",
"ja": "日焼けしました。",
"zh": "我晒伤了。"
},
"tip": {
"en": "quemaduras de sol = sunburn.",
"ko": "quemaduras de sol = 햇볕 화상.",
"ja": "quemaduras de sol＝日焼け。",
"zh": "quemaduras de sol 是晒伤。"
},
"tier": "pro"
},
{
"id": "sv-health-20",
"cat": "health",
"es": "¿Dónde está el hospital más cercano?",
"t": {
"en": "Where is the nearest hospital?",
"ko": "가장 가까운 병원이 어디예요?",
"ja": "一番近い病院はどこですか？",
"zh": "最近的医院在哪里？"
},
"tip": {
"en": "hospital = hospital · el más cercano = the nearest.",
"ko": "hospital = 병원 · el más cercano = 가장 가까운.",
"ja": "hospital＝病院・el más cercano＝一番近い。",
"zh": "hospital 是医院，el más cercano 是最近的。"
},
"tier": "pro"
},
{
"id": "sv-health-21",
"cat": "health",
"es": "¿Dónde está la sala de urgencias?",
"t": {
"en": "Where is the emergency room?",
"ko": "응급실이 어디예요?",
"ja": "救急外来はどこですか？",
"zh": "急诊室在哪里？"
},
"tip": {
"en": "urgencias = A&E / emergency room.",
"ko": "urgencias = 응급실.",
"ja": "urgencias＝救急外来。",
"zh": "urgencias 是急诊。"
},
"tier": "pro"
},
{
"id": "sv-health-22",
"cat": "health",
"es": "Necesito ver a un especialista.",
"t": {
"en": "I need to see a specialist.",
"ko": "전문의를 봐야 해요.",
"ja": "専門医に診てもらう必要があります。",
"zh": "我需要看专科医生。"
},
"tip": {
"en": "especialista = specialist · ver a = to see someone.",
"ko": "especialista = 전문의 · ver a = ~를 보다.",
"ja": "especialista＝専門医・ver a＝診てもらう。",
"zh": "especialista 是专科医生，ver a 是看……。"
},
"tier": "pro"
},
{
"id": "sv-health-23",
"cat": "health",
"es": "Me mareo un poco.",
"t": {
"en": "I feel a bit dizzy.",
"ko": "좀 어지러워요.",
"ja": "少しめまいがします。",
"zh": "我有点头晕。"
},
"tip": {
"en": "me mareo = I feel dizzy · un poco = a bit.",
"ko": "me mareo = 어지럽다 · un poco = 조금.",
"ja": "me mareo＝めまいがする・un poco＝少し。",
"zh": "me mareo 是发晕，un poco 是一点。"
},
"tier": "pro"
},
{
"id": "sv-health-24",
"cat": "health",
"es": "Tengo náuseas.",
"t": {
"en": "I feel sick.",
"ko": "속이 메스꺼워요.",
"ja": "吐き気がします。",
"zh": "我恶心。"
},
"tip": {
"en": "tengo náuseas = I feel sick / nauseous.",
"ko": "tengo náuseas = 메스꺼워요.",
"ja": "tengo náuseas＝吐き気がする。",
"zh": "tengo náuseas 是想吐。"
},
"tier": "pro"
},
{
"id": "sv-health-25",
"cat": "health",
"es": "¿Es grave?",
"t": {
"en": "Is it serious?",
"ko": "심각해요?",
"ja": "重症ですか？",
"zh": "严重吗？"
},
"tip": {
"en": "grave = serious · \"¿es grave?\" = is it serious?",
"ko": "grave = 심각한 · ¿es grave? = 심각해요?",
"ja": "grave＝深刻な・¿es grave?＝重症？",
"zh": "grave 是严重的，¿es grave? 是严重吗？"
},
"tier": "pro"
},
{
"id": "sv-health-26",
"cat": "health",
"es": "¿Cuánto cuesta la consulta?",
"t": {
"en": "How much is the consultation?",
"ko": "진료비 얼마예요?",
"ja": "診察代はいくらですか？",
"zh": "诊疗费多少？"
},
"tip": {
"en": "consulta = consultation · \"¿cuánto cuesta…?\" = how much is…?",
"ko": "consulta = 진료 · ¿cuánto cuesta…? = 얼마예요?",
"ja": "consulta＝診察・¿cuánto cuesta…?＝いくら？",
"zh": "consulta 是就诊，¿cuánto cuesta…? 是……多少钱？"
},
"tier": "pro"
},
{
"id": "sv-health-27",
"cat": "health",
"es": "¿Puede darme algo para el dolor?",
"t": {
"en": "Can you give me something for the pain?",
"ko": "진통제 좀 주실 수 있어요?",
"ja": "痛み止めをもらえますか？",
"zh": "能给我点止痛药吗？"
},
"tip": {
"en": "\"¿puede darme…?\" = can you give me…?",
"ko": "¿puede darme…? = ~를 주실 수 있어요?",
"ja": "¿puede darme…?＝…をもらえますか？",
"zh": "¿puede darme…? 是能给我……吗？"
},
"tier": "pro"
},
{
"id": "sv-health-28",
"cat": "health",
"es": "¿Cada cuántas horas tomo la pastilla?",
"t": {
"en": "How often do I take the pill?",
"ko": "약을 몇 시간마다 먹어요?",
"ja": "薬は何時間ごとに飲みますか？",
"zh": "这药多久吃一次？"
},
"tip": {
"en": "cada cuántas horas = how many hours apart · pastilla = pill.",
"ko": "cada cuántas horas = 몇 시간마다 · pastilla = 알약.",
"ja": "cada cuántas horas＝何時間おきに・pastilla＝錠剤。",
"zh": "cada cuántas horas 是每隔几小时，pastilla 是药片。"
},
"tier": "pro"
},
{
"id": "sv-health-29",
"cat": "health",
"es": "¿Hay que pedir cita?",
"t": {
"en": "Do I need an appointment?",
"ko": "예약해야 해요?",
"ja": "予約が必要ですか？",
"zh": "需要预约吗？"
},
"tip": {
"en": "pedir cita = to book an appointment.",
"ko": "pedir cita = 예약을 잡다.",
"ja": "pedir cita＝予約を取る。",
"zh": "pedir cita 是预约。"
},
"tier": "pro"
},
{
"id": "sv-health-30",
"cat": "health",
"es": "Me siento mejor, gracias.",
"t": {
"en": "I feel better, thank you.",
"ko": "좀 좋아졌어요, 감사해요.",
"ja": "よくなりました、ありがとう。",
"zh": "我好些了，谢谢。"
},
"tip": {
"en": "me siento mejor = I feel better.",
"ko": "me siento mejor = 나아진 것 같아요.",
"ja": "me siento mejor＝気分が良くなった。",
"zh": "me siento mejor 是好些了。"
},
"tier": "pro"
},
{
"id": "sv-emergency-01",
"cat": "emergency",
"es": "¡Ayuda!",
"t": {
"en": "Help!",
"ko": "도와주세요!",
"ja": "助けて！",
"zh": "救命！"
},
"tip": {
"en": "¡Ayuda! = Help! — short and loud.",
"ko": "¡Ayuda! = 도와주세요! — 짧고 크게.",
"ja": "¡Ayuda!＝助けて！短く大きな声で。",
"zh": "¡Ayuda! 是救命！短促大声。"
},
"tier": "sample"
},
{
"id": "sv-emergency-02",
"cat": "emergency",
"es": "¡Socorro!",
"t": {
"en": "Help! (emergency)",
"ko": "살려 주세요!",
"ja": "助けて！（緊急）",
"zh": "救命！（紧急）"
},
"tip": {
"en": "¡Socorro! = Help! — only for real danger.",
"ko": "¡Socorro! = 도와주세요! — 진짜 위험할 때만.",
"ja": "¡Socorro!＝助けて！本当の危険のときだけ。",
"zh": "¡Socorro! 是救命！只在真危险时用。"
},
"tier": "sample"
},
{
"id": "sv-emergency-03",
"cat": "emergency",
"es": "Llame a una ambulancia, por favor.",
"t": {
"en": "Call an ambulance, please.",
"ko": "구급차를 불러 주세요.",
"ja": "救急車を呼んでください。",
"zh": "请叫救护车。"
},
"tip": {
"en": "ambulancia = ambulance · \"llame a…\" = call (usted).",
"ko": "ambulancia = 구급차 · llame a… = ~를 불러 주세요(존댓말).",
"ja": "ambulancia＝救急車・llame a…＝…を呼んでください。",
"zh": "ambulancia 是救护车，llame a… 是请叫……。"
},
"tier": "sample"
},
{
"id": "sv-emergency-04",
"cat": "emergency",
"es": "Llame a la policía, por favor.",
"t": {
"en": "Call the police, please.",
"ko": "경찰을 불러 주세요.",
"ja": "警察を呼んでください。",
"zh": "请叫警察。"
},
"tip": {
"en": "policía = police · call 112 (Spain) or 911 (Mexico).",
"ko": "policía = 경찰 · 스페인 112, 멕시코 911.",
"ja": "policía＝警察・スペイン112、メキシコ911。",
"zh": "policía 是警察，西班牙 112，墨西哥 911。"
},
"tier": "sample"
},
{
"id": "sv-emergency-05",
"cat": "emergency",
"es": "Hay un accidente.",
"t": {
"en": "There's been an accident.",
"ko": "사고가 났어요.",
"ja": "事故です。",
"zh": "出事故了。"
},
"tip": {
"en": "accidente = accident · \"hay un…\" = there is a…",
"ko": "accidente = 사고 · hay un… = ~가 있어요.",
"ja": "accidente＝事故・hay un…＝…がある。",
"zh": "accidente 是事故，hay un… 是有个……。"
},
"tier": "sample"
},
{
"id": "sv-emergency-06",
"cat": "emergency",
"es": "Me han robado la cartera.",
"t": {
"en": "My wallet has been stolen.",
"ko": "지갑을 도둑맞았어요.",
"ja": "財布を盗まれました。",
"zh": "我的钱包被偷了。"
},
"tip": {
"en": "robar = to steal · cartera = wallet.",
"ko": "robar = 훔치다 · cartera = 지갑.",
"ja": "robar＝盗む・cartera＝財布。",
"zh": "robar 是偷，cartera 是钱包。"
},
"tier": "pro"
},
{
"id": "sv-emergency-07",
"cat": "emergency",
"es": "Me han robado el móvil.",
"t": {
"en": "My phone has been stolen.",
"ko": "휴대폰을 도둑맞았어요.",
"ja": "スマホを盗まれました。",
"zh": "我的手机被偷了。"
},
"tip": {
"en": "móvil = mobile phone (Spain) · celular (LatAm).",
"ko": "móvil = 휴대폰(스페인) · celular(중남미).",
"ja": "móvil＝携帯（スペイン）・celular（中南米）。",
"zh": "móvil 是手机（西班牙），celular（拉美）。"
},
"tier": "pro"
},
{
"id": "sv-emergency-08",
"cat": "emergency",
"es": "He perdido el pasaporte.",
"t": {
"en": "I've lost my passport.",
"ko": "여권을 잃어버렸어요.",
"ja": "パスポートをなくしました。",
"zh": "我的护照丢了。"
},
"tip": {
"en": "he perdido = I've lost · pasaporte = passport.",
"ko": "he perdido = 잃어버렸다 · pasaporte = 여권.",
"ja": "he perdido＝なくした・pasaporte＝パスポート。",
"zh": "he perdido 是丢了，pasaporte 是护照。"
},
"tier": "pro"
},
{
"id": "sv-emergency-09",
"cat": "emergency",
"es": "Necesito hacer una denuncia.",
"t": {
"en": "I need to file a police report.",
"ko": "신고서를 작성해야 해요.",
"ja": "被害届を出したいです。",
"zh": "我需要报案。"
},
"tip": {
"en": "denuncia = police report · \"hacer una denuncia\" = to file one.",
"ko": "denuncia = 신고서 · hacer una denuncia = 신고하다.",
"ja": "denuncia＝届け出・hacer una denuncia＝届けを出す。",
"zh": "denuncia 是报案，hacer una denuncia 是去报案。"
},
"tier": "pro"
},
{
"id": "sv-emergency-10",
"cat": "emergency",
"es": "¿Dónde está la comisaría?",
"t": {
"en": "Where is the police station?",
"ko": "경찰서가 어디예요?",
"ja": "警察署はどこですか？",
"zh": "警察局在哪里？"
},
"tip": {
"en": "comisaría = police station.",
"ko": "comisaría = 경찰서.",
"ja": "comisaría＝警察署。",
"zh": "comisaría 是警察局。"
},
"tier": "pro"
},
{
"id": "sv-emergency-11",
"cat": "emergency",
"es": "No hablo bien español. ¿Habla inglés?",
"t": {
"en": "I don't speak Spanish well. Do you speak English?",
"ko": "스페인어를 잘 못해요. 영어 하세요?",
"ja": "スペイン語がよく話せません。英語は話せますか？",
"zh": "我西班牙语不好，您会说英语吗？"
},
"tip": {
"en": "\"no hablo bien…\" = I don't speak … well.",
"ko": "no hablo bien… = ~를 잘 못해요.",
"ja": "no hablo bien…＝…をうまく話せない。",
"zh": "no hablo bien… 是……说得不好。"
},
"tier": "pro"
},
{
"id": "sv-emergency-12",
"cat": "emergency",
"es": "¿Me puede ayudar, por favor?",
"t": {
"en": "Can you help me, please?",
"ko": "도와주실 수 있어요?",
"ja": "手伝っていただけますか？",
"zh": "您能帮我吗？"
},
"tip": {
"en": "por favor = please · \"¿me puede…?\" = can you… (for me)?",
"ko": "por favor = 부탁해요 · ¿me puede…? = ~해 주실 수 있어요?",
"ja": "por favor＝お願いします・¿me puede…?＝…してもらえますか？",
"zh": "por favor 是请，¿me puede…? 是能帮我……吗？"
},
"tier": "pro"
},
{
"id": "sv-emergency-13",
"cat": "emergency",
"es": "Estoy perdido.",
"t": {
"en": "I'm lost.",
"ko": "길을 잃었어요.",
"ja": "道に迷いました。",
"zh": "我迷路了。"
},
"tip": {
"en": "estoy perdido (perdida for a woman) = I'm lost.",
"ko": "estoy perdido(여성은 perdida) = 길을 잃었어요.",
"ja": "estoy perdido（女性は perdida）＝道に迷った。",
"zh": "estoy perdido（女性 perdida）是我迷路了。"
},
"tier": "pro"
},
{
"id": "sv-emergency-14",
"cat": "emergency",
"es": "Es una emergencia.",
"t": {
"en": "It's an emergency.",
"ko": "긴급 상황이에요.",
"ja": "緊急事態です。",
"zh": "这是紧急情况。"
},
"tip": {
"en": "emergencia = emergency.",
"ko": "emergencia = 긴급 상황.",
"ja": "emergencia＝緊急事態。",
"zh": "emergencia 是紧急情况。"
},
"tier": "pro"
},
{
"id": "sv-emergency-15",
"cat": "emergency",
"es": "Mi amigo está enfermo.",
"t": {
"en": "My friend is sick.",
"ko": "친구가 아파요.",
"ja": "友達が病気です。",
"zh": "我朋友病了。"
},
"tip": {
"en": "enfermo = sick · amigo = friend.",
"ko": "enfermo = 아픈 · amigo = 친구.",
"ja": "enfermo＝病気の・amigo＝友達。",
"zh": "enfermo 是生病，amigo 是朋友。"
},
"tier": "pro"
},
{
"id": "sv-emergency-16",
"cat": "emergency",
"es": "No puedo mover el brazo.",
"t": {
"en": "I can't move my arm.",
"ko": "팔을 못 움직여요.",
"ja": "腕が動きません。",
"zh": "我的胳膊动不了。"
},
"tip": {
"en": "mover = to move · el brazo = the arm.",
"ko": "mover = 움직이다 · el brazo = 팔.",
"ja": "mover＝動かす・el brazo＝腕。",
"zh": "mover 是动，el brazo 是胳膊。"
},
"tier": "pro"
},
{
"id": "sv-emergency-17",
"cat": "emergency",
"es": "Creo que me he roto el tobillo.",
"t": {
"en": "I think I've broken my ankle.",
"ko": "발목이 부러진 것 같아요.",
"ja": "足首を骨折したと思います。",
"zh": "我觉得脚踝骨折了。"
},
"tip": {
"en": "me he roto = I've broken · el tobillo = the ankle.",
"ko": "me he roto = 부러졌다 · el tobillo = 발목.",
"ja": "me he roto＝折った・el tobillo＝足首。",
"zh": "me he roto 是骨折了，el tobillo 是脚踝。"
},
"tier": "pro"
},
{
"id": "sv-emergency-18",
"cat": "emergency",
"es": "Hay un incendio.",
"t": {
"en": "There's a fire.",
"ko": "불이 났어요.",
"ja": "火事です。",
"zh": "着火了。"
},
"tip": {
"en": "incendio = fire (building) · fuego = fire.",
"ko": "incendio = 화재(건물) · fuego = 불.",
"ja": "incendio＝火事（建物）・fuego＝火。",
"zh": "incendio 是火灾（建筑），fuego 是火。"
},
"tier": "pro"
},
{
"id": "sv-emergency-19",
"cat": "emergency",
"es": "¿Hay un médico aquí?",
"t": {
"en": "Is there a doctor here?",
"ko": "여기 의사 계세요?",
"ja": "ここに医者はいますか？",
"zh": "这里有医生吗？"
},
"tip": {
"en": "médico = doctor · \"¿hay… aquí?\" = is there … here?",
"ko": "médico = 의사 · ¿hay… aquí? = 여기 ~ 있어요?",
"ja": "médico＝医者・¿hay… aquí?＝ここに…はいる？",
"zh": "médico 是医生，¿hay… aquí? 是这里有人……吗？"
},
"tier": "pro"
},
{
"id": "sv-emergency-20",
"cat": "emergency",
"es": "Soy alérgico a esta medicina.",
"t": {
"en": "I'm allergic to this medicine.",
"ko": "이 약에 알레르기가 있어요.",
"ja": "この薬にアレルギーがあります。",
"zh": "我对这种药过敏。"
},
"tip": {
"en": "alérgico… a esta medicina = allergic to this medicine.",
"ko": "alérgico… a esta medicina = 이 약에 알레르기.",
"ja": "alérgico… a esta medicina＝この薬にアレルギー。",
"zh": "alérgico… a esta medicina 是对这药过敏。"
},
"tier": "pro"
},
{
"id": "sv-emergency-21",
"cat": "emergency",
"es": "Mis hijos se han perdido.",
"t": {
"en": "My children are lost.",
"ko": "아이들이 사라졌어요.",
"ja": "子どもがいなくなりました。",
"zh": "我的孩子走失了。"
},
"tip": {
"en": "hijos = children · se han perdido = they've got lost.",
"ko": "hijos = 자녀 · se han perdido = 길을 잃었다.",
"ja": "hijos＝子ども・se han perdido＝迷子になった。",
"zh": "hijos 是孩子，se han perdido 是走失了。"
},
"tier": "pro"
},
{
"id": "sv-emergency-22",
"cat": "emergency",
"es": "¿Dónde está el consulado de Corea?",
"t": {
"en": "Where is the Korean consulate?",
"ko": "한국 영사관이 어디예요?",
"ja": "韓国領事館はどこですか？",
"zh": "韩国领事馆在哪里？"
},
"tip": {
"en": "consulado = consulate · Corea = Korea.",
"ko": "consulado = 영사관 · Corea = 한국.",
"ja": "consulado＝領事館・Corea＝韓国。",
"zh": "consulado 是领事馆，Corea 是韩国。"
},
"tier": "pro"
},
{
"id": "sv-emergency-23",
"cat": "emergency",
"es": "Quiero llamar a mi embajada.",
"t": {
"en": "I want to call my embassy.",
"ko": "대사관에 전화하고 싶어요.",
"ja": "大使館に電話したいです。",
"zh": "我想给大使馆打电话。"
},
"tip": {
"en": "embajada = embassy · \"quiero llamar a…\" = I want to call…",
"ko": "embajada = 대사관 · quiero llamar a… = ~에 전화하고 싶어요.",
"ja": "embajada＝大使館・quiero llamar a…＝…に電話したい。",
"zh": "embajada 是大使馆，quiero llamar a… 是想给……打电话。"
},
"tier": "pro"
},
{
"id": "sv-emergency-24",
"cat": "emergency",
"es": "No encuentro a mi familia.",
"t": {
"en": "I can't find my family.",
"ko": "가족을 못 찾겠어요.",
"ja": "家族が見つかりません。",
"zh": "我找不到家人了。"
},
"tip": {
"en": "no encuentro a… = I can't find… · mi familia = my family.",
"ko": "no encuentro a… = ~를 못 찾겠어요 · mi familia = 가족.",
"ja": "no encuentro a…＝…が見つからない・mi familia＝家族。",
"zh": "no encuentro a… 是找不到……，mi familia 是家人。"
},
"tier": "pro"
},
{
"id": "sv-emergency-25",
"cat": "emergency",
"es": "¿Puede avisar a la policía?",
"t": {
"en": "Can you notify the police?",
"ko": "경찰에 알려 주시겠어요?",
"ja": "警察に通報していただけますか？",
"zh": "您能通知警察吗？"
},
"tip": {
"en": "avisar a la policía = to notify the police.",
"ko": "avisar a la policía = 경찰에 알리다.",
"ja": "avisar a la policía＝警察に知らせる。",
"zh": "avisar a la policía 是通知警方。"
},
"tier": "pro"
},
{
"id": "sv-emergency-26",
"cat": "emergency",
"es": "Necesito un intérprete.",
"t": {
"en": "I need an interpreter.",
"ko": "통역이 필요해요.",
"ja": "通訳が必要です。",
"zh": "我需要翻译。"
},
"tip": {
"en": "intérprete = interpreter.",
"ko": "intérprete = 통역사.",
"ja": "intérprete＝通訳。",
"zh": "intérprete 是口译员。"
},
"tier": "pro"
},
{
"id": "sv-emergency-27",
"cat": "emergency",
"es": "¿Dónde puedo denunciar?",
"t": {
"en": "Where can I report it?",
"ko": "어디서 신고해요?",
"ja": "どこで届け出られますか？",
"zh": "在哪里报案？"
},
"tip": {
"en": "denunciar = to report (a crime).",
"ko": "denunciar = 신고하다.",
"ja": "denunciar＝（犯罪を）届け出る。",
"zh": "denunciar 是报案。"
},
"tier": "pro"
},
{
"id": "sv-emergency-28",
"cat": "emergency",
"es": "¡Cuidado!",
"t": {
"en": "Careful!",
"ko": "조심하세요!",
"ja": "気をつけて！",
"zh": "小心！"
},
"tip": {
"en": "¡Cuidado! = Watch out! / Careful!",
"ko": "¡Cuidado! = 조심해!",
"ja": "¡Cuidado!＝気をつけて！",
"zh": "¡Cuidado! 是小心！"
},
"tier": "pro"
},
{
"id": "sv-emergency-29",
"cat": "emergency",
"es": "Estoy bien, gracias.",
"t": {
"en": "I'm fine, thank you.",
"ko": "괜찮아요, 감사해요.",
"ja": "大丈夫です、ありがとう。",
"zh": "我没事，谢谢。"
},
"tip": {
"en": "estoy bien = I'm fine · gracias = thank you.",
"ko": "estoy bien = 괜찮아요 · gracias = 고마워요.",
"ja": "estoy bien＝大丈夫・gracias＝ありがとう。",
"zh": "estoy bien 是我没事，gracias 是谢谢。"
},
"tier": "pro"
},
{
"id": "sv-emergency-30",
"cat": "emergency",
"es": "¿Puede ayudarme a llamar al 112?",
"t": {
"en": "Can you help me call 112?",
"ko": "112 전화 좀 도와주시겠어요?",
"ja": "112番への電話を手伝っていただけますか？",
"zh": "您能帮我打 112 吗？"
},
"tip": {
"en": "112 is the emergency number in Spain and all of Europe.",
"ko": "112는 스페인·유럽 전체의 긴급 번호예요.",
"ja": "112 はスペインとヨーロッパ全域の緊急番号です。",
"zh": "112 是西班牙及全欧洲的紧急号码。"
},
"tier": "pro"
}
]
};
