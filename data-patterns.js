/* MalPop Spanish — Core Patterns (core pack: 3 levels × 100 = 300 formulas · 600 examples).
   Fields: id, level(beginner|travel|daily), formula (+ [A] slots), slot{en,ko,ja,zh}, nuance{en,ko,ja,zh},
   ex[{es, t{en,ko,ja,zh}}] ×2, tier(sample|pro — first 10 of every level are SAMPLE).
   100% original; no textbook text. */
window.MALPOP_ES_PATTERNS = {
"version": 1,
"packId": "core-300",
"counts": {
"total": 300,
"sample": 30,
"pro": 270
},
"levels": [
{
"id": "beginner",
"icon": "🌱",
"tint": "mint",
"name": {
"en": "Beginner",
"ko": "입문",
"ja": "入門",
"zh": "入门"
},
"desc": {
"en": "The building blocks — be, have, want, like and questions.",
"ko": "기본 골격 — 이다·있다·원하다·좋아하다·의문문.",
"ja": "基本ブロック——〜だ・ある・欲しい・好き・疑問文。",
"zh": "基础骨架——是、有、想、喜欢和疑问句。"
}
},
{
"id": "travel",
"icon": "🧳",
"tint": "sky",
"name": {
"en": "Travel / Daily",
"ko": "여행·일상",
"ja": "旅行・日常",
"zh": "旅行／日常"
},
"desc": {
"en": "Getting around, ordering, paying, asking for help.",
"ko": "이동·주문·결제·도움 요청.",
"ja": "移動・注文・支払い・助けを求める。",
"zh": "出行、点餐、付款、求助。"
}
},
{
"id": "daily",
"icon": "🗣️",
"tint": "violet",
"name": {
"en": "Polite / Natural",
"ko": "공손·자연",
"ja": "丁寧・自然",
"zh": "礼貌／自然"
},
"desc": {
"en": "Polite requests and the natural everyday phrases people really say.",
"ko": "정중한 부탁과 현지인이 실제로 쓰는 자연스러운 말.",
"ja": "丁寧な依頼と、人が本当に使う自然な日常表現。",
"zh": "礼貌请求和人们真正说的自然日常表达。"
}
}
],
"items": [
{
"id": "pt-b-01",
"level": "beginner",
"formula": "[A] + es + [B]",
"slot": {
"en": "A and B are nouns: people, things or places.",
"ko": "A·B는 명사 — 사람·사물·장소.",
"ja": "A と B は名詞（人・物・場所）。",
"zh": "A 和 B 是名词：人、物、地点。"
},
"nuance": {
"en": "The basic “A is B”. For feelings or “to be somewhere”, use estar instead.",
"ko": "기본 'A는 B이다'. 상태·위치는 estar를 써요.",
"ja": "基本の「AはBだ」。状態や場所には estar を使います。",
"zh": "基本的“A是B”。表示状态或位置要用 estar。"
},
"ex": [
{
"es": "Ana es profesora.",
"t": {
"en": "Ana is a teacher.",
"ko": "아나는 선생님이에요.",
"ja": "アナは先生です。",
"zh": "安娜是老师。"
}
},
{
"es": "Madrid es la capital de España.",
"t": {
"en": "Madrid is the capital of Spain.",
"ko": "마드리드는 스페인의 수도예요.",
"ja": "マドリードはスペインの首都です。",
"zh": "马德里是西班牙的首都。"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-02",
"level": "beginner",
"formula": "¿Esto es un [A]?",
"slot": {
"en": "A: a thing (un taxi, un bar, un autobús…).",
"ko": "A: 사물 (un taxi, un bar, un autobús…).",
"ja": "A：物（un taxi, un bar, un autobús…）。",
"zh": "A：东西（un taxi、un bar、un autobús…）。"
},
"nuance": {
"en": "Checking what something is: “is this a…?”.",
"ko": "무엇인지 확인: '이게 ~예요?'.",
"ja": "何かを確認：「これは〜ですか」。",
"zh": "确认是什么：“这是……吗？”"
},
"ex": [
{
"es": "¿Esto es un taxi?",
"t": {
"en": "Is this a taxi?",
"ko": "이거 택시예요?",
"ja": "これはタクシーですか？",
"zh": "这是出租车吗？"
}
},
{
"es": "¿Esto es un autobús para el centro?",
"t": {
"en": "Is this a bus to the center?",
"ko": "이게 시내 가는 버스예요?",
"ja": "これは中心街行きのバスですか？",
"zh": "这是去市中心的公交吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-03",
"level": "beginner",
"formula": "¿Dónde está [A]?",
"slot": {
"en": "A: a place, a thing or a person you are looking for.",
"ko": "A: 찾고 있는 장소·물건·사람.",
"ja": "A：探している場所・物・人。",
"zh": "A：要找的地方、东西或人。"
},
"nuance": {
"en": "The #1 travel question. está agrees with singular A — use están for plural.",
"ko": "여행 1순위 질문. 단수엔 está, 복수엔 están.",
"ja": "旅行で一番使う質問。単数は está、複数は están。",
"zh": "旅行第一问。单数用 está，复数用 están。"
},
"ex": [
{
"es": "¿Dónde está el baño?",
"t": {
"en": "Where is the restroom?",
"ko": "화장실이 어디예요?",
"ja": "トイレはどこですか？",
"zh": "洗手间在哪里？"
}
},
{
"es": "¿Dónde están las llaves?",
"t": {
"en": "Where are the keys?",
"ko": "열쇠가 어디 있어요?",
"ja": "鍵はどこですか？",
"zh": "钥匙在哪里？"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-04",
"level": "beginner",
"formula": "Tengo [A]",
"slot": {
"en": "A: what you have (a thing, a need, an age).",
"ko": "A: 가지고 있는 것(물건·필요·나이).",
"ja": "A：持っているもの（物・必要・年齢）。",
"zh": "A：你有的东西（物品、需求、年龄）。"
},
"nuance": {
"en": "tengo covers “I have”, “I am (age)” and “I am (hungry, cold…)”.",
"ko": "tengo는 '있다'·'살이다'·'배고프다'까지 다 돼요.",
"ja": "tengo は「持っている」「〜歳だ」「お腹が空いた」まで担います。",
"zh": "tengo 既能表示“有”，也能表示年龄和饿、冷。"
},
"ex": [
{
"es": "Tengo hambre.",
"t": {
"en": "I'm hungry.",
"ko": "배고파요.",
"ja": "お腹が空きました。",
"zh": "我饿了。"
}
},
{
"es": "Tengo veinte euros.",
"t": {
"en": "I have twenty euros.",
"ko": "20유로 있어요.",
"ja": "20ユーロ持っています。",
"zh": "我有二十欧元。"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-05",
"level": "beginner",
"formula": "¿Tiene [A]?",
"slot": {
"en": "A: what you want to ask for (usted).",
"ko": "A: 물어볼 것 (존댓말 usted).",
"ja": "A：尋ねたいもの（usted）。",
"zh": "A：你想问的东西（用 usted）。"
},
"nuance": {
"en": "Polite “do you have…?” — use with shopkeepers, waiters, hotel staff.",
"ko": "공손한 '있어요?' — 점원·웨이터·호텔 직원에게.",
"ja": "丁寧な「ありますか？」——店員・ウェイター・ホテルに。",
"zh": "礼貌的“有……吗？”用于店员、服务员、酒店。"
},
"ex": [
{
"es": "¿Tiene una mesa para dos?",
"t": {
"en": "Do you have a table for two?",
"ko": "두 명 자리 있으세요?",
"ja": "二人用の席はありますか？",
"zh": "有两人桌吗？"
}
},
{
"es": "¿Tiene esto en otra talla?",
"t": {
"en": "Do you have this in another size?",
"ko": "이거 다른 사이즈 있으세요?",
"ja": "これの別サイズはありますか？",
"zh": "这个有别的尺码吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-06",
"level": "beginner",
"formula": "No tengo [A]",
"slot": {
"en": "A: what you do not have.",
"ko": "A: 없는 것.",
"ja": "A：持っていないもの。",
"zh": "A：你没有的东西。"
},
"nuance": {
"en": "Put no right in front of the verb — Spanish loves this pattern.",
"ko": "동사 바로 앞에 no를 붙여요.",
"ja": "動詞のすぐ前に no を付けます。",
"zh": "no 放在动词前面即可。"
},
"ex": [
{
"es": "No tengo cambio.",
"t": {
"en": "I don't have change.",
"ko": "잔돈이 없어요.",
"ja": "小銭がありません。",
"zh": "我没有零钱。"
}
},
{
"es": "No tengo tiempo hoy.",
"t": {
"en": "I don't have time today.",
"ko": "오늘은 시간이 없어요.",
"ja": "今日は時間がありません。",
"zh": "我今天没时间。"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-07",
"level": "beginner",
"formula": "Quiero [A]",
"slot": {
"en": "A: a noun or an infinitive (querer + ...).",
"ko": "A: 명사 또는 동사원형.",
"ja": "A：名詞か動詞の原形。",
"zh": "A：名词或动词原形。"
},
"nuance": {
"en": "Direct and simple “I want”. In shops and cafés it is totally fine.",
"ko": "간단한 '원해요'. 가게·카페에서 충분히 통해요.",
"ja": "シンプルな「欲しい」。店やカフェでそのまま通じます。",
"zh": "简单直接的“我要”。在店里和咖啡馆完全可以用。"
},
"ex": [
{
"es": "Quiero un café con leche.",
"t": {
"en": "I want a coffee with milk.",
"ko": "카페 콘 레체 한 잔 주세요.",
"ja": "カフェ・コン・レチェを一つ。",
"zh": "我要一杯牛奶咖啡。"
}
},
{
"es": "Quiero ir al centro.",
"t": {
"en": "I want to go to the center.",
"ko": "시내에 가고 싶어요.",
"ja": "中心街に行きたいです。",
"zh": "我想去市中心。"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-08",
"level": "beginner",
"formula": "¿Quieres [A]?",
"slot": {
"en": "A: a noun or an infinitive (tú).",
"ko": "A: 명사 또는 동사원형 (tú).",
"ja": "A：名詞か動詞の原形（tú）。",
"zh": "A：名词或动词原形（用 tú）。"
},
"nuance": {
"en": "Asking a friend “do you want…?”. For usted say “¿Quiere…?”.",
"ko": "친구에게 '~할래?'. 존댓말은 '¿Quiere…?'.",
"ja": "友達に「〜する？」。目上には「¿Quiere…?」。",
"zh": "问朋友“你要……吗？”对长辈用 ¿Quiere…?。"
},
"ex": [
{
"es": "¿Quieres tomar algo?",
"t": {
"en": "Do you want to get a drink?",
"ko": "뭐 좀 마실래?",
"ja": "何か飲みますか？",
"zh": "你想喝点什么吗？"
}
},
{
"es": "¿Quieres venir con nosotros?",
"t": {
"en": "Do you want to come with us?",
"ko": "우리랑 같이 갈래?",
"ja": "一緒に来る？",
"zh": "你想跟我们一起来吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-09",
"level": "beginner",
"formula": "Me gusta [A]",
"slot": {
"en": "A: a singular noun or an infinitive.",
"ko": "A: 단수 명사 또는 동사원형.",
"ja": "A：単数名詞か動詞の原形。",
"zh": "A：单数名词或动词原形。"
},
"nuance": {
"en": "Literally “A pleases me”. For plural things use “Me gustan [A]”.",
"ko": "직역하면 'A가 나를 기쁘게 해요'. 복수는 Me gustan.",
"ja": "直訳は「Aが私を喜ばせる」。複数は Me gustan。",
"zh": "字面是“A让我喜欢”。复数用 Me gustan。"
},
"ex": [
{
"es": "Me gusta la paella.",
"t": {
"en": "I like paella.",
"ko": "파에야를 좋아해요.",
"ja": "パエリアが好きです。",
"zh": "我喜欢海鲜饭。"
}
},
{
"es": "Me gusta bailar.",
"t": {
"en": "I like dancing.",
"ko": "춤추는 걸 좋아해요.",
"ja": "踊るのが好きです。",
"zh": "我喜欢跳舞。"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-10",
"level": "beginner",
"formula": "No me gusta [A]",
"slot": {
"en": "A: a singular noun or an infinitive.",
"ko": "A: 단수 명사 또는 동사원형.",
"ja": "A：単数名詞か動詞の原形。",
"zh": "A：单数名词或动词原形。"
},
"nuance": {
"en": "Softer than “I hate it”. Add “nada” at the end for “not at all”.",
"ko": "'싫어요'보다 부드러워요. 끝에 nada를 붙이면 '전혀'.",
"ja": "「嫌い」よりやわらかい。最後に nada で「全然」。",
"zh": "比“讨厌”温和。句尾加 nada 表示“一点也不”。"
},
"ex": [
{
"es": "No me gusta el pescado.",
"t": {
"en": "I don't like fish.",
"ko": "생선은 안 좋아해요.",
"ja": "魚は好きではありません。",
"zh": "我不喜欢鱼。"
}
},
{
"es": "No me gusta nada el frío.",
"t": {
"en": "I don't like the cold at all.",
"ko": "추운 건 전혀 안 좋아해요.",
"ja": "寒さが全然好きではありません。",
"zh": "我一点也不喜欢冷。"
}
}
],
"tier": "sample"
},
{
"id": "pt-b-11",
"level": "beginner",
"formula": "¿Te gusta [A]?",
"slot": {
"en": "A: a singular noun or an infinitive.",
"ko": "A: 단수 명사 또는 동사원형.",
"ja": "A：単数名詞か動詞の原形。",
"zh": "A：单数名词或动词原形。"
},
"nuance": {
"en": "A safe way to start a conversation about tastes.",
"ko": "취향 이야기를 시작하기 좋은 질문.",
"ja": "好みの話を始める安全な質問。",
"zh": "用来聊喜好的安全一问。"
},
"ex": [
{
"es": "¿Te gusta el flamenco?",
"t": {
"en": "Do you like flamenco?",
"ko": "플라멩코 좋아해요?",
"ja": "フラメンコは好きですか？",
"zh": "你喜欢弗拉门戈吗？"
}
},
{
"es": "¿Te gusta cocinar?",
"t": {
"en": "Do you like cooking?",
"ko": "요리 좋아해요?",
"ja": "料理は好きですか？",
"zh": "你喜欢做饭吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-12",
"level": "beginner",
"formula": "Soy [A]",
"slot": {
"en": "A: your job, nationality, character or age.",
"ko": "A: 직업·국적·성격·나이.",
"ja": "A：職業・国籍・性格・年齢。",
"zh": "A：职业、国籍、性格或年龄。"
},
"nuance": {
"en": "Permanent things only. “I am tired / here” needs estar.",
"ko": "변하지 않는 것만. '피곤해요/여기 있어요'는 estar.",
"ja": "変わらないものだけ。「疲れた・ここにいる」は estar。",
"zh": "只用于不变的事。“累了、在这里”要用 estar。"
},
"ex": [
{
"es": "Soy estudiante.",
"t": {
"en": "I'm a student.",
"ko": "학생이에요.",
"ja": "学生です。",
"zh": "我是学生。"
}
},
{
"es": "Soy coreano.",
"t": {
"en": "I'm Korean.",
"ko": "한국 사람이에요.",
"ja": "韓国人です。",
"zh": "我是韩国人。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-13",
"level": "beginner",
"formula": "¿Eres [A]?",
"slot": {
"en": "A: job, nationality, character (tú).",
"ko": "A: 직업·국적·성격 (tú).",
"ja": "A：職業・国籍・性格（tú）。",
"zh": "A：职业、国籍、性格（用 tú）。"
},
"nuance": {
"en": "With a name or job, Spanish often drops the subject: just ask “¿Eres…?”.",
"ko": "스페인어는 주어를 자주 생략해요. 그냥 '¿Eres…?'만.",
"ja": "スペイン語は主語をよく省きます。「¿Eres…?」だけでOK。",
"zh": "西班牙语常省略主语，直接说 ¿Eres…? 就行。"
},
"ex": [
{
"es": "¿Eres de aquí?",
"t": {
"en": "Are you from here?",
"ko": "여기 사람이에요?",
"ja": "ここの出身ですか？",
"zh": "你是本地人吗？"
}
},
{
"es": "¿Eres estudiante?",
"t": {
"en": "Are you a student?",
"ko": "학생이에요?",
"ja": "学生ですか？",
"zh": "你是学生吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-14",
"level": "beginner",
"formula": "¿Cómo te llamas?",
"slot": {
"en": "No slot — a fixed question.",
"ko": "슬롯 없음 — 고정 질문.",
"ja": "スロットなしの固定フレーズ。",
"zh": "没有空格，固定问句。"
},
"nuance": {
"en": "The standard “what's your name?”. Literally “how do you call yourself?”.",
"ko": "'이름이 뭐예요?'의 표준 표현. 직역하면 '스스로를 어떻게 부르나요?'.",
"ja": "「お名前は？」の定番。直訳は「自分をどう呼びますか」。",
"zh": "标准的“你叫什么名字？”。"
},
"ex": [
{
"es": "¿Cómo te llamas? — Me llamo Ana.",
"t": {
"en": "What's your name? — I'm Ana.",
"ko": "이름이 뭐예요? — 아나예요.",
"ja": "お名前は？ — アナです。",
"zh": "你叫什么？— 我叫安娜。"
}
},
{
"es": "Hola, ¿cómo te llamas?",
"t": {
"en": "Hi, what's your name?",
"ko": "안녕, 이름이 뭐야?",
"ja": "やあ、名前は？",
"zh": "你好，你叫什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-15",
"level": "beginner",
"formula": "Me llamo [A]",
"slot": {
"en": "A: your name.",
"ko": "A: 당신의 이름.",
"ja": "A：自分の名前。",
"zh": "A：你的名字。"
},
"nuance": {
"en": "The verb here is llamarse (“to be called”). Use it for yourself and others.",
"ko": "동사는 llamarse('불리다'). 자신과 남에게 둘 다 써요.",
"ja": "動詞は llamarse（呼ばれる）。自分にも相手にも使えます。",
"zh": "动词是 llamarse（被叫做），对自己和别人都能用。"
},
"ex": [
{
"es": "Me llamo Jiho.",
"t": {
"en": "My name is Jiho.",
"ko": "제 이름은 지호예요.",
"ja": "私はジホです。",
"zh": "我叫智浩。"
}
},
{
"es": "Me llamo como mi abuelo.",
"t": {
"en": "I'm named after my grandfather.",
"ko": "할아버지 이름을 따랐어요.",
"ja": "祖父と同じ名前です。",
"zh": "我和爷爷同名。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-16",
"level": "beginner",
"formula": "¿De dónde eres?",
"slot": {
"en": "No slot — a fixed question.",
"ko": "슬롯 없음 — 고정 질문.",
"ja": "スロットなしの固定フレーズ。",
"zh": "没有空格，固定问句。"
},
"nuance": {
"en": "Asking where someone comes from. Answer with “Soy de…” + place.",
"ko": "'어디 출신?' 질문. 'Soy de…' + 장소로 답해요.",
"ja": "出身を尋ねる質問。「Soy de…」＋場所で答えます。",
"zh": "问对方是哪里人。用 Soy de… + 地点来回答。"
},
"ex": [
{
"es": "¿De dónde eres?",
"t": {
"en": "Where are you from?",
"ko": "어디 사람이에요?",
"ja": "出身はどこですか？",
"zh": "你是哪里人？"
}
},
{
"es": "¿De dónde eres, de México o de España?",
"t": {
"en": "Where are you from, Mexico or Spain?",
"ko": "어디 출신이에요, 멕시코예요 스페인이에요?",
"ja": "出身はどこ、メキシコそれともスペイン？",
"zh": "你是哪里人，墨西哥还是西班牙？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-17",
"level": "beginner",
"formula": "Soy de [A]",
"slot": {
"en": "A: a country or city.",
"ko": "A: 나라 또는 도시.",
"ja": "A：国か都市。",
"zh": "A：国家或城市。"
},
"nuance": {
"en": "The plain answer to “¿De dónde eres?”.",
"ko": "'어디 출신?'에 대한 기본 답.",
"ja": "「¿De dónde eres?」への基本の答え。",
"zh": "对 ¿De dónde eres? 的基本回答。"
},
"ex": [
{
"es": "Soy de Busan.",
"t": {
"en": "I'm from Busan.",
"ko": "부산 출신이에요.",
"ja": "釜山出身です。",
"zh": "我来自釜山。"
}
},
{
"es": "Soy de Corea del Sur.",
"t": {
"en": "I'm from South Korea.",
"ko": "한국에서 왔어요.",
"ja": "韓国から来ました。",
"zh": "我来自韩国。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-18",
"level": "beginner",
"formula": "¿Cuánto [A]?",
"slot": {
"en": "A: a verb in the present tense.",
"ko": "A: 현재 시제 동사.",
"ja": "A：現在形の動詞。",
"zh": "A：现在时动词。"
},
"nuance": {
"en": "For price say “¿Cuánto cuesta?”; for quantity “¿Cuánto es…?”.",
"ko": "가격은 ¿Cuánto cuesta?, 수량은 ¿Cuánto es…?.",
"ja": "値段は ¿Cuánto cuesta?、数量は ¿Cuánto es…?。",
"zh": "问价格用 ¿Cuánto cuesta?，问数量用 ¿Cuánto es…?。"
},
"ex": [
{
"es": "¿Cuánto cuesta el billete?",
"t": {
"en": "How much is the ticket?",
"ko": "표가 얼마예요?",
"ja": "切符はいくらですか？",
"zh": "票多少钱？"
}
},
{
"es": "¿Cuánto tarda el tren?",
"t": {
"en": "How long does the train take?",
"ko": "기차가 얼마나 걸려요?",
"ja": "電車でどれくらいかかりますか？",
"zh": "火车要多久？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-19",
"level": "beginner",
"formula": "Hay [A]",
"slot": {
"en": "A: a noun (thing or place).",
"ko": "A: 명사(사물·장소).",
"ja": "A：名詞（物・場所）。",
"zh": "A：名词（东西或地方）。"
},
"nuance": {
"en": "hay = “there is / there are”. It never changes for plural.",
"ko": "hay는 '있다' — 복수에도 변하지 않아요.",
"ja": "hay は「ある／いる」。複数でも変わりません。",
"zh": "hay 表示“有”，复数也不变。"
},
"ex": [
{
"es": "Hay un banco aquí.",
"t": {
"en": "There is a bank here.",
"ko": "여기 은행이 있어요.",
"ja": "ここに銀行があります。",
"zh": "这里有一家银行。"
}
},
{
"es": "Hay mucha gente hoy.",
"t": {
"en": "There are a lot of people today.",
"ko": "오늘 사람이 많아요.",
"ja": "今日は人が多いです。",
"zh": "今天人很多。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-20",
"level": "beginner",
"formula": "No hay [A]",
"slot": {
"en": "A: a noun.",
"ko": "A: 명사.",
"ja": "A：名詞。",
"zh": "A：名词。"
},
"nuance": {
"en": "The classic “sorry, we don't have any”.",
"ko": "단골 표현 '죄송하지만 없어요'.",
"ja": "お決まりの「すみません、ありません」。",
"zh": "经典的“抱歉，没有”。"
},
"ex": [
{
"es": "No hay habitaciones libres.",
"t": {
"en": "There are no rooms available.",
"ko": "빈 방이 없어요.",
"ja": "空いている部屋はありません。",
"zh": "没有空房了。"
}
},
{
"es": "No hay pan hasta mañana.",
"t": {
"en": "There is no bread until tomorrow.",
"ko": "내일까지 빵이 없어요.",
"ja": "明日までパンがありません。",
"zh": "明天之前都没有面包。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-21",
"level": "beginner",
"formula": "Hay que [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "An impersonal “you have to… / one has to…”.",
"ko": "일반적 '~해야 해요' (누구나).",
"ja": "一般的な「〜しなければならない」。",
"zh": "泛指的“必须……”。"
},
"ex": [
{
"es": "Hay que reservar la mesa.",
"t": {
"en": "You have to book the table.",
"ko": "테이블은 예약해야 해요.",
"ja": "テーブルは予約が必要です。",
"zh": "桌子得预订。"
}
},
{
"es": "Hay que pagar aquí.",
"t": {
"en": "You have to pay here.",
"ko": "여기서 계산해야 해요.",
"ja": "ここで支払わなければなりません。",
"zh": "得在这里付款。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-22",
"level": "beginner",
"formula": "Voy a [A]",
"slot": {
"en": "A: a place, or a verb in the infinitive.",
"ko": "A: 장소 또는 동사원형.",
"ja": "A：場所か動詞の原形。",
"zh": "A：地点或动词原形。"
},
"nuance": {
"en": "Two jobs in one: “I'm going to (place)” and “I'm going to (do)”.",
"ko": "두 가지 뜻: '장소에 가요'와 '~할 거예요'.",
"ja": "二役：場所へ行く／〜するつもり。",
"zh": "两用：去某地；打算做某事。"
},
"ex": [
{
"es": "Voy a la playa.",
"t": {
"en": "I'm going to the beach.",
"ko": "해변에 가요.",
"ja": "ビーチに行きます。",
"zh": "我去海滩。"
}
},
{
"es": "Voy a buscar un taxi.",
"t": {
"en": "I'm going to look for a taxi.",
"ko": "택시를 찾을 거예요.",
"ja": "タクシーを探します。",
"zh": "我去找辆出租车。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-23",
"level": "beginner",
"formula": "Vamos a [A]",
"slot": {
"en": "A: a place or an infinitive.",
"ko": "A: 장소 또는 동사원형.",
"ja": "A：場所か動詞の原形。",
"zh": "A：地点或动词原形。"
},
"nuance": {
"en": "An invitation with vamos: “let's go / let's …”.",
"ko": "vamos로 권유: '~가요/~하자'.",
"ja": "vamos で誘う：「行こう／〜しよう」。",
"zh": "用 vamos 发出邀请：“我们去吧／一起……吧”。"
},
"ex": [
{
"es": "Vamos a tomar algo.",
"t": {
"en": "Let's get a drink.",
"ko": "뭐 좀 마시러 가요.",
"ja": "何か飲みに行きましょう。",
"zh": "我们去喝一杯吧。"
}
},
{
"es": "Vamos a la plaza.",
"t": {
"en": "Let's go to the square.",
"ko": "광장에 가요.",
"ja": "広場に行きましょう。",
"zh": "我们去广场吧。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-24",
"level": "beginner",
"formula": "¿Adónde vas?",
"slot": {
"en": "No slot — a fixed question.",
"ko": "슬롯 없음 — 고정 질문.",
"ja": "スロットなしの固定フレーズ。",
"zh": "没有空格，固定问句。"
},
"nuance": {
"en": "“Where are you going?” — adónde is for movement; dónde is for location.",
"ko": "'어디에 가요?' — 이동은 adónde, 위치는 dónde.",
"ja": "「どこへ行くの？」——移動は adónde、場所は dónde。",
"zh": "“你去哪儿？”移动用 adónde，位置用 dónde。"
},
"ex": [
{
"es": "¿Adónde vas ahora?",
"t": {
"en": "Where are you going now?",
"ko": "지금 어디 가요?",
"ja": "今どこへ行くの？",
"zh": "你现在去哪儿？"
}
},
{
"es": "¿Adónde vas de vacaciones?",
"t": {
"en": "Where are you going on holiday?",
"ko": "휴가 어디 가요?",
"ja": "休みはどこへ行きますか？",
"zh": "假期你去哪儿？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-25",
"level": "beginner",
"formula": "Puedo [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "Saying what you can do.",
"ko": "할 수 있는 것을 말해요.",
"ja": "できることを言います。",
"zh": "说明你能做什么。"
},
"ex": [
{
"es": "Puedo hablar un poco de español.",
"t": {
"en": "I can speak a little Spanish.",
"ko": "스페인어 조금 할 수 있어요.",
"ja": "スペイン語を少し話せます。",
"zh": "我会说一点西班牙语。"
}
},
{
"es": "Puedo ir mañana.",
"t": {
"en": "I can go tomorrow.",
"ko": "내일 갈 수 있어요.",
"ja": "明日行けます。",
"zh": "我明天能去。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-26",
"level": "beginner",
"formula": "¿Me puedes [A]?",
"slot": {
"en": "A: an infinitive (tú).",
"ko": "A: 동사원형 (tú).",
"ja": "A：動詞の原形（tú）。",
"zh": "A：动词原形（tú）。"
},
"nuance": {
"en": "Asking a friend for help: “can you … for me?”.",
"ko": "친구에게 부탁: '~해 줄래?'.",
"ja": "友達に頼む：「〜してくれる？」。",
"zh": "请朋友帮忙：“你能帮我……吗？”"
},
"ex": [
{
"es": "¿Me puedes ayudar un momento?",
"t": {
"en": "Can you help me for a moment?",
"ko": "잠깐 도와줄 수 있어?",
"ja": "少し手伝ってくれる？",
"zh": "你能帮我一下吗？"
}
},
{
"es": "¿Me puedes decir la hora?",
"t": {
"en": "Can you tell me the time?",
"ko": "몇 시인지 알려 줄래?",
"ja": "何時か教えてくれる？",
"zh": "你能告诉我几点吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-27",
"level": "beginner",
"formula": "No puedo [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "Saying you cannot do something. Add “ahora / hoy” for now or today.",
"ko": "못 한다고 말할 때. '지금/오늘'을 붙이면 좋아요.",
"ja": "できないことを伝えます。今・今日を付け足すと自然。",
"zh": "说明不能做某事。可加 ahora/hoy。"
},
"ex": [
{
"es": "No puedo comer marisco.",
"t": {
"en": "I can't eat seafood.",
"ko": "해산물은 못 먹어요.",
"ja": "シーフードは食べられません。",
"zh": "我不能吃海鲜。"
}
},
{
"es": "No puedo ir esta noche.",
"t": {
"en": "I can't go tonight.",
"ko": "오늘 밤에는 못 가요.",
"ja": "今夜は行けません。",
"zh": "今晚我去不了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-28",
"level": "beginner",
"formula": "Necesito [A]",
"slot": {
"en": "A: a noun or an infinitive.",
"ko": "A: 명사 또는 동사원형.",
"ja": "A：名詞か動詞の原形。",
"zh": "A：名词或动词原形。"
},
"nuance": {
"en": "State the need first — Spanish speakers often drop the subject.",
"ko": "필요한 것을 먼저 말해요. 주어는 자주 생략.",
"ja": "必要なものを先に。主語はよく省かれます。",
"zh": "先说需求，西班牙语常省略主语。"
},
"ex": [
{
"es": "Necesito un médico.",
"t": {
"en": "I need a doctor.",
"ko": "의사가 필요해요.",
"ja": "医者が必要です。",
"zh": "我需要医生。"
}
},
{
"es": "Necesito cambiar dinero.",
"t": {
"en": "I need to change money.",
"ko": "환전해야 해요.",
"ja": "両替する必要があります。",
"zh": "我需要换钱。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-29",
"level": "beginner",
"formula": "¿Necesitas [A]?",
"slot": {
"en": "A: a noun or an infinitive.",
"ko": "A: 명사 또는 동사원형.",
"ja": "A：名詞か動詞の原形。",
"zh": "A：名词或动词原形。"
},
"nuance": {
"en": "Offering help by asking if someone needs something.",
"ko": "누군가에게 도움이 필요한지 묻기.",
"ja": "誰かが必要としているか尋ねる。",
"zh": "问对方是否需要什么。"
},
"ex": [
{
"es": "¿Necesitas ayuda?",
"t": {
"en": "Do you need help?",
"ko": "도움 필요해요?",
"ja": "手伝いましょうか？",
"zh": "你需要帮助吗？"
}
},
{
"es": "¿Necesitas una bolsa?",
"t": {
"en": "Do you need a bag?",
"ko": "봉투 필요해요?",
"ja": "袋がいりますか？",
"zh": "你要袋子吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-30",
"level": "beginner",
"formula": "Tengo que [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“I have to …” — a personal obligation.",
"ko": "'~해야 해요' — 개인적 의무.",
"ja": "「〜しなければならない」——個人的な義務。",
"zh": "“我必须……”——个人义务。"
},
"ex": [
{
"es": "Tengo que pagar la cuenta.",
"t": {
"en": "I have to pay the bill.",
"ko": "계산서를 내야 해요.",
"ja": "お会計を払わなければ。",
"zh": "我得付账。"
}
},
{
"es": "Tengo que coger un taxi.",
"t": {
"en": "I have to take a taxi.",
"ko": "택시를 타야 해요.",
"ja": "タクシーに乗らなければ。",
"zh": "我得坐出租车。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-31",
"level": "beginner",
"formula": "¿Qué es [A]?",
"slot": {
"en": "A: a thing, concept or word.",
"ko": "A: 사물·개념·단어.",
"ja": "A：物・概念・言葉。",
"zh": "A：事物、概念或单词。"
},
"nuance": {
"en": "Asking for a definition.",
"ko": "정의를 물을 때.",
"ja": "定義を尋ねる。",
"zh": "询问定义。"
},
"ex": [
{
"es": "¿Qué es esto?",
"t": {
"en": "What is this?",
"ko": "이게 뭐예요?",
"ja": "これは何ですか？",
"zh": "这是什么？"
}
},
{
"es": "¿Qué es una tapa?",
"t": {
"en": "What is a tapa?",
"ko": "타파스가 뭐예요?",
"ja": "タパスとは何ですか？",
"zh": "塔帕斯是什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-32",
"level": "beginner",
"formula": "¿Quién es [A]?",
"slot": {
"en": "A: a person (or thing, in a fun sense).",
"ko": "A: 사람.",
"ja": "A：人。",
"zh": "A：人。"
},
"nuance": {
"en": "Asking who someone is.",
"ko": "누구인지 물을 때.",
"ja": "誰かを尋ねる。",
"zh": "问某人是谁。"
},
"ex": [
{
"es": "¿Quién es esa chica?",
"t": {
"en": "Who is that girl?",
"ko": "저 여자애가 누구예요?",
"ja": "あの女の子は誰ですか？",
"zh": "那个女孩是谁？"
}
},
{
"es": "¿Quién es el profesor?",
"t": {
"en": "Who is the teacher?",
"ko": "선생님이 누구세요?",
"ja": "先生は誰ですか？",
"zh": "老师是谁？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-33",
"level": "beginner",
"formula": "¿Cómo se dice [A]?",
"slot": {
"en": "A: a word or phrase (in your language).",
"ko": "A: 단어·문장(모국어).",
"ja": "A：単語・フレーズ（母語）。",
"zh": "A：单词或短语（用你的语言）。"
},
"nuance": {
"en": "The phrase that turns any conversation into a lesson.",
"ko": "어떤 대화도 수업으로 바꾸는 질문.",
"ja": "どんな会話もレッスンに変える一言。",
"zh": "一句话把任何对话变成课堂。"
},
"ex": [
{
"es": "¿Cómo se dice “gracias” en español?",
"t": {
"en": "How do you say “thank you” in Spanish?",
"ko": "‘고마워’는 스페인어로 뭐예요?",
"ja": "「ありがとう」はスペイン語で何と言いますか？",
"zh": "“谢谢”用西班牙语怎么说？"
}
},
{
"es": "¿Cómo se dice esto en español?",
"t": {
"en": "How do you say this in Spanish?",
"ko": "이거 스페인어로 뭐예요?",
"ja": "これはスペイン語で何ですか？",
"zh": "这个用西班牙语怎么说？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-34",
"level": "beginner",
"formula": "Se dice [A]",
"slot": {
"en": "A: the word or phrase in Spanish.",
"ko": "A: 스페인어 단어·문장.",
"ja": "A：スペイン語の単語・フレーズ。",
"zh": "A：西班牙语的词或短语。"
},
"nuance": {
"en": "The answer to “¿Cómo se dice…?”.",
"ko": "'¿Cómo se dice…?'의 답.",
"ja": "「¿Cómo se dice…?」への答え。",
"zh": "对 ¿Cómo se dice…? 的回答。"
},
"ex": [
{
"es": "Se dice “buenos días”.",
"t": {
"en": "You say “buenos días”.",
"ko": "'부에노스 디아스'라고 해요.",
"ja": "「buenos días」と言います。",
"zh": "说 “buenos días”。"
}
},
{
"es": "En México se dice “jugo”.",
"t": {
"en": "In Mexico they say “jugo”.",
"ko": "멕시코에서는 '후고'라고 해요.",
"ja": "メキシコでは「jugo」と言います。",
"zh": "在墨西哥说 “jugo”。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-35",
"level": "beginner",
"formula": "¿Qué significa [A]?",
"slot": {
"en": "A: a word or phrase you heard.",
"ko": "A: 들은 단어·문장.",
"ja": "A：聞いた単語・フレーズ。",
"zh": "A：你听到的词或短语。"
},
"nuance": {
"en": "Ask what a word means.",
"ko": "단어 뜻을 물을 때.",
"ja": "言葉の意味を尋ねる。",
"zh": "问词是什么意思。"
},
"ex": [
{
"es": "¿Qué significa “vale”?",
"t": {
"en": "What does “vale” mean?",
"ko": "'vale'가 무슨 뜻이에요?",
"ja": "「vale」はどういう意味ですか？",
"zh": "“vale” 是什么意思？"
}
},
{
"es": "¿Qué significa esta palabra?",
"t": {
"en": "What does this word mean?",
"ko": "이 단어가 무슨 뜻이에요?",
"ja": "この単語はどういう意味ですか？",
"zh": "这个词是什么意思？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-36",
"level": "beginner",
"formula": "Significa [A]",
"slot": {
"en": "A: the meaning.",
"ko": "A: 뜻.",
"ja": "A：意味。",
"zh": "A：意思。"
},
"nuance": {
"en": "The answer: “it means …”.",
"ko": "'~라는 뜻이에요'라는 답.",
"ja": "「〜という意味です」という答え。",
"zh": "意思是……"
},
"ex": [
{
"es": "Significa “vamos”.",
"t": {
"en": "It means “let's go”.",
"ko": "'가자'는 뜻이에요.",
"ja": "「行こう」という意味です。",
"zh": "意思是“我们走吧”。"
}
},
{
"es": "Significa lo mismo que “bien”.",
"t": {
"en": "It means the same as “bien”.",
"ko": "'bién'과 같은 뜻이에요.",
"ja": "「bien」と同じ意味です。",
"zh": "和 bien 意思一样。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-37",
"level": "beginner",
"formula": "Hablo [A]",
"slot": {
"en": "A: a language (un poco de…).",
"ko": "A: 언어 (un poco de…).",
"ja": "A：言語（un poco de…）。",
"zh": "A：语言（可加 un poco de…）。"
},
"nuance": {
"en": "hablar + language. Add “un poco” to be modest.",
"ko": "hablar + 언어. 겸손하게 'un poco'를 붙여요.",
"ja": "hablar ＋言語。控えめに un poco を。",
"zh": "hablar 加语言。可以加 un poco 表示“一点”。"
},
"ex": [
{
"es": "Hablo inglés y coreano.",
"t": {
"en": "I speak English and Korean.",
"ko": "영어와 한국어를 해요.",
"ja": "英語と韓国語を話します。",
"zh": "我会说英语和韩语。"
}
},
{
"es": "Hablo un poco de español.",
"t": {
"en": "I speak a little Spanish.",
"ko": "스페인어를 조금 해요.",
"ja": "スペイン語を少し話します。",
"zh": "我会说一点西班牙语。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-38",
"level": "beginner",
"formula": "¿Hablas [A]?",
"slot": {
"en": "A: a language (tú).",
"ko": "A: 언어 (tú).",
"ja": "A：言語（tú）。",
"zh": "A：语言（用 tú）。"
},
"nuance": {
"en": "Check the other person's language with tú; for usted use “¿Habla…?”.",
"ko": "상대 언어 묻기. 존댓말은 ¿Habla…?.",
"ja": "相手の言語を確認。目上には ¿Habla…?。",
"zh": "问对方说什么语言。对长辈用 ¿Habla…?。"
},
"ex": [
{
"es": "¿Hablas inglés?",
"t": {
"en": "Do you speak English?",
"ko": "영어 하세요?",
"ja": "英語を話せますか？",
"zh": "你会说英语吗？"
}
},
{
"es": "¿Hablas español o inglés?",
"t": {
"en": "Do you speak Spanish or English?",
"ko": "스페인어예요 영어예요?",
"ja": "スペイン語か英語、話せますか？",
"zh": "你会说西班牙语还是英语？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-39",
"level": "beginner",
"formula": "No hablo bien [A]",
"slot": {
"en": "A: a language.",
"ko": "A: 언어.",
"ja": "A：言語。",
"zh": "A：语言。"
},
"nuance": {
"en": "A polite warm-up before asking for help.",
"ko": "도움을 청하기 전에 부드럽게 깔아 두는 말.",
"ja": "助けを求める前のやわらかい前置き。",
"zh": "求助前的委婉铺垫。"
},
"ex": [
{
"es": "No hablo bien español.",
"t": {
"en": "I don't speak Spanish well.",
"ko": "스페인어를 잘 못해요.",
"ja": "スペイン語はあまり上手ではありません。",
"zh": "我西班牙语说得不好。"
}
},
{
"es": "No hablo bien inglés, ¿me ayuda?",
"t": {
"en": "I don't speak English well, can you help me?",
"ko": "영어를 잘 못해요, 도와주실 수 있어요?",
"ja": "英語があまり話せないのですが、手伝っていただけますか？",
"zh": "我英语说得不好，您能帮我吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-40",
"level": "beginner",
"formula": "Entiendo [A]",
"slot": {
"en": "A: what you understand.",
"ko": "A: 이해하는 것.",
"ja": "A：理解した内容。",
"zh": "A：你懂的内容。"
},
"nuance": {
"en": "Show progress; add “un poco” or “perfectamente”.",
"ko": "진도를 보여 주세요. 'un poco' 또는 'perfectamente'를 붙여요.",
"ja": "進歩を示します。un poco や perfectamente を付けます。",
"zh": "体现进步。可加 un poco 或 perfectamente。"
},
"ex": [
{
"es": "Entiendo el menú.",
"t": {
"en": "I understand the menu.",
"ko": "메뉴는 이해해요.",
"ja": "メニューはわかります。",
"zh": "菜单我看得懂。"
}
},
{
"es": "Entiendo un poco de español.",
"t": {
"en": "I understand a little Spanish.",
"ko": "스페인어를 조금 알아들어요.",
"ja": "スペイン語を少し理解できます。",
"zh": "我能听懂一点西班牙语。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-41",
"level": "beginner",
"formula": "No entiendo",
"slot": {
"en": "No slot — but add “nada” for “at all”.",
"ko": "슬롯 없음 — 'nada'를 붙이면 '전혀'.",
"ja": "スロットなし——nada で「全然」。",
"zh": "没有空格，可加 nada 表示“完全不懂”。"
},
"nuance": {
"en": "Say it with a smile and a question mark in your voice.",
"ko": "미소와 올라가는 억양을 붙여요.",
"ja": "笑顔と上げ調子で。",
"zh": "带着微笑和升调说。"
},
"ex": [
{
"es": "No entiendo.",
"t": {
"en": "I don't understand.",
"ko": "못 알아듣겠어요.",
"ja": "わかりません。",
"zh": "我不懂。"
}
},
{
"es": "No entiendo nada.",
"t": {
"en": "I don't understand at all.",
"ko": "하나도 못 알아듣겠어요.",
"ja": "全然わかりません。",
"zh": "我完全不懂。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-42",
"level": "beginner",
"formula": "¿Puede repetir?",
"slot": {
"en": "No slot — polite usted form.",
"ko": "슬롯 없음 — 공손한 usted.",
"ja": "スロットなし——丁寧な usted。",
"zh": "没有空格，用 usted 的礼貌说法。"
},
"nuance": {
"en": "Ask for a repeat politely.",
"ko": "정중하게 다시 말해 달라고 할 때.",
"ja": "丁寧に繰り返しを頼む。",
"zh": "礼貌地请对方重复。"
},
"ex": [
{
"es": "¿Puede repetir, por favor?",
"t": {
"en": "Can you repeat that, please?",
"ko": "다시 한 번 말씀해 주시겠어요?",
"ja": "もう一度言っていただけますか？",
"zh": "您能再说一遍吗？"
}
},
{
"es": "Perdón, ¿puede repetir más despacio?",
"t": {
"en": "Sorry, can you repeat more slowly?",
"ko": "죄송한데 조금 천천히 다시 말해 주시겠어요?",
"ja": "すみません、もっとゆっくり言っていただけますか？",
"zh": "抱歉，您能慢点再说一遍吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-43",
"level": "beginner",
"formula": "Más despacio, por favor",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "The travel phrase you will use most on day one.",
"ko": "첫날 가장 많이 쓸 여행 표현.",
"ja": "初日に一番使う旅行フレーズ。",
"zh": "第一天最常说的旅行短语。"
},
"ex": [
{
"es": "Más despacio, por favor.",
"t": {
"en": "More slowly, please.",
"ko": "좀 천천히 말해 주세요.",
"ja": "もっとゆっくりお願いします。",
"zh": "请说慢一点。"
}
},
{
"es": "¿Me lo puede decir más despacio?",
"t": {
"en": "Can you say it more slowly?",
"ko": "천천히 말해 주시겠어요?",
"ja": "もっとゆっくり言っていただけますか？",
"zh": "您能慢点说吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-44",
"level": "beginner",
"formula": "¿Cómo estás?",
"slot": {
"en": "No slot — tú form.",
"ko": "슬롯 없음 — tú.",
"ja": "スロットなし——tú。",
"zh": "没有空格，用 tú。"
},
"nuance": {
"en": "Casual “how are you?”. For usted: “¿Cómo está?”.",
"ko": "반말·캐주얼 '잘 지내?'. 존댓말은 ¿Cómo está?.",
"ja": "カジュアルな「元気？」。目上には ¿Cómo está?。",
"zh": "随意的“你好吗？”对长辈用 ¿Cómo está?。"
},
"ex": [
{
"es": "¿Cómo estás?",
"t": {
"en": "How are you?",
"ko": "잘 지내?",
"ja": "元気？",
"zh": "你好吗？"
}
},
{
"es": "¡Cuánto tiempo! ¿Cómo estás?",
"t": {
"en": "Long time no see! How are you?",
"ko": "오랜만이야! 잘 지내?",
"ja": "久しぶり！元気？",
"zh": "好久不见！你好吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-45",
"level": "beginner",
"formula": "Estoy [A]",
"slot": {
"en": "A: an adjective (bien, mal, cansado, cansada).",
"ko": "A: 형용사 (bien, mal, cansado/a).",
"ja": "A：形容詞（bien, mal, cansado/a）。",
"zh": "A：形容词（bien, mal, cansado/a）。"
},
"nuance": {
"en": "Estar for temporary states. Men say cansado, women cansada.",
"ko": "일시적 상태엔 estar. 남성은 cansado, 여성은 cansada.",
"ja": "一時的な状態は estar。男性は cansado、女性は cansada。",
"zh": "暂时状态用 estar。男性说 cansado，女性说 cansada。"
},
"ex": [
{
"es": "Estoy muy bien, gracias.",
"t": {
"en": "I'm very well, thanks.",
"ko": "아주 잘 지내요, 고마워요.",
"ja": "とても元気です、ありがとう。",
"zh": "我很好，谢谢。"
}
},
{
"es": "Estoy un poco cansado.",
"t": {
"en": "I'm a bit tired.",
"ko": "좀 피곤해요.",
"ja": "少し疲れています。",
"zh": "我有点累。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-46",
"level": "beginner",
"formula": "Está muy [A]",
"slot": {
"en": "A: cerca, lejos, bien, mal.",
"ko": "A: cerca, lejos, bien, mal.",
"ja": "A：cerca, lejos, bien, mal。",
"zh": "A：cerca、lejos、bien、mal。"
},
"nuance": {
"en": "Stressing a location or state with muy.",
"ko": "muy로 위치·상태를 강조.",
"ja": "muy で場所や状態を強調。",
"zh": "用 muy 强调位置或状态。"
},
"ex": [
{
"es": "Está muy cerca.",
"t": {
"en": "It's very close.",
"ko": "아주 가까워요.",
"ja": "とても近いです。",
"zh": "非常近。"
}
},
{
"es": "El hotel está muy lejos.",
"t": {
"en": "The hotel is very far.",
"ko": "호텔은 아주 멀어요.",
"ja": "ホテルはとても遠いです。",
"zh": "酒店很远。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-47",
"level": "beginner",
"formula": "¿Es [A]?",
"slot": {
"en": "A: an adjective or noun you are checking.",
"ko": "A: 확인할 형용사·명사.",
"ja": "A：確認したい形容詞か名詞。",
"zh": "A：要确认的形容词或名词。"
},
"nuance": {
"en": "Quick yes/no check about a thing: “is it…?”.",
"ko": "사물에 대한 빠른 예/아니오 확인.",
"ja": "物についての素早い確認。",
"zh": "对事物的快速确认。"
},
"ex": [
{
"es": "¿Es picante?",
"t": {
"en": "Is it spicy?",
"ko": "매워요?",
"ja": "辛いですか？",
"zh": "辣吗？"
}
},
{
"es": "¿Es esto?",
"t": {
"en": "Is this it?",
"ko": "이거예요?",
"ja": "これですか？",
"zh": "是这个吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-48",
"level": "beginner",
"formula": "¿Está [A]?",
"slot": {
"en": "A: an adjective or place word.",
"ko": "A: 형용사·위치 표현.",
"ja": "A：形容詞か場所の言葉。",
"zh": "A：形容词或位置词。"
},
"nuance": {
"en": "Check a state or location: “is it…? / is he…?”.",
"ko": "상태·위치 확인: '~해요? / ~에 있어요?'.",
"ja": "状態・場所の確認。",
"zh": "确认状态或位置。"
},
"ex": [
{
"es": "¿Está abierto hoy?",
"t": {
"en": "Is it open today?",
"ko": "오늘 열어요?",
"ja": "今日は開いていますか？",
"zh": "今天开门吗？"
}
},
{
"es": "¿Está lejos de aquí?",
"t": {
"en": "Is it far from here?",
"ko": "여기서 멀어요?",
"ja": "ここから遠いですか？",
"zh": "离这儿远吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-49",
"level": "beginner",
"formula": "Eso es [A]",
"slot": {
"en": "A: an adjective or a noun.",
"ko": "A: 형용사·명사.",
"ja": "A：形容詞か名詞。",
"zh": "A：形容词或名词。"
},
"nuance": {
"en": "Point at what someone said or showed you.",
"ko": "상대가 말하거나 보여 준 것을 가리킬 때.",
"ja": "相手が言った・見せたものを指して。",
"zh": "指着对方说的或展示的东西。"
},
"ex": [
{
"es": "Eso es verdad.",
"t": {
"en": "That's true.",
"ko": "그거 사실이에요.",
"ja": "それは本当です。",
"zh": "那是真的。"
}
},
{
"es": "Eso es lo que quiero.",
"t": {
"en": "That's what I want.",
"ko": "그게 제가 원하는 거예요.",
"ja": "それが欲しいものです。",
"zh": "那就是我想要的。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-50",
"level": "beginner",
"formula": "Esto es [A]",
"slot": {
"en": "A: what you are holding or showing.",
"ko": "A: 들고 있거나 보여 주는 것.",
"ja": "A：手に持っている・見せているもの。",
"zh": "A：你拿着或展示的东西。"
},
"nuance": {
"en": "Use esto for things near you, eso for things near the listener.",
"ko": "내 가까이엔 esto, 상대 가까이엔 eso.",
"ja": "自分の近くは esto、相手の近くは eso。",
"zh": "离自己近用 esto，离对方近用 eso。"
},
"ex": [
{
"es": "Esto es para ti.",
"t": {
"en": "This is for you.",
"ko": "이건 너한테 주는 거야.",
"ja": "これは君にあげるものだよ。",
"zh": "这是给你的。"
}
},
{
"es": "Esto es muy rico.",
"t": {
"en": "This is very tasty.",
"ko": "이거 정말 맛있어요.",
"ja": "これはとてもおいしいです。",
"zh": "这个很好吃。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-51",
"level": "beginner",
"formula": "Es muy [A]",
"slot": {
"en": "A: an adjective.",
"ko": "A: 형용사.",
"ja": "A：形容詞。",
"zh": "A：形容词。"
},
"nuance": {
"en": "Stress what something is a lot of: muy = very.",
"ko": "정도가 크다고 강조: muy = 매우.",
"ja": "程度を強める：muy = とても。",
"zh": "强调程度：muy = 非常。"
},
"ex": [
{
"es": "Es muy rico.",
"t": {
"en": "It's very tasty.",
"ko": "정말 맛있어요.",
"ja": "とてもおいしいです。",
"zh": "非常好吃。"
}
},
{
"es": "Es muy fácil.",
"t": {
"en": "It's very easy.",
"ko": "정말 쉬워요.",
"ja": "とても簡単です。",
"zh": "很简单。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-52",
"level": "beginner",
"formula": "Es un poco [A]",
"slot": {
"en": "A: an adjective.",
"ko": "A: 형용사.",
"ja": "A：形容詞。",
"zh": "A：形容词。"
},
"nuance": {
"en": "Soften a complaint: “a bit…”.",
"ko": "불평을 부드럽게: '조금 ~해요'.",
"ja": "文句をやわらかく：「少し〜」。",
"zh": "把抱怨说软：“有点……”。"
},
"ex": [
{
"es": "Es un poco caro.",
"t": {
"en": "It's a bit expensive.",
"ko": "조금 비싸요.",
"ja": "少し高いです。",
"zh": "有点贵。"
}
},
{
"es": "Es un poco tarde.",
"t": {
"en": "It's a bit late.",
"ko": "조금 늦었어요.",
"ja": "少し遅いです。",
"zh": "有点晚了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-53",
"level": "beginner",
"formula": "Tengo [A] años",
"slot": {
"en": "A: a number (20, 25, 30…).",
"ko": "A: 숫자 (20, 25, 30…).",
"ja": "A：数字（20, 25, 30…）。",
"zh": "A：数字（20, 25, 30…）。"
},
"nuance": {
"en": "Age uses tener (to have), not ser: “I have 25 years”.",
"ko": "나이는 tener(가지다): '25년을 가졌다'.",
"ja": "年齢は tener（持つ）：「25年を持つ」。",
"zh": "年龄用 tener（有），不用 ser。"
},
"ex": [
{
"es": "Tengo veinticinco años.",
"t": {
"en": "I'm twenty-five.",
"ko": "스물다섯 살이에요.",
"ja": "25歳です。",
"zh": "我二十五岁。"
}
},
{
"es": "¿Cuántos años tienes?",
"t": {
"en": "How old are you?",
"ko": "몇 살이에요?",
"ja": "何歳ですか？",
"zh": "你多大了？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-54",
"level": "beginner",
"formula": "Vivo en [A]",
"slot": {
"en": "A: a city or neighbourhood.",
"ko": "A: 도시 또는 동네.",
"ja": "A：都市か地区。",
"zh": "A：城市或街区。"
},
"nuance": {
"en": "vivir = “to live”. en for places.",
"ko": "vivir = 살다. 장소엔 en.",
"ja": "vivir = 住む。場所には en。",
"zh": "vivir 表示“居住”，地点前用 en。"
},
"ex": [
{
"es": "Vivo en Valencia.",
"t": {
"en": "I live in Valencia.",
"ko": "발렌시아에 살아요.",
"ja": "バレンシアに住んでいます。",
"zh": "我住在瓦伦西亚。"
}
},
{
"es": "Vivo en el centro.",
"t": {
"en": "I live in the center.",
"ko": "시내에 살아요.",
"ja": "中心街に住んでいます。",
"zh": "我住在市中心。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-55",
"level": "beginner",
"formula": "Trabajo en [A]",
"slot": {
"en": "A: a place or a field.",
"ko": "A: 장소 또는 분야.",
"ja": "A：場所か分野。",
"zh": "A：地点或领域。"
},
"nuance": {
"en": "trabajar = “to work”. trabajo en = “I work in / at”.",
"ko": "trabajar = 일하다. trabajo en = '~에서 일해요'.",
"ja": "trabajar = 働く。trabajo en =「〜で働く」。",
"zh": "trabajar 表示“工作”。trabajo en 表示“我在……工作”。"
},
"ex": [
{
"es": "Trabajo en un hotel.",
"t": {
"en": "I work in a hotel.",
"ko": "호텔에서 일해요.",
"ja": "ホテルで働いています。",
"zh": "我在酒店工作。"
}
},
{
"es": "Trabajo en una oficina.",
"t": {
"en": "I work in an office.",
"ko": "사무실에서 일해요.",
"ja": "事務所で働いています。",
"zh": "我在办公室工作。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-56",
"level": "beginner",
"formula": "Estudio [A]",
"slot": {
"en": "A: a subject or a place.",
"ko": "A: 과목 또는 학교.",
"ja": "A：科目か学校。",
"zh": "A：科目或学校。"
},
"nuance": {
"en": "estudiar = “to study”. Add “en” before a place.",
"ko": "estudiar = 공부하다. 장소엔 en.",
"ja": "estudiar = 勉強する。場所には en。",
"zh": "estudiar 表示“学习”。地点前加 en。"
},
"ex": [
{
"es": "Estudio español.",
"t": {
"en": "I study Spanish.",
"ko": "스페인어를 공부해요.",
"ja": "スペイン語を勉強しています。",
"zh": "我学西班牙语。"
}
},
{
"es": "Estudio en la universidad.",
"t": {
"en": "I study at university.",
"ko": "대학교에서 공부해요.",
"ja": "大学で勉強しています。",
"zh": "我在大学读书。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-57",
"level": "beginner",
"formula": "¿A qué te dedicas?",
"slot": {
"en": "No slot — fixed question.",
"ko": "슬롯 없음 — 고정 질문.",
"ja": "スロットなしの固定フレーズ。",
"zh": "没有空格，固定问句。"
},
"nuance": {
"en": "Polite “what do you do?” for small talk.",
"ko": "정중한 직업 질문 — 스몰토크용.",
"ja": "丁寧な職業の質問——世間話に。",
"zh": "礼貌地问职业，适合闲聊。"
},
"ex": [
{
"es": "¿A qué te dedicas?",
"t": {
"en": "What do you do?",
"ko": "무슨 일 하세요?",
"ja": "お仕事は何ですか？",
"zh": "你是做什么工作的？"
}
},
{
"es": "¿A qué te dedicas? — Soy diseñador.",
"t": {
"en": "What do you do? — I'm a designer.",
"ko": "무슨 일 해요? — 디자이너예요.",
"ja": "お仕事は？ — デザイナーです。",
"zh": "你是做什么的？— 我是设计师。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-58",
"level": "beginner",
"formula": "Me dedico a [A]",
"slot": {
"en": "A: work, a field or an activity.",
"ko": "A: 일·분야·활동.",
"ja": "A：仕事・分野・活動。",
"zh": "A：工作、领域或活动。"
},
"nuance": {
"en": "The answer to “¿A qué te dedicas?”.",
"ko": "'¿A qué te dedicas?'의 답.",
"ja": "「¿A qué te dedicas?」への答え。",
"zh": "对 ¿A qué te dedicas? 的回答。"
},
"ex": [
{
"es": "Me dedico a la hostelería.",
"t": {
"en": "I work in hospitality.",
"ko": "외식업에 종사해요.",
"ja": "飲食業をしています。",
"zh": "我从事餐饮业。"
}
},
{
"es": "Me dedico a la informática.",
"t": {
"en": "I work in computing.",
"ko": "IT 업계에 있어요.",
"ja": "ITの仕事をしています。",
"zh": "我在 IT 行业工作。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-59",
"level": "beginner",
"formula": "¿Qué haces?",
"slot": {
"en": "No slot — tú form.",
"ko": "슬롯 없음 — tú.",
"ja": "スロットなし——tú。",
"zh": "没有空格，用 tú。"
},
"nuance": {
"en": "Can mean “what are you doing right now?” or “what do you do?”.",
"ko": "'지금 뭐 해?' 또는 '무슨 일 해?' 둘 다 돼요.",
"ja": "「今何してる？」「何してる人？」の両方。",
"zh": "可表示“你现在在做什么？”或“你平常忙什么？”。"
},
"ex": [
{
"es": "¿Qué haces este fin de semana?",
"t": {
"en": "What are you doing this weekend?",
"ko": "이번 주말에 뭐 해?",
"ja": "今週末は何をしますか？",
"zh": "这个周末你做什么？"
}
},
{
"es": "¿Qué haces aquí?",
"t": {
"en": "What are you doing here?",
"ko": "여기서 뭐 해요?",
"ja": "ここで何をしているの？",
"zh": "你在这儿做什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-60",
"level": "beginner",
"formula": "Hago [A]",
"slot": {
"en": "A: an activity, a sport or a job.",
"ko": "A: 활동·운동·일.",
"ja": "A：活動・スポーツ・仕事。",
"zh": "A：活动、运动或工作。"
},
"nuance": {
"en": "hacer = “to do / to make”.",
"ko": "hacer = 하다 / 만들다.",
"ja": "hacer = する・作る。",
"zh": "hacer 表示“做／制作”。"
},
"ex": [
{
"es": "Hago deporte por la mañana.",
"t": {
"en": "I do sports in the morning.",
"ko": "아침에 운동해요.",
"ja": "朝に運動をします。",
"zh": "我早上运动。"
}
},
{
"es": "Hago la comida en casa.",
"t": {
"en": "I cook at home.",
"ko": "집에서 음식을 만들어요.",
"ja": "家で料理を作ります。",
"zh": "我在家做饭。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-61",
"level": "beginner",
"formula": "¿Cuándo [A]?",
"slot": {
"en": "A: a verb in the present tense.",
"ko": "A: 현재 시제 동사.",
"ja": "A：現在形の動詞。",
"zh": "A：现在时动词。"
},
"nuance": {
"en": "Asking when something happens.",
"ko": "언제 일어나는지 물을 때.",
"ja": "いつ起きるかを尋ねる。",
"zh": "问某事什么时候发生。"
},
"ex": [
{
"es": "¿Cuándo abre la tienda?",
"t": {
"en": "When does the shop open?",
"ko": "가게는 언제 열어요?",
"ja": "店はいつ開きますか？",
"zh": "商店什么时候开门？"
}
},
{
"es": "¿Cuándo es la fiesta?",
"t": {
"en": "When is the party?",
"ko": "파티는 언제예요?",
"ja": "パーティーはいつですか？",
"zh": "聚会是什么时候？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-62",
"level": "beginner",
"formula": "¿Dónde [A]?",
"slot": {
"en": "A: a verb in the present tense.",
"ko": "A: 현재 시제 동사.",
"ja": "A：現在形の動詞。",
"zh": "A：现在时动词。"
},
"nuance": {
"en": "Asking where something happens.",
"ko": "어디서 일어나는지 물을 때.",
"ja": "どこで起きるかを尋ねる。",
"zh": "问某事在哪里发生。"
},
"ex": [
{
"es": "¿Dónde se paga?",
"t": {
"en": "Where do you pay?",
"ko": "어디서 계산해요?",
"ja": "どこで払いますか？",
"zh": "在哪里付款？"
}
},
{
"es": "¿Dónde puedo comprar agua?",
"t": {
"en": "Where can I buy water?",
"ko": "물은 어디서 사요?",
"ja": "水はどこで買えますか？",
"zh": "哪里能买到水？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-63",
"level": "beginner",
"formula": "¿Por qué [A]?",
"slot": {
"en": "A: a verb or a short clause.",
"ko": "A: 동사 또는 짧은 절.",
"ja": "A：動詞か短い節。",
"zh": "A：动词或短句。"
},
"nuance": {
"en": "Asking why. Answer with “porque…”.",
"ko": "이유 질문. 답은 'porque…'.",
"ja": "理由を尋ねる。答えは porque…。",
"zh": "问为什么。用 porque… 回答。"
},
"ex": [
{
"es": "¿Por qué está cerrado?",
"t": {
"en": "Why is it closed?",
"ko": "왜 닫혔어요?",
"ja": "なぜ閉まっているのですか？",
"zh": "为什么关门了？"
}
},
{
"es": "¿Por qué no venís?",
"t": {
"en": "Why aren't you coming?",
"ko": "왜 안 와요?",
"ja": "なんで来ないの？",
"zh": "你们为什么不来？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-64",
"level": "beginner",
"formula": "¿Cómo [A]?",
"slot": {
"en": "A: a verb (se dice, se va, se escribe…).",
"ko": "A: 동사 (se dice, se va, se escribe…).",
"ja": "A：動詞（se dice, se va, se escribe…）。",
"zh": "A：动词（se dice, se va, se escribe…）。"
},
"nuance": {
"en": "Asking how something is done or said.",
"ko": "어떻게 하는지·말하는지 묻기.",
"ja": "どうやるか・どう言うかを尋ねる。",
"zh": "问怎么做或怎么说。"
},
"ex": [
{
"es": "¿Cómo se va al museo?",
"t": {
"en": "How do you get to the museum?",
"ko": "박물관은 어떻게 가요?",
"ja": "博物館へはどう行きますか？",
"zh": "去博物馆怎么走？"
}
},
{
"es": "¿Cómo se pronuncia esto?",
"t": {
"en": "How is this pronounced?",
"ko": "이거 어떻게 발음해요?",
"ja": "これはどう発音しますか？",
"zh": "这个怎么发音？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-65",
"level": "beginner",
"formula": "¿Cuánto [A] cuesta?",
"slot": {
"en": "A: the item (singular).",
"ko": "A: 물건(단수).",
"ja": "A：品物（単数）。",
"zh": "A：物品（单数）。"
},
"nuance": {
"en": "Ask the price of a singular thing; use “cuestan” for plural.",
"ko": "단수 물건 가격. 복수면 cuestan.",
"ja": "単数の値段。複数なら cuestan。",
"zh": "问单件物品的价格；复数用 cuestan。"
},
"ex": [
{
"es": "¿Cuánto cuesta este libro?",
"t": {
"en": "How much is this book?",
"ko": "이 책 얼마예요?",
"ja": "この本はいくらですか？",
"zh": "这本书多少钱？"
}
},
{
"es": "¿Cuánto cuesta la entrada?",
"t": {
"en": "How much is the ticket?",
"ko": "입장권 얼마예요?",
"ja": "入場券はいくらですか？",
"zh": "门票多少钱？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-66",
"level": "beginner",
"formula": "¿Quién [A]?",
"slot": {
"en": "A: a verb (habla, va, paga…).",
"ko": "A: 동사 (habla, va, paga…).",
"ja": "A：動詞（habla, va, paga…）。",
"zh": "A：动词（habla, va, paga…）。"
},
"nuance": {
"en": "Asking who does something.",
"ko": "누가 하는지 물을 때.",
"ja": "誰がするかを尋ねる。",
"zh": "问谁在做某事。"
},
"ex": [
{
"es": "¿Quién va a pagar?",
"t": {
"en": "Who is going to pay?",
"ko": "누가 계산해요?",
"ja": "誰が払いますか？",
"zh": "谁付钱？"
}
},
{
"es": "¿Quién habla inglés aquí?",
"t": {
"en": "Who speaks English here?",
"ko": "여기 영어 하는 분 계세요?",
"ja": "ここで英語を話せる人はいますか？",
"zh": "这里谁说英语？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-67",
"level": "beginner",
"formula": "¿Cuál [A]?",
"slot": {
"en": "A: a noun (preferimos cuál for a choice).",
"ko": "A: 명사 (선택을 물을 땐 cuál).",
"ja": "A：名詞（選択には cuál）。",
"zh": "A：名词（选择时用 cuál）。"
},
"nuance": {
"en": "Choose between options: “which one?”.",
"ko": "선택지 중에 고르기: '어느 것?'.",
"ja": "選択肢から選ぶ：「どちら」。",
"zh": "在选项中选：“哪一个？”。"
},
"ex": [
{
"es": "¿Cuál prefieres?",
"t": {
"en": "Which one do you prefer?",
"ko": "어느 게 좋아요?",
"ja": "どちらがいいですか？",
"zh": "你更喜欢哪个？"
}
},
{
"es": "¿Cuál es tu nombre?",
"t": {
"en": "What is your name?",
"ko": "성함이 어떻게 되세요?",
"ja": "お名前は？",
"zh": "您的名字是？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-68",
"level": "beginner",
"formula": "[A] y [B]",
"slot": {
"en": "A and B: any two words.",
"ko": "A·B: 아무 두 단어.",
"ja": "A と B：どんな二語でも。",
"zh": "A 和 B：任意两个词。"
},
"nuance": {
"en": "y sounds like “ee”; it becomes “e” before i- or hi-.",
"ko": "y는 '이' 소리. i·hi 앞에서는 e로 바뀌어요.",
"ja": "y は「イ」の音。i・hi の前では e になります。",
"zh": "y 发“i”音；在 i 或 hi 前变成 e。"
},
"ex": [
{
"es": "Pan y agua, por favor.",
"t": {
"en": "Bread and water, please.",
"ko": "빵과 물 주세요.",
"ja": "パンと水をください。",
"zh": "请给我面包和水。"
}
},
{
"es": "España y México.",
"t": {
"en": "Spain and Mexico.",
"ko": "스페인과 멕시코.",
"ja": "スペインとメキシコ。",
"zh": "西班牙和墨西哥。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-69",
"level": "beginner",
"formula": "[A] pero [B]",
"slot": {
"en": "A and B: two contrasting clauses.",
"ko": "A·B: 대조되는 두 절.",
"ja": "A と B：対照的な二つの節。",
"zh": "A 和 B：两个对比的分句。"
},
"nuance": {
"en": "pero = “but”. Say the good news first, then pero.",
"ko": "pero = '하지만'. 좋은 소식 먼저, 그다음 pero.",
"ja": "pero =「しかし」。良い知らせの後に pero。",
"zh": "pero 表示“但是”。先说好消息再说 pero。"
},
"ex": [
{
"es": "Es bonito, pero es caro.",
"t": {
"en": "It's nice, but it's expensive.",
"ko": "예쁘지만 비싸요.",
"ja": "きれいですが高いです。",
"zh": "很漂亮，但是很贵。"
}
},
{
"es": "Quiero ir, pero no tengo tiempo.",
"t": {
"en": "I want to go, but I don't have time.",
"ko": "가고 싶지만 시간이 없어요.",
"ja": "行きたいけど時間がありません。",
"zh": "我想去，但没时间。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-70",
"level": "beginner",
"formula": "[A] porque [B]",
"slot": {
"en": "A: a result; B: the reason.",
"ko": "A: 결과, B: 이유.",
"ja": "A：結果、B：理由。",
"zh": "A：结果；B：原因。"
},
"nuance": {
"en": "porque answers “¿Por qué?”.",
"ko": "porque는 '왜?'의 답.",
"ja": "porque は「なぜ？」への答え。",
"zh": "porque 回答 ¿Por qué?。"
},
"ex": [
{
"es": "No voy porque está lloviendo.",
"t": {
"en": "I'm not going because it's raining.",
"ko": "비가 와서 안 가요.",
"ja": "雨が降っているので行きません。",
"zh": "我不去，因为在下雨。"
}
},
{
"es": "Lo compro porque me gusta.",
"t": {
"en": "I'm buying it because I like it.",
"ko": "마음에 들어서 사요.",
"ja": "気に入ったので買います。",
"zh": "我喜欢所以买。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-71",
"level": "beginner",
"formula": "Si [A], [B]",
"slot": {
"en": "A: a condition; B: the result.",
"ko": "A: 조건, B: 결과.",
"ja": "A：条件、B：結果。",
"zh": "A：条件；B：结果。"
},
"nuance": {
"en": "Real conditions: “if X, then Y”.",
"ko": "실제 조건: 'X이면 Y'.",
"ja": "現実の条件：「XならY」。",
"zh": "真实条件：“如果 X，就 Y”。"
},
"ex": [
{
"es": "Si quieres, vamos juntos.",
"t": {
"en": "If you want, let's go together.",
"ko": "원하면 같이 가요.",
"ja": "よければ一緒に行きましょう。",
"zh": "如果你愿意，我们一起去。"
}
},
{
"es": "Si no hay, da igual.",
"t": {
"en": "If there isn't any, it doesn't matter.",
"ko": "없으면 괜찮아요.",
"ja": "なければ大丈夫です。",
"zh": "如果没有也没关系。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-72",
"level": "beginner",
"formula": "Cuando [A], [B]",
"slot": {
"en": "A: a time clause; B: the result.",
"ko": "A: 시간절, B: 결과.",
"ja": "A：時の節、B：結果。",
"zh": "A：时间从句；B：结果。"
},
"nuance": {
"en": "“When X happens, Y.”",
"ko": "'X할 때 Y'.",
"ja": "「XのときY」。",
"zh": "“当 X 发生时，Y”。"
},
"ex": [
{
"es": "Cuando llego, te llamo.",
"t": {
"en": "When I arrive, I'll call you.",
"ko": "도착하면 전화할게요.",
"ja": "着いたら電話します。",
"zh": "我到了就给你打电话。"
}
},
{
"es": "Cuando estés aquí, avísame.",
"t": {
"en": "When you're here, let me know.",
"ko": "여기 오면 알려 줘.",
"ja": "ここに来たら知らせて。",
"zh": "你到了告诉我。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-73",
"level": "beginner",
"formula": "También [A]",
"slot": {
"en": "A: a verb phrase like “quiero un café”.",
"ko": "A: 동사구 (quiero un café 등).",
"ja": "A：動詞句（quiero un café など）。",
"zh": "A：动词短语。"
},
"nuance": {
"en": "también = “also / too” — agree with the other person.",
"ko": "también = '나도/또한' — 상대에게 동의.",
"ja": "también =「私も／〜も」——相手に同意。",
"zh": "también 表示“也”——表示同意。"
},
"ex": [
{
"es": "También quiero un café.",
"t": {
"en": "I want a coffee too.",
"ko": "저도 커피 한 잔 주세요.",
"ja": "私もコーヒーをください。",
"zh": "我也要一杯咖啡。"
}
},
{
"es": "Yo también.",
"t": {
"en": "Me too.",
"ko": "나도요.",
"ja": "私も。",
"zh": "我也是。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-74",
"level": "beginner",
"formula": "Tampoco [A]",
"slot": {
"en": "A: a negative thing (tengo…, quiero…).",
"ko": "A: 부정적인 것 (tengo…, quiero…).",
"ja": "A：否定の内容（tengo…, quiero…）。",
"zh": "A：否定内容（tengo…, quiero…）。"
},
"nuance": {
"en": "tampoco = “neither / not either”.",
"ko": "tampoco = '~도 아니다'.",
"ja": "tampoco =「〜も〜ない」。",
"zh": "tampoco 表示“也不”。"
},
"ex": [
{
"es": "Tampoco tengo hambre.",
"t": {
"en": "I'm not hungry either.",
"ko": "저도 배고프지 않아요.",
"ja": "私もお腹は空いていません。",
"zh": "我也不饿。"
}
},
{
"es": "Yo tampoco.",
"t": {
"en": "Me neither.",
"ko": "나도 아니야.",
"ja": "私もです。",
"zh": "我也不。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-75",
"level": "beginner",
"formula": "No, gracias",
"slot": {
"en": "No slot — polite refusal.",
"ko": "슬롯 없음 — 정중한 거절.",
"ja": "スロットなし——丁寧な断り。",
"zh": "没有空格——礼貌拒绝。"
},
"nuance": {
"en": "A complete sentence. Add “ya estoy lleno/a” if you want.",
"ko": "완전한 문장. '배불러요'를 덧붙여도 돼요.",
"ja": "それだけで文。배부르다を足してもOK。",
"zh": "本身就是完整句。可加“我吃饱了”。"
},
"ex": [
{
"es": "No, gracias, ya estoy lleno.",
"t": {
"en": "No, thanks, I'm full.",
"ko": "아니요, 감사해요, 배불러요.",
"ja": "いいえ、結構です、もういっぱいです。",
"zh": "不用了，谢谢，我饱了。"
}
},
{
"es": "No, gracias, sin azúcar.",
"t": {
"en": "No, thanks, no sugar.",
"ko": "아니요, 설탕은 빼 주세요.",
"ja": "いいえ、砂糖なしで。",
"zh": "不用，谢谢，不加糖。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-76",
"level": "beginner",
"formula": "Sí, por favor",
"slot": {
"en": "No slot — polite acceptance.",
"ko": "슬롯 없음 — 정중한 수락.",
"ja": "スロットなし——丁寧に受け入れる。",
"zh": "没有空格——礼貌接受。"
},
"nuance": {
"en": "Yes please — the twin of “No, gracias”.",
"ko": "'네, 부탁해요' — 'No, gracias'의 쌍둥이.",
"ja": "「はい、お願いします」——No, gracias の双子。",
"zh": "“好的，请”——和 No, gracias 成对。"
},
"ex": [
{
"es": "— ¿Quiere más pan? — Sí, por favor.",
"t": {
"en": "— Would you like more bread? — Yes, please.",
"ko": "— 빵 더 드릴까요? — 네, 부탁해요.",
"ja": "— パンをもっと？ — はい、お願いします。",
"zh": "— 还要面包吗？— 好的，请。"
}
},
{
"es": "Sí, por favor, con hielo.",
"t": {
"en": "Yes, please, with ice.",
"ko": "네, 얼음 넣어 주세요.",
"ja": "はい、氷を入れてください。",
"zh": "好的，请加冰。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-77",
"level": "beginner",
"formula": "Vale, [A]",
"slot": {
"en": "A: what you agree to.",
"ko": "A: 동의하는 것.",
"ja": "A：同意する内容。",
"zh": "A：你同意的事。"
},
"nuance": {
"en": "vale = “okay” — you will hear it ten times a day in Spain.",
"ko": "vale = '오케이' — 스페인에서 하루에 열 번 들어요.",
"ja": "vale =「オッケー」——スペインで1日10回聞きます。",
"zh": "vale 表示“好的”——在西班牙一天能听十次。"
},
"ex": [
{
"es": "Vale, nos vemos a las ocho.",
"t": {
"en": "Okay, see you at eight.",
"ko": "좋아요, 8시에 봐요.",
"ja": "わかった、8時に会おう。",
"zh": "好的，八点见。"
}
},
{
"es": "Vale, lo hago yo.",
"t": {
"en": "Okay, I'll do it.",
"ko": "좋아요, 제가 할게요.",
"ja": "わかった、私がやります。",
"zh": "好的，我来做。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-78",
"level": "beginner",
"formula": "Claro que sí",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "A warm “of course!” — stronger than vale.",
"ko": "따뜻한 '당연하죠!' — vale보다 강해요.",
"ja": "温かい「もちろん！」——vale より強い。",
"zh": "热情的“当然！”比 vale 更强烈。"
},
"ex": [
{
"es": "— ¿Puedo pasar? — Claro que sí.",
"t": {
"en": "— Can I come in? — Of course.",
"ko": "— 들어가도 돼요? — 당연하죠.",
"ja": "— 入ってもいい？ — もちろん。",
"zh": "— 可以进去吗？— 当然。"
}
},
{
"es": "Claro que sí, sin problema.",
"t": {
"en": "Of course, no problem.",
"ko": "당연하죠, 문제없어요.",
"ja": "もちろん、問題ありません。",
"zh": "当然，没问题。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-79",
"level": "beginner",
"formula": "Lo siento",
"slot": {
"en": "No slot — add “mucho” for “very”.",
"ko": "슬롯 없음 — mucho를 붙이면 '정말'.",
"ja": "スロットなし——mucho で「とても」。",
"zh": "没有空格——加 mucho 表示“非常”。"
},
"nuance": {
"en": "Sorry for something you did. For bumping someone say “perdón”.",
"ko": "내가 한 일에 대한 사과. 부딪혔을 땐 perdón.",
"ja": "自分がしたことへの謝罪。ぶつかった時は perdón。",
"zh": "为自己做的事道歉；撞到别人说 perdón。"
},
"ex": [
{
"es": "Lo siento, llego tarde.",
"t": {
"en": "I'm sorry, I'm late.",
"ko": "죄송해요, 늦었어요.",
"ja": "ごめんなさい、遅れました。",
"zh": "抱歉，我迟到了。"
}
},
{
"es": "Lo siento mucho.",
"t": {
"en": "I'm very sorry.",
"ko": "정말 죄송해요.",
"ja": "本当にごめんなさい。",
"zh": "非常抱歉。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-80",
"level": "beginner",
"formula": "Perdón, [A]",
"slot": {
"en": "A: a short question or statement.",
"ko": "A: 짧은 질문·진술.",
"ja": "A：短い質問か文。",
"zh": "A：简短的问句或陈述。"
},
"nuance": {
"en": "Excuse me — to get attention or pass by.",
"ko": "실례합니다 — 주의를 끌거나 지나갈 때.",
"ja": "すみません——注意を引く・通る時。",
"zh": "打扰一下——引起注意或借过。"
},
"ex": [
{
"es": "Perdón, ¿dónde está el metro?",
"t": {
"en": "Excuse me, where is the metro?",
"ko": "실례합니다, 지하철이 어디예요?",
"ja": "すみません、地下鉄はどこですか？",
"zh": "打扰一下，地铁在哪里？"
}
},
{
"es": "Perdón, ¿me deja pasar?",
"t": {
"en": "Excuse me, may I pass?",
"ko": "실례합니다, 지나갈게요.",
"ja": "すみません、通してもらえますか？",
"zh": "打扰一下，让我过一下好吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-81",
"level": "beginner",
"formula": "¿Me entiendes?",
"slot": {
"en": "No slot — tú form.",
"ko": "슬롯 없음 — tú.",
"ja": "スロットなし——tú。",
"zh": "没有空格，用 tú。"
},
"nuance": {
"en": "Check whether you are being understood. Usted: “¿Me entiende?”.",
"ko": "알아듣고 있는지 확인. 존댓말은 ¿Me entiende?.",
"ja": "理解されているか確認。目上には ¿Me entiende?。",
"zh": "确认对方是否听懂了。对长辈用 ¿Me entiende?。"
},
"ex": [
{
"es": "¿Me entiendes?",
"t": {
"en": "Do you understand me?",
"ko": "무슨 말인지 알겠어요?",
"ja": "わかりますか？",
"zh": "你听懂了吗？"
}
},
{
"es": "¿Me entiendes ahora?",
"t": {
"en": "Do you understand me now?",
"ko": "이제 무슨 말인지 알겠어요?",
"ja": "今わかりますか？",
"zh": "你现在懂了吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-82",
"level": "beginner",
"formula": "¿Verdad?",
"slot": {
"en": "No slot — tag at the end of a sentence.",
"ko": "슬롯 없음 — 문장 끝의 꼬리말.",
"ja": "スロットなし——文末の確認。",
"zh": "没有空格——句尾确认。"
},
"nuance": {
"en": "Like “right?” — add it to check agreement.",
"ko": "'그렇죠?' — 동의를 확인하는 꼬리말.",
"ja": "「ですよね？」——同意を確認する尻尾。",
"zh": "像“对吧？”——用来确认。"
},
"ex": [
{
"es": "Hace calor hoy, ¿verdad?",
"t": {
"en": "It's hot today, right?",
"ko": "오늘 덥죠, 그렇죠?",
"ja": "今日は暑いですよね？",
"zh": "今天很热，对吧？"
}
},
{
"es": "Es caro, ¿verdad?",
"t": {
"en": "It's expensive, right?",
"ko": "비싸죠, 그렇죠?",
"ja": "高いですよね？",
"zh": "很贵，对吧？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-83",
"level": "beginner",
"formula": "¿En serio?",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Really?” — surprise or playful disbelief.",
"ko": "'정말?' — 놀람이나 장난스러운 의심.",
"ja": "「本当に？」——驚きや軽い疑い。",
"zh": "“真的吗？”——惊讶或带笑的怀疑。"
},
"ex": [
{
"es": "¿En serio? No lo sabía.",
"t": {
"en": "Really? I didn't know.",
"ko": "정말? 몰랐어요.",
"ja": "本当？知りませんでした。",
"zh": "真的吗？我不知道。"
}
},
{
"es": "¿En serio es tan barato?",
"t": {
"en": "Is it really that cheap?",
"ko": "정말 그렇게 싸요?",
"ja": "本当にそんなに安いんですか？",
"zh": "真的那么便宜吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-84",
"level": "beginner",
"formula": "¡Qué [A]!",
"slot": {
"en": "A: an adjective or noun (rico, guay, pena).",
"ko": "A: 형용사·명사 (rico, guay, pena).",
"ja": "A：形容詞か名詞（rico, guay, pena）。",
"zh": "A：形容词或名词（rico, guay, pena）。"
},
"nuance": {
"en": "Exclaim how…: “¡Qué rico!” = how tasty!",
"ko": "'정말 ~하네!' — ¡Qué rico! = 정말 맛있어요!",
"ja": "「なんて〜！」——¡Qué rico! = なんておいしい！",
"zh": "感叹：¡Qué rico! = 真好吃！"
},
"ex": [
{
"es": "¡Qué rico está todo!",
"t": {
"en": "Everything is so tasty!",
"ko": "다 정말 맛있어요!",
"ja": "どれも本当においしい！",
"zh": "全都太好吃了！"
}
},
{
"es": "¡Qué bien que hayas venido!",
"t": {
"en": "How great that you came!",
"ko": "와줘서 정말 다행이에요!",
"ja": "来てくれてよかった！",
"zh": "你来了太好了！"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-85",
"level": "beginner",
"formula": "Me parece [A]",
"slot": {
"en": "A: an adjective (bien, caro, perfecto).",
"ko": "A: 형용사 (bien, caro, perfecto).",
"ja": "A：形容詞（bien, caro, perfecto）。",
"zh": "A：形容词（bien, caro, perfecto）。"
},
"nuance": {
"en": "Giving your opinion politely: “it seems … to me”.",
"ko": "정중한 의견: '나에게 ~해 보여요'.",
"ja": "丁寧な意見：「私には〜に見える」。",
"zh": "礼貌表达看法：“我觉得……”。"
},
"ex": [
{
"es": "Me parece bien.",
"t": {
"en": "That seems fine to me.",
"ko": "좋아 보여요.",
"ja": "それでいいと思います。",
"zh": "我觉得可以。"
}
},
{
"es": "Me parece un poco caro.",
"t": {
"en": "It seems a bit expensive to me.",
"ko": "조금 비싸 보여요.",
"ja": "少し高いと思います。",
"zh": "我觉得有点贵。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-86",
"level": "beginner",
"formula": "Creo que [A]",
"slot": {
"en": "A: a clause (es…, tiene…).",
"ko": "A: 절 (es…, tiene…).",
"ja": "A：節（es…, tiene…）。",
"zh": "A：从句（es…, tiene…）。"
},
"nuance": {
"en": "Soften your opinion with “creo que…”.",
"ko": "'creo que…'로 의견을 부드럽게.",
"ja": "「creo que…」で意見をやわらかく。",
"zh": "用 creo que… 让看法更委婉。"
},
"ex": [
{
"es": "Creo que sí.",
"t": {
"en": "I think so.",
"ko": "그런 것 같아요.",
"ja": "そうだと思います。",
"zh": "我想是的。"
}
},
{
"es": "Creo que está cerrado.",
"t": {
"en": "I think it's closed.",
"ko": "닫힌 것 같아요.",
"ja": "閉まっていると思います。",
"zh": "我想已经关门了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-87",
"level": "beginner",
"formula": "Pienso que [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "Similar to creo que — a bit stronger.",
"ko": "creo que와 비슷하지만 조금 더 단호해요.",
"ja": "creo que に似ていますが、少し強め。",
"zh": "和 creo que 相近，语气稍强。"
},
"ex": [
{
"es": "Pienso que tienes razón.",
"t": {
"en": "I think you're right.",
"ko": "당신 말이 맞다고 생각해요.",
"ja": "あなたが正しいと思います。",
"zh": "我觉得你说得对。"
}
},
{
"es": "Pienso que es mejor esperar.",
"t": {
"en": "I think it's better to wait.",
"ko": "기다리는 게 낫다고 생각해요.",
"ja": "待った方がいいと思います。",
"zh": "我觉得最好等一下。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-88",
"level": "beginner",
"formula": "No sé",
"slot": {
"en": "No slot — add “nada” for “know nothing”.",
"ko": "슬롯 없음 — nada를 붙이면 '전혀 몰라요'.",
"ja": "スロットなし——nada で「全然わからない」。",
"zh": "没有空格——加 nada 表示“完全不知道”。"
},
"nuance": {
"en": "A totally acceptable answer. Add “lo siento”.",
"ko": "충분히 괜찮은 답. 'lo siento'를 붙여도 좋아요.",
"ja": "それで十分な答え。lo siento を添えても。",
"zh": "完全可以这样回答。可加 lo siento。"
},
"ex": [
{
"es": "No sé, lo siento.",
"t": {
"en": "I don't know, sorry.",
"ko": "잘 모르겠어요, 죄송해요.",
"ja": "わかりません、すみません。",
"zh": "我不知道，抱歉。"
}
},
{
"es": "No sé dónde está.",
"t": {
"en": "I don't know where it is.",
"ko": "어디 있는지 모르겠어요.",
"ja": "どこにあるかわかりません。",
"zh": "我不知道在哪里。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-89",
"level": "beginner",
"formula": "No me acuerdo",
"slot": {
"en": "No slot — add “de [A]”.",
"ko": "슬롯 없음 — de [A]를 붙여요.",
"ja": "スロットなし——de [A] を付けます。",
"zh": "没有空格——可加 de [A]。"
},
"nuance": {
"en": "“I don't remember” — very common.",
"ko": "'기억이 안 나요' — 아주 흔해요.",
"ja": "「覚えていない」——とてもよく使います。",
"zh": "“我不记得了”——很常用。"
},
"ex": [
{
"es": "No me acuerdo.",
"t": {
"en": "I don't remember.",
"ko": "기억이 안 나요.",
"ja": "覚えていません。",
"zh": "我不记得了。"
}
},
{
"es": "No me acuerdo del nombre.",
"t": {
"en": "I don't remember the name.",
"ko": "이름이 기억 안 나요.",
"ja": "名前を覚えていません。",
"zh": "我不记得名字了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-90",
"level": "beginner",
"formula": "¿Te acuerdas de [A]?",
"slot": {
"en": "A: a person, place or thing.",
"ko": "A: 사람·장소·사물.",
"ja": "A：人・場所・物。",
"zh": "A：人、地点或事物。"
},
"nuance": {
"en": "Asking if someone remembers.",
"ko": "기억하는지 묻기.",
"ja": "覚えているか尋ねる。",
"zh": "问对方是否记得。"
},
"ex": [
{
"es": "¿Te acuerdas de mí?",
"t": {
"en": "Do you remember me?",
"ko": "나 기억나?",
"ja": "私を覚えていますか？",
"zh": "你记得我吗？"
}
},
{
"es": "¿Te acuerdas de ese bar?",
"t": {
"en": "Do you remember that bar?",
"ko": "그 바 기억나?",
"ja": "あのバル覚えてる？",
"zh": "你记得那家酒吧吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-91",
"level": "beginner",
"formula": "Nos vemos [A]",
"slot": {
"en": "A: a time expression (mañana, luego).",
"ko": "A: 시간 표현 (mañana, luego).",
"ja": "A：時の表現（mañana, luego）。",
"zh": "A：时间表达（mañana, luego）。"
},
"nuance": {
"en": "A friendly goodbye: “see you …”.",
"ko": "친근한 작별 인사: '~에 봐요'.",
"ja": "親しい別れの挨拶：「〜に会おう」。",
"zh": "友好的告别：“……见”。"
},
"ex": [
{
"es": "Nos vemos mañana.",
"t": {
"en": "See you tomorrow.",
"ko": "내일 봐요.",
"ja": "また明日。",
"zh": "明天见。"
}
},
{
"es": "Nos vemos luego.",
"t": {
"en": "See you later.",
"ko": "나중에 봐요.",
"ja": "またあとで。",
"zh": "回头见。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-92",
"level": "beginner",
"formula": "Hasta [A]",
"slot": {
"en": "A: luego, pronto, mañana or a time.",
"ko": "A: luego, pronto, mañana 또는 시간.",
"ja": "A：luego, pronto, mañana か時間。",
"zh": "A：luego、pronto、mañana 或时间。"
},
"nuance": {
"en": "The other way to say “see you …”.",
"ko": "'~에 봐요'의 또 다른 표현.",
"ja": "「〜に会おう」のもう一つの言い方。",
"zh": "另一处说“再见”的方式。"
},
"ex": [
{
"es": "Hasta luego.",
"t": {
"en": "See you later.",
"ko": "나중에 봐요.",
"ja": "またあとで。",
"zh": "回头见。"
}
},
{
"es": "Hasta las cinco.",
"t": {
"en": "See you at five.",
"ko": "5시에 봐요.",
"ja": "5時に会いましょう。",
"zh": "五点见。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-93",
"level": "beginner",
"formula": "Mucho gusto",
"slot": {
"en": "No slot — add “de conocerte”.",
"ko": "슬롯 없음 — de conocerte를 붙일 수 있어요.",
"ja": "スロットなし——de conocerte を付けます。",
"zh": "没有空格——可加 de conocerte。"
},
"nuance": {
"en": "First meeting: “nice to meet you”.",
"ko": "첫 만남: '만나서 반가워요'.",
"ja": "初対面：「はじめまして」。",
"zh": "初次见面：“很高兴认识你”。"
},
"ex": [
{
"es": "Mucho gusto, soy Ana.",
"t": {
"en": "Nice to meet you, I'm Ana.",
"ko": "반가워요, 아나예요.",
"ja": "はじめまして、アナです。",
"zh": "很高兴认识你，我是安娜。"
}
},
{
"es": "Mucho gusto de conocerte.",
"t": {
"en": "Nice to meet you.",
"ko": "만나서 반가워요.",
"ja": "お会いできてうれしいです。",
"zh": "很高兴认识你。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-94",
"level": "beginner",
"formula": "Encantado de [A]",
"slot": {
"en": "A: an infinitive (conocerte, verte).",
"ko": "A: 동사원형 (conocerte, verte).",
"ja": "A：動詞の原形（conocerte, verte）。",
"zh": "A：动词原形（conocerte, verte）。"
},
"nuance": {
"en": "A man says encantado; a woman says encantada.",
"ko": "남성은 encantado, 여성은 encantada.",
"ja": "男性は encantado、女性は encantada。",
"zh": "男性说 encantado，女性说 encantada。"
},
"ex": [
{
"es": "Encantado de conocerte.",
"t": {
"en": "Delighted to meet you.",
"ko": "만나서 반갑습니다.",
"ja": "お会いできて光栄です。",
"zh": "很高兴认识你。"
}
},
{
"es": "Encantada de verte otra vez.",
"t": {
"en": "Lovely to see you again.",
"ko": "다시 뵈어 반가워요.",
"ja": "またお会いできてうれしいです。",
"zh": "很高兴再次见到你。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-95",
"level": "beginner",
"formula": "¿Cómo se escribe [A]?",
"slot": {
"en": "A: a word you want to spell.",
"ko": "A: 철자를 알고 싶은 단어.",
"ja": "A：つづりを知りたい単語。",
"zh": "A：想知道拼写的词。"
},
"nuance": {
"en": "Ask someone to spell it out.",
"ko": "철자를 불러 달라고 할 때.",
"ja": "つづりを言ってもらう。",
"zh": "请对方拼写出来。"
},
"ex": [
{
"es": "¿Cómo se escribe tu apellido?",
"t": {
"en": "How do you spell your surname?",
"ko": "성함 철자가 어떻게 돼요?",
"ja": "苗字はどうつづりますか？",
"zh": "你的姓怎么拼？"
}
},
{
"es": "¿Cómo se escribe “paella”?",
"t": {
"en": "How do you spell “paella”?",
"ko": "'paella' 철자가 어떻게 돼요?",
"ja": "「paella」のつづりは？",
"zh": "“paella” 怎么拼？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-96",
"level": "beginner",
"formula": "¿Qué hora es?",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "Asking the time. Answer with “Son las…” or “Es la…” for one.",
"ko": "몇 시인지 묻기. 답은 Son las… (1시는 Es la…).",
"ja": "時間を尋ねる。答えは Son las…（1時は Es la…）。",
"zh": "问时间。回答用 Son las…（一点用 Es la…）。"
},
"ex": [
{
"es": "¿Qué hora es?",
"t": {
"en": "What time is it?",
"ko": "몇 시예요?",
"ja": "何時ですか？",
"zh": "几点了？"
}
},
{
"es": "Perdón, ¿qué hora es?",
"t": {
"en": "Excuse me, what time is it?",
"ko": "실례합니다, 몇 시예요?",
"ja": "すみません、何時ですか？",
"zh": "打扰一下，几点了？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-97",
"level": "beginner",
"formula": "Son las [A]",
"slot": {
"en": "A: a number from 2 to 12 (las dos, las tres…).",
"ko": "A: 2~12 숫자 (las dos, las tres…).",
"ja": "A：2〜12の数字（las dos, las tres…）。",
"zh": "A：2 到 12 的数字（las dos, las tres…）。"
},
"nuance": {
"en": "Plural form for 2 o'clock onwards.",
"ko": "2시부터는 복수형 las.",
"ja": "2時以降は複数形 las。",
"zh": "两点起用复数 las。"
},
"ex": [
{
"es": "Son las cuatro.",
"t": {
"en": "It's four o'clock.",
"ko": "4시예요.",
"ja": "4時です。",
"zh": "四点了。"
}
},
{
"es": "Son las diez y media.",
"t": {
"en": "It's half past ten.",
"ko": "10시 반이에요.",
"ja": "10時半です。",
"zh": "十点半了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-98",
"level": "beginner",
"formula": "Es la [A]",
"slot": {
"en": "A: una (one o'clock) or the hour in a few idioms.",
"ko": "A: una (1시).",
"ja": "A：una（1時）。",
"zh": "A：una（一点）。"
},
"nuance": {
"en": "Only for one o'clock: “Es la una”. Minutes add “y” or “menos”.",
"ko": "1시에만: 'Es la una'. 분은 y 또는 menos.",
"ja": "1時だけ：「Es la una」。分は y か menos。",
"zh": "只有一点用 Es la una。分钟用 y 或 menos。"
},
"ex": [
{
"es": "Es la una.",
"t": {
"en": "It's one o'clock.",
"ko": "1시예요.",
"ja": "1時です。",
"zh": "一点了。"
}
},
{
"es": "Es la una y cuarto.",
"t": {
"en": "It's a quarter past one.",
"ko": "1시 15분이에요.",
"ja": "1時15分です。",
"zh": "一点一刻。"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-99",
"level": "beginner",
"formula": "¿Tienes [A]?",
"slot": {
"en": "A: what you are asking a friend for.",
"ko": "A: 친구에게 묻는 것.",
"ja": "A：友達に尋ねるもの。",
"zh": "A：问朋友要的东西。"
},
"nuance": {
"en": "The tú form of “¿Tiene…?” — friends and shopkeepers you know.",
"ko": "¿Tiene…?의 tú 형태 — 친구·아는 가게에서.",
"ja": "¿Tiene…? の tú 形——友達や顔なじみの店で。",
"zh": "¿Tiene…? 的 tú 形式——朋友和熟人店。"
},
"ex": [
{
"es": "¿Tienes un bolígrafo?",
"t": {
"en": "Do you have a pen?",
"ko": "펜 있어?",
"ja": "ペン持ってる？",
"zh": "你有笔吗？"
}
},
{
"es": "¿Tienes tiempo hoy?",
"t": {
"en": "Do you have time today?",
"ko": "오늘 시간 있어?",
"ja": "今日時間ある？",
"zh": "你今天有时间吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-b-100",
"level": "beginner",
"formula": "¿Cuánto es [A]?",
"slot": {
"en": "A: en total / todo / esto.",
"ko": "A: en total / todo / esto.",
"ja": "A：en total／todo／esto。",
"zh": "A：en total／todo／esto。"
},
"nuance": {
"en": "Asking the total price — the most natural shop question.",
"ko": "총액을 묻는 — 가게에서 가장 자연스러운 질문.",
"ja": "合計金額を尋ねる——店で最も自然な質問。",
"zh": "问总价——店里最自然的问题。"
},
"ex": [
{
"es": "¿Cuánto es todo?",
"t": {
"en": "How much is all of it?",
"ko": "다 해서 얼마예요?",
"ja": "全部でいくらですか？",
"zh": "一共多少钱？"
}
},
{
"es": "¿Cuánto es en total?",
"t": {
"en": "How much is it in total?",
"ko": "총 얼마예요?",
"ja": "全部でいくらですか？",
"zh": "总共多少钱？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-01",
"level": "travel",
"formula": "¿Dónde queda [A]?",
"slot": {
"en": "A: the place you are looking for.",
"ko": "A: 찾는 장소.",
"ja": "A：探している場所。",
"zh": "A：要找的地方。"
},
"nuance": {
"en": "The everyday “where is…?” — queda for locations, very natural in Spain and Latin America.",
"ko": "일상적인 '어디예요?' — 장소엔 queda, 스페인·중남미 모두 자연스러워요.",
"ja": "日常的な「どこにある？」——場所には queda、スペインでも中南米でも自然。",
"zh": "日常的“在哪里？”——地点用 queda，西班牙和拉美都自然。"
},
"ex": [
{
"es": "¿Dónde queda la estación de metro?",
"t": {
"en": "Where is the metro station?",
"ko": "지하철역이 어디예요?",
"ja": "地下鉄の駅はどこですか？",
"zh": "地铁站在哪里？"
}
},
{
"es": "¿Dónde queda el hotel?",
"t": {
"en": "Where is the hotel?",
"ko": "호텔이 어디예요?",
"ja": "ホテルはどこですか？",
"zh": "酒店在哪里？"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-02",
"level": "travel",
"formula": "¿Dónde hay [A]?",
"slot": {
"en": "A: something you hope exists nearby.",
"ko": "A: 근처에 있으면 하는 것.",
"ja": "A：近くにあるといいもの。",
"zh": "A：希望附近有的东西。"
},
"nuance": {
"en": "Asking if there is a … around here.",
"ko": "이 근처에 ~가 있는지 묻기.",
"ja": "この近くにあるか尋ねる。",
"zh": "问附近有没有……"
},
"ex": [
{
"es": "¿Dónde hay una farmacia?",
"t": {
"en": "Where is there a pharmacy?",
"ko": "약국이 어디 있어요?",
"ja": "薬局はどこにありますか？",
"zh": "哪里有药店？"
}
},
{
"es": "¿Dónde hay un cajero?",
"t": {
"en": "Where is there an ATM?",
"ko": "현금 인출기가 어디 있어요?",
"ja": "ATMはどこにありますか？",
"zh": "哪里有取款机？"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-03",
"level": "travel",
"formula": "¿Cómo voy a [A]?",
"slot": {
"en": "A: a place.",
"ko": "A: 장소.",
"ja": "A：場所。",
"zh": "A：地点。"
},
"nuance": {
"en": "Asking for directions to a place.",
"ko": "장소 가는 길을 물을 때.",
"ja": "場所への行き方を尋ねる。",
"zh": "问去某地怎么走。"
},
"ex": [
{
"es": "¿Cómo voy a la catedral?",
"t": {
"en": "How do I get to the cathedral?",
"ko": "대성당은 어떻게 가요?",
"ja": "大聖堂へはどう行きますか？",
"zh": "去大教堂怎么走？"
}
},
{
"es": "¿Cómo voy al aeropuerto?",
"t": {
"en": "How do I get to the airport?",
"ko": "공항에는 어떻게 가요?",
"ja": "空港へはどう行きますか？",
"zh": "去机场怎么走？"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-04",
"level": "travel",
"formula": "¿Está lejos [A]?",
"slot": {
"en": "A: de aquí / de la estación.",
"ko": "A: de aquí / de la estación.",
"ja": "A：de aquí／de la estación。",
"zh": "A：de aquí／de la estación。"
},
"nuance": {
"en": "Checking distance before you decide to walk.",
"ko": "걸어갈지 정하기 전에 거리 확인.",
"ja": "歩くか決める前に距離を確認。",
"zh": "决定走路前先确认距离。"
},
"ex": [
{
"es": "¿Está muy lejos de aquí?",
"t": {
"en": "Is it very far from here?",
"ko": "여기서 많이 멀어요?",
"ja": "ここからとても遠いですか？",
"zh": "离这儿很远吗？"
}
},
{
"es": "¿Está lejos de la estación?",
"t": {
"en": "Is it far from the station?",
"ko": "역에서 멀어요?",
"ja": "駅から遠いですか？",
"zh": "离车站远吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-05",
"level": "travel",
"formula": "Quiero ir a [A]",
"slot": {
"en": "A: a place.",
"ko": "A: 장소.",
"ja": "A：場所。",
"zh": "A：地点。"
},
"nuance": {
"en": "Tell a taxi driver or a friend where you want to go.",
"ko": "택시 기사나 친구에게 목적지를 말할 때.",
"ja": "タクシーや友人に行き先を伝える。",
"zh": "告诉司机或朋友要去哪里。"
},
"ex": [
{
"es": "Quiero ir a este hotel.",
"t": {
"en": "I want to go to this hotel.",
"ko": "이 호텔에 가고 싶어요.",
"ja": "このホテルに行きたいです。",
"zh": "我想去这家酒店。"
}
},
{
"es": "Quiero ir al centro de la ciudad.",
"t": {
"en": "I want to go to the city center.",
"ko": "시내 중심가에 가고 싶어요.",
"ja": "街の中心部に行きたいです。",
"zh": "我想去市中心。"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-06",
"level": "travel",
"formula": "Lléveme a [A], por favor",
"slot": {
"en": "A: an address or place (usted).",
"ko": "A: 주소·장소 (usted).",
"ja": "A：住所か場所（usted）。",
"zh": "A：地址或地点（usted）。"
},
"nuance": {
"en": "The taxi sentence: “take me to …”.",
"ko": "택시 필수 문장: '~로 가 주세요'.",
"ja": "タクシーの定番：「〜まで行ってください」。",
"zh": "出租车金句：“请带我去……”。"
},
"ex": [
{
"es": "Lléveme a este hotel, por favor.",
"t": {
"en": "Take me to this hotel, please.",
"ko": "이 호텔로 가 주세요.",
"ja": "このホテルまでお願いします。",
"zh": "请带我去这家酒店。"
}
},
{
"es": "Lléveme al aeropuerto, por favor.",
"t": {
"en": "Take me to the airport, please.",
"ko": "공항으로 가 주세요.",
"ja": "空港までお願いします。",
"zh": "请带我去机场。"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-07",
"level": "travel",
"formula": "¿Me puede llevar a [A]?",
"slot": {
"en": "A: a place.",
"ko": "A: 장소.",
"ja": "A：場所。",
"zh": "A：地点。"
},
"nuance": {
"en": "Polite “can you take me to …?”.",
"ko": "정중한 '~로 데려다 주실 수 있나요?'.",
"ja": "丁寧な「〜まで連れて行ってもらえますか」。",
"zh": "礼貌的“您能带我去……吗？”。"
},
"ex": [
{
"es": "¿Me puede llevar a la playa?",
"t": {
"en": "Can you take me to the beach?",
"ko": "해변으로 데려다 주실 수 있어요?",
"ja": "ビーチまで行っていただけますか？",
"zh": "您能带我去海滩吗？"
}
},
{
"es": "¿Me puede llevar a este hotel?",
"t": {
"en": "Can you take me to this hotel?",
"ko": "이 호텔로 데려다 주실 수 있어요?",
"ja": "このホテルまでお願いできますか？",
"zh": "您能带我去这家酒店吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-08",
"level": "travel",
"formula": "¿Cuánto cuesta ir a [A]?",
"slot": {
"en": "A: a place.",
"ko": "A: 장소.",
"ja": "A：場所。",
"zh": "A：地点。"
},
"nuance": {
"en": "Asking the fare before you get in.",
"ko": "타기 전에 요금 묻기.",
"ja": "乗る前に運賃を確認。",
"zh": "上车前先问价钱。"
},
"ex": [
{
"es": "¿Cuánto cuesta ir a la estación?",
"t": {
"en": "How much is it to the station?",
"ko": "역까지 얼마예요?",
"ja": "駅までいくらですか？",
"zh": "去车站多少钱？"
}
},
{
"es": "¿Cuánto cuesta ir al centro?",
"t": {
"en": "How much is it to the center?",
"ko": "시내까지 얼마예요?",
"ja": "中心街までいくらですか？",
"zh": "去市中心多少钱？"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-09",
"level": "travel",
"formula": "Un billete de [A] a [B], por favor",
"slot": {
"en": "A: origin; B: destination.",
"ko": "A: 출발지, B: 도착지.",
"ja": "A：出発地、B：目的地。",
"zh": "A：出发地；B：目的地。"
},
"nuance": {
"en": "Buying a ticket between two places.",
"ko": "두 곳 사이의 표를 살 때.",
"ja": "二地点間の切符を買う。",
"zh": "买两地之间的票。"
},
"ex": [
{
"es": "Un billete de Madrid a Toledo, por favor.",
"t": {
"en": "A ticket from Madrid to Toledo, please.",
"ko": "마드리드에서 톨레도 가는 표 한 장 주세요.",
"ja": "マドリードからトレドまでの切符を一枚。",
"zh": "请给一张从马德里到托莱多的票。"
}
},
{
"es": "Un billete de ida y vuelta, por favor.",
"t": {
"en": "A round-trip ticket, please.",
"ko": "왕복 표 한 장 주세요.",
"ja": "往復切符を一枚ください。",
"zh": "请给一张往返票。"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-10",
"level": "travel",
"formula": "¿A qué hora sale [A]?",
"slot": {
"en": "A: the train, bus or plane.",
"ko": "A: 기차·버스·비행기.",
"ja": "A：電車・バス・飛行機。",
"zh": "A：火车、大巴或飞机。"
},
"nuance": {
"en": "Asking departure time.",
"ko": "출발 시간 묻기.",
"ja": "出発時刻を尋ねる。",
"zh": "问出发时间。"
},
"ex": [
{
"es": "¿A qué hora sale el tren?",
"t": {
"en": "What time does the train leave?",
"ko": "기차 몇 시에 출발해요?",
"ja": "電車は何時に出発しますか？",
"zh": "火车几点发车？"
}
},
{
"es": "¿A qué hora sale el próximo autobús?",
"t": {
"en": "What time does the next bus leave?",
"ko": "다음 버스 몇 시에 출발해요?",
"ja": "次のバスは何時発ですか？",
"zh": "下一班大巴几点发车？"
}
}
],
"tier": "sample"
},
{
"id": "pt-t-11",
"level": "travel",
"formula": "¿A qué hora llega [A]?",
"slot": {
"en": "A: the train, bus or plane.",
"ko": "A: 기차·버스·비행기.",
"ja": "A：電車・バス・飛行機。",
"zh": "A：火车、大巴或飞机。"
},
"nuance": {
"en": "Asking arrival time.",
"ko": "도착 시간 묻기.",
"ja": "到着時刻を尋ねる。",
"zh": "问到达时间。"
},
"ex": [
{
"es": "¿A qué hora llega el tren a Sevilla?",
"t": {
"en": "What time does the train arrive in Seville?",
"ko": "세비야에 기차 몇 시에 도착해요?",
"ja": "セビリアに電車は何時着きますか？",
"zh": "火车几点到塞维利亚？"
}
},
{
"es": "¿A qué hora llega mi vuelo?",
"t": {
"en": "What time does my flight arrive?",
"ko": "제 항공편 몇 시에 도착해요?",
"ja": "私のフライトは何時着きますか？",
"zh": "我的航班几点到？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-12",
"level": "travel",
"formula": "¿En qué andén sale [A]?",
"slot": {
"en": "A: the train.",
"ko": "A: 기차.",
"ja": "A：電車。",
"zh": "A：火车。"
},
"nuance": {
"en": "Finding the platform.",
"ko": "승강장 확인.",
"ja": "ホームを確認する。",
"zh": "找站台。"
},
"ex": [
{
"es": "¿En qué andén sale el tren?",
"t": {
"en": "Which platform does the train leave from?",
"ko": "기차가 몇 번 승강장에서 출발해요?",
"ja": "電車は何番ホームから出ますか？",
"zh": "火车从几号站台发车？"
}
},
{
"es": "¿En qué andén sale el AVE a Madrid?",
"t": {
"en": "Which platform does the AVE to Madrid leave from?",
"ko": "마드리드행 AVE는 몇 번 승강장이에요?",
"ja": "マドリード行きAVEは何番ホームですか？",
"zh": "去马德里的 AVE 在几号站台？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-13",
"level": "travel",
"formula": "¿Tengo que cambiar?",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "Do I have to change trains or buses?",
"ko": "갈아타야 하는지 묻기.",
"ja": "乗り換えが必要か尋ねる。",
"zh": "问是否需要换乘。"
},
"ex": [
{
"es": "¿Tengo que cambiar?",
"t": {
"en": "Do I have to change?",
"ko": "갈아타야 해요?",
"ja": "乗り換えが必要ですか？",
"zh": "要换乘吗？"
}
},
{
"es": "¿Tengo que cambiar en Atocha?",
"t": {
"en": "Do I have to change at Atocha?",
"ko": "아토차에서 갈아타야 해요?",
"ja": "アトーチャで乗り換えですか？",
"zh": "要在阿托查换乘吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-14",
"level": "travel",
"formula": "¿Dónde hago transbordo?",
"slot": {
"en": "No slot — but add “para…” + place.",
"ko": "슬롯 없음 — para + 장소를 붙여요.",
"ja": "スロットなし——para ＋場所を付けます。",
"zh": "没有空格，可加 para + 地点。"
},
"nuance": {
"en": "Asking where the transfer is.",
"ko": "환승 지점 묻기.",
"ja": "乗り換え場所を尋ねる。",
"zh": "问在哪里换乘。"
},
"ex": [
{
"es": "¿Dónde hago transbordo para el aeropuerto?",
"t": {
"en": "Where do I transfer for the airport?",
"ko": "공항 가려면 어디서 갈아타요?",
"ja": "空港へはどこで乗り換えますか？",
"zh": "去机场在哪里换乘？"
}
},
{
"es": "¿Dónde hago transbordo?",
"t": {
"en": "Where do I transfer?",
"ko": "어디서 갈아타요?",
"ja": "どこで乗り換えますか？",
"zh": "在哪里换乘？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-15",
"level": "travel",
"formula": "¿Cuánto tarda?",
"slot": {
"en": "No slot — add “en llegar”.",
"ko": "슬롯 없음 — en llegar를 붙여요.",
"ja": "スロットなし——en llegar を付けます。",
"zh": "没有空格，可加 en llegar。"
},
"nuance": {
"en": "Asking how long it takes.",
"ko": "얼마나 걸리는지 묻기.",
"ja": "どれくらいかかるか尋ねる。",
"zh": "问要多久。"
},
"ex": [
{
"es": "¿Cuánto tarda en llegar?",
"t": {
"en": "How long does it take to get there?",
"ko": "가는 데 얼마나 걸려요?",
"ja": "着くまでどれくらいかかりますか？",
"zh": "到那里要多久？"
}
},
{
"es": "¿Cuánto tarda el trayecto?",
"t": {
"en": "How long does the journey take?",
"ko": "구간이 얼마나 걸려요?",
"ja": "道のりはどれくらいですか？",
"zh": "路程要多久？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-16",
"level": "travel",
"formula": "¿Está incluido [A]?",
"slot": {
"en": "A: what you think is included (el desayuno).",
"ko": "A: 포함이라고 생각하는 것 (el desayuno).",
"ja": "A：含まれていると思うもの（el desayuno）。",
"zh": "A：你以为包含的东西（el desayuno）。"
},
"nuance": {
"en": "Check what comes with the price.",
"ko": "가격에 뭐가 포함됐는지 확인.",
"ja": "値段に何が含まれるか確認。",
"zh": "确认价格里包含什么。"
},
"ex": [
{
"es": "¿Está incluido el desayuno?",
"t": {
"en": "Is breakfast included?",
"ko": "아침 식사 포함이에요?",
"ja": "朝食は含まれていますか？",
"zh": "包含早餐吗？"
}
},
{
"es": "¿Está incluido el IVA?",
"t": {
"en": "Is VAT included?",
"ko": "부가세 포함이에요?",
"ja": "付加価値税は含まれていますか？",
"zh": "含税吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-17",
"level": "travel",
"formula": "Tengo una reserva [A]",
"slot": {
"en": "A: a nombre de + name / para + number of people.",
"ko": "A: a nombre de + 이름 / para + 인원.",
"ja": "A：a nombre de ＋名前／para ＋人数。",
"zh": "A：a nombre de + 姓名／para + 人数。"
},
"nuance": {
"en": "Saying you have a booking at a hotel or restaurant.",
"ko": "호텔·식당에서 예약이 있다고 말하기.",
"ja": "ホテルやレストランで予約があると伝える。",
"zh": "在酒店或餐厅说明自己有预订。"
},
"ex": [
{
"es": "Tengo una reserva a nombre de Kim.",
"t": {
"en": "I have a reservation under Kim.",
"ko": "김 이름으로 예약했어요.",
"ja": "キムの名前で予約しています。",
"zh": "我用 Kim 的名字预订了。"
}
},
{
"es": "Tengo una reserva para dos personas.",
"t": {
"en": "I have a reservation for two people.",
"ko": "두 명으로 예약했어요.",
"ja": "二人で予約しています。",
"zh": "我订了两个人的位子。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-18",
"level": "travel",
"formula": "Una habitación [A], por favor",
"slot": {
"en": "A: doble, individual, con vistas al mar…",
"ko": "A: doble, individual, con vistas al mar…",
"ja": "A：doble, individual, con vistas al mar…",
"zh": "A：doble、individual、con vistas al mar…"
},
"nuance": {
"en": "Asking for a room with a description.",
"ko": "원하는 방을 설명해 요청.",
"ja": "希望の部屋を説明して頼む。",
"zh": "描述想要的房间。"
},
"ex": [
{
"es": "Una habitación doble con vistas al mar, por favor.",
"t": {
"en": "A double room with sea views, please.",
"ko": "바다가 보이는 더블룸 부탁해요.",
"ja": "海の見えるダブルルームをお願いします。",
"zh": "请给我一间海景双人房。"
}
},
{
"es": "Una habitación individual para dos noches, por favor.",
"t": {
"en": "A single room for two nights, please.",
"ko": "1인실로 이틀 묵을게요.",
"ja": "シングルを2泊お願いします。",
"zh": "单人间住两晚，谢谢。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-19",
"level": "travel",
"formula": "¿Tiene [A] libre?",
"slot": {
"en": "A: a room or a table.",
"ko": "A: 방 또는 자리.",
"ja": "A：部屋か席。",
"zh": "A：房间或位子。"
},
"nuance": {
"en": "Asking if something is available right now.",
"ko": "지금 이용 가능한지 묻기.",
"ja": "今空いているか尋ねる。",
"zh": "问现在是否有空。"
},
"ex": [
{
"es": "¿Tiene una habitación libre?",
"t": {
"en": "Do you have a room available?",
"ko": "빈 방 있어요?",
"ja": "空いている部屋はありますか？",
"zh": "有空房吗？"
}
},
{
"es": "¿Tiene una mesa libre?",
"t": {
"en": "Do you have a free table?",
"ko": "빈자리 있어요?",
"ja": "空いている席はありますか？",
"zh": "有空位吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-20",
"level": "travel",
"formula": "Me pone [A], por favor",
"slot": {
"en": "A: what you order at the bar.",
"ko": "A: 바에서 주문할 것.",
"ja": "A：バルで注文するもの。",
"zh": "A：在酒吧点的东西。"
},
"nuance": {
"en": "The Spain bar classic: “let me have …, please”.",
"ko": "스페인 바의 단골: '~ 주세요'.",
"ja": "スペインのバルの定番：「〜をください」。",
"zh": "西班牙酒吧经典：“请给我来……”。"
},
"ex": [
{
"es": "Me pone un café solo, por favor.",
"t": {
"en": "Let me have an espresso, please.",
"ko": "에스프레소 한 잔 주세요.",
"ja": "エスプレッソを一つお願いします。",
"zh": "请给我一杯浓缩咖啡。"
}
},
{
"es": "Me pone dos cañas, por favor.",
"t": {
"en": "Two small draft beers, please.",
"ko": "생맥주 작은 걸로 두 잔 주세요.",
"ja": "生ビールを二つお願いします。",
"zh": "请来两小杯生啤。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-21",
"level": "travel",
"formula": "¿Me puede dar [A]?",
"slot": {
"en": "A: what you need (una bolsa, el menú).",
"ko": "A: 필요한 것 (una bolsa, el menú).",
"ja": "A：必要なもの（una bolsa, el menú）。",
"zh": "A：你需要的东西（una bolsa, el menú）。"
},
"nuance": {
"en": "Polite request with usted.",
"ko": "usted로 정중하게 요청.",
"ja": "usted で丁寧に頼む。",
"zh": "用 usted 礼貌请求。"
},
"ex": [
{
"es": "¿Me puede dar una bolsa?",
"t": {
"en": "Can you give me a bag?",
"ko": "봉투 하나 주시겠어요?",
"ja": "袋をもらえますか？",
"zh": "能给我一个袋子吗？"
}
},
{
"es": "¿Me puede dar el menú?",
"t": {
"en": "Can you give me the menu?",
"ko": "메뉴 주시겠어요?",
"ja": "メニューをいただけますか？",
"zh": "能给我菜单吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-22",
"level": "travel",
"formula": "¿Me puede traer [A]?",
"slot": {
"en": "A: what you want brought to the table.",
"ko": "A: 테이블로 가져다 달라고 할 것.",
"ja": "A：テーブルに持ってきてほしいもの。",
"zh": "A：想让对方拿到桌上的东西。"
},
"nuance": {
"en": "For waiters: “could you bring me…?”.",
"ko": "웨이터에게: '~가져다 주시겠어요?'.",
"ja": "ウェイターに「〜を持ってきてもらえますか」。",
"zh": "对服务员说：“能给我拿……吗？”"
},
"ex": [
{
"es": "¿Me puede traer la cuenta?",
"t": {
"en": "Can you bring me the bill?",
"ko": "계산서 가져다 주시겠어요?",
"ja": "お会計を持ってきてもらえますか？",
"zh": "能把账单拿来吗？"
}
},
{
"es": "¿Me puede traer un vaso de agua?",
"t": {
"en": "Can you bring me a glass of water?",
"ko": "물 한 잔 가져다 주시겠어요?",
"ja": "水を一杯持ってきてもらえますか？",
"zh": "能给我一杯水吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-23",
"level": "travel",
"formula": "¿Me puede ayudar?",
"slot": {
"en": "No slot — add “con [A]”.",
"ko": "슬롯 없음 — con [A]를 붙여요.",
"ja": "スロットなし——con [A] を付けます。",
"zh": "没有空格，可加 con [A]。"
},
"nuance": {
"en": "A simple, always-ok way to ask for help.",
"ko": "언제나 통하는 도움 요청.",
"ja": "いつでも使える助けの求め方。",
"zh": "随时可用的求助句。"
},
"ex": [
{
"es": "¿Me puede ayudar?",
"t": {
"en": "Can you help me?",
"ko": "도와주실 수 있어요?",
"ja": "手伝っていただけますか？",
"zh": "您能帮我吗？"
}
},
{
"es": "¿Me puede ayudar con esta maleta?",
"t": {
"en": "Can you help me with this suitcase?",
"ko": "이 가방 좀 도와주실 수 있어요?",
"ja": "このスーツケースを手伝っていただけますか？",
"zh": "您能帮我拿一下这个行李箱吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-24",
"level": "travel",
"formula": "¿Me lo pone [A], por favor?",
"slot": {
"en": "A: para llevar / para tomar aquí.",
"ko": "A: para llevar / para tomar aquí.",
"ja": "A：para llevar／para tomar aquí。",
"zh": "A：para llevar／para tomar aquí。"
},
"nuance": {
"en": "Asking whether to take away or eat here.",
"ko": "포장인지 매장인지 말할 때.",
"ja": "持ち帰りか店内かを伝える。",
"zh": "说明外带还是堂食。"
},
"ex": [
{
"es": "¿Me lo pone para llevar, por favor?",
"t": {
"en": "Can I have it to go, please?",
"ko": "포장해 주시겠어요?",
"ja": "持ち帰りにしてもらえますか？",
"zh": "能帮我打包吗？"
}
},
{
"es": "¿Me lo pone para tomar aquí?",
"t": {
"en": "Can I have it to eat here?",
"ko": "여기서 먹을게요.",
"ja": "店内で食べます。",
"zh": "我在这里吃。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-25",
"level": "travel",
"formula": "¿Me lo puede [A]?",
"slot": {
"en": "A: an infinitive (repetir, calentar, cambiar…).",
"ko": "A: 동사원형 (repetir, calentar, cambiar…).",
"ja": "A：動詞の原形（repetir, calentar, cambiar…）。",
"zh": "A：动词原形（repetir, calentar, cambiar…）。"
},
"nuance": {
"en": "Ask for one service in a very flexible way.",
"ko": "아주 유연한 서비스 요청 문형.",
"ja": "とても応用のきく依頼文。",
"zh": "非常灵活的服务请求句。"
},
"ex": [
{
"es": "¿Me lo puede repetir?",
"t": {
"en": "Can you repeat it for me?",
"ko": "다시 말해 주시겠어요?",
"ja": "もう一度言っていただけますか？",
"zh": "您能再说一遍吗？"
}
},
{
"es": "¿Me lo puede calentar?",
"t": {
"en": "Can you heat it up for me?",
"ko": "데워 주시겠어요?",
"ja": "温めていただけますか？",
"zh": "能帮我加热一下吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-26",
"level": "travel",
"formula": "¿Aceptan [A]?",
"slot": {
"en": "A: tarjeta, efectivo, euros…",
"ko": "A: tarjeta, efectivo, euros…",
"ja": "A：tarjeta, efectivo, euros…",
"zh": "A：tarjeta、efectivo、euros…"
},
"nuance": {
"en": "Check the payment method before you order.",
"ko": "주문 전에 결제 수단 확인.",
"ja": "注文前に支払い方法を確認。",
"zh": "点餐前确认付款方式。"
},
"ex": [
{
"es": "¿Aceptan tarjeta?",
"t": {
"en": "Do you accept cards?",
"ko": "카드 되세요?",
"ja": "カードは使えますか？",
"zh": "可以刷卡吗？"
}
},
{
"es": "¿Aceptan euros?",
"t": {
"en": "Do you accept euros?",
"ko": "유로 받으세요?",
"ja": "ユーロは使えますか？",
"zh": "收欧元吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-27",
"level": "travel",
"formula": "¿Puedo pagar con [A]?",
"slot": {
"en": "A: tarjeta, efectivo, móvil.",
"ko": "A: tarjeta, efectivo, móvil.",
"ja": "A：tarjeta, efectivo, móvil。",
"zh": "A：tarjeta、efectivo、móvil。"
},
"nuance": {
"en": "Asking to pay with a specific method.",
"ko": "특정 수단으로 결제 가능한지.",
"ja": "特定の支払い方法が使えるか。",
"zh": "问能否用某种方式付款。"
},
"ex": [
{
"es": "¿Puedo pagar con tarjeta?",
"t": {
"en": "Can I pay by card?",
"ko": "카드로 계산할 수 있어요?",
"ja": "カードで払えますか？",
"zh": "可以刷卡吗？"
}
},
{
"es": "¿Puedo pagar con el móvil?",
"t": {
"en": "Can I pay with my phone?",
"ko": "휴대폰으로 결제할 수 있어요?",
"ja": "スマホで払えますか？",
"zh": "可以用手机付吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-28",
"level": "travel",
"formula": "¿Tienen [A]?",
"slot": {
"en": "A: what you want to ask for.",
"ko": "A: 묻고 싶은 것.",
"ja": "A：尋ねたいもの。",
"zh": "A：想询问的东西。"
},
"nuance": {
"en": "The general “do you have…?” for shops and cafés.",
"ko": "가게·카페의 기본 '~있어요?'.",
"ja": "店やカフェの基本の「ありますか？」。",
"zh": "商店和咖啡馆通用的“有……吗？”。"
},
"ex": [
{
"es": "¿Tienen menú en inglés?",
"t": {
"en": "Do you have an English menu?",
"ko": "영어 메뉴 있어요?",
"ja": "英語のメニューはありますか？",
"zh": "有英文菜单吗？"
}
},
{
"es": "¿Tienen algo sin gluten?",
"t": {
"en": "Do you have anything gluten-free?",
"ko": "글루텐 프리 메뉴 있어요?",
"ja": "グルテンフリーのものはありますか？",
"zh": "有无麸质的吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-29",
"level": "travel",
"formula": "¿Qué me recomienda?",
"slot": {
"en": "No slot — add “para…” + need.",
"ko": "슬롯 없음 — para + 필요를 붙여요.",
"ja": "スロットなし——para ＋希望を付けます。",
"zh": "没有空格，可加 para + 需求。"
},
"nuance": {
"en": "Let the waiter choose — you usually win.",
"ko": "웨이터에게 추천받기 — 보통 성공.",
"ja": "店員に選んでもらう——たいてい当たり。",
"zh": "让服务员推荐——通常都很好。"
},
"ex": [
{
"es": "¿Qué me recomienda?",
"t": {
"en": "What do you recommend?",
"ko": "뭐 추천해 주세요?",
"ja": "おすすめは何ですか？",
"zh": "您推荐什么？"
}
},
{
"es": "¿Qué me recomienda para cenar?",
"t": {
"en": "What do you recommend for dinner?",
"ko": "저녁으로 뭐 추천해 주세요?",
"ja": "夕食に何をおすすめしますか？",
"zh": "晚餐您推荐什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-30",
"level": "travel",
"formula": "¿Qué lleva [A]?",
"slot": {
"en": "A: a dish or drink.",
"ko": "A: 요리·음료.",
"ja": "A：料理か飲み物。",
"zh": "A：菜或饮料。"
},
"nuance": {
"en": "Asking what is in a dish — great for allergies.",
"ko": "요리에 뭐가 들어가는지 — 알레르기 확인에 좋아요.",
"ja": "料理の中身を尋ねる——アレルギー確認に便利。",
"zh": "问菜里有什么——查过敏很好用。"
},
"ex": [
{
"es": "¿Qué lleva la paella?",
"t": {
"en": "What is in the paella?",
"ko": "파에야에 뭐가 들어가요?",
"ja": "パエリアには何が入っていますか？",
"zh": "海鲜饭里放什么？"
}
},
{
"es": "¿Qué lleva esta salsa?",
"t": {
"en": "What is in this sauce?",
"ko": "이 소스에 뭐가 들어가요?",
"ja": "このソースには何が入っていますか？",
"zh": "这个酱汁里有什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-31",
"level": "travel",
"formula": "Soy alérgico a [A]",
"slot": {
"en": "A: el marisco, los frutos secos, el gluten…",
"ko": "A: el marisco, los frutos secos, el gluten…",
"ja": "A：el marisco, los frutos secos, el gluten…",
"zh": "A：el marisco、los frutos secos、el gluten…"
},
"nuance": {
"en": "Women say alérgica. Say it clearly before ordering.",
"ko": "여성은 alérgica. 주문 전에 또렷하게.",
"ja": "女性は alérgica。注文前にしっかり伝えます。",
"zh": "女性说 alérgica。点餐前清楚说出。"
},
"ex": [
{
"es": "Soy alérgico al marisco.",
"t": {
"en": "I'm allergic to seafood.",
"ko": "해산물 알레르기가 있어요.",
"ja": "シーフードアレルギーがあります。",
"zh": "我对海鲜过敏。"
}
},
{
"es": "Soy alérgica a los frutos secos.",
"t": {
"en": "I'm allergic to nuts.",
"ko": "견과류 알레르기가 있어요.",
"ja": "ナッツアレルギーがあります。",
"zh": "我对坚果过敏。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-32",
"level": "travel",
"formula": "Sin [A], por favor",
"slot": {
"en": "A: an ingredient you want left out.",
"ko": "A: 빼 달라고 할 재료.",
"ja": "A：抜いてほしい材料。",
"zh": "A：要去掉的配料。"
},
"nuance": {
"en": "“Without …, please” — short and understood everywhere.",
"ko": "'~빼고요' — 짧고 어디서나 통해요.",
"ja": "「〜なしで」——短くてどこでも通じる。",
"zh": "“不要……，谢谢”——短小到处都懂。"
},
"ex": [
{
"es": "Sin cebolla, por favor.",
"t": {
"en": "Without onion, please.",
"ko": "양파는 빼 주세요.",
"ja": "玉ねぎなしでお願いします。",
"zh": "请不要放洋葱。"
}
},
{
"es": "Sin hielo, por favor.",
"t": {
"en": "Without ice, please.",
"ko": "얼음은 빼 주세요.",
"ja": "氷なしでお願いします。",
"zh": "请不要加冰。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-33",
"level": "travel",
"formula": "Para mí, [A]",
"slot": {
"en": "A: what you are ordering.",
"ko": "A: 주문할 것.",
"ja": "A：注文するもの。",
"zh": "A：你要点的东西。"
},
"nuance": {
"en": "Ordering for yourself in a group.",
"ko": "여러 명일 때 본인 주문.",
"ja": "グループで自分の分を注文。",
"zh": "一群人里点自己那份。"
},
"ex": [
{
"es": "Para mí, una ensalada, por favor.",
"t": {
"en": "For me, a salad, please.",
"ko": "저는 샐러드 하나요.",
"ja": "私はサラダをお願いします。",
"zh": "我要一份沙拉。"
}
},
{
"es": "Para mí, un vino tinto.",
"t": {
"en": "For me, a red wine.",
"ko": "저는 레드와인 한 잔.",
"ja": "私は赤ワインを。",
"zh": "我要一杯红酒。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-34",
"level": "travel",
"formula": "De primero [A], de segundo [B]",
"slot": {
"en": "A: starter; B: main course.",
"ko": "A: 전채, B: 메인.",
"ja": "A：前菜、B：メイン。",
"zh": "A：前菜；B：主菜。"
},
"nuance": {
"en": "The Spanish set menu has a first and a second plate.",
"ko": "스페인 정식은 첫 번째 요리와 메인이 있어요.",
"ja": "スペインの定食は前菜とメインがあります。",
"zh": "西班牙套餐分第一道和主菜。"
},
"ex": [
{
"es": "De primero, la sopa; de segundo, el pollo.",
"t": {
"en": "Starter: soup; main: chicken.",
"ko": "전채는 수프, 메인은 치킨이요.",
"ja": "前菜にスープ、メインにチキンを。",
"zh": "第一道汤，主菜鸡肉。"
}
},
{
"es": "De primero una ensalada, de segundo el pescado.",
"t": {
"en": "Starter salad, main fish.",
"ko": "전채 샐러드, 메인 생선이요.",
"ja": "前菜サラダ、メイン魚で。",
"zh": "前菜沙拉，主菜鱼。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-35",
"level": "travel",
"formula": "¿Me lo puede envolver [A]?",
"slot": {
"en": "A: para regalo.",
"ko": "A: para regalo.",
"ja": "A：para regalo。",
"zh": "A：para regalo。"
},
"nuance": {
"en": "Asking for gift wrapping.",
"ko": "선물 포장 요청.",
"ja": "ギフトラッピングのお願い。",
"zh": "请求包装成礼物。"
},
"ex": [
{
"es": "¿Me lo puede envolver para regalo?",
"t": {
"en": "Can you gift-wrap it for me?",
"ko": "선물 포장해 주실 수 있어요?",
"ja": "ギフト包装してもらえますか？",
"zh": "能帮我包成礼物吗？"
}
},
{
"es": "¿Me lo puede envolver, por favor?",
"t": {
"en": "Can you wrap it, please?",
"ko": "포장해 주시겠어요?",
"ja": "包んでもらえますか？",
"zh": "能帮我包一下吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-36",
"level": "travel",
"formula": "¿Me da una bolsa?",
"slot": {
"en": "No slot — add “de papel”.",
"ko": "슬롯 없음 — de papel를 붙여요.",
"ja": "スロットなし——de papel を付けます。",
"zh": "没有空格，可加 de papel。"
},
"nuance": {
"en": "A simple request for a bag.",
"ko": "봉투 요청.",
"ja": "袋をお願いする。",
"zh": "要个袋子。"
},
"ex": [
{
"es": "¿Me da una bolsa, por favor?",
"t": {
"en": "Can I have a bag, please?",
"ko": "봉투 하나 주시겠어요?",
"ja": "袋を一枚もらえますか？",
"zh": "能给我一个袋子吗？"
}
},
{
"es": "¿Me da una bolsa de papel?",
"t": {
"en": "Can I have a paper bag?",
"ko": "종이봉투 주시겠어요?",
"ja": "紙袋をもらえますか？",
"zh": "能给我一个纸袋吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-37",
"level": "travel",
"formula": "¿Puedo probármelo?",
"slot": {
"en": "No slot — add “en otra talla”.",
"ko": "슬롯 없음 — en otra talla를 붙여요.",
"ja": "スロットなし——en otra talla を付けます。",
"zh": "没有空格，可加 en otra talla。"
},
"nuance": {
"en": "Asking to try on clothes.",
"ko": "옷을 입어 봐도 되는지.",
"ja": "服を試着してよいか。",
"zh": "问能否试穿。"
},
"ex": [
{
"es": "¿Puedo probármelo?",
"t": {
"en": "Can I try it on?",
"ko": "입어 봐도 돼요?",
"ja": "試着してもいいですか？",
"zh": "可以试穿吗？"
}
},
{
"es": "¿Puedo probármelo en otra talla?",
"t": {
"en": "Can I try it in another size?",
"ko": "다른 사이즈로 입어 봐도 돼요?",
"ja": "別サイズで試着できますか？",
"zh": "能试别的尺码吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-38",
"level": "travel",
"formula": "¿Tiene [A] en otra talla?",
"slot": {
"en": "A: the item.",
"ko": "A: 물건.",
"ja": "A：品物。",
"zh": "A：物品。"
},
"nuance": {
"en": "Asking for another size.",
"ko": "다른 사이즈가 있는지.",
"ja": "別サイズがあるか。",
"zh": "问有没有别的尺码。"
},
"ex": [
{
"es": "¿Tiene este jersey en otra talla?",
"t": {
"en": "Do you have this sweater in another size?",
"ko": "이 스웨터 다른 사이즈 있어요?",
"ja": "このセーターの別サイズはありますか？",
"zh": "这件毛衣有别的尺码吗？"
}
},
{
"es": "¿Tiene esto en talla M?",
"t": {
"en": "Do you have this in size M?",
"ko": "이거 M 사이즈 있어요?",
"ja": "これはMサイズがありますか？",
"zh": "这个有 M 码吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-39",
"level": "travel",
"formula": "¿Esto está [A]?",
"slot": {
"en": "A: de oferta, rebajado, incluido.",
"ko": "A: de oferta, rebajado, incluido.",
"ja": "A：de oferta, rebajado, incluido。",
"zh": "A：de oferta、rebajado、incluido。"
},
"nuance": {
"en": "Check whether the price is special.",
"ko": "가격이 특별한지 확인.",
"ja": "価格が特別か確認。",
"zh": "确认价格是否特殊。"
},
"ex": [
{
"es": "¿Esto está de oferta?",
"t": {
"en": "Is this on offer?",
"ko": "이거 할인 중이에요?",
"ja": "これは特売ですか？",
"zh": "这个在打折吗？"
}
},
{
"es": "¿Esto está rebajado?",
"t": {
"en": "Is this discounted?",
"ko": "이거 세일 중이에요?",
"ja": "これは値引きされていますか？",
"zh": "这个是打折的吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-40",
"level": "travel",
"formula": "¿Me hace un descuento?",
"slot": {
"en": "No slot — add “por…” + reason.",
"ko": "슬롯 없음 — por + 이유를 붙여요.",
"ja": "スロットなし——por ＋理由を付けます。",
"zh": "没有空格，可加 por + 理由。"
},
"nuance": {
"en": "Asking for a discount at a market, politely.",
"ko": "시장에서 정중하게 할인 요청.",
"ja": "市場で丁寧に値引き交渉。",
"zh": "在市场礼貌地要折扣。"
},
"ex": [
{
"es": "¿Me hace un descuento?",
"t": {
"en": "Can you give me a discount?",
"ko": "깎아 주실 수 있어요?",
"ja": "まけてもらえますか？",
"zh": "能便宜点吗？"
}
},
{
"es": "¿Me hace un descuento si llevo dos?",
"t": {
"en": "Can you give me a discount if I take two?",
"ko": "두 개 사면 깎아 주실 수 있어요?",
"ja": "二つ買ったらまけてもらえますか？",
"zh": "买两个能便宜点吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-41",
"level": "travel",
"formula": "¿Dónde está la caja?",
"slot": {
"en": "No slot — add “para pagar”.",
"ko": "슬롯 없음 — para pagar를 붙여요.",
"ja": "スロットなし——para pagar を付けます。",
"zh": "没有空格，可加 para pagar。"
},
"nuance": {
"en": "Finding the checkout in a shop.",
"ko": "가게에서 계산대 찾기.",
"ja": "店でレジを探す。",
"zh": "在店里找收银台。"
},
"ex": [
{
"es": "¿Dónde está la caja, por favor?",
"t": {
"en": "Where is the checkout, please?",
"ko": "계산대가 어디예요?",
"ja": "レジはどこですか？",
"zh": "请问收银台在哪里？"
}
},
{
"es": "¿Dónde está la caja para pagar?",
"t": {
"en": "Where is the checkout to pay?",
"ko": "계산하는 곳이 어디예요?",
"ja": "お会計のレジはどこですか？",
"zh": "付钱的收银台在哪里？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-42",
"level": "travel",
"formula": "¿Cómo se va a [A]?",
"slot": {
"en": "A: a place.",
"ko": "A: 장소.",
"ja": "A：場所。",
"zh": "A：地点。"
},
"nuance": {
"en": "Asking “how do you get to…?”.",
"ko": "'~는 어떻게 가요?'라고 묻기.",
"ja": "「〜へはどう行きますか」と尋ねる。",
"zh": "问“去……怎么走？”。"
},
"ex": [
{
"es": "¿Cómo se va a la playa?",
"t": {
"en": "How do you get to the beach?",
"ko": "해변은 어떻게 가요?",
"ja": "ビーチへはどう行きますか？",
"zh": "去海滩怎么走？"
}
},
{
"es": "¿Cómo se va al centro?",
"t": {
"en": "How do you get to the museum?",
"ko": "박물관은 어떻게 가요?",
"ja": "博物館へはどう行きますか？",
"zh": "去博物馆怎么走？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-43",
"level": "travel",
"formula": "Gire a la [A]",
"slot": {
"en": "A: derecha / izquierda.",
"ko": "A: derecha / izquierda.",
"ja": "A：derecha／izquierda。",
"zh": "A：derecha／izquierda。"
},
"nuance": {
"en": "Directions heard: “turn right / left”. For tú: “Gira”.",
"ko": "'오른쪽/왼쪽으로 도세요'. 반말은 Gira.",
"ja": "道案内で「右／左へ曲がる」。tú は Gira。",
"zh": "听到的指路：“向右／左转”。用 tú 是 Gira。"
},
"ex": [
{
"es": "Gire a la derecha en el semáforo.",
"t": {
"en": "Turn right at the traffic light.",
"ko": "신호등에서 오른쪽으로 도세요.",
"ja": "信号で右に曲がってください。",
"zh": "在红绿灯处右转。"
}
},
{
"es": "Gire a la izquierda después del banco.",
"t": {
"en": "Turn left after the bank.",
"ko": "은행 지나서 왼쪽으로 도세요.",
"ja": "銀行の先を左に曲がってください。",
"zh": "过银行后左转。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-44",
"level": "travel",
"formula": "Siga todo recto",
"slot": {
"en": "No slot — add “hasta…” + landmark.",
"ko": "슬롯 없음 — hasta + 지형지를 붙여요.",
"ja": "スロットなし——hasta ＋目印を付けます。",
"zh": "没有空格，可加 hasta + 地标。"
},
"nuance": {
"en": "You will hear this a lot: “keep going straight”.",
"ko": "자주 듣는 말: '곧장 가세요'.",
"ja": "よく聞く言葉：「まっすぐ進んでください」。",
"zh": "会常听到：“一直往前走”。"
},
"ex": [
{
"es": "Siga todo recto, por favor.",
"t": {
"en": "Go straight ahead, please.",
"ko": "곧장 가세요.",
"ja": "まっすぐ進んでください。",
"zh": "请一直往前走。"
}
},
{
"es": "Siga todo recto hasta la plaza.",
"t": {
"en": "Go straight on to the square.",
"ko": "광장까지 곧장 가세요.",
"ja": "広場までまっすぐ行ってください。",
"zh": "一直走到广场。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-45",
"level": "travel",
"formula": "¿Está cerca de aquí?",
"slot": {
"en": "No slot — add the place at the start.",
"ko": "슬롯 없음 — 앞에 장소를 붙여요.",
"ja": "スロットなし——前に場所を付けます。",
"zh": "没有空格，可在前面加地点。"
},
"nuance": {
"en": "Confirming it's walkable.",
"ko": "걸어갈 거리인지 확인.",
"ja": "歩ける距離か確認。",
"zh": "确认能不能走过去。"
},
"ex": [
{
"es": "¿Está cerca de aquí?",
"t": {
"en": "Is it near here?",
"ko": "여기서 가까워요?",
"ja": "ここから近いですか？",
"zh": "离这儿近吗？"
}
},
{
"es": "¿El metro está cerca de aquí?",
"t": {
"en": "Is the metro near here?",
"ko": "지하철이 여기서 가까워요?",
"ja": "地下鉄はここから近いですか？",
"zh": "地铁离这儿近吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-46",
"level": "travel",
"formula": "¿Cuántas paradas son?",
"slot": {
"en": "No slot — add “hasta…” + place.",
"ko": "슬롯 없음 — hasta + 장소를 붙여요.",
"ja": "スロットなし——hasta ＋場所を付けます。",
"zh": "没有空格，可加 hasta + 地点。"
},
"nuance": {
"en": "Asking how many stops on the metro or bus.",
"ko": "지하철·버스 몇 정거장인지.",
"ja": "地下鉄・バスで何站か。",
"zh": "问地铁或公交有几站。"
},
"ex": [
{
"es": "¿Cuántas paradas son hasta el centro?",
"t": {
"en": "How many stops is it to the center?",
"ko": "시내까지 몇 정거장이에요?",
"ja": "中心街まで何站ですか？",
"zh": "到市中心有几站？"
}
},
{
"es": "¿Cuántas paradas son?",
"t": {
"en": "How many stops is it?",
"ko": "몇 정거장이에요?",
"ja": "何站ですか？",
"zh": "有几站？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-47",
"level": "travel",
"formula": "¿Me avisa cuando [A]?",
"slot": {
"en": "A: a clause (lleguemos…).",
"ko": "A: 절 (lleguemos…).",
"ja": "A：節（lleguemos…）。",
"zh": "A：从句（lleguemos…）。"
},
"nuance": {
"en": "Asking the driver to tell you when to get off.",
"ko": "기사에게 내릴 곳을 알려 달라고.",
"ja": "運転手に降りる所を教えてと頼む。",
"zh": "请司机到站提醒你。"
},
"ex": [
{
"es": "¿Me avisa cuando lleguemos?",
"t": {
"en": "Will you tell me when we arrive?",
"ko": "도착하면 알려 주시겠어요?",
"ja": "着いたら教えていただけますか？",
"zh": "到了您能告诉我吗？"
}
},
{
"es": "¿Me avisa cuando sea mi parada?",
"t": {
"en": "Will you tell me when it's my stop?",
"ko": "제 정류장이면 알려 주시겠어요?",
"ja": "私の停留所なら教えていただけますか？",
"zh": "到我的站能告诉我吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-48",
"level": "travel",
"formula": "¿Cuál es la próxima parada?",
"slot": {
"en": "No slot — plural: “¿Cuáles son…?”.",
"ko": "슬롯 없음 — 복수는 ¿Cuáles son…?.",
"ja": "スロットなし——複数は ¿Cuáles son…?。",
"zh": "没有空格，复数用 ¿Cuáles son…?。"
},
"nuance": {
"en": "Checking where you are on the line.",
"ko": "노선에서 지금 어디인지 확인.",
"ja": "路線のどこにいるか確認。",
"zh": "确认自己到哪站了。"
},
"ex": [
{
"es": "¿Cuál es la próxima parada?",
"t": {
"en": "What is the next stop?",
"ko": "다음 정류장이 어디예요?",
"ja": "次の停留所はどこですか？",
"zh": "下一站是哪里？"
}
},
{
"es": "¿Cuál es la próxima parada del metro?",
"t": {
"en": "What is the next metro stop?",
"ko": "다음 지하철 역이 어디예요?",
"ja": "次の地下鉄の駅はどこですか？",
"zh": "下一站地铁是哪里？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-49",
"level": "travel",
"formula": "¿Se puede [A]?",
"slot": {
"en": "A: an infinitive (entrar, aparcar, fumar).",
"ko": "A: 동사원형 (entrar, aparcar, fumar).",
"ja": "A：動詞の原形（entrar, aparcar, fumar）。",
"zh": "A：动词原形（entrar, aparcar, fumar）。"
},
"nuance": {
"en": "General “is it allowed to…?”.",
"ko": "일반적인 '~해도 되나요?'.",
"ja": "一般的な「〜してもいいですか」。",
"zh": "一般性的“可以……吗？”。"
},
"ex": [
{
"es": "¿Se puede entrar con el perro?",
"t": {
"en": "Can you go in with the dog?",
"ko": "개랑 들어가도 돼요?",
"ja": "犬と入ってもいいですか？",
"zh": "可以带狗进去吗？"
}
},
{
"es": "¿Se puede aparcar aquí?",
"t": {
"en": "Can you park here?",
"ko": "여기 주차할 수 있어요?",
"ja": "ここに駐車できますか？",
"zh": "这里可以停车吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-50",
"level": "travel",
"formula": "¿Está permitido [A]?",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "Asking about rules in a formal setting.",
"ko": "격식 있는 규칙 확인.",
"ja": "改まった場でのルール確認。",
"zh": "正式场合询问规则。"
},
"ex": [
{
"es": "¿Está permitido hacer fotos aquí?",
"t": {
"en": "Is taking photos allowed here?",
"ko": "여기서 사진 찍어도 되나요?",
"ja": "ここで写真を撮ってもいいですか？",
"zh": "这里允许拍照吗？"
}
},
{
"es": "¿Está permitido pagar con tarjeta?",
"t": {
"en": "Is card payment allowed?",
"ko": "카드 결제 되나요?",
"ja": "カード払いは可能ですか？",
"zh": "允许刷卡吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-51",
"level": "travel",
"formula": "Me hace falta [A]",
"slot": {
"en": "A: a noun or an infinitive.",
"ko": "A: 명사 또는 동사원형.",
"ja": "A：名詞か動詞の原形。",
"zh": "A：名词或动词原形。"
},
"nuance": {
"en": "“I need…” — the Spanish you hear in real life.",
"ko": "'~가 필요해요' — 실제 생활에서 자주 듣는 표현.",
"ja": "「〜が必要だ」——実際の生活でよく聞く言い方。",
"zh": "“我需要……”——生活中常听到的说法。"
},
"ex": [
{
"es": "Me hace falta un médico.",
"t": {
"en": "I need a doctor.",
"ko": "의사가 필요해요.",
"ja": "医者が必要です。",
"zh": "我需要医生。"
}
},
{
"es": "Me hace falta llamar a mi embajada.",
"t": {
"en": "I need to call my embassy.",
"ko": "대사관에 전화해야 해요.",
"ja": "大使館に電話する必要があります。",
"zh": "我需要给大使馆打电话。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-52",
"level": "travel",
"formula": "Me duele [A]",
"slot": {
"en": "A: la cabeza, el estómago, aquí.",
"ko": "A: la cabeza, el estómago, aquí.",
"ja": "A：la cabeza, el estómago, aquí。",
"zh": "A：la cabeza、el estómago、aquí。"
},
"nuance": {
"en": "Saying where it hurts: “my … hurts”.",
"ko": "아픈 곳 말하기: '~가 아파요'.",
"ja": "痛い場所を言う：「〜が痛い」。",
"zh": "说出哪里疼。"
},
"ex": [
{
"es": "Me duele la cabeza.",
"t": {
"en": "I have a headache.",
"ko": "머리가 아파요.",
"ja": "頭が痛いです。",
"zh": "我头疼。"
}
},
{
"es": "Me duele aquí, doctor.",
"t": {
"en": "It hurts here, doctor.",
"ko": "선생님, 여기가 아파요.",
"ja": "先生、ここが痛いです。",
"zh": "医生，我这里疼。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-53",
"level": "travel",
"formula": "No me siento bien",
"slot": {
"en": "No slot — add “nada” for stronger.",
"ko": "슬롯 없음 — nada를 붙이면 더 강해요.",
"ja": "スロットなし——nada でより強調。",
"zh": "没有空格，加 nada 语气更强。"
},
"nuance": {
"en": "“I don't feel well” — the first thing to say to a doctor.",
"ko": "'몸이 안 좋아요' — 의사에게 먼저 할 말.",
"ja": "「気分が悪い」——医者にまず伝える言葉。",
"zh": "“我不舒服”——见医生先说的话。"
},
"ex": [
{
"es": "No me siento bien.",
"t": {
"en": "I don't feel well.",
"ko": "몸이 안 좋아요.",
"ja": "気分が悪いです。",
"zh": "我不舒服。"
}
},
{
"es": "No me siento nada bien.",
"t": {
"en": "I don't feel well at all.",
"ko": "정말 몸이 안 좋아요.",
"ja": "全然具合がよくありません。",
"zh": "我浑身不舒服。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-54",
"level": "travel",
"formula": "¿Hay un médico [A]?",
"slot": {
"en": "A: aquí, cerca, de guardia.",
"ko": "A: aquí, cerca, de guardia.",
"ja": "A：aquí, cerca, de guardia。",
"zh": "A：aquí、cerca、de guardia。"
},
"nuance": {
"en": "Looking for a doctor nearby.",
"ko": "근처 의사 찾기.",
"ja": "近くの医者を探す。",
"zh": "找附近的医生。"
},
"ex": [
{
"es": "¿Hay un médico cerca?",
"t": {
"en": "Is there a doctor nearby?",
"ko": "근처에 의사 있어요?",
"ja": "近くに医者はいますか？",
"zh": "附近有医生吗？"
}
},
{
"es": "¿Hay un médico de guardia?",
"t": {
"en": "Is there a doctor on call?",
"ko": "당직 의사 있어요?",
"ja": "当直医はいますか？",
"zh": "有值班医生吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-55",
"level": "travel",
"formula": "¿Dónde está el hospital [A]?",
"slot": {
"en": "A: más cercano, de la ciudad.",
"ko": "A: más cercano, de la ciudad.",
"ja": "A：más cercano, de la ciudad。",
"zh": "A：más cercano、de la ciudad。"
},
"nuance": {
"en": "Finding the nearest hospital.",
"ko": "가장 가까운 병원 찾기.",
"ja": "一番近い病院を探す。",
"zh": "找最近的医院。"
},
"ex": [
{
"es": "¿Dónde está el hospital más cercano?",
"t": {
"en": "Where is the nearest hospital?",
"ko": "가장 가까운 병원이 어디예요?",
"ja": "一番近い病院はどこですか？",
"zh": "最近的医院在哪里？"
}
},
{
"es": "¿Dónde está el hospital de la ciudad?",
"t": {
"en": "Where is the city hospital?",
"ko": "시립 병원이 어디예요?",
"ja": "市立病院はどこですか？",
"zh": "市立医院在哪里？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-56",
"level": "travel",
"formula": "Llame a [A]",
"slot": {
"en": "A: una ambulancia, la policía, un médico.",
"ko": "A: una ambulancia, la policía, un médico.",
"ja": "A：una ambulancia, la policía, un médico。",
"zh": "A：una ambulancia、la policía、un médico。"
},
"nuance": {
"en": "Asking someone to call emergency services.",
"ko": "누군가에게 긴급 기관을 불러 달라고.",
"ja": "誰かに緊急通報を頼む。",
"zh": "请别人叫急救。"
},
"ex": [
{
"es": "Llame a una ambulancia, por favor.",
"t": {
"en": "Call an ambulance, please.",
"ko": "구급차를 불러 주세요.",
"ja": "救急車を呼んでください。",
"zh": "请叫救护车。"
}
},
{
"es": "Llame a la policía, por favor.",
"t": {
"en": "Call the police, please.",
"ko": "경찰을 불러 주세요.",
"ja": "警察を呼んでください。",
"zh": "请叫警察。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-57",
"level": "travel",
"formula": "¿Me puede llamar a un taxi?",
"slot": {
"en": "No slot — add “para…” + time.",
"ko": "슬롯 없음 — para + 시간을 붙여요.",
"ja": "スロットなし——para ＋時間を付けます。",
"zh": "没有空格，可加 para + 时间。"
},
"nuance": {
"en": "Asking hotel reception to call a taxi.",
"ko": "호텔 프런트에 택시 부탁.",
"ja": "ホテルのフロントにタクシーを頼む。",
"zh": "请酒店前台叫出租车。"
},
"ex": [
{
"es": "¿Me puede llamar a un taxi?",
"t": {
"en": "Can you call me a taxi?",
"ko": "택시 좀 불러 주시겠어요?",
"ja": "タクシーを呼んでいただけますか？",
"zh": "能帮我叫辆出租车吗？"
}
},
{
"es": "¿Me puede llamar a un taxi para las ocho?",
"t": {
"en": "Can you call me a taxi for eight?",
"ko": "8시로 택시 좀 불러 주시겠어요?",
"ja": "8時にタクシーを呼んでいただけますか？",
"zh": "能帮我叫辆八点的出租车吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-58",
"level": "travel",
"formula": "¿Tiene wifi?",
"slot": {
"en": "No slot — or say “¿Hay wifi?”.",
"ko": "슬롯 없음 — ¿Hay wifi?도 돼요.",
"ja": "スロットなし——¿Hay wifi? でもOK。",
"zh": "没有空格——也可说 ¿Hay wifi?。"
},
"nuance": {
"en": "The first question in any café or hotel.",
"ko": "카페·호텔에서 첫 질문.",
"ja": "カフェやホテルで最初の質問。",
"zh": "在咖啡馆或酒店的第一问。"
},
"ex": [
{
"es": "¿Tiene wifi?",
"t": {
"en": "Do you have Wi-Fi?",
"ko": "와이파이 있어요?",
"ja": "Wi-Fiはありますか？",
"zh": "有 Wi-Fi 吗？"
}
},
{
"es": "¿Tiene wifi en la habitación?",
"t": {
"en": "Is there Wi-Fi in the room?",
"ko": "방에 와이파이 있어요?",
"ja": "部屋にWi-Fiはありますか？",
"zh": "房间里有 Wi-Fi 吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-59",
"level": "travel",
"formula": "¿Cuál es la contraseña [A]?",
"slot": {
"en": "A: del wifi, de la puerta.",
"ko": "A: del wifi, de la puerta.",
"ja": "A：del wifi, de la puerta。",
"zh": "A：del wifi、de la puerta。"
},
"nuance": {
"en": "Asking for the password.",
"ko": "비밀번호 묻기.",
"ja": "パスワードを尋ねる。",
"zh": "问密码。"
},
"ex": [
{
"es": "¿Cuál es la contraseña del wifi?",
"t": {
"en": "What is the Wi-Fi password?",
"ko": "와이파이 비밀번호가 뭐예요?",
"ja": "Wi-Fiのパスワードは何ですか？",
"zh": "Wi-Fi 密码是多少？"
}
},
{
"es": "¿Cuál es la contraseña de la puerta?",
"t": {
"en": "What is the door code?",
"ko": "문 비밀번호가 뭐예요?",
"ja": "ドアの暗証番号は何ですか？",
"zh": "门禁密码是多少？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-60",
"level": "travel",
"formula": "¿Hay ascensor?",
"slot": {
"en": "No slot — add “para…” + place.",
"ko": "슬롯 없음 — para + 장소를 붙여요.",
"ja": "スロットなし——para ＋場所を付けます。",
"zh": "没有空格，可加 para + 地点。"
},
"nuance": {
"en": "Checking accessibility before climbing stairs.",
"ko": "계단 오르기 전에 확인.",
"ja": "階段を上る前に確認。",
"zh": "上楼梯前先确认。"
},
"ex": [
{
"es": "¿Hay ascensor?",
"t": {
"en": "Is there an elevator?",
"ko": "엘리베이터 있어요?",
"ja": "エレベーターはありますか？",
"zh": "有电梯吗？"
}
},
{
"es": "¿Hay ascensor para la habitación?",
"t": {
"en": "Is there an elevator to the room?",
"ko": "방까지 엘리베이터 있어요?",
"ja": "部屋までエレベーターはありますか？",
"zh": "去房间有电梯吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-61",
"level": "travel",
"formula": "¿Puedo dejar el equipaje?",
"slot": {
"en": "No slot — add “aquí / hasta…”.",
"ko": "슬롯 없음 — aquí / hasta…를 붙여요.",
"ja": "スロットなし——aquí／hasta… を付けます。",
"zh": "没有空格，可加 aquí／hasta…。"
},
"nuance": {
"en": "Asking to leave luggage at the hotel.",
"ko": "호텔에 짐 맡기기.",
"ja": "ホテルに荷物を預ける。",
"zh": "把行李寄存在酒店。"
},
"ex": [
{
"es": "¿Puedo dejar el equipaje?",
"t": {
"en": "Can I leave my luggage?",
"ko": "짐 좀 맡길 수 있어요?",
"ja": "荷物を預かってもらえますか？",
"zh": "行李能寄存在这里吗？"
}
},
{
"es": "¿Puedo dejar el equipaje hasta las seis?",
"t": {
"en": "Can I leave my luggage until six?",
"ko": "6시까지 짐 맡길 수 있어요?",
"ja": "6時まで荷物を預かってもらえますか？",
"zh": "行李能存到六点吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-62",
"level": "travel",
"formula": "¿A qué hora es [A]?",
"slot": {
"en": "A: el desayuno, la salida, la entrada.",
"ko": "A: el desayuno, la salida, la entrada.",
"ja": "A：el desayuno, la salida, la entrada。",
"zh": "A：el desayuno、la salida、la entrada。"
},
"nuance": {
"en": "Asking when a hotel service happens.",
"ko": "호텔 서비스 시간 묻기.",
"ja": "ホテルのサービスの時間を尋ねる。",
"zh": "问酒店服务的时间。"
},
"ex": [
{
"es": "¿A qué hora es el desayuno?",
"t": {
"en": "What time is breakfast?",
"ko": "아침 식사는 몇 시예요?",
"ja": "朝食は何時ですか？",
"zh": "早餐几点？"
}
},
{
"es": "¿A qué hora es la salida?",
"t": {
"en": "What time is check-out?",
"ko": "체크아웃은 몇 시예요?",
"ja": "チェックアウトは何時ですか？",
"zh": "几点退房？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-63",
"level": "travel",
"formula": "La llave no funciona",
"slot": {
"en": "No slot — add “la tarjeta” for key card.",
"ko": "슬롯 없음 — la tarjeta를 붙여요.",
"ja": "スロットなし——la tarjeta を付けます。",
"zh": "没有空格，可加 la tarjeta。"
},
"nuance": {
"en": "Reporting a broken key or key card.",
"ko": "열쇠·키 카드가 안 되는 상황.",
"ja": "鍵やカードが使えないと伝える。",
"zh": "报告钥匙或房卡失灵。"
},
"ex": [
{
"es": "La llave no funciona.",
"t": {
"en": "The key doesn't work.",
"ko": "열쇠가 안 돼요.",
"ja": "鍵が使えません。",
"zh": "钥匙不能用。"
}
},
{
"es": "La tarjeta llave no funciona.",
"t": {
"en": "The key card doesn't work.",
"ko": "키 카드가 안 돼요.",
"ja": "キーカードが使えません。",
"zh": "房卡不能用。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-64",
"level": "travel",
"formula": "No hay [A] en la habitación",
"slot": {
"en": "A: agua caliente, toallas, jabón.",
"ko": "A: agua caliente, toallas, jabón.",
"ja": "A：agua caliente, toallas, jabón。",
"zh": "A：agua caliente、toallas、jabón。"
},
"nuance": {
"en": "Reporting something missing in the room.",
"ko": "방에 없는 것을 알리기.",
"ja": "部屋にないものを伝える。",
"zh": "报告房间缺东西。"
},
"ex": [
{
"es": "No hay agua caliente en la habitación.",
"t": {
"en": "There is no hot water in the room.",
"ko": "방에 온수가 안 나와요.",
"ja": "部屋にお湯が出ません。",
"zh": "房间里没有热水。"
}
},
{
"es": "No hay toallas en la habitación.",
"t": {
"en": "There are no towels in the room.",
"ko": "방에 수건이 없어요.",
"ja": "部屋にタオルがありません。",
"zh": "房间里没有毛巾。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-65",
"level": "travel",
"formula": "¿Puede cambiarme de habitación?",
"slot": {
"en": "No slot — add “por favor”.",
"ko": "슬롯 없음 — por favor를 붙여요.",
"ja": "スロットなし——por favor を付けます。",
"zh": "没有空格，可加 por favor。"
},
"nuance": {
"en": "Asking to move to another room.",
"ko": "다른 방으로 바꿔 달라고.",
"ja": "別の部屋に替えてほしいと頼む。",
"zh": "要求换房间。"
},
"ex": [
{
"es": "¿Puede cambiarme de habitación?",
"t": {
"en": "Can you move me to another room?",
"ko": "다른 방으로 바꿔 주실 수 있어요?",
"ja": "別の部屋に替えていただけますか？",
"zh": "能给我换个房间吗？"
}
},
{
"es": "¿Puede cambiarme de habitación? Hay mucho ruido.",
"t": {
"en": "Can you move me? It's very noisy.",
"ko": "시끄러워서 그런데 방을 바꿔 주실 수 있어요?",
"ja": "うるさいので部屋を替えていただけますか？",
"zh": "太吵了，能换个房间吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-66",
"level": "travel",
"formula": "Quiero poner una queja",
"slot": {
"en": "No slot — add “por…” + reason.",
"ko": "슬롯 없음 — por + 이유를 붙여요.",
"ja": "スロットなし——por ＋理由を付けます。",
"zh": "没有空格，可加 por + 理由。"
},
"nuance": {
"en": "Making a formal complaint.",
"ko": "정식으로 항의하기.",
"ja": "正式に苦情を言う。",
"zh": "正式投诉。"
},
"ex": [
{
"es": "Quiero poner una queja.",
"t": {
"en": "I want to make a complaint.",
"ko": "항의하고 싶어요.",
"ja": "苦情を言いたいです。",
"zh": "我要投诉。"
}
},
{
"es": "Quiero poner una queja por el ruido.",
"t": {
"en": "I want to complain about the noise.",
"ko": "소음 때문에 항의하고 싶어요.",
"ja": "騒音について苦情を言いたいです。",
"zh": "我要就噪音投诉。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-67",
"level": "travel",
"formula": "¿Me da una factura?",
"slot": {
"en": "No slot — add “con el IVA”.",
"ko": "슬롯 없음 — con el IVA를 붙여요.",
"ja": "スロットなし——con el IVA を付けます。",
"zh": "没有空格，可加 con el IVA。"
},
"nuance": {
"en": "Asking for an invoice for business expenses.",
"ko": "경비 처리용 영수증·청구서 요청.",
"ja": "経費精算用の請求書をもらう。",
"zh": "要发票用于报销。"
},
"ex": [
{
"es": "¿Me da una factura, por favor?",
"t": {
"en": "Can I have an invoice, please?",
"ko": "영수증 좀 주시겠어요?",
"ja": "領収書をもらえますか？",
"zh": "能给我发票吗？"
}
},
{
"es": "¿Me da una factura con el IVA?",
"t": {
"en": "Can I have an invoice with VAT?",
"ko": "부가세 포함 영수증 주시겠어요?",
"ja": "付加価値税込みの請求書をもらえますか？",
"zh": "能给我含税的发票吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-68",
"level": "travel",
"formula": "¿Hay que reservar?",
"slot": {
"en": "No slot — add “para…” + number.",
"ko": "슬롯 없음 — para + 인원을 붙여요.",
"ja": "スロットなし——para ＋人数を付けます。",
"zh": "没有空格，可加 para + 人数。"
},
"nuance": {
"en": "Asking if a reservation is needed.",
"ko": "예약이 필요한지.",
"ja": "予約が必要か。",
"zh": "问是否需要预订。"
},
"ex": [
{
"es": "¿Hay que reservar?",
"t": {
"en": "Do we need to book?",
"ko": "예약해야 해요?",
"ja": "予約は必要ですか？",
"zh": "需要预订吗？"
}
},
{
"es": "¿Hay que reservar para cuatro?",
"t": {
"en": "Do we need to book for four?",
"ko": "네 명은 예약해야 해요?",
"ja": "4人なら予約が必要ですか？",
"zh": "四个人需要预订吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-69",
"level": "travel",
"formula": "¿Cuánto cuesta [A]?",
"slot": {
"en": "A: lo que vas a pagar (en total, todo).",
"ko": "A: 지불할 것 (en total, todo).",
"ja": "A：支払うもの（en total, todo）。",
"zh": "A：要付的东西（en total、todo）。"
},
"nuance": {
"en": "Asking the total price at a counter.",
"ko": "계산대에서 총액 묻기.",
"ja": "レジで合計金額を尋ねる。",
"zh": "在柜台问总价。"
},
"ex": [
{
"es": "¿Cuánto cuesta en total?",
"t": {
"en": "How much is it in total?",
"ko": "총 얼마예요?",
"ja": "全部でいくらですか？",
"zh": "一共多少钱？"
}
},
{
"es": "¿Cuánto cuesta todo?",
"t": {
"en": "How much is all of it?",
"ko": "다 해서 얼마예요?",
"ja": "全部でいくらですか？",
"zh": "总共多少钱？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-70",
"level": "travel",
"formula": "¿Está lleno?",
"slot": {
"en": "No slot — add “el hotel / el tren”.",
"ko": "슬롯 없음 — el hotel / el tren을 붙여요.",
"ja": "スロットなし——el hotel／el tren を付けます。",
"zh": "没有空格，可加 el hotel／el tren。"
},
"nuance": {
"en": "Asking if a place is full.",
"ko": "자리가 꽉 찼는지.",
"ja": "満席かどうか。",
"zh": "问是否满了。"
},
"ex": [
{
"es": "¿Está lleno?",
"t": {
"en": "Is it full?",
"ko": "자리 꽉 찼어요?",
"ja": "満席ですか？",
"zh": "满了吗？"
}
},
{
"es": "¿Está lleno el hotel esta noche?",
"t": {
"en": "Is the hotel full tonight?",
"ko": "오늘 밤 호텔 빈방 없어요?",
"ja": "今夜ホテルは満室ですか？",
"zh": "今晚酒店满房了吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-71",
"level": "travel",
"formula": "¿Tienen mesa para [A]?",
"slot": {
"en": "A: dos, tres, cuatro personas.",
"ko": "A: dos, tres, cuatro personas.",
"ja": "A：dos, tres, cuatro personas。",
"zh": "A：dos、tres、cuatro personas。"
},
"nuance": {
"en": "Asking for a table for a number of people.",
"ko": "몇 명 자리 부탁하기.",
"ja": "何人分の席かを尋ねる。",
"zh": "要几人桌。"
},
"ex": [
{
"es": "¿Tienen mesa para dos?",
"t": {
"en": "Do you have a table for two?",
"ko": "두 명 자리 있어요?",
"ja": "二人用の席はありますか？",
"zh": "有两人桌吗？"
}
},
{
"es": "¿Tienen mesa para cuatro en la terraza?",
"t": {
"en": "Do you have a table for four on the terrace?",
"ko": "테라스에 네 명 자리 있어요?",
"ja": "テラスに四人用の席はありますか？",
"zh": "露台有四人的位子吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-72",
"level": "travel",
"formula": "¿Cuánto hay que esperar?",
"slot": {
"en": "No slot — add “para…” + table.",
"ko": "슬롯 없음 — para + 자리를 붙여요.",
"ja": "スロットなし——para ＋席を付けます。",
"zh": "没有空格，可加 para + 位子。"
},
"nuance": {
"en": "Asking how long the wait is.",
"ko": "얼마나 기다려야 하는지.",
"ja": "どれくらい待つか。",
"zh": "问要等多久。"
},
"ex": [
{
"es": "¿Cuánto hay que esperar?",
"t": {
"en": "How long do we have to wait?",
"ko": "얼마나 기다려야 해요?",
"ja": "どのくらい待ちますか？",
"zh": "要等多久？"
}
},
{
"es": "¿Cuánto hay que esperar para una mesa?",
"t": {
"en": "How long for a table?",
"ko": "자리 잡으려면 얼마나 기다려요?",
"ja": "席までどれくらい待ちますか？",
"zh": "要等多久才有位子？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-73",
"level": "travel",
"formula": "¿Hay que hacer cola?",
"slot": {
"en": "No slot — add “aquí”.",
"ko": "슬롯 없음 — aquí를 붙여요.",
"ja": "スロットなし——aquí を付けます。",
"zh": "没有空格，可加 aquí。"
},
"nuance": {
"en": "Asking whether you need to queue.",
"ko": "줄 서야 하는지.",
"ja": "並ぶ必要があるか。",
"zh": "问是否要排队。"
},
"ex": [
{
"es": "¿Hay que hacer cola aquí?",
"t": {
"en": "Do we have to queue here?",
"ko": "여기 줄 서야 해요?",
"ja": "ここで並ぶ必要がありますか？",
"zh": "这里要排队吗？"
}
},
{
"es": "¿Hay que hacer cola para entrar?",
"t": {
"en": "Do we have to queue to get in?",
"ko": "들어가려면 줄 서야 해요?",
"ja": "入るのに並ぶ必要がありますか？",
"zh": "进去要排队吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-74",
"level": "travel",
"formula": "¿Cuándo abre [A]?",
"slot": {
"en": "A: la tienda, el museo, la taquilla.",
"ko": "A: la tienda, el museo, la taquilla.",
"ja": "A：la tienda, el museo, la taquilla。",
"zh": "A：la tienda、el museo、la taquilla。"
},
"nuance": {
"en": "Asking opening time.",
"ko": "여는 시간 묻기.",
"ja": "開店時間を尋ねる。",
"zh": "问开门时间。"
},
"ex": [
{
"es": "¿Cuándo abre el museo?",
"t": {
"en": "When does the museum open?",
"ko": "박물관은 언제 열어요?",
"ja": "博物館はいつ開きますか？",
"zh": "博物馆什么时候开门？"
}
},
{
"es": "¿Cuándo abre la taquilla?",
"t": {
"en": "When does the ticket office open?",
"ko": "매표소는 언제 열어요?",
"ja": "切符売り場はいつ開きますか？",
"zh": "售票处什么时候开门？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-75",
"level": "travel",
"formula": "¿Cuándo cierra [A]?",
"slot": {
"en": "A: la tienda, el museo, la cocina.",
"ko": "A: la tienda, el museo, la cocina.",
"ja": "A：la tienda, el museo, la cocina。",
"zh": "A：la tienda、el museo、la cocina。"
},
"nuance": {
"en": "Asking closing time.",
"ko": "닫는 시간 묻기.",
"ja": "閉店時間を尋ねる。",
"zh": "问关门时间。"
},
"ex": [
{
"es": "¿Cuándo cierra la tienda?",
"t": {
"en": "When does the shop close?",
"ko": "가게는 언제 닫아요?",
"ja": "店はいつ閉まりますか？",
"zh": "商店什么时候关门？"
}
},
{
"es": "¿Cuándo cierra la cocina?",
"t": {
"en": "When does the kitchen close?",
"ko": "주방은 언제 닫아요?",
"ja": "キッチンはいつ閉まりますか？",
"zh": "厨房几点关门？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-76",
"level": "travel",
"formula": "¿Está abierto [A]?",
"slot": {
"en": "A: hoy, mañana, el domingo.",
"ko": "A: hoy, mañana, el domingo.",
"ja": "A：hoy, mañana, el domingo。",
"zh": "A：hoy、mañana、el domingo。"
},
"nuance": {
"en": "Checking if something is open on a certain day.",
"ko": "특정 요일에 여는지 확인.",
"ja": "特定の日に開いているか確認。",
"zh": "确认某天是否营业。"
},
"ex": [
{
"es": "¿Está abierto ahora?",
"t": {
"en": "Is it open now?",
"ko": "지금 열려 있어요?",
"ja": "今開いていますか？",
"zh": "现在开门吗？"
}
},
{
"es": "¿Está abierto el domingo?",
"t": {
"en": "Is it open on Sunday?",
"ko": "일요일에 열어요?",
"ja": "日曜日は開いていますか？",
"zh": "周日开门吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-77",
"level": "travel",
"formula": "¿Se puede sacar [A]?",
"slot": {
"en": "A: una foto, una entrada, un billete.",
"ko": "A: una foto, una entrada, un billete.",
"ja": "A：una foto, una entrada, un billete。",
"zh": "A：una foto、una entrada、un billete。"
},
"nuance": {
"en": "Asking if you can take or buy something.",
"ko": "무엇을 살 수·할 수 있는지.",
"ja": "何かを買える・できるか。",
"zh": "问能否购买或做什么。"
},
"ex": [
{
"es": "¿Se puede sacar una foto aquí?",
"t": {
"en": "Can you take a photo here?",
"ko": "여기서 사진 찍어도 돼요?",
"ja": "ここで写真を撮ってもいいですか？",
"zh": "这里可以拍照吗？"
}
},
{
"es": "¿Se puede sacar la entrada por internet?",
"t": {
"en": "Can you get the ticket online?",
"ko": "인터넷으로 표 살 수 있어요?",
"ja": "ネットで切符を買えますか？",
"zh": "能在网上买票吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-78",
"level": "travel",
"formula": "¿Me lo puede decir en inglés?",
"slot": {
"en": "No slot — add “en español” to flip it.",
"ko": "슬롯 없음 — en español로 바꿀 수 있어요.",
"ja": "スロットなし——en español に変えられます。",
"zh": "没有空格，可换成 en español。"
},
"nuance": {
"en": "Asking for English when you are stuck.",
"ko": "막혔을 때 영어로 부탁하기.",
"ja": "困った時に英語でと頼む。",
"zh": "卡住时请对方用英语说。"
},
"ex": [
{
"es": "¿Me lo puede decir en inglés?",
"t": {
"en": "Can you say it in English?",
"ko": "영어로 말해 주시겠어요?",
"ja": "英語で言っていただけますか？",
"zh": "您能用英语说吗？"
}
},
{
"es": "¿Me lo puede decir en español más fácil?",
"t": {
"en": "Can you say it in simpler Spanish?",
"ko": "더 쉬운 스페인어로 말해 주시겠어요?",
"ja": "もっと簡単なスペイン語で言っていただけますか？",
"zh": "您能用更简单的西班牙语说吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-79",
"level": "travel",
"formula": "¿Habla [A]?",
"slot": {
"en": "A: inglés, español, coreano (usted).",
"ko": "A: inglés, español, coreano (usted).",
"ja": "A：inglés, español, coreano（usted）。",
"zh": "A：inglés、español、coreano（usted）。"
},
"nuance": {
"en": "Checking whether the person speaks a language.",
"ko": "상대가 하는 언어 확인.",
"ja": "相手の言語を確認。",
"zh": "确认对方会说哪种语言。"
},
"ex": [
{
"es": "¿Habla inglés?",
"t": {
"en": "Do you speak English?",
"ko": "영어 하세요?",
"ja": "英語を話せますか？",
"zh": "您会说英语吗？"
}
},
{
"es": "¿Habla español despacio?",
"t": {
"en": "Can you speak Spanish slowly?",
"ko": "스페인어 천천히 말해 주실 수 있어요?",
"ja": "スペイン語をゆっくり話していただけますか？",
"zh": "您能慢点说西班牙语吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-80",
"level": "travel",
"formula": "¿Me lo repite?",
"slot": {
"en": "No slot — add “por favor”.",
"ko": "슬롯 없음 — por favor를 붙여요.",
"ja": "スロットなし——por favor を付けます。",
"zh": "没有空格，可加 por favor。"
},
"nuance": {
"en": "Asking for a repeat, shorter than “¿Puede repetir?”.",
"ko": "다시 말해 달라고 — ¿Puede repetir?보다 짧아요.",
"ja": "繰り返しを頼む——¿Puede repetir? より短い。",
"zh": "请对方重复，比 ¿Puede repetir? 更短。"
},
"ex": [
{
"es": "¿Me lo repite, por favor?",
"t": {
"en": "Can you repeat that, please?",
"ko": "다시 한 번 말씀해 주시겠어요?",
"ja": "もう一度お願いします。",
"zh": "请再说一遍。"
}
},
{
"es": "¿Me lo repite más despacio?",
"t": {
"en": "Can you repeat it more slowly?",
"ko": "조금 천천히 다시 해 주시겠어요?",
"ja": "もっとゆっくりお願いします。",
"zh": "请慢点再说一遍。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-81",
"level": "travel",
"formula": "¿Me lo escribe?",
"slot": {
"en": "No slot — add “por favor”.",
"ko": "슬롯 없음 — por favor를 붙여요.",
"ja": "スロットなし——por favor を付けます。",
"zh": "没有空格，可加 por favor。"
},
"nuance": {
"en": "Ask them to write it down — magic for addresses and names.",
"ko": "적어 달라고 하기 — 주소·이름에 신통해요.",
"ja": "書いてもらう——住所や名前に効く。",
"zh": "请对方写下来——地址和名字很管用。"
},
"ex": [
{
"es": "¿Me lo escribe, por favor?",
"t": {
"en": "Can you write it down, please?",
"ko": "적어 주시겠어요?",
"ja": "書いていただけますか？",
"zh": "您能写下来吗？"
}
},
{
"es": "¿Me lo escribe aquí?",
"t": {
"en": "Can you write it here?",
"ko": "여기에 적어 주시겠어요?",
"ja": "ここに書いていただけますか？",
"zh": "能写在这里吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-82",
"level": "travel",
"formula": "¿Cómo se pronuncia [A]?",
"slot": {
"en": "A: a word.",
"ko": "A: 단어.",
"ja": "A：単語。",
"zh": "A：单词。"
},
"nuance": {
"en": "Asking how a word is pronounced.",
"ko": "발음 묻기.",
"ja": "発音を尋ねる。",
"zh": "问怎么发音。"
},
"ex": [
{
"es": "¿Cómo se pronuncia esta palabra?",
"t": {
"en": "How is this word pronounced?",
"ko": "이 단어 어떻게 발음해요?",
"ja": "この単語はどう発音しますか？",
"zh": "这个词怎么读？"
}
},
{
"es": "¿Cómo se pronuncia tu nombre?",
"t": {
"en": "How is your name pronounced?",
"ko": "이름 어떻게 발음해요?",
"ja": "お名前はどう発音しますか？",
"zh": "您的名字怎么读？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-83",
"level": "travel",
"formula": "Vengo de [A]",
"slot": {
"en": "A: a country or city.",
"ko": "A: 나라·도시.",
"ja": "A：国か都市。",
"zh": "A：国家或城市。"
},
"nuance": {
"en": "“I come from…” — a natural answer when you meet someone.",
"ko": "만났을 때 자연스러운 '~에서 왔어요'.",
"ja": "出会った時に自然な「〜から来ました」。",
"zh": "见面时自然的“我来自……”。"
},
"ex": [
{
"es": "Vengo de Corea del Sur.",
"t": {
"en": "I'm from South Korea.",
"ko": "한국에서 왔어요.",
"ja": "韓国から来ました。",
"zh": "我来自韩国。"
}
},
{
"es": "Vengo de Busan, una ciudad del sur.",
"t": {
"en": "I come from Busan, a city in the south.",
"ko": "남쪽 도시 부산에서 왔어요.",
"ja": "南の都市・釜山から来ました。",
"zh": "我来自南边的城市釜山。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-84",
"level": "travel",
"formula": "Estoy de vacaciones",
"slot": {
"en": "No slot — add “aquí / en España”.",
"ko": "슬롯 없음 — aquí / en España를 붙여요.",
"ja": "スロットなし——aquí／en España を付けます。",
"zh": "没有空格，可加 aquí／en España。"
},
"nuance": {
"en": "Saying you are on holiday.",
"ko": "휴가 중이라고 말하기.",
"ja": "休暇中だと伝える。",
"zh": "说明自己在度假。"
},
"ex": [
{
"es": "Estoy de vacaciones aquí.",
"t": {
"en": "I'm on holiday here.",
"ko": "여기 휴가 왔어요.",
"ja": "ここへ休暇で来ています。",
"zh": "我是来这里度假的。"
}
},
{
"es": "Estoy de vacaciones en España dos semanas.",
"t": {
"en": "I'm on holiday in Spain for two weeks.",
"ko": "스페인에서 2주 휴가예요.",
"ja": "スペインで2週間休暇中です。",
"zh": "我在西班牙度假两周。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-85",
"level": "travel",
"formula": "Es mi primera vez en [A]",
"slot": {
"en": "A: a country or city.",
"ko": "A: 나라·도시.",
"ja": "A：国か都市。",
"zh": "A：国家或城市。"
},
"nuance": {
"en": "A lovely opener: “it's my first time in…”.",
"ko": "좋은 대화 시작: '~는 처음이에요'.",
"ja": "いい切り出し：「〜は初めてです」。",
"zh": "很好的开场：“我第一次来……”。"
},
"ex": [
{
"es": "Es mi primera vez en España.",
"t": {
"en": "It's my first time in Spain.",
"ko": "스페인이 처음이에요.",
"ja": "スペインは初めてです。",
"zh": "我第一次来西班牙。"
}
},
{
"es": "Es mi primera vez en Madrid.",
"t": {
"en": "It's my first time in Madrid.",
"ko": "마드리드는 처음이에요.",
"ja": "マドリードは初めてです。",
"zh": "我第一次来马德里。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-86",
"level": "travel",
"formula": "¿Me puede sacar una foto?",
"slot": {
"en": "No slot — add “por favor”.",
"ko": "슬롯 없음 — por favor를 붙여요.",
"ja": "スロットなし——por favor を付けます。",
"zh": "没有空格，可加 por favor。"
},
"nuance": {
"en": "Asking someone to take your photo.",
"ko": "사진 좀 찍어 달라고.",
"ja": "写真を撮ってと頼む。",
"zh": "请人帮忙拍照。"
},
"ex": [
{
"es": "¿Me puede sacar una foto?",
"t": {
"en": "Can you take a photo of me?",
"ko": "사진 좀 찍어 주시겠어요?",
"ja": "写真を撮っていただけますか？",
"zh": "您能帮我拍张照吗？"
}
},
{
"es": "¿Me puede sacar una foto con el monumento?",
"t": {
"en": "Can you take a photo of me with the monument?",
"ko": "기념물이랑 같이 사진 좀 찍어 주시겠어요?",
"ja": "記念碑と一緒に写真を撮っていただけますか？",
"zh": "能帮我拍张和纪念碑的合影吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-87",
"level": "travel",
"formula": "¿Dónde puedo comprar [A]?",
"slot": {
"en": "A: an item or a ticket.",
"ko": "A: 물건 또는 표.",
"ja": "A：品物か切符。",
"zh": "A：物品或票。"
},
"nuance": {
"en": "Asking where to buy something.",
"ko": "어디서 사는지 묻기.",
"ja": "どこで買えるか尋ねる。",
"zh": "问在哪里买。"
},
"ex": [
{
"es": "¿Dónde puedo comprar un billete de metro?",
"t": {
"en": "Where can I buy a metro ticket?",
"ko": "지하철 표는 어디서 사요?",
"ja": "地下鉄の切符はどこで買えますか？",
"zh": "在哪里能买地铁票？"
}
},
{
"es": "¿Dónde puedo comprar sellos?",
"t": {
"en": "Where can I buy stamps?",
"ko": "우표는 어디서 사요?",
"ja": "切手はどこで買えますか？",
"zh": "哪里能买到邮票？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-88",
"level": "travel",
"formula": "¿Dónde puedo aparcar?",
"slot": {
"en": "No slot — add “cerca / el coche”.",
"ko": "슬롯 없음 — cerca / el coche를 붙여요.",
"ja": "スロットなし——cerca／el coche を付けます。",
"zh": "没有空格，可加 cerca／el coche。"
},
"nuance": {
"en": "Asking where to park the car.",
"ko": "차를 어디에 세우는지.",
"ja": "どこに駐車できるか。",
"zh": "问在哪里停车。"
},
"ex": [
{
"es": "¿Dónde puedo aparcar?",
"t": {
"en": "Where can I park?",
"ko": "어디에 주차할 수 있어요?",
"ja": "どこに駐車できますか？",
"zh": "哪里可以停车？"
}
},
{
"es": "¿Dónde puedo aparcar el coche?",
"t": {
"en": "Where can I park the car?",
"ko": "차를 어디에 세워요?",
"ja": "車はどこに停められますか？",
"zh": "车能停在哪里？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-89",
"level": "travel",
"formula": "¿Hay un supermercado cerca?",
"slot": {
"en": "No slot — swap the supermarket for any noun.",
"ko": "슬롯 없음 — 명사만 바꾸면 돼요.",
"ja": "スロットなし——名詞を替えるだけ。",
"zh": "没有空格，换个名词就行。"
},
"nuance": {
"en": "The flexible “is there a … near here?”.",
"ko": "유연한 '이 근처에 ~가 있나요?'.",
"ja": "応用のきく「近くに〜はありますか」。",
"zh": "灵活的“附近有……吗？”。"
},
"ex": [
{
"es": "¿Hay un supermercado cerca?",
"t": {
"en": "Is there a supermarket nearby?",
"ko": "근처에 슈퍼 있어요?",
"ja": "近くにスーパーはありますか？",
"zh": "附近有超市吗？"
}
},
{
"es": "¿Hay una farmacia cerca?",
"t": {
"en": "Is there a pharmacy nearby?",
"ko": "근처에 약국 있어요?",
"ja": "近くに薬局はありますか？",
"zh": "附近有药店吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-90",
"level": "travel",
"formula": "¿Me puede indicar dónde está [A]?",
"slot": {
"en": "A: the place you need.",
"ko": "A: 필요한 장소.",
"ja": "A：必要な場所。",
"zh": "A：你需要的地方。"
},
"nuance": {
"en": "A very polite way to ask for directions.",
"ko": "아주 정중한 길 안내 요청.",
"ja": "とても丁寧な道案内の頼み方。",
"zh": "非常礼貌的问路方式。"
},
"ex": [
{
"es": "¿Me puede indicar dónde está la catedral?",
"t": {
"en": "Can you show me where the cathedral is?",
"ko": "대성당이 어디인지 알려 주시겠어요?",
"ja": "大聖堂がどこか教えていただけますか？",
"zh": "您能告诉我大教堂在哪里吗？"
}
},
{
"es": "¿Me puede indicar dónde está el metro?",
"t": {
"en": "Can you show me where the metro is?",
"ko": "지하철이 어디인지 알려 주시겠어요?",
"ja": "地下鉄がどこか教えていただけますか？",
"zh": "您能告诉我地铁在哪里吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-91",
"level": "travel",
"formula": "Estoy perdido",
"slot": {
"en": "No slot — a woman says perdida.",
"ko": "슬롯 없음 — 여성은 perdida.",
"ja": "スロットなし——女性は perdida。",
"zh": "没有空格——女性说 perdida。"
},
"nuance": {
"en": "“I'm lost” — people will help you immediately.",
"ko": "'길을 잃었어요' — 바로 도와주려 할 거예요.",
"ja": "「道に迷いました」——すぐ助けてくれます。",
"zh": "“我迷路了”——大家会立刻帮你。"
},
"ex": [
{
"es": "Estoy perdido, ¿me ayuda?",
"t": {
"en": "I'm lost, can you help me?",
"ko": "길을 잃었어요, 도와주실 수 있어요?",
"ja": "道に迷いました、手伝っていただけますか？",
"zh": "我迷路了，您能帮我吗？"
}
},
{
"es": "Estoy perdida, ¿me puede indicar el hotel?",
"t": {
"en": "I'm lost, can you show me the hotel?",
"ko": "길을 잃었어요, 호텔이 어디인지 알려 주시겠어요?",
"ja": "道に迷いました、ホテルを教えていただけますか？",
"zh": "我迷路了，您能告诉我酒店在哪吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-92",
"level": "travel",
"formula": "¿Me lo pone en una bolsa?",
"slot": {
"en": "No slot — add “de papel”.",
"ko": "슬롯 없음 — de papel를 붙여요.",
"ja": "スロットなし——de papel を付けます。",
"zh": "没有空格，可加 de papel。"
},
"nuance": {
"en": "Asking for it to be put in a bag.",
"ko": "봉투에 담아 달라고.",
"ja": "袋に入れてと頼む。",
"zh": "请对方装进袋子里。"
},
"ex": [
{
"es": "¿Me lo pone en una bolsa?",
"t": {
"en": "Can you put it in a bag?",
"ko": "봉투에 담아 주시겠어요?",
"ja": "袋に入れてもらえますか？",
"zh": "能帮我装进袋子里吗？"
}
},
{
"es": "¿Me lo pone en una bolsa de papel?",
"t": {
"en": "Can you put it in a paper bag?",
"ko": "종이봉투에 담아 주시겠어요?",
"ja": "紙袋に入れてもらえますか？",
"zh": "能装进纸袋吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-93",
"level": "travel",
"formula": "¿Cuánto le debo?",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“How much do I owe you?” — for small shops and taxis.",
"ko": "'얼마 드려요?' — 작은 가게·택시에서.",
"ja": "「いくらお支払いすれば？」——小さな店やタクシーで。",
"zh": "“我该给您多少？”——小商店和出租车用。"
},
"ex": [
{
"es": "¿Cuánto le debo?",
"t": {
"en": "How much do I owe you?",
"ko": "얼마 드려요?",
"ja": "いくらお支払いすれば？",
"zh": "我该付您多少？"
}
},
{
"es": "¿Cuánto le debo, caballero?",
"t": {
"en": "How much do I owe you, sir?",
"ko": "선생님, 얼마 드려요?",
"ja": "すみません、いくらお支払いすれば？",
"zh": "先生，我该付您多少？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-94",
"level": "travel",
"formula": "¿Hay cajero automático [A]?",
"slot": {
"en": "A: cerca, por aquí.",
"ko": "A: cerca, por aquí.",
"ja": "A：cerca, por aquí。",
"zh": "A：cerca、por aquí。"
},
"nuance": {
"en": "Looking for an ATM nearby.",
"ko": "근처 현금 인출기 찾기.",
"ja": "近くのATMを探す。",
"zh": "找附近的取款机。"
},
"ex": [
{
"es": "¿Hay un cajero automático cerca?",
"t": {
"en": "Is there an ATM nearby?",
"ko": "근처에 현금 인출기 있어요?",
"ja": "近くにATMはありますか？",
"zh": "附近有取款机吗？"
}
},
{
"es": "¿Hay un cajero automático por aquí?",
"t": {
"en": "Is there an ATM around here?",
"ko": "이 근처에 현금 인출기 있어요?",
"ja": "この辺りにATMはありますか？",
"zh": "这附近有取款机吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-95",
"level": "travel",
"formula": "Lléveme a esta dirección",
"slot": {
"en": "No slot — show the address on your phone.",
"ko": "슬롯 없음 — 주소를 보여 주세요.",
"ja": "スロットなし——住所を見せます。",
"zh": "没有空格——把地址给司机看。"
},
"nuance": {
"en": "For taxis when you have the address written down.",
"ko": "주소가 적혀 있을 때 택시에서.",
"ja": "住所が書いてある時のタクシーで。",
"zh": "有地址时对出租车说。"
},
"ex": [
{
"es": "Lléveme a esta dirección, por favor.",
"t": {
"en": "Take me to this address, please.",
"ko": "이 주소로 가 주세요.",
"ja": "この住所までお願いします。",
"zh": "请带我去这个地址。"
}
},
{
"es": "Lléveme a esta dirección y pare aquí.",
"t": {
"en": "Take me to this address and stop here.",
"ko": "이 주소로 가서 여기서 세워 주세요.",
"ja": "この住所まで行って、ここで止めてください。",
"zh": "请带我去这个地址，在这里停。"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-96",
"level": "travel",
"formula": "¿Hace falta [A]?",
"slot": {
"en": "A: an infinitive (reservar, pagar, esperar…).",
"ko": "A: 동사원형 (reservar, pagar, esperar…).",
"ja": "A：動詞の原形（reservar, pagar, esperar…）。",
"zh": "A：动词原形（reservar、pagar、esperar…）。"
},
"nuance": {
"en": "“Is it necessary to…?” — very natural in Spain.",
"ko": "'~해야 하나요?' — 스페인에서 아주 자연스러워요.",
"ja": "「〜する必要がありますか？」——スペインでとても自然。",
"zh": "“需要……吗？”——在西班牙很自然。"
},
"ex": [
{
"es": "¿Hace falta reservar?",
"t": {
"en": "Do we need to book?",
"ko": "예약해야 해요?",
"ja": "予約は必要ですか？",
"zh": "需要预订吗？"
}
},
{
"es": "¿Hace falta pagar aquí?",
"t": {
"en": "Do we have to pay here?",
"ko": "여기서 계산해야 해요?",
"ja": "ここで払う必要がありますか？",
"zh": "要在这里付款吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-97",
"level": "travel",
"formula": "¿Dónde puedo [A]?",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "A flexible “where can I …?” for any errand.",
"ko": "어떤 일이든 '어디서 ~할 수 있어요?'.",
"ja": "何でも使える「どこで〜できますか」。",
"zh": "万能的“我在哪里可以……？”。"
},
"ex": [
{
"es": "¿Dónde puedo sacar dinero?",
"t": {
"en": "Where can I get cash?",
"ko": "어디서 돈을 뽑을 수 있어요?",
"ja": "どこでお金を下ろせますか？",
"zh": "哪里能取钱？"
}
},
{
"es": "¿Dónde puedo cargar el móvil?",
"t": {
"en": "Where can I charge my phone?",
"ko": "어디서 휴대폰을 충전할 수 있어요?",
"ja": "どこでスマホを充電できますか？",
"zh": "哪里能给手机充电？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-98",
"level": "travel",
"formula": "¿Cuál es [A]?",
"slot": {
"en": "A: el horario, la parada, la salida.",
"ko": "A: el horario, la parada, la salida.",
"ja": "A：el horario, la parada, la salida。",
"zh": "A：el horario、la parada、la salida。"
},
"nuance": {
"en": "Asking which one is the right one.",
"ko": "어느 것이 맞는지 묻기.",
"ja": "どれが正しいか尋ねる。",
"zh": "问哪一个是正确的。"
},
"ex": [
{
"es": "¿Cuál es el horario del museo?",
"t": {
"en": "What are the museum's opening hours?",
"ko": "박물관 운영 시간이 어떻게 돼요?",
"ja": "博物館の開館時間は？",
"zh": "博物馆的开放时间是？"
}
},
{
"es": "¿Cuál es la parada del autobús?",
"t": {
"en": "Which is the bus stop?",
"ko": "버스 정류장이 어디예요?",
"ja": "バス停はどれですか？",
"zh": "公交站是哪一个？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-99",
"level": "travel",
"formula": "¿Me lo puede poner más [A]?",
"slot": {
"en": "A: caliente, grande, pequeño, frío.",
"ko": "A: caliente, grande, pequeño, frío.",
"ja": "A：caliente, grande, pequeño, frío。",
"zh": "A：caliente、grande、pequeño、frío。"
},
"nuance": {
"en": "Asking for a dish or drink to be adjusted.",
"ko": "요리·음료를 조정해 달라고.",
"ja": "料理や飲み物の調整を頼む。",
"zh": "请求调整菜品或饮料。"
},
"ex": [
{
"es": "¿Me lo puede poner más caliente?",
"t": {
"en": "Can you make it hotter?",
"ko": "좀 더 뜨겁게 데워 주시겠어요?",
"ja": "もっと熱くしてもらえますか？",
"zh": "能弄热一点吗？"
}
},
{
"es": "¿Me lo puede poner más grande?",
"t": {
"en": "Can you make it bigger?",
"ko": "더 큰 걸로 주시겠어요?",
"ja": "もっと大きいのにしてもらえますか？",
"zh": "能给我大一点的份吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-t-100",
"level": "travel",
"formula": "¿Es este el [A] para [B]?",
"slot": {
"en": "A: tren, autobús, avión; B: destination.",
"ko": "A: tren, autobús, avión; B: 목적지.",
"ja": "A：tren, autobús, avión、B：目的地。",
"zh": "A：tren、autobús、avión；B：目的地。"
},
"nuance": {
"en": "Checking you are boarding the right one.",
"ko": "맞는 걸 타는지 확인.",
"ja": "正しい乗り物か確認。",
"zh": "确认上对了车。"
},
"ex": [
{
"es": "¿Es este el tren para Toledo?",
"t": {
"en": "Is this the train to Toledo?",
"ko": "이게 톨레도 가는 기차예요?",
"ja": "これはトレド行きの電車ですか？",
"zh": "这是去托莱多的火车吗？"
}
},
{
"es": "¿Es este el autobús para el centro?",
"t": {
"en": "Is this the bus to the center?",
"ko": "이게 시내 가는 버스예요?",
"ja": "これは中心街行きのバスですか？",
"zh": "这是去市中心的公交吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-01",
"level": "daily",
"formula": "¿Podrías [A]?",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "The friendly polite request: “could you…?”. Usted: “¿Podría…?”.",
"ko": "친근한 정중 요청: '~해 줄래요?'. 존댓말은 ¿Podría…?.",
"ja": "親しい丁寧な依頼：「〜してもらえる？」。目上は ¿Podría…?。",
"zh": "亲切的礼貌请求：“你能……吗？”对长辈用 ¿Podría…?。"
},
"ex": [
{
"es": "¿Podrías ayudarme un momento?",
"t": {
"en": "Could you help me for a moment?",
"ko": "잠깐 도와줄 수 있어?",
"ja": "少し手伝ってもらえる？",
"zh": "你能帮我一下吗？"
}
},
{
"es": "¿Podrías hablar más despacio?",
"t": {
"en": "Could you speak more slowly?",
"ko": "좀 천천히 말해 줄 수 있어?",
"ja": "もっとゆっくり話してもらえる？",
"zh": "你能说慢一点吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-02",
"level": "daily",
"formula": "¿Podría [A]?",
"slot": {
"en": "A: an infinitive (usted).",
"ko": "A: 동사원형 (usted).",
"ja": "A：動詞の原形（usted）。",
"zh": "A：动词原形（usted）。"
},
"nuance": {
"en": "The most useful polite form for strangers, staff and elders.",
"ko": "낯선 사람·직원·어르신께 가장 유용한 공손한 형태.",
"ja": "知らない人・店員・年上に最も有用な丁寧形。",
"zh": "对陌生人、店员、长辈最有用的礼貌形式。"
},
"ex": [
{
"es": "¿Podría repetir, por favor?",
"t": {
"en": "Could you repeat, please?",
"ko": "다시 한 번 말씀해 주시겠어요?",
"ja": "もう一度言っていただけますか？",
"zh": "您能再说一遍吗？"
}
},
{
"es": "¿Podría traerme la cuenta?",
"t": {
"en": "Could you bring me the bill?",
"ko": "계산서 가져다 주시겠어요?",
"ja": "お会計を持ってきていただけますか？",
"zh": "您能把账单拿来吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-03",
"level": "daily",
"formula": "¿Te importa si [A]?",
"slot": {
"en": "A: a clause in the present (abro…, me siento…).",
"ko": "A: 현재 절 (abro…, me siento…).",
"ja": "A：現在形の節（abro…, me siento…）。",
"zh": "A：现在时从句（abro…、me siento…）。"
},
"nuance": {
"en": "“Do you mind if…?” — a soft way to ask a favour.",
"ko": "'~해도 괜찮아?' — 부탁을 부드럽게.",
"ja": "「〜してもいい？」——お願いをやわらかく。",
"zh": "“你介意我……吗？”——委婉请求。"
},
"ex": [
{
"es": "¿Te importa si abro la ventana?",
"t": {
"en": "Do you mind if I open the window?",
"ko": "창문 열어도 괜찮아?",
"ja": "窓を開けてもいい？",
"zh": "我开窗你介意吗？"
}
},
{
"es": "¿Te importa si me siento aquí?",
"t": {
"en": "Do you mind if I sit here?",
"ko": "여기 앉아도 괜찮아?",
"ja": "ここに座ってもいい？",
"zh": "我坐这儿你介意吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-04",
"level": "daily",
"formula": "¿Te viene bien [A]?",
"slot": {
"en": "A: a time or activity.",
"ko": "A: 시간 또는 활동.",
"ja": "A：時間か活動。",
"zh": "A：时间或活动。"
},
"nuance": {
"en": "Asking if a time works for someone.",
"ko": "상대에게 시간이 괜찮은지.",
"ja": "相手の都合がいいか尋ねる。",
"zh": "问对方时间是否方便。"
},
"ex": [
{
"es": "¿Te viene bien a las ocho?",
"t": {
"en": "Does eight work for you?",
"ko": "8시 괜찮아?",
"ja": "8時で大丈夫？",
"zh": "八点方便吗？"
}
},
{
"es": "¿Te viene bien quedar el viernes?",
"t": {
"en": "Does meeting on Friday work for you?",
"ko": "금요일에 만나는 거 괜찮아?",
"ja": "金曜日に会うので大丈夫？",
"zh": "周五见面方便吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-05",
"level": "daily",
"formula": "Me gustaría [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“I would like…” — warm and polite.",
"ko": "정중하고 따뜻한 '~하고 싶어요'.",
"ja": "温かく丁寧な「〜したいです」。",
"zh": "“我想……”——热情又礼貌。"
},
"ex": [
{
"es": "Me gustaría probar el gazpacho.",
"t": {
"en": "I would like to try the gazpacho.",
"ko": "가스파초를 먹어 보고 싶어요.",
"ja": "ガスパチョを試してみたいです。",
"zh": "我想尝尝西班牙冷汤。"
}
},
{
"es": "Me gustaría hacer una reserva.",
"t": {
"en": "I would like to make a reservation.",
"ko": "예약하고 싶어요.",
"ja": "予約したいのですが。",
"zh": "我想预订。"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-06",
"level": "daily",
"formula": "Quisiera [A]",
"slot": {
"en": "A: a noun or an infinitive.",
"ko": "A: 명사 또는 동사원형.",
"ja": "A：名詞か動詞の原形。",
"zh": "A：名词或动词原形。"
},
"nuance": {
"en": "A slightly more formal “I would like…”.",
"ko": "조금 더 격식 있는 '~하고 싶습니다'.",
"ja": "少し改まった「〜したいのですが」。",
"zh": "稍正式的“我想要……”。"
},
"ex": [
{
"es": "Quisiera hablar con el encargado.",
"t": {
"en": "I would like to speak to the manager.",
"ko": "책임자와 이야기하고 싶어요.",
"ja": "責任者と話したいのですが。",
"zh": "我想和负责人谈谈。"
}
},
{
"es": "Quisiera cambiar esta camisa, por favor.",
"t": {
"en": "I would like to exchange this shirt, please.",
"ko": "이 셔츠 교환하고 싶어요.",
"ja": "このシャツを交換したいのですが。",
"zh": "我想换这件衬衫。"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-07",
"level": "daily",
"formula": "¿Sería posible [A]?",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "Very polite — for special requests.",
"ko": "아주 공손 — 특별한 부탁에.",
"ja": "とても丁寧——特別なお願いに。",
"zh": "非常礼貌——用于特殊请求。"
},
"ex": [
{
"es": "¿Sería posible cambiarme de mesa?",
"t": {
"en": "Would it be possible to change tables?",
"ko": "테이블을 옮길 수 있을까요?",
"ja": "席を替えていただくことは可能ですか？",
"zh": "能换一下桌位吗？"
}
},
{
"es": "¿Sería posible una habitación más tranquila?",
"t": {
"en": "Would a quieter room be possible?",
"ko": "더 조용한 방으로 가능할까요?",
"ja": "もっと静かな部屋は可能ですか？",
"zh": "能有更安静的房间吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-08",
"level": "daily",
"formula": "¿Me harías el favor de [A]?",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“Would you do me the favour of…?” — warm and very polite.",
"ko": "'~해 주시겠어요?' — 다정하고 아주 공손해요.",
"ja": "「〜していただけませんか」——温かくとても丁寧。",
"zh": "“能帮我一下……吗？”——亲切而礼貌。"
},
"ex": [
{
"es": "¿Me harías el favor de cerrar la puerta?",
"t": {
"en": "Could you do me the favour of closing the door?",
"ko": "문 좀 닫아 줘요.",
"ja": "ドアを閉めてもらえますか？",
"zh": "能帮我关一下门吗？"
}
},
{
"es": "¿Me harías el favor de pasarme la sal?",
"t": {
"en": "Could you pass me the salt?",
"ko": "소금 좀 건네줄래요?",
"ja": "塩を取ってもらえますか？",
"zh": "能帮我把盐递过来吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-09",
"level": "daily",
"formula": "¿Puedes echarme una mano con [A]?",
"slot": {
"en": "A: the task.",
"ko": "A: 해야 할 일.",
"ja": "A：やるべきこと。",
"zh": "A：要做的事。"
},
"nuance": {
"en": "“Can you lend me a hand with…?” — friendly.",
"ko": "친근한 '~ 좀 도와줄래?'.",
"ja": "親しい「〜を手伝ってくれる？」。",
"zh": "友好的“能帮我搭把手吗？”。"
},
"ex": [
{
"es": "¿Puedes echarme una mano con la maleta?",
"t": {
"en": "Can you give me a hand with the suitcase?",
"ko": "가방 좀 도와줄 수 있어?",
"ja": "スーツケースを手伝ってくれる？",
"zh": "你能帮我拿一下行李箱吗？"
}
},
{
"es": "¿Puedes echarme una mano con esto?",
"t": {
"en": "Can you give me a hand with this?",
"ko": "이것 좀 도와줄래?",
"ja": "これを手伝ってくれる？",
"zh": "能帮我弄一下这个吗？"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-10",
"level": "daily",
"formula": "Claro, sin problema",
"slot": {
"en": "No slot — add “para eso estoy”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "A relaxed “sure, no problem”.",
"ko": "편한 '그럼요, 문제없어요'.",
"ja": "気軽な「もちろん、問題ないよ」。",
"zh": "轻松的“当然，没问题”。"
},
"ex": [
{
"es": "— ¿Me ayudas? — Claro, sin problema.",
"t": {
"en": "— Can you help me? — Sure, no problem.",
"ko": "— 도와줄래? — 그럼, 문제없어.",
"ja": "— 手伝ってくれる？ — もちろん、問題ないよ。",
"zh": "— 能帮我吗？— 当然，没问题。"
}
},
{
"es": "Claro, sin problema, dime.",
"t": {
"en": "Sure, no problem, tell me.",
"ko": "그럼, 문제없어, 말해 봐.",
"ja": "もちろん、言ってみて。",
"zh": "当然，没问题，你说。"
}
}
],
"tier": "sample"
},
{
"id": "pt-d-11",
"level": "daily",
"formula": "Lo que quieras",
"slot": {
"en": "No slot — add “tú decides”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Whatever you want” — let the other person choose.",
"ko": "'원하는 대로' — 상대에게 맡기기.",
"ja": "「何でもいいよ」——相手に任せる。",
"zh": "“随你”——让对方选。"
},
"ex": [
{
"es": "— ¿Qué cenamos? — Lo que quieras.",
"t": {
"en": "— What shall we have for dinner? — Whatever you want.",
"ko": "— 저녁 뭐 먹을까? — 네가 원하는 걸로.",
"ja": "— 夕食何にする？ — 好きに決めて。",
"zh": "— 晚饭吃什么？— 随你。"
}
},
{
"es": "Lo que quieras, pero no muy caro.",
"t": {
"en": "Whatever you want, but not too expensive.",
"ko": "네가 원하는 걸로, 너무 비싸지만 말고.",
"ja": "好きでいいよ、でも高すぎないやつ。",
"zh": "随你，但别太贵。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-12",
"level": "daily",
"formula": "Me da igual",
"slot": {
"en": "No slot — add “a mí”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“It's all the same to me” — easy-going.",
"ko": "'난 아무거나 좋아' — 편한 태도.",
"ja": "「どっちでもいい」——気楽な返し。",
"zh": "“我都行”——随和。"
},
"ex": [
{
"es": "— ¿Té o café? — Me da igual.",
"t": {
"en": "— Tea or coffee? — Either is fine.",
"ko": "— 차 할까 커피 할까? — 아무거나 좋아.",
"ja": "— お茶かコーヒー？ — どちらでもいいよ。",
"zh": "— 茶还是咖啡？— 都行。"
}
},
{
"es": "Me da igual, elige tú.",
"t": {
"en": "I don't mind, you choose.",
"ko": "난 아무거나, 네가 골라.",
"ja": "どちらでもいい、君が選んで。",
"zh": "我无所谓，你选吧。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-13",
"level": "daily",
"formula": "Me apetece [A]",
"slot": {
"en": "A: an infinitive or a noun.",
"ko": "A: 동사원형 또는 명사.",
"ja": "A：動詞の原形か名詞。",
"zh": "A：动词原形或名词。"
},
"nuance": {
"en": "“I feel like…” — what you fancy right now.",
"ko": "'지금 ~하고 싶어' — 당기는 것.",
"ja": "「今〜したい気分」——今の気分。",
"zh": "“我现在想要……”——当下的心情。"
},
"ex": [
{
"es": "Me apetece un helado.",
"t": {
"en": "I feel like an ice cream.",
"ko": "아이스크림 먹고 싶어요.",
"ja": "アイスクリームが食べたいです。",
"zh": "我想吃个冰淇淋。"
}
},
{
"es": "Me apetece salir esta noche.",
"t": {
"en": "I feel like going out tonight.",
"ko": "오늘 밤 나가고 싶어요.",
"ja": "今夜出かけたい気分です。",
"zh": "今晚我想出去。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-14",
"level": "daily",
"formula": "Tengo ganas de [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“I really want to…” — stronger than me apetece.",
"ko": "'정말 ~하고 싶어' — me apetece보다 강해요.",
"ja": "「本当に〜したい」——me apetece より強い。",
"zh": "“我很想……”——比 me apetece 更强。"
},
"ex": [
{
"es": "Tengo ganas de viajar a Sevilla.",
"t": {
"en": "I really want to travel to Seville.",
"ko": "세비야에 가고 싶어요.",
"ja": "セビリアへ旅行したいです。",
"zh": "我很想去塞维利亚旅行。"
}
},
{
"es": "Tengo muchas ganas de verte.",
"t": {
"en": "I really want to see you.",
"ko": "정말 보고 싶어.",
"ja": "本当に会いたいです。",
"zh": "我很想见你。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-15",
"level": "daily",
"formula": "Estoy pensando en [A]",
"slot": {
"en": "A: an infinitive or a noun.",
"ko": "A: 동사원형 또는 명사.",
"ja": "A：動詞の原形か名詞。",
"zh": "A：动词原形或名词。"
},
"nuance": {
"en": "“I'm thinking about…” — a plan in progress.",
"ko": "'~을 생각 중이에요' — 진행 중인 계획.",
"ja": "「〜を考えている」——進行中の計画。",
"zh": "“我正在考虑……”——进行中的计划。"
},
"ex": [
{
"es": "Estoy pensando en aprender español.",
"t": {
"en": "I'm thinking about learning Spanish.",
"ko": "스페인어를 배울까 생각 중이에요.",
"ja": "スペイン語を学ぼうかと考えています。",
"zh": "我在考虑学西班牙语。"
}
},
{
"es": "Estoy pensando en ir a Barcelona.",
"t": {
"en": "I'm thinking about going to Barcelona.",
"ko": "바르셀로나 갈까 생각 중이에요.",
"ja": "バルセロナに行こうかと思っています。",
"zh": "我在考虑去巴塞罗那。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-16",
"level": "daily",
"formula": "Acabo de [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“I have just…” — it happened moments ago.",
"ko": "'방금 ~했어요' — 막 일어난 일.",
"ja": "「ちょうど〜した」——たった今の出来事。",
"zh": "“我刚……”——刚刚发生。"
},
"ex": [
{
"es": "Acabo de llegar al hotel.",
"t": {
"en": "I've just arrived at the hotel.",
"ko": "방금 호텔에 도착했어요.",
"ja": "ちょうどホテルに着きました。",
"zh": "我刚到酒店。"
}
},
{
"es": "Acabo de hablar con mi madre.",
"t": {
"en": "I've just talked to my mother.",
"ko": "방금 어머니와 통화했어요.",
"ja": "ちょうど母と話しました。",
"zh": "我刚跟我妈通了电话。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-17",
"level": "daily",
"formula": "Voy a [A] en un rato",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“I'm going to … in a bit.”",
"ko": "'조금 있다가 ~할 거예요'.",
"ja": "「少ししたら〜する」。",
"zh": "“我一会儿就……”。"
},
"ex": [
{
"es": "Voy a salir en un rato.",
"t": {
"en": "I'm going to go out in a bit.",
"ko": "조금 있다가 나갈게요.",
"ja": "少ししたら出かけます。",
"zh": "我一会儿出去。"
}
},
{
"es": "Voy a llamarte en un rato.",
"t": {
"en": "I'll call you in a bit.",
"ko": "조금 있다가 전화할게.",
"ja": "少ししたら電話するね。",
"zh": "我一会儿给你打电话。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-18",
"level": "daily",
"formula": "Estoy harto de [A]",
"slot": {
"en": "A: a noun or an infinitive.",
"ko": "A: 명사 또는 동사원형.",
"ja": "A：名詞か動詞の原形。",
"zh": "A：名词或动词原形。"
},
"nuance": {
"en": "“I'm fed up with…” — women say harta.",
"ko": "'~에 지쳤어요' — 여성은 harta.",
"ja": "「〜にうんざり」——女性は harta。",
"zh": "“我受够了……”——女性说 harta。"
},
"ex": [
{
"es": "Estoy harto de esperar.",
"t": {
"en": "I'm fed up with waiting.",
"ko": "기다리는 데 지쳤어요.",
"ja": "待つのにうんざりです。",
"zh": "我等够了。"
}
},
{
"es": "Estoy harto de este ruido.",
"t": {
"en": "I'm fed up with this noise.",
"ko": "이 소음에 지쳤어요.",
"ja": "この騒音にはうんざりです。",
"zh": "我受够这噪音了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-19",
"level": "daily",
"formula": "Me da rabia que [A]",
"slot": {
"en": "A: a clause in the subjunctive.",
"ko": "A: 접속법 절.",
"ja": "A：接続法の節。",
"zh": "A：虚拟式从句。"
},
"nuance": {
"en": "“It annoys me that…” — express frustration.",
"ko": "'~라서 화나' — 짜증 표현.",
"ja": "「〜なのが腹立つ」——いらだち。",
"zh": "“……让我恼火”。"
},
"ex": [
{
"es": "Me da rabia que esté cerrado.",
"t": {
"en": "It annoys me that it's closed.",
"ko": "닫혀 있어서 화나요.",
"ja": "閉まっているのが腹立ちます。",
"zh": "关门了真让人恼火。"
}
},
{
"es": "Me da rabia que no me avisen.",
"t": {
"en": "It annoys me that they don't let me know.",
"ko": "알려 주지 않아서 화나요.",
"ja": "連絡がないのが腹立ちます。",
"zh": "不通知我真让人恼火。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-20",
"level": "daily",
"formula": "Me encanta [A]",
"slot": {
"en": "A: a noun or an infinitive.",
"ko": "A: 명사 또는 동사원형.",
"ja": "A：名詞か動詞の原形。",
"zh": "A：名词或动词原形。"
},
"nuance": {
"en": "“I love it” — stronger than me gusta.",
"ko": "'정말 좋아해요' — me gusta보다 강해요.",
"ja": "「大好き」——me gusta より強い。",
"zh": "“我超喜欢”——比 me gusta 更强。"
},
"ex": [
{
"es": "Me encanta esta ciudad.",
"t": {
"en": "I love this city.",
"ko": "이 도시 정말 좋아요.",
"ja": "この街が大好きです。",
"zh": "我太喜欢这座城市了。"
}
},
{
"es": "Me encanta la comida española.",
"t": {
"en": "I love Spanish food.",
"ko": "스페인 음식 정말 좋아해요.",
"ja": "スペイン料理が大好きです。",
"zh": "我很喜欢西班牙菜。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-21",
"level": "daily",
"formula": "Me hace gracia [A]",
"slot": {
"en": "A: a thing or a clause.",
"ko": "A: 사물 또는 절.",
"ja": "A：物か節。",
"zh": "A：事物或从句。"
},
"nuance": {
"en": "“It makes me smile / it's funny”.",
"ko": "'~가 웃겨요'.",
"ja": "「〜がおかしい」。",
"zh": "“……让我觉得好笑”。"
},
"ex": [
{
"es": "Me hace gracia su acento.",
"t": {
"en": "His accent makes me smile.",
"ko": "그 사람 억양이 웃겨요.",
"ja": "その人のなまりがおかしいです。",
"zh": "他的口音让我想笑。"
}
},
{
"es": "Me hace gracia cómo lo dice.",
"t": {
"en": "The way he says it makes me smile.",
"ko": "말하는 방식이 웃겨요.",
"ja": "言い方がおかしいです。",
"zh": "他说这话的样子真好笑。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-22",
"level": "daily",
"formula": "No me lo creo",
"slot": {
"en": "No slot — add “ni…” to insist.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“I don't believe it” — surprise.",
"ko": "'믿기지 않아' — 놀람.",
"ja": "「信じられない」——驚き。",
"zh": "“我不信”——惊讶。"
},
"ex": [
{
"es": "No me lo creo.",
"t": {
"en": "I don't believe it.",
"ko": "믿기지 않아요.",
"ja": "信じられません。",
"zh": "我不信。"
}
},
{
"es": "No me lo creo, ¿en serio?",
"t": {
"en": "I don't believe it, really?",
"ko": "믿기지 않아, 정말?",
"ja": "信じられない、本当に？",
"zh": "我不信，真的假的？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-23",
"level": "daily",
"formula": "Me parece raro",
"slot": {
"en": "No slot — add “que…” + clause.",
"ko": "슬롯 없음 — que + 절을 붙여요.",
"ja": "スロットなし——que ＋節を付けます。",
"zh": "没有空格，可加 que + 从句。"
},
"nuance": {
"en": "“That seems strange to me”.",
"ko": "'좀 이상한데'.",
"ja": "「ちょっと変だと思う」。",
"zh": "“我觉得奇怪”。"
},
"ex": [
{
"es": "Me parece raro.",
"t": {
"en": "That seems strange to me.",
"ko": "좀 이상해요.",
"ja": "少し変だと思います。",
"zh": "我觉得有点奇怪。"
}
},
{
"es": "Me parece raro que esté cerrado.",
"t": {
"en": "It seems strange to me that it's closed.",
"ko": "닫힌 게 좀 이상해요.",
"ja": "閉まっているのは変だと思います。",
"zh": "关着门我觉得很奇怪。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-24",
"level": "daily",
"formula": "Por supuesto",
"slot": {
"en": "No slot — add “que sí”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Of course”.",
"ko": "'당연하죠'.",
"ja": "「もちろん」。",
"zh": "“当然”。"
},
"ex": [
{
"es": "— ¿Puedo pasar? — Por supuesto.",
"t": {
"en": "— Can I come in? — Of course.",
"ko": "— 들어가도 돼요? — 물론이죠.",
"ja": "— 入ってもいい？ — もちろん。",
"zh": "— 可以进去吗？— 当然。"
}
},
{
"es": "Por supuesto que sí.",
"t": {
"en": "Of course yes.",
"ko": "당연히 그러죠.",
"ja": "もちろんです。",
"zh": "当然可以。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-25",
"level": "daily",
"formula": "De nada",
"slot": {
"en": "No slot — add “hombre” for warmth.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“You're welcome” — the standard reply to gracias.",
"ko": "'천만에요' — gracias의 기본 답.",
"ja": "「どういたしまして」——gracias への定番。",
"zh": "“不客气”——感谢的标准回答。"
},
"ex": [
{
"es": "— Gracias. — De nada.",
"t": {
"en": "— Thanks. — You're welcome.",
"ko": "— 고마워요. — 천만에요.",
"ja": "— ありがとう。 — どういたしまして。",
"zh": "— 谢谢。— 不客气。"
}
},
{
"es": "De nada, hombre.",
"t": {
"en": "No problem at all, mate.",
"ko": "별말씀을요.",
"ja": "どういたしまして。",
"zh": "不客气，朋友。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-26",
"level": "daily",
"formula": "No te preocupes",
"slot": {
"en": "No slot — formal: “No se preocupe”.",
"ko": "슬롯 없음 — 존댓말은 No se preocupe.",
"ja": "スロットなし——丁寧は No se preocupe。",
"zh": "没有空格，对长辈用 No se preocupe。"
},
"nuance": {
"en": "“Don't worry”.",
"ko": "'걱정하지 마세요'.",
"ja": "「心配しないで」。",
"zh": "“别担心”。"
},
"ex": [
{
"es": "No te preocupes, no pasa nada.",
"t": {
"en": "Don't worry, it's fine.",
"ko": "걱정 마, 괜찮아.",
"ja": "心配しないで、大丈夫だよ。",
"zh": "别担心，没事。"
}
},
{
"es": "No se preocupe, por favor.",
"t": {
"en": "Please don't worry.",
"ko": "걱정하지 마세요.",
"ja": "どうぞご心配なく。",
"zh": "请您别担心。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-27",
"level": "daily",
"formula": "Tranquilo",
"slot": {
"en": "No slot — a woman: tranquila.",
"ko": "슬롯 없음 — 여성은 tranquila.",
"ja": "スロットなし——女性は tranquila。",
"zh": "没有空格——女性说 tranquila。"
},
"nuance": {
"en": "“Relax / calm down” — comforting.",
"ko": "'진정해' — 위로.",
"ja": "「落ち着いて」——なぐさめ。",
"zh": "“放松”——安慰。"
},
"ex": [
{
"es": "Tranquilo, ya está.",
"t": {
"en": "Relax, it's done now.",
"ko": "괜찮아, 다 됐어.",
"ja": "大丈夫、もう終わったよ。",
"zh": "别急，都好了。"
}
},
{
"es": "Tranquila, yo te ayudo.",
"t": {
"en": "Relax, I'll help you.",
"ko": "진정해, 내가 도와줄게.",
"ja": "大丈夫、手伝うよ。",
"zh": "别担心，我帮你。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-28",
"level": "daily",
"formula": "No pasa nada",
"slot": {
"en": "No slot — very Spanish.",
"ko": "슬롯 없음 — 아주 스페인스러운 말.",
"ja": "スロットなし——とてもスペイン的。",
"zh": "没有空格——非常西班牙。"
},
"nuance": {
"en": "“It's no big deal” — used all the time.",
"ko": "'아무것도 아니에요' — 아주 자주 써요.",
"ja": "「大したことない」——よく使います。",
"zh": "“没事儿”——经常用。"
},
"ex": [
{
"es": "No pasa nada, tranquilamente.",
"t": {
"en": "It's fine, no rush.",
"ko": "괜찮아요, 천천히 하세요.",
"ja": "大丈夫、ゆっくりどうぞ。",
"zh": "没关系，慢慢来。"
}
},
{
"es": "No pasa nada por llegar tarde.",
"t": {
"en": "It's no big deal to arrive late.",
"ko": "늦게 와도 괜찮아요.",
"ja": "遅れても大丈夫です。",
"zh": "迟到也没关系。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-29",
"level": "daily",
"formula": "Lo siento mucho",
"slot": {
"en": "No slot — add “de verdad”.",
"ko": "슬롯 없음 — de verdad를 붙여요.",
"ja": "スロットなし——de verdad を付けます。",
"zh": "没有空格，可加 de verdad。"
},
"nuance": {
"en": "A heartfelt apology.",
"ko": "진심 어린 사과.",
"ja": "心からの謝罪。",
"zh": "真诚的道歉。"
},
"ex": [
{
"es": "Lo siento mucho, no fue mi intención.",
"t": {
"en": "I'm very sorry, it wasn't my intention.",
"ko": "정말 죄송해요, 그럴 의도가 아니었어요.",
"ja": "本当にごめんなさい、わざとではありませんでした。",
"zh": "非常抱歉，我不是故意的。"
}
},
{
"es": "Lo siento mucho de verdad.",
"t": {
"en": "I'm truly very sorry.",
"ko": "정말 진심으로 죄송해요.",
"ja": "本当に申し訳ありません。",
"zh": "我真心很抱歉。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-30",
"level": "daily",
"formula": "Disculpa la molestia",
"slot": {
"en": "No slot — usted: “Disculpe la molestia”.",
"ko": "슬롯 없음 — 존댓말은 Disculpe la molestia.",
"ja": "スロットなし——丁寧は Disculpe la molestia。",
"zh": "没有空格，正式用 Disculpe la molestia。"
},
"nuance": {
"en": "“Sorry to bother you” — before asking a favour.",
"ko": "'번거롭게 해서 죄송해요' — 부탁 전에.",
"ja": "「お手数おかけします」——お願いの前に。",
"zh": "“打扰您了”——求助前说。"
},
"ex": [
{
"es": "Disculpa la molestia, ¿me ayudas?",
"t": {
"en": "Sorry to bother you, can you help me?",
"ko": "귀찮게 해서 미안한데, 좀 도와줄래?",
"ja": "お手数ですが、手伝ってもらえますか？",
"zh": "不好意思打扰你，能帮我一下吗？"
}
},
{
"es": "Disculpe la molestia, ¿tiene un minuto?",
"t": {
"en": "Sorry to bother you, do you have a minute?",
"ko": "번거롭게 해서 죄송합니다, 잠깐 시간 있으세요?",
"ja": "お手数ですが、少しお時間ありますか？",
"zh": "打扰了，您有一分钟吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-31",
"level": "daily",
"formula": "¿Me haces un favor?",
"slot": {
"en": "No slot — usted: “¿Me hace un favor?”.",
"ko": "슬롯 없음 — 존댓말은 ¿Me hace un favor?.",
"ja": "スロットなし——丁寧は ¿Me hace un favor?。",
"zh": "没有空格，对长辈用 ¿Me hace un favor?。"
},
"nuance": {
"en": "“Will you do me a favour?”",
"ko": "'부탁 좀 들어줄래?'.",
"ja": "「お願いがあるんだけど」。",
"zh": "“能帮我个忙吗？”"
},
"ex": [
{
"es": "¿Me haces un favor?",
"t": {
"en": "Will you do me a favour?",
"ko": "부탁 하나만 들어줄래?",
"ja": "お願いがあるんだけど。",
"zh": "能帮我个忙吗？"
}
},
{
"es": "¿Me hace un favor, por favor?",
"t": {
"en": "Would you do me a favour, please?",
"ko": "부탁 하나만 들어주시겠어요?",
"ja": "お願いがあるのですが。",
"zh": "您能帮我个忙吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-32",
"level": "daily",
"formula": "Te lo agradezco mucho",
"slot": {
"en": "No slot — add “de verdad”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“I really appreciate it” — warmer than gracias.",
"ko": "'정말 감사해요' — gracias보다 따뜻해요.",
"ja": "「本当に感謝します」——gracias より温かい。",
"zh": "“非常感谢”——比 gracias 更温暖。"
},
"ex": [
{
"es": "Te lo agradezco mucho.",
"t": {
"en": "I really appreciate it.",
"ko": "정말 감사드려요.",
"ja": "本当に感謝しています。",
"zh": "非常感谢你。"
}
},
{
"es": "Te lo agradezco mucho de verdad.",
"t": {
"en": "I really do appreciate it.",
"ko": "정말 진심으로 감사해요.",
"ja": "本当にありがとうございます。",
"zh": "我真心感谢你。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-33",
"level": "daily",
"formula": "Muy amable",
"slot": {
"en": "No slot — add “por su parte” never mind.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Very kind of you” — a lovely reply.",
"ko": "'정말 친절하시네요' — 멋진 답.",
"ja": "「ご親切に」——素敵な返し。",
"zh": "“您真好”——很好的回应。"
},
"ex": [
{
"es": "— Aquí tiene su café. — Muy amable.",
"t": {
"en": "— Here is your coffee. — Very kind of you.",
"ko": "— 커피 나왔습니다. — 정말 친절하시네요.",
"ja": "— コーヒーです。 — ご親切に。",
"zh": "— 您的咖啡。— 您真好。"
}
},
{
"es": "Muy amable, gracias.",
"t": {
"en": "Very kind, thank you.",
"ko": "친절하시네요, 감사합니다.",
"ja": "ご親切にありがとうございます。",
"zh": "太客气了，谢谢。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-34",
"level": "daily",
"formula": "¿Qué tal te ha ido [A]?",
"slot": {
"en": "A: el examen, el viaje, el día.",
"ko": "A: el examen, el viaje, el día.",
"ja": "A：el examen, el viaje, el día。",
"zh": "A：el examen、el viaje、el día。"
},
"nuance": {
"en": "Asking how something went for the other person.",
"ko": "상대에게怎么样了 묻기.",
"ja": "相手にどうだったか尋ねる。",
"zh": "问对方某事进行得如何。"
},
"ex": [
{
"es": "¿Qué tal te ha ido el viaje?",
"t": {
"en": "How did the trip go?",
"ko": "여행 어땠어?",
"ja": "旅行はどうだった？",
"zh": "旅行怎么样？"
}
},
{
"es": "¿Qué tal te ha ido el examen?",
"t": {
"en": "How did the exam go?",
"ko": "시험 어땠어?",
"ja": "試験はどうだった？",
"zh": "考试怎么样？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-35",
"level": "daily",
"formula": "¿Qué hiciste [A]?",
"slot": {
"en": "A: ayer, el fin de semana, anoche.",
"ko": "A: ayer, el fin de semana, anoche.",
"ja": "A：ayer, el fin de semana, anoche。",
"zh": "A：ayer、el fin de semana、anoche。"
},
"nuance": {
"en": "Asking about the past — a classic small-talk question.",
"ko": "과거를 묻는 스몰토크 단골 질문.",
"ja": "過去を尋ねる——世間話の定番。",
"zh": "询问过去——经典的闲聊问句。"
},
"ex": [
{
"es": "¿Qué hiciste ayer?",
"t": {
"en": "What did you do yesterday?",
"ko": "어제 뭐 했어?",
"ja": "昨日何をしたの？",
"zh": "你昨天做了什么？"
}
},
{
"es": "¿Qué hiciste el fin de semana?",
"t": {
"en": "What did you do on the weekend?",
"ko": "주말에 뭐 했어?",
"ja": "週末は何をしましたか？",
"zh": "你周末做了什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-36",
"level": "daily",
"formula": "¿Qué vas a hacer [A]?",
"slot": {
"en": "A: este verano, esta noche, mañana.",
"ko": "A: este verano, esta noche, mañana.",
"ja": "A：este verano, esta noche, mañana。",
"zh": "A：este verano、esta noche、mañana。"
},
"nuance": {
"en": "Asking about plans.",
"ko": "계획을 묻기.",
"ja": "予定を尋ねる。",
"zh": "问计划。"
},
"ex": [
{
"es": "¿Qué vas a hacer esta noche?",
"t": {
"en": "What are you going to do tonight?",
"ko": "오늘 밤 뭐 할 거야?",
"ja": "今夜は何をするの？",
"zh": "你今晚要做什么？"
}
},
{
"es": "¿Qué vas a hacer este verano?",
"t": {
"en": "What are you going to do this summer?",
"ko": "이번 여름에 뭐 할 거야?",
"ja": "この夏は何をするの？",
"zh": "这个夏天你打算做什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-37",
"level": "daily",
"formula": "¿Te apetece [A]?",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "Inviting someone: “do you fancy…?”.",
"ko": "권유: '~할래?'.",
"ja": "誘い：「〜しない？」。",
"zh": "邀请：“你想……吗？”"
},
"ex": [
{
"es": "¿Te apetece tomar un café?",
"t": {
"en": "Do you fancy a coffee?",
"ko": "커피 한 잔 할래?",
"ja": "コーヒーでもどう？",
"zh": "想喝杯咖啡吗？"
}
},
{
"es": "¿Te apetece venir con nosotros?",
"t": {
"en": "Do you fancy coming with us?",
"ko": "우리랑 같이 갈래?",
"ja": "一緒に来ない？",
"zh": "想跟我们一起去吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-38",
"level": "daily",
"formula": "¿Quedamos [A]?",
"slot": {
"en": "A: a time or activity.",
"ko": "A: 시간 또는 활동.",
"ja": "A：時間か活動。",
"zh": "A：时间或活动。"
},
"nuance": {
"en": "Suggesting to meet up.",
"ko": "만나자고 제안하기.",
"ja": "会う約束を提案する。",
"zh": "提议见面。"
},
"ex": [
{
"es": "¿Quedamos a las siete?",
"t": {
"en": "Shall we meet at seven?",
"ko": "7시에 만날까?",
"ja": "7時に会う？",
"zh": "七点见吧？"
}
},
{
"es": "¿Quedamos para tomar algo?",
"t": {
"en": "Shall we meet for a drink?",
"ko": "뭐 마시러 만날까?",
"ja": "何か飲みに会わない？",
"zh": "我们约着喝一杯吧？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-39",
"level": "daily",
"formula": "¿Cuándo nos vemos?",
"slot": {
"en": "No slot — add a time if you like.",
"ko": "슬롯 없음 — 시간을 붙여도 돼요.",
"ja": "スロットなし——時間を付けてもOK。",
"zh": "没有空格，可加时间。"
},
"nuance": {
"en": "Asking when to meet again.",
"ko": "언제 다시 볼지 묻기.",
"ja": "いつまた会うか尋ねる。",
"zh": "问什么时候再见面。"
},
"ex": [
{
"es": "¿Cuándo nos vemos?",
"t": {
"en": "When shall we see each other?",
"ko": "언제 볼까?",
"ja": "いつ会おうか？",
"zh": "我们什么时候见？"
}
},
{
"es": "¿Cuándo nos vemos, el lunes?",
"t": {
"en": "When shall we meet, Monday?",
"ko": "언제 볼까, 월요일?",
"ja": "いつ会う、月曜日？",
"zh": "什么时候见，周一？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-40",
"level": "daily",
"formula": "Anda, que [A]",
"slot": {
"en": "A: a clause or a short comment.",
"ko": "A: 절 또는 짧은 말.",
"ja": "A：節か短い一言。",
"zh": "A：从句或短评。"
},
"nuance": {
"en": "A very Spanish “come on…”.",
"ko": "아주 스페인다운 '이런, ~하네'.",
"ja": "とてもスペイン的な「いやあ、〜だね」。",
"zh": "非常西班牙的“哎呀……”。"
},
"ex": [
{
"es": "Anda, que ya es tarde.",
"t": {
"en": "Come on, it's already late.",
"ko": "이런, 벌써 늦었네.",
"ja": "いやあ、もう遅いね。",
"zh": "哎呀，已经晚了。"
}
},
{
"es": "Anda, que no me lo creo.",
"t": {
"en": "Come on, I don't believe it.",
"ko": "이런, 믿기지 않아.",
"ja": "いやあ、信じられない。",
"zh": "哎呀，我不信。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-41",
"level": "daily",
"formula": "Venga, vamos",
"slot": {
"en": "No slot — add “que llegamos tarde”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Come on, let's go” — positive push.",
"ko": "'자, 가자' — 긍정적인 재촉.",
"ja": "「さあ、行こう」——明るい促し。",
"zh": "“来吧，走”——积极的推动。"
},
"ex": [
{
"es": "Venga, vamos.",
"t": {
"en": "Come on, let's go.",
"ko": "자, 가자.",
"ja": "さあ、行こう。",
"zh": "走吧。"
}
},
{
"es": "Venga, vamos, que llegamos tarde.",
"t": {
"en": "Come on, let's go, we'll be late.",
"ko": "자, 가자, 늦겠어.",
"ja": "さあ、遅れちゃう。",
"zh": "快走，我们要迟到了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-42",
"level": "daily",
"formula": "Oye, ¿sabes qué?",
"slot": {
"en": "No slot — add the news after.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Hey, you know what?” — starting a chat.",
"ko": "'저기, 있잖아' — 대화 시작.",
"ja": "「ねえ、聞いて」——話の切り出し。",
"zh": "“嘿，你知道吗？”——开启话题。"
},
"ex": [
{
"es": "Oye, ¿sabes qué? He encontrado un bar nuevo.",
"t": {
"en": "Hey, you know what? I found a new bar.",
"ko": "저기 있잖아, 새 바를 찾았어.",
"ja": "ねえ聞いて、新しいバーを見つけたよ。",
"zh": "嘿，你知道吗？我找到一家新酒吧。"
}
},
{
"es": "Oye, ¿sabes qué? Me voy a España.",
"t": {
"en": "Hey, you know what? I'm going to Spain.",
"ko": "있잖아, 나 스페인 가.",
"ja": "ねえ、私スペインに行くの。",
"zh": "嘿，你知道吗？我要去西班牙。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-43",
"level": "daily",
"formula": "Por cierto, [A]",
"slot": {
"en": "A: a new piece of information.",
"ko": "A: 새 정보.",
"ja": "A：新しい情報。",
"zh": "A：新信息。"
},
"nuance": {
"en": "“By the way…” — change the subject smoothly.",
"ko": "'그런데' — 화제 전환.",
"ja": "「ところで」——話題転換。",
"zh": "“对了”——转换话题。"
},
"ex": [
{
"es": "Por cierto, ¿cómo se llama tu amigo?",
"t": {
"en": "By the way, what's your friend's name?",
"ko": "그런데, 네 친구 이름이 뭐야?",
"ja": "ところで、友達の名前は？",
"zh": "对了，你朋友叫什么？"
}
},
{
"es": "Por cierto, mañana no puedo ir.",
"t": {
"en": "By the way, I can't go tomorrow.",
"ko": "그런데, 내일 못 가.",
"ja": "ところで、明日行けません。",
"zh": "对了，明天我去不了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-44",
"level": "daily",
"formula": "La verdad es que [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "“The truth is…” — honest and soft.",
"ko": "'사실은 ~' — 솔직하고 부드러워요.",
"ja": "「実は〜」——正直でやわらかい。",
"zh": "“说实话……”——坦诚又柔和。"
},
"ex": [
{
"es": "La verdad es que no lo sé.",
"t": {
"en": "The truth is, I don't know.",
"ko": "사실 잘 모르겠어요.",
"ja": "実はよくわかりません。",
"zh": "说实话我不知道。"
}
},
{
"es": "La verdad es que estoy cansado.",
"t": {
"en": "The truth is I'm tired.",
"ko": "사실 좀 피곤해요.",
"ja": "実は疲れています。",
"zh": "说实话我有点累。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-45",
"level": "daily",
"formula": "Es que [A]",
"slot": {
"en": "A: a reason.",
"ko": "A: 이유.",
"ja": "A：理由。",
"zh": "A：理由。"
},
"nuance": {
"en": "The classic excuse opener: “it's just that…”.",
"ko": "변명·설명의 단골: '사실 ~라서'.",
"ja": "言い訳・説明の定番：「実は〜だから」。",
"zh": "经典的借口开头：“其实是……”。"
},
"ex": [
{
"es": "Es que no tengo tiempo.",
"t": {
"en": "It's just that I don't have time.",
"ko": "시간이 없어서요.",
"ja": "時間がないんです。",
"zh": "实在是我没时间。"
}
},
{
"es": "Es que no me habló.",
"t": {
"en": "It's just that he didn't tell me.",
"ko": "걔가 말을 안 했어요.",
"ja": "彼が言ってくれなかったんです。",
"zh": "其实是它没跟我说。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-46",
"level": "daily",
"formula": "Lo que pasa es que [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "“What happens is that…” — explains the situation.",
"ko": "'무슨 일이냐면 ~'.",
"ja": "「というのは〜」——状況の説明。",
"zh": "“事情是这样的……”。"
},
"ex": [
{
"es": "Lo que pasa es que está cerrado.",
"t": {
"en": "What happens is that it's closed.",
"ko": "지금 닫힌 상태예요.",
"ja": "というのは、閉まっているんです。",
"zh": "问题是它关门了。"
}
},
{
"es": "Lo que pasa es que vivo lejos.",
"t": {
"en": "What happens is that I live far away.",
"ko": "제가 멀리 살아서요.",
"ja": "というのは、遠くに住んでいるんです。",
"zh": "问题是我住得远。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-47",
"level": "daily",
"formula": "Total, que [A]",
"slot": {
"en": "A: what finally happened.",
"ko": "A: 결국 일어난 일.",
"ja": "A：結局起きたこと。",
"zh": "A：最终发生的事。"
},
"nuance": {
"en": "“So anyway…” — wrapping up a story.",
"ko": "'결국 ~' — 이야기 정리.",
"ja": "「で、結局〜」——話のまとめ。",
"zh": "“结果……”——总结故事。"
},
"ex": [
{
"es": "Total, que no fuimos.",
"t": {
"en": "So anyway, we didn't go.",
"ko": "결국 우리는 안 갔어.",
"ja": "で、結局行かなかった。",
"zh": "结果我们没去。"
}
},
{
"es": "Total, que todo salió bien.",
"t": {
"en": "So anyway, everything turned out fine.",
"ko": "결국 다 잘 됐어.",
"ja": "で、結局うまくいった。",
"zh": "结果一切都好。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-48",
"level": "daily",
"formula": "O sea, que [A]",
"slot": {
"en": "A: a conclusion.",
"ko": "A: 결론.",
"ja": "A：結論。",
"zh": "A：结论。"
},
"nuance": {
"en": "“So that means…” — being a bit Spanish.",
"ko": "'그러니까 ~라는 거네'.",
"ja": "「つまり〜ってことだね」。",
"zh": "“也就是说……”。"
},
"ex": [
{
"es": "O sea, que no hay mesa.",
"t": {
"en": "So that means there's no table.",
"ko": "그러니까 자리가 없다는 거네.",
"ja": "つまり席がないってことだね。",
"zh": "也就是说没有位子了。"
}
},
{
"es": "O sea, que has cambiado de idea.",
"t": {
"en": "So that means you changed your mind.",
"ko": "그러니까 마음이 바뀐 거네.",
"ja": "つまり気が変わったんだね。",
"zh": "也就是说你改主意了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-49",
"level": "daily",
"formula": "De todas formas, [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "“Anyway / either way…”",
"ko": "'어쨌든 ~'.",
"ja": "「いずれにしても〜」。",
"zh": "“无论如何……”。"
},
"ex": [
{
"es": "De todas formas, gracias.",
"t": {
"en": "Thanks anyway.",
"ko": "어쨌든 고마워.",
"ja": "いずれにしてもありがとう。",
"zh": "不管怎样，谢谢。"
}
},
{
"es": "De todas formas, lo voy a intentar.",
"t": {
"en": "Either way, I'm going to try.",
"ko": "어쨌든 해 볼 거예요.",
"ja": "いずれにせよ、やってみます。",
"zh": "无论如何我要试试。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-50",
"level": "daily",
"formula": "A lo mejor [A]",
"slot": {
"en": "A: a clause in the present.",
"ko": "A: 현재 절.",
"ja": "A：現在形の節。",
"zh": "A：现在时从句。"
},
"nuance": {
"en": "“Maybe…” — very common in speech.",
"ko": "'어쩌면 ~' — 회화에서 아주 흔해요.",
"ja": "「もしかしたら〜」——会話でよく使う。",
"zh": "“也许……”——口语很常用。"
},
"ex": [
{
"es": "A lo mejor vamos mañana.",
"t": {
"en": "Maybe we'll go tomorrow.",
"ko": "어쩌면 내일 갈지도 몰라.",
"ja": "もしかしたら明日行くかも。",
"zh": "也许我们明天去。"
}
},
{
"es": "A lo mejor está cerrado.",
"t": {
"en": "Maybe it's closed.",
"ko": "어쩌면 닫혔을지도 몰라.",
"ja": "もしかしたら閉まっているかも。",
"zh": "也许已经关门了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-51",
"level": "daily",
"formula": "Seguramente [A]",
"slot": {
"en": "A: a clause in the future.",
"ko": "A: 미래 절.",
"ja": "A：未来の節。",
"zh": "A：将来时从句。"
},
"nuance": {
"en": "“Probably / surely…”.",
"ko": "'아마 ~일 거예요'.",
"ja": "「たぶん〜でしょう」。",
"zh": "“大概……”。"
},
"ex": [
{
"es": "Seguramente llegará tarde.",
"t": {
"en": "He'll probably arrive late.",
"ko": "아마 늦게 올 거예요.",
"ja": "たぶん遅れて来ます。",
"zh": "他大概会迟到。"
}
},
{
"es": "Seguramente lloverá mañana.",
"t": {
"en": "It will probably rain tomorrow.",
"ko": "내일 아마 비가 올 거예요.",
"ja": "明日はたぶん雨が降ります。",
"zh": "明天大概会下雨。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-52",
"level": "daily",
"formula": "Igual [A]",
"slot": {
"en": "A: a clause in the present (Spain).",
"ko": "A: 현재 절 (스페인).",
"ja": "A：現在形の節（スペイン）。",
"zh": "A：现在时从句（西班牙）。"
},
"nuance": {
"en": "In Spain “igual” means “maybe”.",
"ko": "스페인에서 igual은 '혹시/어쩌면'.",
"ja": "スペインで igual は「もしかしたら」。",
"zh": "在西班牙 igual 表示“说不定”。"
},
"ex": [
{
"es": "Igual no viene.",
"t": {
"en": "He might not come.",
"ko": "어쩌면 안 올지도.",
"ja": "もしかしたら来ないかも。",
"zh": "他说不定不来。"
}
},
{
"es": "Igual vamos al cine.",
"t": {
"en": "We might go to the cinema.",
"ko": "어쩌면 영화관에 갈지도.",
"ja": "もしかしたら映画に行くかも。",
"zh": "说不定我们去电影院。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-53",
"level": "daily",
"formula": "Aunque [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "“Although / even though…”.",
"ko": "'~지만 / ~해도'.",
"ja": "「〜だけど・〜しても」。",
"zh": "“虽然／即使……”。"
},
"ex": [
{
"es": "Aunque llueva, vamos.",
"t": {
"en": "Even if it rains, we're going.",
"ko": "비가 와도 가요.",
"ja": "雨が降っても行きます。",
"zh": "即使下雨我们也去。"
}
},
{
"es": "Aunque no lo creas, es verdad.",
"t": {
"en": "Even if you don't believe it, it's true.",
"ko": "믿기 어렵겠지만 사실이에요.",
"ja": "信じられないかもしれないけど本当です。",
"zh": "即使你不信，这是真的。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-54",
"level": "daily",
"formula": "Mientras [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "“While…”.",
"ko": "'~하는 동안'.",
"ja": "「〜する間」。",
"zh": "“当……的时候”。"
},
"ex": [
{
"es": "Mientras esperamos, tomamos un café.",
"t": {
"en": "While we wait, let's have a coffee.",
"ko": "기다리는 동안 커피 마셔요.",
"ja": "待っている間にコーヒーを飲みましょう。",
"zh": "等的时候我们喝杯咖啡。"
}
},
{
"es": "Mientras vivas aquí, habla español.",
"t": {
"en": "While you live here, speak Spanish.",
"ko": "여기 사는 동안 스페인어로 말해.",
"ja": "ここに住む間はスペイン語で話して。",
"zh": "住在这儿的时候就说西班牙语。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-55",
"level": "daily",
"formula": "Así que [A]",
"slot": {
"en": "A: a consequence.",
"ko": "A: 결과.",
"ja": "A：結果。",
"zh": "A：结果。"
},
"nuance": {
"en": "“So / therefore…”.",
"ko": "'그래서 ~'.",
"ja": "「だから〜」。",
"zh": "“所以……”。"
},
"ex": [
{
"es": "Así que no hay problema.",
"t": {
"en": "So there's no problem.",
"ko": "그래서 문제없어요.",
"ja": "だから問題ありません。",
"zh": "所以没问题。"
}
},
{
"es": "Así que ya está decidido.",
"t": {
"en": "So it's decided then.",
"ko": "그래서 이미 정해졌어요.",
"ja": "だからもう決まりです。",
"zh": "所以已经定下来了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-56",
"level": "daily",
"formula": "Por eso [A]",
"slot": {
"en": "A: a result.",
"ko": "A: 결과.",
"ja": "A：結果。",
"zh": "A：结果。"
},
"nuance": {
"en": "“That's why…”.",
"ko": "'그래서 ~'.",
"ja": "「それで〜」。",
"zh": "“所以……”。"
},
"ex": [
{
"es": "Por eso no vine antes.",
"t": {
"en": "That's why I didn't come earlier.",
"ko": "그래서 더 일찍 못 왔어요.",
"ja": "それで早く来れませんでした。",
"zh": "所以我之前没能早点来。"
}
},
{
"es": "Por eso te llamo.",
"t": {
"en": "That's why I'm calling you.",
"ko": "그래서 전화했어.",
"ja": "それで電話したんだ。",
"zh": "所以我才给你打电话。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-57",
"level": "daily",
"formula": "Ni [A] ni [B]",
"slot": {
"en": "A and B: two things.",
"ko": "A·B: 두 가지.",
"ja": "A と B：二つのもの。",
"zh": "A 和 B：两个事物。"
},
"nuance": {
"en": "“Neither A nor B” — put ni in front of both.",
"ko": "'A도 B도 아니야' — 둘 다 앞에 ni.",
"ja": "「AでもBでもない」——両方の前に ni。",
"zh": "“既不 A 也不 B”——两边都加 ni。"
},
"ex": [
{
"es": "Ni frío ni calor.",
"t": {
"en": "Neither cold nor hot.",
"ko": "춥지도 덥지도 않아.",
"ja": "寒くも暑くもない。",
"zh": "不冷不热。"
}
},
{
"es": "Ni idea.",
"t": {
"en": "No idea at all.",
"ko": "전혀 몰라.",
"ja": "全然わからない。",
"zh": "一点都不知道。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-58",
"level": "daily",
"formula": "No solo [A] sino también [B]",
"slot": {
"en": "A and B: two things included.",
"ko": "A·B: 둘 다 포함.",
"ja": "A と B：両方含む。",
"zh": "A 和 B：两者都包括。"
},
"nuance": {
"en": "“Not only A but also B”.",
"ko": "'A뿐 아니라 B도'.",
"ja": "「AだけでなくBも」。",
"zh": "“不仅 A，而且 B”。"
},
"ex": [
{
"es": "No solo es barato, sino también bueno.",
"t": {
"en": "It's not only cheap but also good.",
"ko": "싸기만 한 게 아니라 좋아요.",
"ja": "安いだけでなくおいしいです。",
"zh": "不仅便宜，而且很好。"
}
},
{
"es": "No solo habla inglés, sino también francés.",
"t": {
"en": "She speaks not only English but also French.",
"ko": "영어뿐 아니라 프랑스어도 해요.",
"ja": "英語だけでなくフランス語も話します。",
"zh": "她不仅会说英语，还会说法语。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-59",
"level": "daily",
"formula": "Tanto [A] como [B]",
"slot": {
"en": "A and B: two things.",
"ko": "A·B: 두 가지.",
"ja": "A と B：二つ。",
"zh": "A 和 B：两个。"
},
"nuance": {
"en": "“Both A and B / as much A as B”.",
"ko": "'A와 B 둘 다'.",
"ja": "「AもBも」。",
"zh": "“A 和 B 都”。"
},
"ex": [
{
"es": "Tanto el café como el té están bien.",
"t": {
"en": "Both coffee and tea are fine.",
"ko": "커피든 차든 다 괜찮아요.",
"ja": "コーヒーもお茶も大丈夫です。",
"zh": "咖啡和茶都行。"
}
},
{
"es": "Tanto tú como yo lo sabemos.",
"t": {
"en": "Both you and I know it.",
"ko": "너도 나도 다 알아.",
"ja": "君も私も知っている。",
"zh": "你和我都知道。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-60",
"level": "daily",
"formula": "Cuanto más [A], más [B]",
"slot": {
"en": "A and B: verbs or adjectives.",
"ko": "A·B: 동사 또는 형용사.",
"ja": "A と B：動詞か形容詞。",
"zh": "A 和 B：动词或形容词。"
},
"nuance": {
"en": "“The more…, the more…”.",
"ko": "'~할수록 더 ~'.",
"ja": "「〜すればするほど〜」。",
"zh": "“越……越……”。"
},
"ex": [
{
"es": "Cuanto más practicas, más fácil es.",
"t": {
"en": "The more you practise, the easier it is.",
"ko": "많이 연습할수록 쉬워요.",
"ja": "練習すればするほど簡単になります。",
"zh": "练得越多越容易。"
}
},
{
"es": "Cuanto más tarde, mejor.",
"t": {
"en": "The later, the better.",
"ko": "늦을수록 좋아.",
"ja": "遅いほどいい。",
"zh": "越晚越好。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-61",
"level": "daily",
"formula": "Si yo fuera tú, [A]",
"slot": {
"en": "A: what you would do (conditional).",
"ko": "A: 당신이라면 할 일 (조건법).",
"ja": "A：自分ならすること（条件法）。",
"zh": "A：你会做的事（条件式）。"
},
"nuance": {
"en": "“If I were you…” — giving advice.",
"ko": "'내가 너라면 ~' — 조언.",
"ja": "「私が君なら〜」——助言。",
"zh": "“如果我是你……”——给建议。"
},
"ex": [
{
"es": "Si yo fuera tú, iría al médico.",
"t": {
"en": "If I were you, I'd go to the doctor.",
"ko": "내가 너라면 병원에 갈 거야.",
"ja": "私なら医者に行きます。",
"zh": "我要是你就去看医生。"
}
},
{
"es": "Si yo fuera tú, no lo compraría.",
"t": {
"en": "If I were you, I wouldn't buy it.",
"ko": "내가 너라면 안 살 거야.",
"ja": "私なら買いません。",
"zh": "我要是你就不买。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-62",
"level": "daily",
"formula": "Es mejor que [A]",
"slot": {
"en": "A: a clause in the subjunctive.",
"ko": "A: 접속법 절.",
"ja": "A：接続法の節。",
"zh": "A：虚拟式从句。"
},
"nuance": {
"en": "“It's better that…”.",
"ko": "'~하는 게 좋아요'.",
"ja": "「〜した方がいい」。",
"zh": "“最好……”。"
},
"ex": [
{
"es": "Es mejor que salgas ahora.",
"t": {
"en": "It's better that you leave now.",
"ko": "지금 출발하는 게 좋아.",
"ja": "今出発した方がいいよ。",
"zh": "你最好现在出发。"
}
},
{
"es": "Es mejor que lo preguntemos.",
"t": {
"en": "It's better that we ask.",
"ko": "물어보는 게 좋아요.",
"ja": "聞いてみた方がいいです。",
"zh": "最好问一下。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-63",
"level": "daily",
"formula": "Conviene [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“It's advisable to…”.",
"ko": "'~하는 게 이로워요'.",
"ja": "「〜するのが得策」。",
"zh": "“宜于……”。"
},
"ex": [
{
"es": "Conviene reservar antes.",
"t": {
"en": "It's advisable to book ahead.",
"ko": "미리 예약하는 게 좋아요.",
"ja": "事前に予約した方がいいです。",
"zh": "最好提前预订。"
}
},
{
"es": "Conviene llevar paraguas.",
"t": {
"en": "It's advisable to bring an umbrella.",
"ko": "우산을 가져가는 게 좋아요.",
"ja": "傘を持って行った方がいいです。",
"zh": "带把伞为好。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-64",
"level": "daily",
"formula": "Merece la pena [A]",
"slot": {
"en": "A: an infinitive.",
"ko": "A: 동사원형.",
"ja": "A：動詞の原形。",
"zh": "A：动词原形。"
},
"nuance": {
"en": "“It's worth…”.",
"ko": "'~할 가치가 있어요'.",
"ja": "「〜する価値がある」。",
"zh": "“值得……”。"
},
"ex": [
{
"es": "Merece la pena visitar Toledo.",
"t": {
"en": "It's worth visiting Toledo.",
"ko": "톨레도는 가 볼 가치가 있어요.",
"ja": "トレドは訪れる価値があります。",
"zh": "托莱多值得一游。"
}
},
{
"es": "Merece la pena esperar.",
"t": {
"en": "It's worth the wait.",
"ko": "기다릴 만한 가치가 있어요.",
"ja": "待つ価値があります。",
"zh": "值得等。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-65",
"level": "daily",
"formula": "Da igual [A]",
"slot": {
"en": "A: a noun or clause.",
"ko": "A: 명사 또는 절.",
"ja": "A：名詞か節。",
"zh": "A：名词或从句。"
},
"nuance": {
"en": "“It doesn't matter / doesn't change anything”.",
"ko": "'~해도 상관없어요'.",
"ja": "「〜でも関係ない」。",
"zh": "“……都一样”。"
},
"ex": [
{
"es": "Da igual lo que pase.",
"t": {
"en": "Whatever happens, it doesn't matter.",
"ko": "무슨 일이 있어도 상관없어요.",
"ja": "何が起きても関係ありません。",
"zh": "发生什么都无所谓。"
}
},
{
"es": "Da igual cuánto cueste.",
"t": {
"en": "No matter how much it costs.",
"ko": "얼마여도 상관없어요.",
"ja": "いくらかかっても関係ない。",
"zh": "不管多少钱都一样。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-66",
"level": "daily",
"formula": "Me da lo mismo",
"slot": {
"en": "No slot — add “ir o quedarme”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“I don't mind either way”.",
"ko": "'난 어느 쪽이든 상관없어'.",
"ja": "「どちらでもいい」。",
"zh": "“我都无所谓”。"
},
"ex": [
{
"es": "Me da lo mismo.",
"t": {
"en": "I don't mind either way.",
"ko": "어느 쪽이든 좋아요.",
"ja": "どちらでも構いません。",
"zh": "我都行。"
}
},
{
"es": "Me da lo mismo quedar o no.",
"t": {
"en": "I don't mind meeting or not.",
"ko": "만나든 말든 상관없어요.",
"ja": "会っても会わなくても構いません。",
"zh": "见不见都行。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-67",
"level": "daily",
"formula": "¿En qué puedo ayudarte?",
"slot": {
"en": "No slot — usted: “¿En qué puedo ayudarle?”.",
"ko": "슬롯 없음 — 존댓말은 ¿En qué puedo ayudarle?.",
"ja": "スロットなし——丁寧は ¿En qué puedo ayudarle?。",
"zh": "没有空格，对长辈用 ¿En qué puedo ayudarle?。"
},
"nuance": {
"en": "“How can I help you?” — for helping others.",
"ko": "'뭘 도와드릴까요?' — 남을 도울 때.",
"ja": "「どうお手伝いしましょう？」——人を助ける時に。",
"zh": "“我能帮你什么？”——帮助别人时用。"
},
"ex": [
{
"es": "¿En qué puedo ayudarte?",
"t": {
"en": "How can I help you?",
"ko": "뭘 도와줄까?",
"ja": "何か手伝おうか？",
"zh": "我能帮你什么？"
}
},
{
"es": "¿En qué puedo ayudarle, señora?",
"t": {
"en": "How can I help you, ma'am?",
"ko": "무엇을 도와드릴까요?",
"ja": "何かお手伝いしましょうか？",
"zh": "女士，我能帮您什么？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-68",
"level": "daily",
"formula": "Date prisa",
"slot": {
"en": "No slot — usted: “Dése prisa”.",
"ko": "슬롯 없음 — 존댓말은 Dése prisa.",
"ja": "スロットなし——丁寧は Dése prisa。",
"zh": "没有空格，正式用 Dése prisa。"
},
"nuance": {
"en": "“Hurry up”.",
"ko": "'서둘러'.",
"ja": "「急いで」。",
"zh": "“快点”。"
},
"ex": [
{
"es": "Date prisa, que cierran.",
"t": {
"en": "Hurry up, they're closing.",
"ko": "서둘러, 문 닫아.",
"ja": "急いで、閉まるよ。",
"zh": "快点，要关门了。"
}
},
{
"es": "Dese prisa, por favor.",
"t": {
"en": "Please hurry.",
"ko": "서둘러 주세요.",
"ja": "どうぞお早く。",
"zh": "请快一点。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-69",
"level": "daily",
"formula": "Vamos a ver",
"slot": {
"en": "No slot — add “qué pasa”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Let's see…” — thinking out loud.",
"ko": "'어디 보자' — 생각 정리.",
"ja": "「どれどれ」——考え中のつぶやき。",
"zh": "“看看吧”——边想边说。"
},
"ex": [
{
"es": "Vamos a ver qué pasa.",
"t": {
"en": "Let's see what happens.",
"ko": "무슨 일이 일어나는지 보자.",
"ja": "どうなるか見てみよう。",
"zh": "看看会发生什么。"
}
},
{
"es": "Vamos a ver… no sé.",
"t": {
"en": "Let's see… I don't know.",
"ko": "어디 보자… 모르겠어.",
"ja": "ええと…わかりません。",
"zh": "让我想想……不知道。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-70",
"level": "daily",
"formula": "A ver si [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "“Let's see if… / I hope…”.",
"ko": "'~인지 보자 / ~했으면 좋겠어'.",
"ja": "「〜かどうか見てみよう・〜だといいね」。",
"zh": "“看能不能……／希望……”。"
},
"ex": [
{
"es": "A ver si nos vemos pronto.",
"t": {
"en": "Let's see if we can meet soon — hope to see you soon.",
"ko": "곧 볼 수 있으면 좋겠어.",
"ja": "また近いうちに会えるといいね。",
"zh": "希望我们能早点见面。"
}
},
{
"es": "A ver si mañana hace sol.",
"t": {
"en": "Let's hope the sun shines tomorrow.",
"ko": "내일 해가 났으면 좋겠다.",
"ja": "明日晴れるといいね。",
"zh": "希望明天出太阳。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-71",
"level": "daily",
"formula": "Déjame pensar",
"slot": {
"en": "No slot — add “un momento”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Let me think”.",
"ko": "'생각 좀 해 볼게'.",
"ja": "「ちょっと考えさせて」。",
"zh": "“让我想想”。"
},
"ex": [
{
"es": "Déjame pensar un momento.",
"t": {
"en": "Let me think for a moment.",
"ko": "잠깐 생각해 볼게.",
"ja": "少し考えさせてください。",
"zh": "让我想一会儿。"
}
},
{
"es": "Déjame pensar y te digo.",
"t": {
"en": "Let me think and I'll tell you.",
"ko": "생각해 보고 말해 줄게.",
"ja": "考えてから言います。",
"zh": "我想想再告诉你。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-72",
"level": "daily",
"formula": "Espera un momento",
"slot": {
"en": "No slot — usted: “Espere un momento”.",
"ko": "슬롯 없음 — 존댓말은 Espere un momento.",
"ja": "スロットなし——丁寧は Espere un momento。",
"zh": "没有空格，对长辈用 Espere un momento。"
},
"nuance": {
"en": "“Wait a moment”.",
"ko": "'잠깐만'.",
"ja": "「ちょっと待って」。",
"zh": "“等一下”。"
},
"ex": [
{
"es": "Espera un momento, ya voy.",
"t": {
"en": "Wait a moment, I'm coming.",
"ko": "잠깐만, 금방 가.",
"ja": "ちょっと待って、すぐ行く。",
"zh": "等一下，我就来。"
}
},
{
"es": "Espere un momento, por favor.",
"t": {
"en": "Wait a moment, please.",
"ko": "잠시만 기다려 주세요.",
"ja": "少々お待ちください。",
"zh": "请稍等片刻。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-73",
"level": "daily",
"formula": "¿Sabes lo que te digo?",
"slot": {
"en": "No slot — very colloquial.",
"ko": "슬롯 없음 — 아주 구어적.",
"ja": "スロットなし——とても口語的。",
"zh": "没有空格——非常口语。"
},
"nuance": {
"en": "“You know what I mean?”",
"ko": "'무슨 말인지 알지?'.",
"ja": "「何言ってるかわかる？」。",
"zh": "“你懂我的意思吧？”"
},
"ex": [
{
"es": "¿Sabes lo que te digo?",
"t": {
"en": "You know what I mean?",
"ko": "무슨 말인지 알지?",
"ja": "言っていることわかるでしょ？",
"zh": "你懂我的意思吧？"
}
},
{
"es": "Es difícil, ¿sabes lo que te digo?",
"t": {
"en": "It's hard, you know what I mean?",
"ko": "어렵잖아, 무슨 말인지 알지?",
"ja": "難しいんだよね、わかるでしょ？",
"zh": "很难，你懂吧？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-74",
"level": "daily",
"formula": "¿Me explicas [A]?",
"slot": {
"en": "A: a thing or clause.",
"ko": "A: 사물 또는 절.",
"ja": "A：物か節。",
"zh": "A：事物或从句。"
},
"nuance": {
"en": "Asking someone to explain.",
"ko": "설명해 달라고.",
"ja": "説明してと頼む。",
"zh": "请对方解释。"
},
"ex": [
{
"es": "¿Me explicas cómo funciona?",
"t": {
"en": "Can you explain how it works?",
"ko": "어떻게 되는 건지 설명해 줄래?",
"ja": "どう動くのか説明してくれる？",
"zh": "你能解释一下怎么用吗？"
}
},
{
"es": "¿Me explicas eso otra vez?",
"t": {
"en": "Can you explain that again?",
"ko": "그거 다시 설명해 줄래?",
"ja": "もう一度説明してくれる？",
"zh": "你能再解释一遍吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-75",
"level": "daily",
"formula": "¿Me cuentas [A]?",
"slot": {
"en": "A: a thing or clause.",
"ko": "A: 사물 또는 절.",
"ja": "A：物か節。",
"zh": "A：事物或从句。"
},
"nuance": {
"en": "Asking someone to tell you about something.",
"ko": "이야기해 달라고.",
"ja": "話してと頼む。",
"zh": "请对方讲讲。"
},
"ex": [
{
"es": "¿Me cuentas qué pasó?",
"t": {
"en": "Can you tell me what happened?",
"ko": "무슨 일 있었는지 말해 줄래?",
"ja": "何があったか話してくれる？",
"zh": "能告诉我发生了什么吗？"
}
},
{
"es": "¿Me cuentas un poco de ti?",
"t": {
"en": "Can you tell me a bit about yourself?",
"ko": "너에 대해 좀 이야기해 줄래?",
"ja": "少し自分のことを話してくれる？",
"zh": "能跟我说说你自己吗？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-76",
"level": "daily",
"formula": "Te cuento…",
"slot": {
"en": "No slot — add the story after.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Let me tell you…” — opening a story.",
"ko": "'있잖아…' — 이야기 시작.",
"ja": "「ねえ聞いて…」——話の始まり。",
"zh": "“我跟你说……”——开始讲故事。"
},
"ex": [
{
"es": "Te cuento: ayer vi a Ana.",
"t": {
"en": "Let me tell you: yesterday I saw Ana.",
"ko": "있잖아, 어제 아나를 봤어.",
"ja": "ねえ、昨日アナに会ったんだ。",
"zh": "跟你说，我昨天见到安娜了。"
}
},
{
"es": "Te cuento una cosa.",
"t": {
"en": "Let me tell you something.",
"ko": "하나만 말해 줄게.",
"ja": "一つ話してあげる。",
"zh": "我跟你说件事。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-77",
"level": "daily",
"formula": "Resulta que [A]",
"slot": {
"en": "A: a clause.",
"ko": "A: 절.",
"ja": "A：節。",
"zh": "A：从句。"
},
"nuance": {
"en": "“It turns out that…” — storytelling.",
"ko": "'알고 보니 ~'.",
"ja": "「なんと〜なんだよね」。",
"zh": "“原来……”。"
},
"ex": [
{
"es": "Resulta que estaba cerrado.",
"t": {
"en": "It turns out it was closed.",
"ko": "알고 보니 닫혀 있었어.",
"ja": "何と閉まっていたんだ。",
"zh": "原来它关门了。"
}
},
{
"es": "Resulta que vive al lado.",
"t": {
"en": "It turns out he lives next door.",
"ko": "알고 보니 옆집에 살아.",
"ja": "なんと隣に住んでいるんだ。",
"zh": "原来他住在隔壁。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-78",
"level": "daily",
"formula": "Pues [A]",
"slot": {
"en": "A: a short comment.",
"ko": "A: 짧은 코멘트.",
"ja": "A：短いコメント。",
"zh": "A：简短评论。"
},
"nuance": {
"en": "Starting a reply with “well…”.",
"ko": "'음…'으로 답 시작.",
"ja": "「うーん…」で返事を始める。",
"zh": "用“嗯……”起头回答。"
},
"ex": [
{
"es": "Pues no sé.",
"t": {
"en": "Well, I don't know.",
"ko": "음, 모르겠어.",
"ja": "うーん、わからない。",
"zh": "嗯，不知道。"
}
},
{
"es": "Pues vale.",
"t": {
"en": "Well, okay then.",
"ko": "음, 그래.",
"ja": "うん、それでいいよ。",
"zh": "嗯，那好吧。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-79",
"level": "daily",
"formula": "Bueno, [A]",
"slot": {
"en": "A: a short comment.",
"ko": "A: 짧은 코멘트.",
"ja": "A：短いコメント。",
"zh": "A：简短评论。"
},
"nuance": {
"en": "“Well…” — softens what comes next.",
"ko": "'뭐…' — 다음 말을 부드럽게.",
"ja": "「まあ…」——次をやわらかく。",
"zh": "“嗯……”——缓和下文。"
},
"ex": [
{
"es": "Bueno, depende.",
"t": {
"en": "Well, it depends.",
"ko": "뭐, 경우에 따라 다르지.",
"ja": "まあ、場合によるね。",
"zh": "嗯，看情况。"
}
},
{
"es": "Bueno, vale, lo intento.",
"t": {
"en": "Okay, I'll try.",
"ko": "좋아, 해 볼게.",
"ja": "わかった、やってみる。",
"zh": "好吧，我试试。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-80",
"level": "daily",
"formula": "Hombre, [A]",
"slot": {
"en": "A: a comment (to a man, but said to women too).",
"ko": "A: 코멘트 (남성에게지만 여성에게도 써요).",
"ja": "A：コメント（男性向けだが女性にも使う）。",
"zh": "A：评论（对男性说，对女性也说）。"
},
"nuance": {
"en": "A very Spanish filler: surprise, mild protest.",
"ko": "아주 스페인다운 추임새: 놀람·약한 반대.",
"ja": "とてもスペイン的なつなぎ：驚きや軽い反対。",
"zh": "非常西班牙的填充词：惊讶、轻微反对。"
},
"ex": [
{
"es": "Hombre, claro.",
"t": {
"en": "Well, of course.",
"ko": "그야 당연하지.",
"ja": "まあ、もちろん。",
"zh": "那当然啦。"
}
},
{
"es": "Hombre, no sé yo.",
"t": {
"en": "Well, I'm not so sure.",
"ko": "음, 나는 잘 모르겠는데.",
"ja": "うーん、どうかな。",
"zh": "嗯，我不太确定。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-81",
"level": "daily",
"formula": "¡No me digas!",
"slot": {
"en": "No slot — add “en serio”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“No way! / You don't say!”",
"ko": "'거짓말! / 정말?'",
"ja": "「うそでしょ！」",
"zh": "“不会吧！”"
},
"ex": [
{
"es": "¡No me digas!",
"t": {
"en": "No way!",
"ko": "거짓말!",
"ja": "うそでしょ！",
"zh": "不会吧！"
}
},
{
"es": "¡No me digas que está cerrado!",
"t": {
"en": "Don't tell me it's closed!",
"ko": "닫혔다는 거야?!",
"ja": "閉まってるなんて！",
"zh": "不会吧，关门了？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-82",
"level": "daily",
"formula": "¡Qué va!",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“No way / not at all” — casual disagreement.",
"ko": "'천만에 / 말도 안 돼'.",
"ja": "「いやいや、違うよ」。",
"zh": "“哪有／才不是”。"
},
"ex": [
{
"es": "— ¿Está caro? — ¡Qué va!",
"t": {
"en": "— Is it expensive? — No way!",
"ko": "— 비싸? — 말도 안 돼!",
"ja": "— 高い？ — 全然。",
"zh": "— 贵吗？— 才不呢！"
}
},
{
"es": "¡Qué va, es muy barato!",
"t": {
"en": "No way, it's really cheap!",
"ko": "무슨 소리야, 엄청 싸!",
"ja": "いやいや、すごく安いよ！",
"zh": "哪有，很便宜！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-83",
"level": "daily",
"formula": "¡Qué fuerte!",
"slot": {
"en": "No slot — Spain.",
"ko": "슬롯 없음 — 스페인.",
"ja": "スロットなし——スペイン。",
"zh": "没有空格——西班牙。"
},
"nuance": {
"en": "“That's shocking!”",
"ko": "'헐, 대박!'",
"ja": "「うわ、すごい！」（驚き）",
"zh": "“太夸张了！”"
},
"ex": [
{
"es": "¡Qué fuerte!",
"t": {
"en": "That's shocking!",
"ko": "헐, 대박!",
"ja": "うわ、びっくり！",
"zh": "太夸张了！"
}
},
{
"es": "¡Qué fuerte lo que me has dicho!",
"t": {
"en": "What you just told me is shocking!",
"ko": "너 방금 한 말 진짜 대박이야!",
"ja": "今の話、びっくりだよ！",
"zh": "你刚说的太让人吃惊了！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-84",
"level": "daily",
"formula": "¡Qué rollo!",
"slot": {
"en": "No slot — Spain colloquial.",
"ko": "슬롯 없음 — 스페인 구어.",
"ja": "スロットなし——スペイン口語。",
"zh": "没有空格——西班牙口语。"
},
"nuance": {
"en": "“What a drag / so boring!”",
"ko": "'진짜 지루해/짜증 나'.",
"ja": "「うわ、だるい・つまんない」。",
"zh": "“真烦／真无聊！”"
},
"ex": [
{
"es": "¡Qué rollo!",
"t": {
"en": "What a drag!",
"ko": "아 진짜 짜증 나!",
"ja": "うわ、だるい！",
"zh": "真无聊！"
}
},
{
"es": "¡Qué rollo de película!",
"t": {
"en": "What a boring film!",
"ko": "진짜 지루한 영화야!",
"ja": "つまんない映画だね！",
"zh": "这电影真无聊！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-85",
"level": "daily",
"formula": "¡Qué guay!",
"slot": {
"en": "No slot — Spain, young speakers.",
"ko": "슬롯 없음 — 스페인 젊은이.",
"ja": "スロットなし——スペインの若者言葉。",
"zh": "没有空格——西班牙年轻人用语。"
},
"nuance": {
"en": "“How cool!”",
"ko": "'멋지다!'",
"ja": "「最高！」",
"zh": "“太酷了！”"
},
"ex": [
{
"es": "¡Qué guay!",
"t": {
"en": "How cool!",
"ko": "멋지다!",
"ja": "最高！",
"zh": "太酷了！"
}
},
{
"es": "¡Qué guay tu barrio!",
"t": {
"en": "Your neighbourhood is so cool!",
"ko": "네 동네 멋지다!",
"ja": "君の街、最高だね！",
"zh": "你的街区太酷了！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-86",
"level": "daily",
"formula": "¡Qué chulo!",
"slot": {
"en": "No slot — Spain, also “cute”.",
"ko": "슬롯 없음 — 스페인, '귀엽다'도.",
"ja": "スロットなし——スペイン、「かわいい」も。",
"zh": "没有空格——西班牙，也有“可爱”之意。"
},
"nuance": {
"en": "“How nice / cute!”",
"ko": "'예쁘다/멋지다!'",
"ja": "「いいね／かわいい！」",
"zh": "“真好看！”"
},
"ex": [
{
"es": "¡Qué chulo el bolso!",
"t": {
"en": "What a nice bag!",
"ko": "가방 예쁘다!",
"ja": "かわいいバッグ！",
"zh": "这包真好看！"
}
},
{
"es": "¡Qué chulo tu piso!",
"t": {
"en": "Your flat is so nice!",
"ko": "네 집 멋지다!",
"ja": "君の部屋、いいね！",
"zh": "你家真好看！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-87",
"level": "daily",
"formula": "¡Cómo mola!",
"slot": {
"en": "No slot — Spain, informal.",
"ko": "슬롯 없음 — 스페인 구어.",
"ja": "スロットなし——スペイン口語。",
"zh": "没有空格——西班牙口语。"
},
"nuance": {
"en": "“How awesome!”",
"ko": "'쩐다!'",
"ja": "「やばい、かっこいい！」",
"zh": "“太赞了！”"
},
"ex": [
{
"es": "¡Cómo mola tu coche!",
"t": {
"en": "Your car is so awesome!",
"ko": "네 차 쩐다!",
"ja": "君の車、かっこいい！",
"zh": "你的车太赞了！"
}
},
{
"es": "¡Cómo mola este sitio!",
"t": {
"en": "This place is so awesome!",
"ko": "이곳 쩐다!",
"ja": "この場所、やばい！",
"zh": "这个地方太棒了！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-88",
"level": "daily",
"formula": "Increíble",
"slot": {
"en": "No slot — add “de verdad”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Incredible” — good or bad.",
"ko": "'믿을 수 없어' — 좋든 나쁘든.",
"ja": "「信じられない」——良くも悪くも。",
"zh": "“难以置信”——好坏都可用。"
},
"ex": [
{
"es": "Increíble, ¿no?",
"t": {
"en": "Incredible, isn't it?",
"ko": "믿기지 않지?",
"ja": "すごいよね？",
"zh": "难以置信，对吧？"
}
},
{
"es": "Increíble lo que ha pasado.",
"t": {
"en": "What happened is incredible.",
"ko": "일어난 일이 믿기지 않아.",
"ja": "起きたことが信じられない。",
"zh": "发生的事太不可思议了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-89",
"level": "daily",
"formula": "Alucinante",
"slot": {
"en": "No slot — informal.",
"ko": "슬롯 없음 — 구어.",
"ja": "スロットなし——口語。",
"zh": "没有空格——口语。"
},
"nuance": {
"en": "“Mind-blowing” — slang.",
"ko": "'어마어마해' — 속어.",
"ja": "「信じられないほどすごい」——俗語。",
"zh": "“震撼”——俚语。"
},
"ex": [
{
"es": "Alucinante, tío.",
"t": {
"en": "Mind-blowing, man.",
"ko": "어마어마해, 친구.",
"ja": "やばいね。",
"zh": "太震撼了。"
}
},
{
"es": "Es alucinante la vista.",
"t": {
"en": "The view is mind-blowing.",
"ko": "경치가 어마어마해.",
"ja": "景色がすごすぎる。",
"zh": "景色太震撼了。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-90",
"level": "daily",
"formula": "Me quedo alucinado",
"slot": {
"en": "No slot — a woman: alucinada.",
"ko": "슬롯 없음 — 여성은 alucinada.",
"ja": "スロットなし——女性は alucinada。",
"zh": "没有空格——女性说 alucinada。"
},
"nuance": {
"en": "“I'm blown away”.",
"ko": "'완전 반했어/놀랐어'.",
"ja": "「度肝を抜かれた」。",
"zh": "“我惊呆了”。"
},
"ex": [
{
"es": "Me quedo alucinado con esta ciudad.",
"t": {
"en": "I'm blown away by this city.",
"ko": "이 도시에 완전 놀랐어요.",
"ja": "この街には度肝を抜かれました。",
"zh": "这座城市让我惊叹。"
}
},
{
"es": "Me quedo alucinada con la comida.",
"t": {
"en": "I'm blown away by the food.",
"ko": "음식에 완전 반했어요.",
"ja": "料理にびっくりしています。",
"zh": "这美食让我惊艳。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-91",
"level": "daily",
"formula": "¡Olé!",
"slot": {
"en": "No slot — for flamenco and anything brilliant.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "The Spanish cheer: “bravo!”.",
"ko": "스페인식 환호: '브라보!'.",
"ja": "スペインの掛け声：「ブラボー！」。",
"zh": "西班牙的喝彩：“好！”"
},
"ex": [
{
"es": "¡Olé, qué arte!",
"t": {
"en": "Bravo, what talent!",
"ko": "올레, 멋지다!",
"ja": "オレ、うまい！",
"zh": "好！真有一手！"
}
},
{
"es": "¡Olé tus flamenco!",
"t": {
"en": "Bravo, your flamenco!",
"ko": "플라멩코 멋져요!",
"ja": "フラメンコ、最高！",
"zh": "你的弗拉门戈真棒！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-92",
"level": "daily",
"formula": "Ánimo",
"slot": {
"en": "No slot — add “que ya queda poco”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Cheer up / you can do it”.",
"ko": "'힘내'.",
"ja": "「頑張って」。",
"zh": "“加油”。"
},
"ex": [
{
"es": "Ánimo, ya casi está.",
"t": {
"en": "Cheer up, it's almost done.",
"ko": "힘내, 거의 다 됐어.",
"ja": "頑張って、もうすぐだよ。",
"zh": "加油，快好了。"
}
},
{
"es": "¡Ánimo con el examen!",
"t": {
"en": "Good luck with the exam — cheer up!",
"ko": "시험 힘내!",
"ja": "試験がんばって！",
"zh": "考试加油！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-93",
"level": "daily",
"formula": "Mucha suerte",
"slot": {
"en": "No slot — add “con…” + thing.",
"ko": "슬롯 없음 — con + 일을 붙여요.",
"ja": "スロットなし——con ＋事を付けます。",
"zh": "没有空格，可加 con + 事。"
},
"nuance": {
"en": "“Good luck”.",
"ko": "'행운을 빌어'.",
"ja": "「幸運を」。",
"zh": "“祝你好运”。"
},
"ex": [
{
"es": "Mucha suerte con el viaje.",
"t": {
"en": "Good luck with the trip.",
"ko": "여행 잘 다녀와!",
"ja": "旅行うまくいきますように。",
"zh": "旅途顺利！"
}
},
{
"es": "Mucha suerte y hasta pronto.",
"t": {
"en": "Good luck and see you soon.",
"ko": "행운을 빌고 또 봐.",
"ja": "幸運を、またね。",
"zh": "祝你好运，回头见。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-94",
"level": "daily",
"formula": "Que te vaya bien",
"slot": {
"en": "No slot — add “en…” + place.",
"ko": "슬롯 없음 — en + 장소를 붙여요.",
"ja": "スロットなし——en ＋場所を付けます。",
"zh": "没有空格，可加 en + 地点。"
},
"nuance": {
"en": "“Hope it goes well for you”.",
"ko": "'잘 되길 바라'.",
"ja": "「うまくいくといいね」。",
"zh": "“祝你顺利”。"
},
"ex": [
{
"es": "Que te vaya bien en el trabajo.",
"t": {
"en": "Hope work goes well for you.",
"ko": "일 잘 되길 바라.",
"ja": "仕事がうまくいきますように。",
"zh": "祝你工作顺利。"
}
},
{
"es": "Que te vaya muy bien.",
"t": {
"en": "Hope things go really well for you.",
"ko": "모든 일이 잘 되길 바라.",
"ja": "うまくいきますように。",
"zh": "祝你一切顺利。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-95",
"level": "daily",
"formula": "Lo que tú digas",
"slot": {
"en": "No slot.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Whatever you say” — can be a bit dry.",
"ko": "'네가 말한 대로' — 살짝 건조할 수 있어요.",
"ja": "「君が言うなら」——やや素っ気ない響きも。",
"zh": "“随你怎么说”——有点冷淡。"
},
"ex": [
{
"es": "Lo que tú digas.",
"t": {
"en": "Whatever you say.",
"ko": "네가 그렇다면 그래.",
"ja": "君がそう言うなら。",
"zh": "随你。"
}
},
{
"es": "Lo que tú digas, jefe.",
"t": {
"en": "Whatever you say, boss.",
"ko": "네 말대로 할게, 보스.",
"ja": "ボスがそう言うなら。",
"zh": "听你的，老板。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-96",
"level": "daily",
"formula": "En fin",
"slot": {
"en": "No slot — add “así son las cosas”.",
"ko": "슬롯 없음.",
"ja": "スロットなし。",
"zh": "没有空格。"
},
"nuance": {
"en": "“Anyway / oh well…” — wrapping up.",
"ko": "'뭐 어쨌든…' — 마무리.",
"ja": "「まあ、とにかく…」——まとめ。",
"zh": "“总之……”——收尾。"
},
"ex": [
{
"es": "En fin, ya veremos.",
"t": {
"en": "Anyway, we'll see.",
"ko": "뭐, 두고 보자.",
"ja": "まあ、どうなるか見てみよう。",
"zh": "总之，再看吧。"
}
},
{
"es": "En fin, así son las cosas.",
"t": {
"en": "Anyway, that's how things are.",
"ko": "뭐, 그런 거지.",
"ja": "まあ、そういうことだ。",
"zh": "总之，事情就是这样。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-97",
"level": "daily",
"formula": "¿Por qué no [A]?",
"slot": {
"en": "A: a verb in the present.",
"ko": "A: 현재 시제 동사.",
"ja": "A：現在形の動詞。",
"zh": "A：现在时动词。"
},
"nuance": {
"en": "A gentle suggestion: “why don't we…?”.",
"ko": "부드러운 제안: '~하는 게 어때?'.",
"ja": "やわらかい提案：「〜しない？」。",
"zh": "婉转建议：“我们……怎么样？”"
},
"ex": [
{
"es": "¿Por qué no vamos mañana?",
"t": {
"en": "Why don't we go tomorrow?",
"ko": "내일 가는 게 어때?",
"ja": "明日行かない？",
"zh": "我们明天去怎么样？"
}
},
{
"es": "¿Por qué no comes con nosotros?",
"t": {
"en": "Why don't you eat with us?",
"ko": "우리랑 같이 먹는 게 어때?",
"ja": "一緒に食べない？",
"zh": "你和我们一起吃怎么样？"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-98",
"level": "daily",
"formula": "Ojalá [A]",
"slot": {
"en": "A: a clause in the subjunctive.",
"ko": "A: 접속법 절.",
"ja": "A：接続法の節。",
"zh": "A：虚拟式从句。"
},
"nuance": {
"en": "“I hope / if only…” — a wish.",
"ko": "'~하면 좋겠다' — 바람.",
"ja": "「〜でありますように」——願い。",
"zh": "“但愿……”。"
},
"ex": [
{
"es": "Ojalá llueva un poco.",
"t": {
"en": "I hope it rains a bit.",
"ko": "비가 좀 왔으면 좋겠다.",
"ja": "少し雨が降るといいな。",
"zh": "但愿下点雨。"
}
},
{
"es": "Ojalá nos veamos pronto.",
"t": {
"en": "I hope we see each other soon.",
"ko": "곧 만나면 좋겠다.",
"ja": "またすぐ会えますように。",
"zh": "但愿我们很快再见。"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-99",
"level": "daily",
"formula": "¡Qué pena!",
"slot": {
"en": "No slot — add “que…” + clause.",
"ko": "슬롯 없음 — que + 절을 붙여요.",
"ja": "スロットなし——que ＋節を付けます。",
"zh": "没有空格，可加 que + 从句。"
},
"nuance": {
"en": "“What a shame!”",
"ko": "'아쉽다!'",
"ja": "「残念！」",
"zh": "“真遗憾！”"
},
"ex": [
{
"es": "¡Qué pena!",
"t": {
"en": "What a shame!",
"ko": "아쉽다!",
"ja": "残念！",
"zh": "真可惜！"
}
},
{
"es": "¡Qué pena que esté cerrado!",
"t": {
"en": "What a shame that it's closed!",
"ko": "닫혀 있다니 아쉽다!",
"ja": "閉まっていて残念！",
"zh": "关门了真可惜！"
}
}
],
"tier": "pro"
},
{
"id": "pt-d-100",
"level": "daily",
"formula": "Lo siento, pero [A]",
"slot": {
"en": "A: what you cannot do.",
"ko": "A: 못 하는 것.",
"ja": "A：できないこと。",
"zh": "A：你做不到的事。"
},
"nuance": {
"en": "A polite no: “I'm sorry, but…”.",
"ko": "정중한 거절: '죄송하지만…'.",
"ja": "丁寧な断り：「申し訳ないのですが…」。",
"zh": "礼貌拒绝：“抱歉，但是……”。"
},
"ex": [
{
"es": "Lo siento, pero no puedo.",
"t": {
"en": "I'm sorry, but I can't.",
"ko": "죄송하지만 못 가요.",
"ja": "すみませんが、できません。",
"zh": "抱歉，我去不了。"
}
},
{
"es": "Lo siento, pero ya tengo planes.",
"t": {
"en": "I'm sorry, but I already have plans.",
"ko": "죄송하지만 이미 약속이 있어요.",
"ja": "申し訳ないですが、先約があります。",
"zh": "抱歉，我已经有安排了。"
}
}
],
"tier": "pro"
}
]
};
