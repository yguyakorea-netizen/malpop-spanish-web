/* MalPop Spanish — 🌡️ Vibe Slider · Politeness Levels (50 everyday trios = 10 categories × 5).
   Each set has 3 social temperatures: casual (friends) → polite (travel standard) → formal (business).
   SAMPLE: first situation in every category (10) · PRO: the other 40. Fields: id, cat, scene{4}, levels[{es, t{4}} ×3], tier. */
window.MALPOP_ES_VIBE = {
"version": 1,
"packId": "vibe-50",
"counts": {
"total": 50,
"sample": 10,
"pro": 40
},
"sampleRule": "the first situation in every category is SAMPLE",
"levels": [
"casual",
"polite",
"formal"
],
"categories": [
{
"id": "greeting",
"icon": "👋",
"tint": "sand",
"name": {
"en": "Greetings & Goodbyes",
"ko": "인사·작별",
"ja": "挨拶と別れ",
"zh": "问候与告别"
}
},
{
"id": "cafe",
"icon": "☕",
"tint": "coral",
"name": {
"en": "Café & Drinks",
"ko": "카페·음료",
"ja": "カフェと飲み物",
"zh": "咖啡馆与饮品"
}
},
{
"id": "shopping",
"icon": "🛍️",
"tint": "pink",
"name": {
"en": "Shopping",
"ko": "쇼핑",
"ja": "買い物",
"zh": "购物"
}
},
{
"id": "request",
"icon": "🙏",
"tint": "sky",
"name": {
"en": "Requests",
"ko": "부탁",
"ja": "お願い",
"zh": "请求"
}
},
{
"id": "refusal",
"icon": "💦",
"tint": "violet",
"name": {
"en": "Apology & Refusal",
"ko": "사과·거절",
"ja": "お詫びと断り",
"zh": "道歉与拒绝"
}
},
{
"id": "friends",
"icon": "🎉",
"tint": "amber",
"name": {
"en": "Friends & Plans",
"ko": "친구·약속",
"ja": "友達・約束",
"zh": "朋友与约定"
}
},
{
"id": "restaurant",
"icon": "🥘",
"tint": "coral",
"name": {
"en": "Restaurant",
"ko": "식당",
"ja": "レストラン",
"zh": "餐厅"
}
},
{
"id": "transport",
"icon": "🚕",
"tint": "sky",
"name": {
"en": "Taxi & Metro",
"ko": "택시·지하철",
"ja": "タクシー・地下鉄",
"zh": "出租车与地铁"
}
},
{
"id": "phone",
"icon": "📱",
"tint": "mint",
"name": {
"en": "Phone & Appointments",
"ko": "전화·예약",
"ja": "電話・予約",
"zh": "电话与预约"
}
},
{
"id": "opinion",
"icon": "💬",
"tint": "violet",
"name": {
"en": "Opinions & Complaints",
"ko": "의견·항의",
"ja": "意見・クレーム",
"zh": "看法与投诉"
}
}
],
"items": [
{
"id": "vb-001",
"cat": "greeting",
"scene": {
"en": "Running into a friend you haven't seen for a while",
"ko": "한참 만난 친구와 마주쳤을 때",
"ja": "しばらく会っていない友達に会った時",
"zh": "偶遇好久不见的朋友"
},
"levels": [
{
"es": "¡Hombre, cuánto tiempo!",
"t": {
"en": "Hey, long time no see!",
"ko": "어, 오랜만이야!",
"ja": "おお、久しぶり！",
"zh": "哎呀，好久不见！"
}
},
{
"es": "¡Qué alegría verte! ¿Qué tal todo?",
"t": {
"en": "How great to see you! How's everything?",
"ko": "만나서 너무 반가워! 다들 잘 지내?",
"ja": "会えてうれしい！全部調子はどう？",
"zh": "见到你太高兴了！一切都好吗？"
}
},
{
"es": "Mucho gusto en volver a verle, señor García.",
"t": {
"en": "It's a pleasure to see you again, Mr. García.",
"ko": "다시 뵙게 되어 영광입니다, 가르시아 선생님.",
"ja": "またお目にかかれて光栄です、ガルシアさん。",
"zh": "很高兴再次见到您，加西亚先生。"
}
}
],
"tier": "sample"
},
{
"id": "vb-002",
"cat": "greeting",
"scene": {
"en": "Meeting your partner's parents for the first time",
"ko": "연인 부모님과 첫 인사",
"ja": "恋人の両親に初めて会う",
"zh": "第一次见对方父母"
},
"levels": [
{
"es": "¡Hola! Soy Ana, ¿qué tal?",
"t": {
"en": "Hi! I'm Ana, nice to meet you.",
"ko": "안녕하세요! 아나예요, 잘 지내셨어요?",
"ja": "こんにちは！アナです、はじめまして。",
"zh": "你们好！我是安娜，您好！"
}
},
{
"es": "Mucho gusto, encantada de conocerles.",
"t": {
"en": "Pleased to meet you both.",
"ko": "만나서 반갑습니다.",
"ja": "はじめまして、お会いできてうれしいです。",
"zh": "很高兴认识你们二位。"
}
},
{
"es": "Es un verdadero placer conocerles. Gracias por recibirme.",
"t": {
"en": "It is a real pleasure to meet you. Thank you for having me.",
"ko": "만나 뵙게 되어 진심으로 영광입니다. 초대해 주셔서 감사합니다.",
"ja": "お会いできて本当に光栄です。招いていただきありがとうございます。",
"zh": "非常荣幸见到你们，感谢款待。"
}
}
],
"tier": "pro"
},
{
"id": "vb-003",
"cat": "greeting",
"scene": {
"en": "Thanking a neighbour who helped you carry your bags",
"ko": "가방 들어 준 이웃에게 감사",
"ja": "荷物を運ぶのを手伝ってくれた隣人に感謝",
"zh": "感谢帮忙搬行李的邻居"
},
"levels": [
{
"es": "¡Gracias, crack!",
"t": {
"en": "Thanks, you're a star!",
"ko": "고마워요, 짱이에요!",
"ja": "ありがとう、すごいね！",
"zh": "谢谢，你真行！"
}
},
{
"es": "Muchísimas gracias por su ayuda.",
"t": {
"en": "Thank you so much for your help.",
"ko": "도와주셔서 정말 감사합니다.",
"ja": "手伝ってくださり本当にありがとうございます。",
"zh": "非常感谢您的帮助。"
}
},
{
"es": "Le agradezco sinceramente su colaboración.",
"t": {
"en": "I sincerely appreciate your assistance.",
"ko": "진심으로 협조해 주셔서 감사드립니다.",
"ja": "ご協力に心より感謝申し上げます。",
"zh": "衷心感谢您的协助。"
}
}
],
"tier": "pro"
},
{
"id": "vb-004",
"cat": "greeting",
"scene": {
"en": "Saying goodbye to a coworker on Friday",
"ko": "금요일 직장 동료와 작별",
"ja": "金曜日に同僚と別れる時",
"zh": "周五和同事道别"
},
"levels": [
{
"es": "¡Venga, hasta luego!",
"t": {
"en": "Right, see you!",
"ko": "그럼, 내일 봐요!",
"ja": "じゃあ、またね！",
"zh": "好，回头见！"
}
},
{
"es": "Hasta pronto, que tenga buen día.",
"t": {
"en": "See you soon, have a good day.",
"ko": "또 봐요, 좋은 하루 보내세요.",
"ja": "またね、よい一日を。",
"zh": "回头见，祝您今天愉快。"
}
},
{
"es": "Le deseo un buen fin de semana.",
"t": {
"en": "I wish you a good weekend.",
"ko": "좋은 주말 보내시길 바랍니다.",
"ja": "よい週末をお過ごしください。",
"zh": "祝您周末愉快。"
}
}
],
"tier": "pro"
},
{
"id": "vb-005",
"cat": "greeting",
"scene": {
"en": "Apologising for being late to a friend",
"ko": "친구에게 늦어서 사과",
"ja": "友達に遅刻を謝る",
"zh": "为迟到向朋友道歉"
},
"levels": [
{
"es": "¡Perdona, tía, se me ha ido el santo al cielo!",
"t": {
"en": "Sorry, I completely lost track of time!",
"ko": "미안, 완전 까먹고 있었어!",
"ja": "ごめん、すっかり時間を忘れてた！",
"zh": "抱歉，我把时间忘得干干净净了！"
}
},
{
"es": "Perdona el retraso, el metro estaba fatal.",
"t": {
"en": "Sorry I'm late, the metro was awful.",
"ko": "늦어서 미안해, 지하철이 엉망이었어.",
"ja": "遅れてごめん、地下鉄がひどくて。",
"zh": "抱歉迟到了，地铁太糟糕了。"
}
},
{
"es": "Disculpe la tardanza, he tenido un imprevisto.",
"t": {
"en": "Forgive the delay, something unexpected came up.",
"ko": "늦어서 죄송합니다, 예기치 못한 일이 있었습니다.",
"ja": "遅れまして申し訳ありません、不測の事態がありました。",
"zh": "抱歉来迟，出现了意外情况。"
}
}
],
"tier": "pro"
},
{
"id": "vb-006",
"cat": "cafe",
"scene": {
"en": "Ordering a coffee at the bar",
"ko": "바에서 커피 주문",
"ja": "バルでコーヒーを注文",
"zh": "在酒吧点咖啡"
},
"levels": [
{
"es": "Me pones un cafelito.",
"t": {
"en": "Put me down for a coffee.",
"ko": "커피 한 잔 주세요.",
"ja": "コーヒーを一つ。",
"zh": "给我来杯咖啡。"
}
},
{
"es": "Un café con leche, por favor.",
"t": {
"en": "A coffee with milk, please.",
"ko": "카페 콘 레체 한 잔 주세요.",
"ja": "カフェ・コン・レチェをください。",
"zh": "请来一杯牛奶咖啡。"
}
},
{
"es": "Quisiera un café con leche, si es posible.",
"t": {
"en": "I would like a coffee with milk, if possible.",
"ko": "가능하시면 카페 콘 레체 한 잔 부탁드립니다.",
"ja": "よろしければカフェ・コン・レチェを一つお願いします。",
"zh": "如果方便的话，我想要一杯牛奶咖啡。"
}
}
],
"tier": "sample"
},
{
"id": "vb-007",
"cat": "cafe",
"scene": {
"en": "Asking for the wifi password",
"ko": "와이파이 비밀번호 묻기",
"ja": "Wi-Fiのパスワードを聞く",
"zh": "问 Wi-Fi 密码"
},
"levels": [
{
"es": "¿Cuál es la clave del wifi?",
"t": {
"en": "What's the wifi password?",
"ko": "와이파이 비밀번호가 뭐예요?",
"ja": "Wi-Fiのパスワードは？",
"zh": "Wi-Fi 密码是多少？"
}
},
{
"es": "Perdona, ¿me podrías dar la contraseña del wifi?",
"t": {
"en": "Sorry, could you give me the wifi password?",
"ko": "죄송한데 와이파이 비밀번호 알려 주실 수 있어요?",
"ja": "すみません、Wi-Fiのパスワードを教えていただけますか？",
"zh": "不好意思，能告诉我 Wi-Fi 密码吗？"
}
},
{
"es": "Disculpe, ¿sería tan amable de indicarme la contraseña del wifi?",
"t": {
"en": "Excuse me, would you be so kind as to tell me the wifi password?",
"ko": "실례합니다, 와이파이 비밀번호를 알려 주실 수 있을까요?",
"ja": "恐れ入りますが、Wi-Fiのパスワードを教えていただけますでしょうか。",
"zh": "打扰一下，能否告知 Wi-Fi 密码？"
}
}
],
"tier": "pro"
},
{
"id": "vb-008",
"cat": "cafe",
"scene": {
"en": "Asking to pay at the counter",
"ko": "카운터에서 계산",
"ja": "カウンターで会計",
"zh": "在吧台结账"
},
"levels": [
{
"es": "¿Te debo?",
"t": {
"en": "What do I owe you?",
"ko": "얼마예요?",
"ja": "いくら？",
"zh": "多少钱？"
}
},
{
"es": "¿Me cobras, por favor?",
"t": {
"en": "Could you ring me up, please?",
"ko": "계산해 주시겠어요?",
"ja": "お会計をお願いします。",
"zh": "请给我结账。"
}
},
{
"es": "¿Podría traerme la cuenta cuando pueda?",
"t": {
"en": "Could you bring me the bill when you can?",
"ko": "가능하실 때 계산서를 가져다 주시겠습니까?",
"ja": "ご都合のいい時に会計をお願いできますか？",
"zh": "您方便时能把账单给我吗？"
}
}
],
"tier": "pro"
},
{
"id": "vb-009",
"cat": "cafe",
"scene": {
"en": "Asking if a table on the terrace is free",
"ko": "테라스 자리 비었는지",
"ja": "テラスの席が空いているか",
"zh": "问露台位子是否空着"
},
"levels": [
{
"es": "¿Está libre?",
"t": {
"en": "Is it free?",
"ko": "비었어요?",
"ja": "空いてる？",
"zh": "有人吗？"
}
},
{
"es": "Perdona, ¿está libre esta mesa?",
"t": {
"en": "Excuse me, is this table free?",
"ko": "실례지만 이 자리 비었나요?",
"ja": "すみません、この席は空いていますか？",
"zh": "您好，这张桌子有人吗？"
}
},
{
"es": "Disculpe, ¿podría decirme si esta mesa está libre?",
"t": {
"en": "Excuse me, could you tell me if this table is free?",
"ko": "실례합니다, 이 테이블이 비었는지 알려 주시겠습니까?",
"ja": "恐れ入ります、この席が空いているか教えていただけますか？",
"zh": "打扰一下，能否告知这张桌子是否空着？"
}
}
],
"tier": "pro"
},
{
"id": "vb-010",
"cat": "cafe",
"scene": {
"en": "Asking for a coffee to go",
"ko": "포장 커피 요청",
"ja": "テイクアウトのコーヒーを頼む",
"zh": "要一杯外带咖啡"
},
"levels": [
{
"es": "¿Me lo pones para llevar?",
"t": {
"en": "Can you make it to go?",
"ko": "포장해 주시겠어요?",
"ja": "持ち帰りでお願いできる？",
"zh": "能帮我打包吗？"
}
},
{
"es": "¿Me lo podría poner para llevar, por favor?",
"t": {
"en": "Could you make it to go, please?",
"ko": "포장해 주실 수 있으세요?",
"ja": "持ち帰りにしていただけますか？",
"zh": "能帮我打包带走吗？"
}
},
{
"es": "¿Sería posible prepararlo para llevar?",
"t": {
"en": "Would it be possible to prepare it to go?",
"ko": "포장용으로 만들어 주시는 게 가능할까요?",
"ja": "持ち帰り用にしていただくことは可能ですか？",
"zh": "能否做成外带？"
}
}
],
"tier": "pro"
},
{
"id": "vb-011",
"cat": "shopping",
"scene": {
"en": "Asking the price of a sweater",
"ko": "스웨터 가격 묻기",
"ja": "セーターの値段を聞く",
"zh": "问毛衣价格"
},
"levels": [
{
"es": "¿Cuánto vale este jersey?",
"t": {
"en": "How much is this sweater?",
"ko": "이 스웨터 얼마예요?",
"ja": "このセーターいくら？",
"zh": "这件毛衣多少钱？"
}
},
{
"es": "Perdona, ¿me puede decir cuánto cuesta este jersey?",
"t": {
"en": "Sorry, could you tell me how much this sweater costs?",
"ko": "죄송한데 이 스웨터 얼마인지 알려 주시겠어요?",
"ja": "すみません、このセーターの値段を教えていただけますか？",
"zh": "不好意思，能告诉我这件毛衣多少钱吗？"
}
},
{
"es": "Disculpe, ¿podría indicarme el precio de este jersey?",
"t": {
"en": "Excuse me, could you tell me the price of this sweater?",
"ko": "실례합니다, 이 스웨터의 가격을 알려 주시겠습니까?",
"ja": "恐れ入ります、このセーターの価格を教えていただけますか？",
"zh": "打扰一下，能否告知这件毛衣的价格？"
}
}
],
"tier": "sample"
},
{
"id": "vb-012",
"cat": "shopping",
"scene": {
"en": "Asking to try something on",
"ko": "입어 봐도 되는지",
"ja": "試着していいか",
"zh": "问能否试穿"
},
"levels": [
{
"es": "¿Me lo pruebo?",
"t": {
"en": "Can I try it?",
"ko": "입어 봐도 돼요?",
"ja": "試着していい？",
"zh": "我能试一下吗？"
}
},
{
"es": "¿Me lo puedo probar, por favor?",
"t": {
"en": "Can I try it on, please?",
"ko": "입어 봐도 될까요?",
"ja": "試着してもよろしいですか？",
"zh": "我可以试穿吗？"
}
},
{
"es": "¿Sería posible probármelo?",
"t": {
"en": "Would it be possible to try it on?",
"ko": "한번 입어 보는 게 가능할까요?",
"ja": "試着させていただくことは可能ですか？",
"zh": "能否让我试穿一下？"
}
}
],
"tier": "pro"
},
{
"id": "vb-013",
"cat": "shopping",
"scene": {
"en": "Asking for a discount at the market",
"ko": "시장에서 깎아 달라고",
"ja": "市場で値引きを頼む",
"zh": "在市场要求便宜些"
},
"levels": [
{
"es": "¿Me lo dejas más barato?",
"t": {
"en": "Give me a better price?",
"ko": "좀 깎아 주세요.",
"ja": "もう少し安くして？",
"zh": "便宜点行吗？"
}
},
{
"es": "¿Me podría hacer algún descuento?",
"t": {
"en": "Could you give me a discount?",
"ko": "할인 좀 해 주실 수 있어요?",
"ja": "少しおまけしていただけますか？",
"zh": "能给我打个折吗？"
}
},
{
"es": "¿Sería posible aplicarme algún descuento?",
"t": {
"en": "Would it be possible to apply a discount?",
"ko": "할인을 적용해 주실 수 있을까요?",
"ja": "割引を適用していただくことは可能ですか？",
"zh": "能否给我一些优惠？"
}
}
],
"tier": "pro"
},
{
"id": "vb-014",
"cat": "shopping",
"scene": {
"en": "Declining a shop assistant's help",
"ko": "점원의 도움을 사양할 때",
"ja": "店員の助けを断る",
"zh": "婉拒店员的帮助"
},
"levels": [
{
"es": "Nada, nada, gracias.",
"t": {
"en": "No, no, thanks.",
"ko": "아니요, 괜찮아요, 감사해요.",
"ja": "いえいえ、ありがとう。",
"zh": "不用不用，谢谢。"
}
},
{
"es": "No, gracias, solo estoy mirando.",
"t": {
"en": "No thanks, I'm just looking.",
"ko": "아니요, 그냥 구경하는 거예요.",
"ja": "いいえ、見ているだけです。",
"zh": "不用了，谢谢，我只是看看。"
}
},
{
"es": "Le agradezco su atención, pero no necesito ayuda.",
"t": {
"en": "I appreciate your attention, but I don't need help.",
"ko": "관심 감사하지만 도움은 필요 없습니다.",
"ja": "お気遣いありがとうございますが、お構いなく。",
"zh": "感谢您的关照，但我不需要帮助。"
}
}
],
"tier": "pro"
},
{
"id": "vb-015",
"cat": "shopping",
"scene": {
"en": "Returning an item at the till",
"ko": "계산대에서 물건 반품",
"ja": "レジで商品を返品",
"zh": "在收银台退货"
},
"levels": [
{
"es": "Oye, quiero devolver esto.",
"t": {
"en": "Hi, I want to return this.",
"ko": "저기, 이거 반품하고 싶어요.",
"ja": "あの、これ返したいんだけど。",
"zh": "喂，我要退这个。"
}
},
{
"es": "Hola, quisiera devolver este artículo, por favor.",
"t": {
"en": "Hello, I would like to return this item, please.",
"ko": "안녕하세요, 이 물건을 반품하고 싶습니다.",
"ja": "こんにちは、この商品を返品したいのですが。",
"zh": "您好，我想退这件商品。"
}
},
{
"es": "Me gustaría tramitar la devolución de este producto.",
"t": {
"en": "I would like to process the return of this product.",
"ko": "이 제품의 반품 절차를 진행하고 싶습니다.",
"ja": "この商品の返品手続きをお願いしたいのですが。",
"zh": "我想办理这件商品的退货手续。"
}
}
],
"tier": "pro"
},
{
"id": "vb-016",
"cat": "request",
"scene": {
"en": "Asking a stranger to take your photo",
"ko": "낯선 사람에게 사진 부탁",
"ja": "知らない人に写真を頼む",
"zh": "请路人帮忙拍照"
},
"levels": [
{
"es": "¿Me haces una foto?",
"t": {
"en": "Can you take my photo?",
"ko": "사진 좀 찍어 줄래요?",
"ja": "写真撮ってくれる？",
"zh": "能帮我拍张照吗？"
}
},
{
"es": "¿Me podría hacer una foto, por favor?",
"t": {
"en": "Could you take a photo of me, please?",
"ko": "사진 좀 찍어 주시겠어요?",
"ja": "写真を撮っていただけますか？",
"zh": "您能帮我拍张照吗？"
}
},
{
"es": "¿Sería tan amable de hacerme una foto?",
"t": {
"en": "Would you be so kind as to take my photo?",
"ko": "사진 한 장 찍어 주시면 정말 감사하겠습니다.",
"ja": "恐れ入りますが、写真を撮っていただけますでしょうか。",
"zh": "能否劳您帮我拍张照片？"
}
}
],
"tier": "sample"
},
{
"id": "vb-017",
"cat": "request",
"scene": {
"en": "Asking a colleague for a hand",
"ko": "동료에게 도움 요청",
"ja": "同僚に手を貸してと頼む",
"zh": "请同事帮把手"
},
"levels": [
{
"es": "Échame una mano, ¿va?",
"t": {
"en": "Give me a hand, yeah?",
"ko": "좀 도와줘, 알겠지?",
"ja": "手伝って、いい？",
"zh": "帮我一把，行吗？"
}
},
{
"es": "¿Me podrías echar una mano con esto?",
"t": {
"en": "Could you give me a hand with this?",
"ko": "이거 좀 도와줄 수 있어?",
"ja": "これ、少し手伝ってもらえる？",
"zh": "这个你能帮我一下吗？"
}
},
{
"es": "¿Tendría usted unos minutos para ayudarme con este asunto?",
"t": {
"en": "Would you have a few minutes to help me with this matter?",
"ko": "이 일을 도와주실 몇 분 시간이 있으실까요?",
"ja": "この件を手伝っていただく時間を数分いただけますか？",
"zh": "您能有几分钟帮我处理这件事吗？"
}
}
],
"tier": "pro"
},
{
"id": "vb-018",
"cat": "request",
"scene": {
"en": "Asking to borrow a phone charger",
"ko": "휴대폰 충전기 빌리기",
"ja": "充電器を借りる",
"zh": "借充电器"
},
"levels": [
{
"es": "¿Me dejas el cargador?",
"t": {
"en": "Can I borrow your charger?",
"ko": "충전기 좀 빌려 줄래?",
"ja": "充電器貸してくれる？",
"zh": "充电器能借我吗？"
}
},
{
"es": "¿Me podrías prestar el cargador un momento?",
"t": {
"en": "Could you lend me the charger for a moment?",
"ko": "잠깐 충전기 좀 빌려 줄 수 있어?",
"ja": "少し充電器を貸してもらえる？",
"zh": "能借我用一下充电器吗？"
}
},
{
"es": "¿Sería posible que me prestara su cargador?",
"t": {
"en": "Would it be possible for you to lend me your charger?",
"ko": "충전기를 빌려 주실 수 있을까요?",
"ja": "充電器をお借りすることは可能でしょうか。",
"zh": "能否借您的充电器用一下？"
}
}
],
"tier": "pro"
},
{
"id": "vb-019",
"cat": "request",
"scene": {
"en": "Asking someone to speak more slowly",
"ko": "천천히 말해 달라고",
"ja": "もっとゆっくり話してと頼む",
"zh": "请对方说慢点"
},
"levels": [
{
"es": "¿Más despacio, porfa?",
"t": {
"en": "Slower, please?",
"ko": "조금 천천히요, 제발?",
"ja": "もっとゆっくり、お願い。",
"zh": "慢一点，拜托？"
}
},
{
"es": "¿Puedes hablar más despacio, por favor?",
"t": {
"en": "Can you speak more slowly, please?",
"ko": "좀 더 천천히 말해 줄 수 있어요?",
"ja": "もっとゆっくり話していただけますか？",
"zh": "您能说慢一点吗？"
}
},
{
"es": "Disculpe, ¿podría hablar más despacio?",
"t": {
"en": "Excuse me, could you speak more slowly?",
"ko": "죄송합니다, 조금만 더 천천히 말씀해 주시겠습니까?",
"ja": "恐れ入りますが、もう少しゆっくり話していただけますか？",
"zh": "打扰一下，您能再慢一点说吗？"
}
}
],
"tier": "pro"
},
{
"id": "vb-020",
"cat": "request",
"scene": {
"en": "Asking the waiter for another glass",
"ko": "웨이터에게 잔 하나 더",
"ja": "ウェイターにグラスをもう一つ",
"zh": "向服务员再要一个杯子"
},
"levels": [
{
"es": "¿Me traes un vaso?",
"t": {
"en": "Can you bring me a glass?",
"ko": "잔 하나 주시겠어요?",
"ja": "グラス持ってきてくれる？",
"zh": "帮我拿个杯子？"
}
},
{
"es": "¿Me podría traer un vaso, por favor?",
"t": {
"en": "Could you bring me a glass, please?",
"ko": "잔 하나 가져다 주시겠어요?",
"ja": "グラスを一つ持ってきていただけますか？",
"zh": "能再给我拿一个杯子吗？"
}
},
{
"es": "¿Sería posible que me trajera un vaso?",
"t": {
"en": "Would it be possible for you to bring me a glass?",
"ko": "잔 하나 가져다 주시는 게 가능할까요?",
"ja": "グラスを一つお持ちいただくことは可能ですか？",
"zh": "能否给我拿一个杯子？"
}
}
],
"tier": "pro"
},
{
"id": "vb-021",
"cat": "refusal",
"scene": {
"en": "Turning down an invitation",
"ko": "초대를 거절할 때",
"ja": "誘いを断る",
"zh": "拒绝邀请"
},
"levels": [
{
"es": "No puedo, lo siento.",
"t": {
"en": "I can't, sorry.",
"ko": "못 가, 미안.",
"ja": "行けない、ごめん。",
"zh": "我去不了，抱歉。"
}
},
{
"es": "Lo siento, pero no puedo, ya tengo planes.",
"t": {
"en": "Sorry, but I can't, I already have plans.",
"ko": "미안한데 못 가, 이미 약속이 있어.",
"ja": "ごめん、行けないんだ、先約があるの。",
"zh": "抱歉，我去不了，已经有约了。"
}
},
{
"es": "Lamento no poder asistir, ya tengo un compromiso.",
"t": {
"en": "I regret that I cannot attend, I already have a prior commitment.",
"ko": "참석하지 못하게 되어 유감입니다, 이미 선약이 있습니다.",
"ja": "出席できず残念です、先約がございます。",
"zh": "很遗憾无法出席，已有安排。"
}
}
],
"tier": "sample"
},
{
"id": "vb-022",
"cat": "refusal",
"scene": {
"en": "Refusing another drink",
"ko": "술 한 잔 더 거절",
"ja": "もう一杯を断る",
"zh": "拒绝再喝一杯"
},
"levels": [
{
"es": "No, gracias.",
"t": {
"en": "No, thanks.",
"ko": "아니요, 괜찮아요.",
"ja": "いえ、ありがとう。",
"zh": "不了，谢谢。"
}
},
{
"es": "No, gracias, ya he bebido bastante.",
"t": {
"en": "No thanks, I've had enough.",
"ko": "아니요, 감사해요, 이미 충분히 마셨어요.",
"ja": "いいえ、ありがとう、もう十分飲みました。",
"zh": "不用了，谢谢，我已经喝够了。"
}
},
{
"es": "Se lo agradezco, pero no voy a tomar nada.",
"t": {
"en": "I appreciate it, but I won't have anything.",
"ko": "감사하지만 아무것도 마시지 않겠습니다.",
"ja": "お気持ちはありがたいですが、何もいただきません。",
"zh": "感谢您的好意，但我什么也不喝了。"
}
}
],
"tier": "pro"
},
{
"id": "vb-023",
"cat": "refusal",
"scene": {
"en": "Saying you can't eat something",
"ko": "못 먹는 음식이 있다고",
"ja": "食べられないものがあると伝える",
"zh": "说明有忌口"
},
"levels": [
{
"es": "No, gracias, soy alérgico.",
"t": {
"en": "No thanks, I'm allergic.",
"ko": "아니요, 알레르기가 있어요.",
"ja": "いいえ、アレルギーがあるんです。",
"zh": "不用了，我过敏。"
}
},
{
"es": "No, gracias, soy alérgico a los frutos secos.",
"t": {
"en": "No thanks, I'm allergic to nuts.",
"ko": "아니요, 감사해요, 견과류 알레르기가 있어요.",
"ja": "いいえ、ナッツアレルギーがあります。",
"zh": "不用了，谢谢，我对坚果过敏。"
}
},
{
"es": "Le agradezco, pero soy alérgico a los frutos secos.",
"t": {
"en": "I appreciate it, but I'm allergic to nuts.",
"ko": "감사합니다만 견과류 알레르기가 있습니다.",
"ja": "ありがたいのですが、ナッツアレルギーがあります。",
"zh": "谢谢您，不过我对坚果过敏。"
}
}
],
"tier": "pro"
},
{
"id": "vb-024",
"cat": "refusal",
"scene": {
"en": "Asking to leave a conversation for now",
"ko": "지금은 이야기하기 어렵다고",
"ja": "今は話せないと伝える",
"zh": "现在不方便聊"
},
"levels": [
{
"es": "Ahora no puedo, ¿va?",
"t": {
"en": "Not now, okay?",
"ko": "지금은 안 돼, 알겠지?",
"ja": "今は無理、いい？",
"zh": "现在不行，行吗？"
}
},
{
"es": "Perdona, ahora no es buen momento.",
"t": {
"en": "Sorry, now isn't a good time.",
"ko": "미안, 지금은 좋은 때가 아니야.",
"ja": "ごめん、今はちょっと。",
"zh": "抱歉，现在不太方便。"
}
},
{
"es": "Disculpe, no es un buen momento para hablar.",
"t": {
"en": "Excuse me, this isn't a good time to talk.",
"ko": "죄송합니다, 이야기하기에 좋은 시점이 아닙니다.",
"ja": "申し訳ありません、今はお話しするのに適した時ではございません。",
"zh": "抱歉，现在不是谈这件事的好时机。"
}
}
],
"tier": "pro"
},
{
"id": "vb-025",
"cat": "refusal",
"scene": {
"en": "Disagreeing politely",
"ko": "정중하게 반대하기",
"ja": "やんわり反対する",
"zh": "委婉地表示不同意"
},
"levels": [
{
"es": "No, yo creo que no.",
"t": {
"en": "No, I don't think so.",
"ko": "아니, 나는 아닌 것 같아.",
"ja": "いや、違うと思うよ。",
"zh": "不，我觉得不是。"
}
},
{
"es": "Yo no lo veo así, la verdad.",
"t": {
"en": "I don't see it that way, honestly.",
"ko": "사실 저는 그렇게 안 보여요.",
"ja": "正直、そうは思いません。",
"zh": "老实说我不这么看。"
}
},
{
"es": "Respetuosamente, no comparto esa opinión.",
"t": {
"en": "Respectfully, I don't share that opinion.",
"ko": "존중하지만 그 의견에는 동의하지 않습니다.",
"ja": "恐れながら、そのご意見には賛同できません。",
"zh": "恕我直言，我不同意这个看法。"
}
}
],
"tier": "pro"
},
{
"id": "vb-026",
"cat": "friends",
"scene": {
"en": "Inviting someone for a drink",
"ko": "한잔하자고 권하기",
"ja": "一杯どう？と誘う",
"zh": "邀请去喝一杯"
},
"levels": [
{
"es": "¿Nos tomamos algo?",
"t": {
"en": "Shall we get a drink?",
"ko": "우리 한잔할까?",
"ja": "何か飲まない？",
"zh": "我们去喝一杯？"
}
},
{
"es": "¿Te apetece tomar algo esta noche?",
"t": {
"en": "Do you fancy a drink tonight?",
"ko": "오늘 밤 한잔 어때요?",
"ja": "今夜一杯どうですか？",
"zh": "今晚想喝一杯吗？"
}
},
{
"es": "¿Me acompañaría a tomar algo esta noche?",
"t": {
"en": "Would you join me for a drink tonight?",
"ko": "오늘 밤 함께 한잔하시겠습니까?",
"ja": "今夜ご一緒に一杯いかがですか？",
"zh": "今晚能否赏光喝一杯？"
}
}
],
"tier": "sample"
},
{
"id": "vb-027",
"cat": "friends",
"scene": {
"en": "Planning the weekend",
"ko": "주말 계획 세우기",
"ja": "週末の予定を立てる",
"zh": "安排周末"
},
"levels": [
{
"es": "¿Qué hacemos el finde?",
"t": {
"en": "What are we doing this weekend?",
"ko": "주말에 뭐 할까?",
"ja": "週末なにする？",
"zh": "周末干嘛？"
}
},
{
"es": "¿Qué te apetece hacer este fin de semana?",
"t": {
"en": "What do you feel like doing this weekend?",
"ko": "이번 주말에 뭐 하고 싶어?",
"ja": "今週末は何をしたい？",
"zh": "这个周末你想做什么？"
}
},
{
"es": "¿Tiene alguna preferencia para el fin de semana?",
"t": {
"en": "Do you have any preference for the weekend?",
"ko": "주말에 선호하는 게 있으신가요?",
"ja": "週末にご希望はありますか？",
"zh": "您周末有什么偏好吗？"
}
}
],
"tier": "pro"
},
{
"id": "vb-028",
"cat": "friends",
"scene": {
"en": "Asking how a date went",
"ko": "소개팅 어땠는지 묻기",
"ja": "デートはどうだったか聞く",
"zh": "问约会怎么样"
},
"levels": [
{
"es": "¿Cómo te fue?",
"t": {
"en": "How did it go?",
"ko": "어땠어?",
"ja": "どうだった？",
"zh": "怎么样？"
}
},
{
"es": "¿Qué tal te fue en la cita?",
"t": {
"en": "How did the date go?",
"ko": "데이트 어땠어?",
"ja": "デートはどうだった？",
"zh": "约会怎么样？"
}
},
{
"es": "¿Le fue bien en la reunión?",
"t": {
"en": "Did the meeting go well for you?",
"ko": "회의는 잘 되셨나요?",
"ja": "会議はうまくいきましたか？",
"zh": "您会议顺利吗？"
}
}
],
"tier": "pro"
},
{
"id": "vb-029",
"cat": "friends",
"scene": {
"en": "Cancelling plans at the last minute",
"ko": "막판에 약속 취소",
"ja": "直前の約束キャンセル",
"zh": "临时取消约好"
},
"levels": [
{
"es": "Al final no puedo, perdona.",
"t": {
"en": "I can't make it after all, sorry.",
"ko": "결국 못 가, 미안.",
"ja": "結局行けなくなった、ごめん。",
"zh": "最后去不了了，抱歉。"
}
},
{
"es": "Lo siento, al final no voy a poder quedar.",
"t": {
"en": "Sorry, in the end I won't be able to meet.",
"ko": "미안, 결국 못 만나겠어.",
"ja": "ごめん、結局会えなくなった。",
"zh": "抱歉，最后还是没法见面了。"
}
},
{
"es": "Lamento comunicarle que no podré acudir.",
"t": {
"en": "I regret to inform you that I won't be able to attend.",
"ko": "참석하지 못하게 되어 죄송합니다.",
"ja": "残念ながら出席できなくなりました。",
"zh": "很抱歉通知您，我无法前往了。"
}
}
],
"tier": "pro"
},
{
"id": "vb-030",
"cat": "friends",
"scene": {
"en": "Saying you are right",
"ko": "상대 말이 맞다고",
"ja": "「その通り」と言う",
"zh": "说对方说得对"
},
"levels": [
{
"es": "¡Toda la razón!",
"t": {
"en": "Totally right!",
"ko": "완전 맞는 말이야!",
"ja": "その通り！",
"zh": "完全正确！"
}
},
{
"es": "Tienes razón, lo siento.",
"t": {
"en": "You're right, sorry.",
"ko": "네 말이 맞아, 미안.",
"ja": "君が正しい、ごめん。",
"zh": "你说得对，抱歉。"
}
},
{
"es": "Le doy la razón en ese punto.",
"t": {
"en": "I grant you that point.",
"ko": "그 점은 말씀이 맞습니다.",
"ja": "その点はおっしゃる通りです。",
"zh": "那一点您说得对。"
}
}
],
"tier": "pro"
},
{
"id": "vb-031",
"cat": "restaurant",
"scene": {
"en": "Ordering tapas to share",
"ko": "함께 먹을 타파스 주문",
"ja": "シェアするタパスを注文",
"zh": "点几份塔帕斯分享"
},
"levels": [
{
"es": "Ponemos unas tapas.",
"t": {
"en": "Let's get some tapas.",
"ko": "타파스 몇 접시 시키자.",
"ja": "タパスいくつか頼もう。",
"zh": "来几份塔帕斯吧。"
}
},
{
"es": "¿Nos podría traer unas cuantas tapas para compartir?",
"t": {
"en": "Could you bring us a few tapas to share?",
"ko": "나눠 먹을 타파스 몇 접시 가져다 주시겠어요?",
"ja": "シェア用にタパスをいくつか持ってきていただけますか？",
"zh": "能给我们上几份塔帕斯分享吗？"
}
},
{
"es": "Quisiéramos pedir una selección de entrantes.",
"t": {
"en": "We would like to order a selection of starters.",
"ko": "전채 요리 모둠을 주문하고 싶습니다.",
"ja": "前菜の盛り合わせを注文したいのですが。",
"zh": "我们想点一份前菜拼盘。"
}
}
],
"tier": "sample"
},
{
"id": "vb-032",
"cat": "restaurant",
"scene": {
"en": "Asking what a dish contains",
"ko": "요리에 뭐가 들었는지",
"ja": "料理の中身を聞く",
"zh": "问菜里有什么"
},
"levels": [
{
"es": "¿Qué lleva esto?",
"t": {
"en": "What's in this?",
"ko": "이거 뭐가 들어가요?",
"ja": "これ何が入ってる？",
"zh": "这里有什么？"
}
},
{
"es": "¿Me podría decir qué lleva este plato?",
"t": {
"en": "Could you tell me what's in this dish?",
"ko": "이 요리에 뭐가 들어가는지 알려 주시겠어요?",
"ja": "この料理には何が入っているか教えていただけますか？",
"zh": "能告诉我这道菜里有什么吗？"
}
},
{
"es": "¿Sería posible consultar los ingredientes de este plato?",
"t": {
"en": "Would it be possible to check the ingredients of this dish?",
"ko": "이 요리의 재료를 확인할 수 있을까요?",
"ja": "この料理の材料を確認することは可能ですか？",
"zh": "能否确认一下这道菜的配料？"
}
}
],
"tier": "pro"
},
{
"id": "vb-033",
"cat": "restaurant",
"scene": {
"en": "Saying the order is wrong",
"ko": "주문이 잘못왔다고",
"ja": "注文と違うと伝える",
"zh": "说上错菜了"
},
"levels": [
{
"es": "Eh, esto no es lo que pedí.",
"t": {
"en": "Hey, this isn't what I ordered.",
"ko": "어, 이거 주문한 게 아닌데요.",
"ja": "あれ、これ頼んだのと違うよ。",
"zh": "呃，这不是我点的。"
}
},
{
"es": "Perdona, creo que esto no es lo que pedimos.",
"t": {
"en": "Sorry, I think this isn't what we ordered.",
"ko": "죄송한데 이거 주문한 게 아닌 것 같아요.",
"ja": "すみません、頼んだものと違うようです。",
"zh": "不好意思，我想这不是我们点的。"
}
},
{
"es": "Disculpe, me parece que hay un error en el pedido.",
"t": {
"en": "Excuse me, I think there is a mistake with the order.",
"ko": "실례합니다, 주문에 착오가 있는 것 같습니다.",
"ja": "恐れ入ります、ご注文に誤りがあるようです。",
"zh": "打扰一下，订单似乎有误。"
}
}
],
"tier": "pro"
},
{
"id": "vb-034",
"cat": "restaurant",
"scene": {
"en": "Asking for the bill",
"ko": "계산서 요청",
"ja": "お会計を頼む",
"zh": "要账单"
},
"levels": [
{
"es": "¿La cuenta?",
"t": {
"en": "The bill?",
"ko": "계산서요?",
"ja": "お会計？",
"zh": "结账？"
}
},
{
"es": "¿Nos cobras, por favor?",
"t": {
"en": "Could we have the bill, please?",
"ko": "계산해 주시겠어요?",
"ja": "お会計お願いします。",
"zh": "请给我们结账好吗？"
}
},
{
"es": "¿Podría traernos la cuenta, por favor?",
"t": {
"en": "Could you bring us the bill, please?",
"ko": "계산서를 가져다 주시겠습니까?",
"ja": "お会計をお持ちいただけますか？",
"zh": "能把账单拿给我们吗？"
}
}
],
"tier": "pro"
},
{
"id": "vb-035",
"cat": "restaurant",
"scene": {
"en": "Saying everything was delicious",
"ko": "다 맛있었다고",
"ja": "全部おいしかったと伝える",
"zh": "说都很好吃"
},
"levels": [
{
"es": "¡Qué rico todo!",
"t": {
"en": "Everything's so tasty!",
"ko": "다 너무 맛있어요!",
"ja": "どれもおいしい！",
"zh": "都太好吃了！"
}
},
{
"es": "Todo estaba buenísimo, gracias.",
"t": {
"en": "Everything was delicious, thank you.",
"ko": "다 정말 맛있었어요, 감사합니다.",
"ja": "全部とてもおいしかったです、ありがとう。",
"zh": "全都非常好吃，谢谢。"
}
},
{
"es": "Ha sido un placer, muchas gracias por su servicio.",
"t": {
"en": "It has been a pleasure, thank you very much for your service.",
"ko": "즐거웠습니다, 서비스에 감사드립니다.",
"ja": "楽しいひと時でした、サービスに感謝いたします。",
"zh": "非常愉快，感谢您的服务。"
}
}
],
"tier": "pro"
},
{
"id": "vb-036",
"cat": "transport",
"scene": {
"en": "Asking a taxi driver to stop here",
"ko": "택시 기사에게 여기서 세워 달라고",
"ja": "タクシーにここで止めてと頼む",
"zh": "请出租车司机在这里停"
},
"levels": [
{
"es": "¡Para aquí, porfa!",
"t": {
"en": "Stop here, please!",
"ko": "여기서 세워 주세요!",
"ja": "ここで止めて！",
"zh": "这儿停一下！"
}
},
{
"es": "¿Me puede dejar aquí, por favor?",
"t": {
"en": "Can you drop me here, please?",
"ko": "여기서 내려 주시겠어요?",
"ja": "ここで降ろしていただけますか？",
"zh": "您能让我在这儿下车吗？"
}
},
{
"es": "¿Sería tan amable de detenerse aquí?",
"t": {
"en": "Would you be so kind as to stop here?",
"ko": "여기서 정차해 주시겠습니까?",
"ja": "ここで停めていただけますでしょうか。",
"zh": "能否在这里停车？"
}
}
],
"tier": "sample"
},
{
"id": "vb-037",
"cat": "transport",
"scene": {
"en": "Asking if this bus goes to the centre",
"ko": "이 버스가 시내 가는지",
"ja": "このバスが中心街に行くか",
"zh": "问这路公交是否去市中心"
},
"levels": [
{
"es": "¿Este va al centro?",
"t": {
"en": "Does this one go to the centre?",
"ko": "이가 시내 가요?",
"ja": "これ中心街行く？",
"zh": "这车去市中心吗？"
}
},
{
"es": "¿Este autobús va al centro?",
"t": {
"en": "Does this bus go to the centre?",
"ko": "이 버스 시내 가요?",
"ja": "このバスは中心街に行きますか？",
"zh": "这路公交去市中心吗？"
}
},
{
"es": "Disculpe, ¿podría confirmarme si este autobús va al centro?",
"t": {
"en": "Excuse me, could you confirm whether this bus goes to the centre?",
"ko": "이 버스가 시내로 가는지 확인해 주시겠습니까?",
"ja": "恐れ入りますが、このバスが中心街に行くか確認していただけますか？",
"zh": "打扰一下，能否确认这路公交是否去市中心？"
}
}
],
"tier": "pro"
},
{
"id": "vb-038",
"cat": "transport",
"scene": {
"en": "Asking where the metro is",
"ko": "지하철이 어디 있는지",
"ja": "地下鉄がどこかを聞く",
"zh": "问地铁在哪"
},
"levels": [
{
"es": "¿El metro por dónde?",
"t": {
"en": "Where's the metro?",
"ko": "지하철 어디로 가요?",
"ja": "地下鉄どこ？",
"zh": "地铁在哪儿？"
}
},
{
"es": "¿Perdona, sabes dónde está el metro?",
"t": {
"en": "Sorry, do you know where the metro is?",
"ko": "죄송한데 지하철이 어디 있는지 알아요?",
"ja": "すみません、地下鉄がどこかわかりますか？",
"zh": "不好意思，你知道地铁在哪吗？"
}
},
{
"es": "Disculpe, ¿podría indicarme dónde está la estación de metro?",
"t": {
"en": "Excuse me, could you tell me where the metro station is?",
"ko": "실례합니다, 지하철역이 어디인지 알려 주시겠습니까?",
"ja": "恐れ入ります、地下鉄の駅がどこか教えていただけますか？",
"zh": "打扰一下，能否告诉我地铁站在哪里？"
}
}
],
"tier": "pro"
},
{
"id": "vb-039",
"cat": "transport",
"scene": {
"en": "Telling a friend to hurry up",
"ko": "친구에게 서두르라고",
"ja": "友達に急いでと促す",
"zh": "催朋友快点"
},
"levels": [
{
"es": "¡Venga, que se nos va!",
"t": {
"en": "Come on, we're going to miss it!",
"ko": "자, 놓치겠어!",
"ja": "さあ、行っちゃうよ！",
"zh": "快，要赶不上了！"
}
},
{
"es": "Venga, date prisa, que perdemos el tren.",
"t": {
"en": "Come on, hurry, we'll miss the train.",
"ko": "어서 서둘러, 기차 놓치겠어.",
"ja": "さあ急いで、電車に乗り遅れるよ。",
"zh": "快点，要赶不上火车了。"
}
},
{
"es": "Le ruego que se dé prisa, el tren sale en seguida.",
"t": {
"en": "I beg you to hurry, the train leaves right away.",
"ko": "서둘러 주시길 부탁드립니다, 기차가 곧 출발합니다.",
"ja": "お急ぎいただけますか、電車がすぐ出ます。",
"zh": "请您快点，火车马上开了。"
}
}
],
"tier": "pro"
},
{
"id": "vb-040",
"cat": "transport",
"scene": {
"en": "Asking a stranger to move their suitcase",
"ko": "낯선 사람에게 가방을 비켜 달라고",
"ja": "知らない人に荷物をどけてもらう",
"zh": "请陌生人挪一下行李箱"
},
"levels": [
{
"es": "¿Me dejas pasar?",
"t": {
"en": "Let me through?",
"ko": "지나갈 수 있게 해 주실래요?",
"ja": "通してもらえる？",
"zh": "能让我过去吗？"
}
},
{
"es": "¿Podría apartar la maleta, por favor?",
"t": {
"en": "Could you move the suitcase, please?",
"ko": "가방 좀 옮겨 주시겠어요?",
"ja": "スーツケースをどけていただけますか？",
"zh": "您能把行李箱挪一下吗？"
}
},
{
"es": "¿Sería posible apartar el equipaje?",
"t": {
"en": "Would it be possible to move the luggage?",
"ko": "짐을 옮겨 주시는 게 가능할까요?",
"ja": "荷物をどけていただくことは可能でしょうか。",
"zh": "能否挪一下行李？"
}
}
],
"tier": "pro"
},
{
"id": "vb-041",
"cat": "phone",
"scene": {
"en": "Answering the phone (friend)",
"ko": "전화 받기 (친구)",
"ja": "電話に出る（友達）",
"zh": "接电话（朋友）"
},
"levels": [
{
"es": "¿Dime?",
"t": {
"en": "Yeah?",
"ko": "여보세요?",
"ja": "もしもし？",
"zh": "喂？"
}
},
{
"es": "¿Sí, quién es?",
"t": {
"en": "Yes, who is it?",
"ko": "네, 누구세요?",
"ja": "はい、どなたですか？",
"zh": "喂，哪位？"
}
},
{
"es": "¿Dígame?",
"t": {
"en": "Hello, how can I help you?",
"ko": "여보세요, 말씀하세요.",
"ja": "はい、どうぞ。",
"zh": "喂，请讲。"
}
}
],
"tier": "sample"
},
{
"id": "vb-042",
"cat": "phone",
"scene": {
"en": "Asking to speak to someone",
"ko": "누구 좀 바꿔 달라고",
"ja": "担当者を呼び出してもらう",
"zh": "请转接某人"
},
"levels": [
{
"es": "¿Está Ana?",
"t": {
"en": "Is Ana there?",
"ko": "아나 있어요?",
"ja": "アナいる？",
"zh": "安娜在吗？"
}
},
{
"es": "Hola, ¿me pones con Ana, por favor?",
"t": {
"en": "Hi, can you put me through to Ana, please?",
"ko": "안녕하세요, 아나 좀 바꿔 주시겠어요?",
"ja": "こんにちは、アナに代わっていただけますか？",
"zh": "你好，能帮我转接安娜吗？"
}
},
{
"es": "Buenas tardes, ¿sería posible hablar con la señora Ana?",
"t": {
"en": "Good afternoon, would it be possible to speak with Mrs. Ana?",
"ko": "안녕하세요, 아나 씨와 통화할 수 있을까요?",
"ja": "こんにちは、アナ様とお話しすることは可能ですか？",
"zh": "下午好，能否和安娜女士通话？"
}
}
],
"tier": "pro"
},
{
"id": "vb-043",
"cat": "phone",
"scene": {
"en": "Leaving a message with a friend",
"ko": "친구에게 메시지 전달 부탁",
"ja": "友達に伝言を頼む",
"zh": "请朋友带个口信"
},
"levels": [
{
"es": "Dile que llamo luego.",
"t": {
"en": "Tell her I'll call later.",
"ko": "나중에 전화한다고 전해 줘.",
"ja": "あとで電話するって伝えて。",
"zh": "告诉她我回头打电话。"
}
},
{
"es": "¿Me puede tomar el recado?",
"t": {
"en": "Could you take a message for me?",
"ko": "메시지 좀 받아 주시겠어요?",
"ja": "ご伝言をお願いできますか？",
"zh": "能帮我带个口信吗？"
}
},
{
"es": "¿Sería tan amable de transmitir el mensaje?",
"t": {
"en": "Would you be so kind as to pass on the message?",
"ko": "메시지를 전달해 주시면 감사하겠습니다.",
"ja": "メッセージをお伝えいただけますでしょうか。",
"zh": "能否劳您转达这条消息？"
}
}
],
"tier": "pro"
},
{
"id": "vb-044",
"cat": "phone",
"scene": {
"en": "Changing an appointment by phone",
"ko": "전화로 예약 변경",
"ja": "電話で予約を変更",
"zh": "电话改约"
},
"levels": [
{
"es": "Oye, no puedo ir a la cita.",
"t": {
"en": "Listen, I can't make the appointment.",
"ko": "저기, 예약에 못 가겠어.",
"ja": "あの、予約行けなくなった。",
"zh": "那个，约的时间我去不了了。"
}
},
{
"es": "Lo siento, ¿me podría cambiar la cita?",
"t": {
"en": "Sorry, could you change my appointment?",
"ko": "죄송한데 예약 시간을 바꿀 수 있을까요?",
"ja": "すみません、予約を変更していただけますか？",
"zh": "抱歉，能改一下约的时间吗？"
}
},
{
"es": "Lamento comunicarle que no podré acudir a la cita.",
"t": {
"en": "I regret to inform you that I won't be able to keep the appointment.",
"ko": "아쉽지만 약속에 갈 수 없게 되었습니다.",
"ja": "残念ながら、ご予約の日時に伺えなくなりました。",
"zh": "很遗憾通知您，我无法赴约了。"
}
}
],
"tier": "pro"
},
{
"id": "vb-045",
"cat": "phone",
"scene": {
"en": "Checking the line on a call",
"ko": "통화 상태 확인",
"ja": "通話の状態を確認",
"zh": "确认通话是否听清"
},
"levels": [
{
"es": "¿Me oyes?",
"t": {
"en": "Can you hear me?",
"ko": "내 말 들려?",
"ja": "聞こえる？",
"zh": "能听到吗？"
}
},
{
"es": "¿Me oyes bien, o te hablo más alto?",
"t": {
"en": "Can you hear me well, or shall I speak up?",
"ko": "잘 들려, 아니면 더 크게 말할까?",
"ja": "よく聞こえる？もっと大きな声で話そうか？",
"zh": "听得清吗，还是要我大点声？"
}
},
{
"es": "¿Podría confirmarme si me está oyendo correctamente?",
"t": {
"en": "Could you confirm whether you are hearing me correctly?",
"ko": "제 목소리가 제대로 들리시는지 확인해 주시겠습니까?",
"ja": "私の声が正しく聞こえているか確認していただけますか？",
"zh": "能否确认您能听清我说话？"
}
}
],
"tier": "pro"
},
{
"id": "vb-046",
"cat": "opinion",
"scene": {
"en": "Admitting you don't know in class",
"ko": "수업에서 모른다고 말하기",
"ja": "授業でわからないと答える",
"zh": "课堂上承认不知道"
},
"levels": [
{
"es": "Ni idea.",
"t": {
"en": "No clue.",
"ko": "전혀 모르겠어요.",
"ja": "全然わからない。",
"zh": "一点都不知道。"
}
},
{
"es": "No lo sé, lo siento.",
"t": {
"en": "I don't know, sorry.",
"ko": "잘 모르겠어요, 죄송해요.",
"ja": "わかりません、ごめんなさい。",
"zh": "我不知道，抱歉。"
}
},
{
"es": "Lamentablemente no dispongo de esa información.",
"t": {
"en": "Unfortunately I don't have that information.",
"ko": "유감스럽게도 그 정보는 가지고 있지 않습니다.",
"ja": "あいにくその情報は持ち合わせておりません。",
"zh": "很遗憾，我没有这方面的信息。"
}
}
],
"tier": "sample"
},
{
"id": "vb-047",
"cat": "opinion",
"scene": {
"en": "Agreeing strongly with a friend",
"ko": "친구 말에 적극 동의",
"ja": "友達に強く同意",
"zh": "强烈赞同朋友"
},
"levels": [
{
"es": "¡Y tanto!",
"t": {
"en": "And how!",
"ko": "그야 당연하지!",
"ja": "まったくその通り！",
"zh": "那可不！"
}
},
{
"es": "Sí, tienes toda la razón.",
"t": {
"en": "Yes, you're completely right.",
"ko": "응, 네 말이 완전 맞아.",
"ja": "そう、まったくその通りだよ。",
"zh": "是的，你完全说得对。"
}
},
{
"es": "Estoy completamente de acuerdo con usted.",
"t": {
"en": "I completely agree with you.",
"ko": "전적으로 동의합니다.",
"ja": "全面的に同意いたします。",
"zh": "我完全同意您的看法。"
}
}
],
"tier": "pro"
},
{
"id": "vb-048",
"cat": "opinion",
"scene": {
"en": "Complaining about a price in a shop",
"ko": "가게에서 가격에 항의",
"ja": "店で価格について苦情を言う",
"zh": "在店里投诉价格"
},
"levels": [
{
"es": "Esto está fatal.",
"t": {
"en": "This is awful.",
"ko": "이거 진짜 별로예요.",
"ja": "これひどいよ。",
"zh": "这太糟了。"
}
},
{
"es": "Creo que hay un error en el precio.",
"t": {
"en": "I think there's a mistake in the price.",
"ko": "가격에 착오가 있는 것 같아요.",
"ja": "価格に間違いがあると思います。",
"zh": "我觉得价格有误。"
}
},
{
"es": "Me gustaría presentar una reclamación.",
"t": {
"en": "I would like to file a complaint.",
"ko": "정식으로 이의를 제기하고 싶습니다.",
"ja": "苦情を申し立てたいのですが。",
"zh": "我想提出投诉。"
}
}
],
"tier": "pro"
},
{
"id": "vb-049",
"cat": "opinion",
"scene": {
"en": "Suggesting a different idea",
"ko": "다른 의견 제안",
"ja": "別の案を提案する",
"zh": "提出不同想法"
},
"levels": [
{
"es": "Yo lo haría así.",
"t": {
"en": "I'd do it like this.",
"ko": "나는 이렇게 할 것 같아.",
"ja": "私はこうするかな。",
"zh": "我会这么做。"
}
},
{
"es": "¿Y si lo hacemos de otra manera?",
"t": {
"en": "What if we did it another way?",
"ko": "다른 방식으로 해 보면 어때요?",
"ja": "別のやり方でやってみるのはどう？",
"zh": "我们换个方式做怎么样？"
}
},
{
"es": "¿Le parecería bien considerar otra alternativa?",
"t": {
"en": "Would you be open to considering another alternative?",
"ko": "다른 대안을 검토해 보시는 건 어떨까요?",
"ja": "別の選択肢をご検討いただけますか？",
"zh": "您是否愿意考虑另一个方案？"
}
}
],
"tier": "pro"
},
{
"id": "vb-050",
"cat": "opinion",
"scene": {
"en": "Saying something is impossible",
"ko": "불가능하다고 말하기",
"ja": "不可能だと伝える",
"zh": "说不可能"
},
"levels": [
{
"es": "Ni de coña.",
"t": {
"en": "No way.",
"ko": "말도 안 돼.",
"ja": "ありえない。",
"zh": "才不可能。"
}
},
{
"es": "No creo que sea posible, lo siento.",
"t": {
"en": "I don't think it's possible, sorry.",
"ko": "가능할 것 같지 않아요, 죄송해요.",
"ja": "可能ではないと思います、すみません。",
"zh": "我觉得不太可能，抱歉。"
}
},
{
"es": "Lamentablemente, no es posible acceder a esa solicitud.",
"t": {
"en": "Unfortunately, it is not possible to grant that request.",
"ko": "유감스럽게도 그 요청은 수용할 수 없습니다.",
"ja": "あいにく、そのご要望にはお応えできません。",
"zh": "很遗憾，无法满足该请求。"
}
}
],
"tier": "pro"
}
]
};
