import { useState } from 'react'

// ─── 60甲子完整数据 ───────────────────────────────────────────
const JIAZI_DATA = [
  { gz:'甲子', title:'藏珠', zodiac:'rat',    najia:'海中金', name:'金辨',   yi:'开拓创业\n广积人脉', ji:'贪多务得\n心浮气躁', bio:'金辨，甲子之神，性如利刃，决断果敢。守护者出生于金鼠之年，一生机敏善谋，广结善缘，晚年富足。' },
  { gz:'乙丑', title:'厚德', zodiac:'ox',     najia:'海中金', name:'陈材',   yi:'厚积薄发\n稳健前行', ji:'急于求成\n根基不稳', bio:'陈材，乙丑之神，性如磐石，沉稳踏实。守护者出生于金牛之年，一生勤恳耕耘，终享事业有成。' },
  { gz:'丙寅', title:'炎威', zodiac:'tiger',  najia:'炉中火', name:'耿章',   yi:'勇往直前\n威震四方', ji:'冲动妄为\n伤及自身', bio:'耿章，丙寅之神，性如烈火，英勇无畏。守护者出生于火虎之年，一生勇猛进取，独当一面，威名远播。' },
  { gz:'丁卯', title:'月华', zodiac:'rabbit', najia:'炉中火', name:'沈兴',   yi:'温文尔雅\n广受贵助', ji:'怯懦退缩\n错失良机', bio:'沈兴，丁卯之神，性如柔火，温润细腻。守护者出生于火兔之年，一生温和敦厚，广结善缘，顺遂平安。' },
  { gz:'戊辰', title:'乘云', zodiac:'dragon', najia:'大林木', name:'赵达',   yi:'乘势而起\n化龙腾天', ji:'自满骄纵\n跌落云端', bio:'赵达，戊辰之神，气势恢宏，化龙腾天。守护者出生于木龙之年，命格尊贵，一生气势非凡，成就卓越。' },
  { gz:'己巳', title:'蛰伏', zodiac:'snake',  najia:'大林木', name:'郭灿',   yi:'蜕变新生\n深谋远虑', ji:'阴谋算计\n自食其果', bio:'郭灿，己巳之神，深谋远虑，蜕变新生。守护者出生于木蛇之年，一生智慧深沉，终悟人生真谛。' },
  { gz:'庚午', title:'奔腾', zodiac:'horse',  najia:'路旁土', name:'王济',   yi:'奔腾四方\n驰骋天下', ji:'漂泊无根\n难以安定', bio:'王济，庚午之神，主掌庚午奔腾之力。性如骏马，行如疾风。守护者出生于土马之年，一生奔波驰骋，终成大器。' },
  { gz:'辛未', title:'温和', zodiac:'goat',   najia:'路旁土', name:'李素',   yi:'温和待人\n福禄绵延', ji:'优柔寡断\n错失时机', bio:'李素，辛未之神，温和敦厚，广受贵助。守护者出生于土羊之年，一生顺遂，晚景安泰祥和。' },
  { gz:'壬申', title:'灵动', zodiac:'monkey', najia:'剑锋金', name:'刘旺',   yi:'灵动机变\n步步高升', ji:'轻浮散漫\n功败垂成', bio:'刘旺，壬申之神，聪慧机变，处世圆融。守护者出生于金猴之年，一生机智灵活，广积财富。' },
  { gz:'癸酉', title:'清韵', zodiac:'rooster',najia:'剑锋金', name:'康志',   yi:'清正自律\n声名远播', ji:'固执己见\n难容他人', bio:'康志，癸酉之神，勤奋自律，清正廉明。守护者出生于金鸡之年，一生守时如金，声誉卓著。' },
  { gz:'甲戌', title:'忠勇', zodiac:'dog',    najia:'山头火', name:'施广',   yi:'忠诚守义\n赤胆护主', ji:'固守旧习\n难以变通', bio:'施广，甲戌之神，忠诚守义，赤胆护主。守护者出生于火狗之年，一生福报深厚，义薄云天。' },
  { gz:'乙亥', title:'归藏', zodiac:'pig',    najia:'山头火', name:'任保',   yi:'宽厚仁慈\n福禄自来', ji:'懒散度日\n坐失良机', bio:'任保，乙亥之神，宽厚仁慈，福禄自来。守护者出生于火猪之年，一生平顺，晚年安康富足。' },
  { gz:'丙子', title:'华彩', zodiac:'rat',    najia:'涧下水', name:'郭嘉',   yi:'才华横溢\n声名大噪', ji:'浮夸自大\n根基不稳', bio:'郭嘉，丙子之神，才华横溢，足智多谋。守护者出生于水鼠之年，一生机敏过人，广积人望。' },
  { gz:'丁丑', title:'沉稳', zodiac:'ox',     najia:'涧下水', name:'汪文',   yi:'沉稳厚重\n积累深厚', ji:'迟滞守旧\n错失机缘', bio:'汪文，丁丑之神，沉稳厚重，踏实勤勉。守护者出生于水牛之年，一生厚积薄发，终享成就。' },
  { gz:'戊寅', title:'虎啸', zodiac:'tiger',  najia:'城头土', name:'鲁先',   yi:'虎啸山林\n威震一方', ji:'莽撞行事\n招惹祸端', bio:'鲁先，戊寅之神，英勇威猛，虎啸山林。守护者出生于土虎之年，一生豪迈，独当一面。' },
  { gz:'己卯', title:'月华', zodiac:'rabbit', najia:'城头土', name:'龙仲',   yi:'月华流光\n贵人相助', ji:'软弱退让\n受人欺凌', bio:'龙仲，己卯之神，温柔细腻，广结善缘。守护者出生于土兔之年，一生顺遂，贵人相伴。' },
  { gz:'庚辰', title:'龙腾', zodiac:'dragon', najia:'白蜡金', name:'董德',   yi:'龙腾四海\n气吞山河', ji:'傲慢自负\n树敌过多', bio:'董德，庚辰之神，龙腾四海，气势非凡。守护者出生于金龙之年，命格贵重，一生成就卓越。' },
  { gz:'辛巳', title:'文曲', zodiac:'snake',  najia:'白蜡金', name:'郑但',   yi:'才高八斗\n文曲星临', ji:'敛藏过度\n绑骨藏私', bio:'郑但，辛巳之神，持诗文玉板，敦伦理，炳彝藏。守护者出生于金蛇之年，一生才高八斗，文曲星临。' },
  { gz:'壬午', title:'烈焰', zodiac:'horse',  najia:'杨柳木', name:'陆明',   yi:'烈焰驰骋\n勇往直前', ji:'急躁冒进\n功亏一篑', bio:'陆明，壬午之神，性如烈马，奔腾四方。守护者出生于木马之年，一生热情奔放，驰骋四方。' },
  { gz:'癸未', title:'甘霖', zodiac:'goat',   najia:'杨柳木', name:'魏仁',   yi:'甘霖润泽\n广施仁德', ji:'柔弱无断\n难成大器', bio:'魏仁，癸未之神，仁德广施，润泽众生。守护者出生于木羊之年，一生善良仁慈，广结善缘。' },
  { gz:'甲申', title:'慧敏', zodiac:'monkey', najia:'泉中水', name:'方公',   yi:'慧敏过人\n机智灵活', ji:'狡诈取巧\n终失人心', bio:'方公，甲申之神，聪慧机变，灵动过人。守护者出生于水猴之年，一生机智，步步高升。' },
  { gz:'乙酉', title:'清鸣', zodiac:'rooster',najia:'泉中水', name:'蒋崇',   yi:'清正高洁\n声誉卓著', ji:'孤傲清高\n难融人群', bio:'蒋崇，乙酉之神，清正自律，声誉远播。守护者出生于水鸡之年，一生清廉，德行广受称颂。' },
  { gz:'丙戌', title:'守望', zodiac:'dog',    najia:'屋上土', name:'白敏',   yi:'忠诚守望\n护佑家园', ji:'多疑善妒\n自扰不安', bio:'白敏，丙戌之神，忠诚守义，护佑家园。守护者出生于土狗之年，一生赤诚，福报深厚。' },
  { gz:'丁亥', title:'归真', zodiac:'pig',    najia:'屋上土', name:'封济',   yi:'归真返璞\n安享晚福', ji:'贪婪无度\n身陷困境', bio:'封济，丁亥之神，宽厚仁慈，知足常乐。守护者出生于土猪之年，一生平和，晚年安康。' },
  { gz:'戊子', title:'雷霆', zodiac:'rat',    najia:'霹雳火', name:'邹铛',   yi:'雷霆万钧\n震慑四方', ji:'暴躁易怒\n伤人伤己', bio:'邹铛，戊子之神，雷霆震慑，威猛果决。守护者出生于火鼠之年，一生威望卓著，令行禁止。' },
  { gz:'己丑', title:'承载', zodiac:'ox',     najia:'霹雳火', name:'傅佑',   yi:'承载厚重\n稳步前行', ji:'迂腐守旧\n固步自封', bio:'傅佑，己丑之神，稳重踏实，承载厚重。守护者出生于火牛之年，一生勤恳，终享厚报。' },
  { gz:'庚寅', title:'震林', zodiac:'tiger',  najia:'松柏木', name:'邬桓',   yi:'虎啸震林\n开创新局', ji:'鲁莽冲撞\n得罪贵人', bio:'邬桓，庚寅之神，虎威震林，勇开新局。守护者出生于木虎之年，一生英勇，独当一面。' },
  { gz:'辛卯', title:'春华', zodiac:'rabbit', najia:'松柏木', name:'范宁',   yi:'春华灿烂\n生机勃发', ji:'散漫无序\n徒劳无功', bio:'范宁，辛卯之神，温柔细腻，春华灿烂。守护者出生于木兔之年，一生顺遂，广受贵人垂青。' },
  { gz:'壬辰', title:'行云', zodiac:'dragon', najia:'长流水', name:'彭泰',   yi:'行云流水\n随机应变', ji:'飘忽不定\n难以捉摸', bio:'彭泰，壬辰之神，行云流水，随势而变。守护者出生于水龙之年，一生灵动，成就非凡。' },
  { gz:'癸巳', title:'潜行', zodiac:'snake',  najia:'长流水', name:'徐单',   yi:'潜行蛰伏\n厚积薄发', ji:'阴柔过度\n失于进取', bio:'徐单，癸巳之神，深谋远虑，潜行蓄势。守护者出生于水蛇之年，一生智慧，终成大器。' },
  { gz:'甲午', title:'驰骋', zodiac:'horse',  najia:'沙中金', name:'章词',   yi:'驰骋天下\n建功立业', ji:'轻率决断\n悔之晚矣', bio:'章词，甲午之神，驰骋四方，英姿勃发。守护者出生于金马之年，一生奔腾，成就卓越。' },
  { gz:'乙未', title:'牧歌', zodiac:'goat',   najia:'沙中金', name:'杨仙',   yi:'牧歌悠然\n福禄绵绵', ji:'懈怠松弛\n坐失机缘', bio:'杨仙，乙未之神，温和敦厚，悠然自得。守护者出生于金羊之年，一生平和，福禄绵延。' },
  { gz:'丙申', title:'山火', zodiac:'monkey', najia:'山下火', name:'管仲',   yi:'山火炽烈\n光芒四射', ji:'喧嚣浮躁\n根基不稳', bio:'管仲，丙申之神，热情似火，机智过人。守护者出生于火猴之年，一生聪慧，广受贵助。' },
  { gz:'丁酉', title:'秋声', zodiac:'rooster',najia:'山下火', name:'唐杰',   yi:'秋声高远\n声名大振', ji:'尖刻批评\n树敌过多', bio:'唐杰，丁酉之神，清正高洁，秋声远播。守护者出生于火鸡之年，一生自律，声誉卓著。' },
  { gz:'戊戌', title:'平远', zodiac:'dog',    najia:'平地木', name:'姜武',   yi:'平远宽阔\n志向高远', ji:'固执难变\n错失良机', bio:'姜武，戊戌之神，忠诚厚重，志向高远。守护者出生于木狗之年，一生忠义，福报深厚。' },
  { gz:'己亥', title:'田园', zodiac:'pig',    najia:'平地木', name:'谢太',   yi:'田园安乐\n知足常乐', ji:'贪图安逸\n坐失机缘', bio:'谢太，己亥之神，仁慈宽厚，田园安乐。守护者出生于木猪之年，一生平顺，晚年富足。' },
  { gz:'庚子', title:'玉壁', zodiac:'rat',    najia:'壁上土', name:'虞起',   yi:'玉壁生辉\n才华横溢', ji:'清高自许\n曲高和寡', bio:'虞起，庚子之神，才华出众，玉壁生辉。守护者出生于土鼠之年，一生机智，广积人脉。' },
  { gz:'辛丑', title:'铸金', zodiac:'ox',     najia:'壁上土', name:'汤信',   yi:'铸金成器\n踏实前行', ji:'守旧不变\n难以突破', bio:'汤信，辛丑之神，踏实勤勉，铸金成器。守护者出生于土牛之年，一生稳健，终享丰收。' },
  { gz:'壬寅', title:'虎跃', zodiac:'tiger',  najia:'金箔金', name:'贺谔',   yi:'虎跃龙腾\n把握良机', ji:'躁进冒险\n伤及根本', bio:'贺谔，壬寅之神，英勇果敢，虎跃龙腾。守护者出生于金虎之年，一生勇猛，成就非凡。' },
  { gz:'癸卯', title:'玉兔', zodiac:'rabbit', najia:'金箔金', name:'皮时',   yi:'玉兔临门\n贵气盈门', ji:'胆怯退缩\n错失良机', bio:'皮时，癸卯之神，温柔细腻，玉兔临门。守护者出生于金兔之年，一生顺遂，贵人相助。' },
  { gz:'甲辰', title:'灯烛', zodiac:'dragon', najia:'覆灯火', name:'李诚',   yi:'灯烛长明\n照亮前路', ji:'轻狂自大\n招致祸患', bio:'李诚，甲辰之神，光明磊落，灯烛长明。守护者出生于火龙之年，一生光明，成就卓著。' },
  { gz:'乙巳', title:'流光', zodiac:'snake',  najia:'覆灯火', name:'吴遂',   yi:'流光溢彩\n才华闪耀', ji:'虚浮华丽\n内心空洞', bio:'吴遂，乙巳之神，才华横溢，流光溢彩。守护者出生于火蛇之年，一生智慧，终悟真谛。' },
  { gz:'丙午', title:'天河', zodiac:'horse',  najia:'天河水', name:'文哲',   yi:'天河奔涌\n气势磅礴', ji:'放纵无度\n消耗精力', bio:'文哲，丙午之神，气势磅礴，天河奔涌。守护者出生于水马之年，一生奔腾，广受赞誉。' },
  { gz:'丁未', title:'云端', zodiac:'goat',   najia:'天河水', name:'缪丙',   yi:'云端漫步\n超然物外', ji:'散漫无为\n虚度光阴', bio:'缪丙，丁未之神，温和超然，云端漫步。守护者出生于水羊之年，一生平和，福禄自来。' },
  { gz:'戊申', title:'驿路', zodiac:'monkey', najia:'大驿土', name:'徐浩',   yi:'驿路通达\n四方广交', ji:'轻率承诺\n难以兑现', bio:'徐浩，戊申之神，通达四方，广交贵友。守护者出生于土猴之年，一生机智，人脉广博。' },
  { gz:'己酉', title:'丰收', zodiac:'rooster',najia:'大驿土', name:'程宝',   yi:'丰收满仓\n财源广进', ji:'贪得无厌\n财去人散', bio:'程宝，己酉之神，勤奋自律，丰收满仓。守护者出生于土鸡之年，一生勤劳，终享丰硕。' },
  { gz:'庚戌', title:'铸钏', zodiac:'dog',    najia:'钗钏金', name:'倪秘',   yi:'精益求精\n铸钏成器', ji:'保守固执\n难以开拓', bio:'倪秘，庚戌之神，精益求精，铸钏成器。守护者出生于金狗之年，一生忠诚，成就精湛。' },
  { gz:'辛亥', title:'落叶', zodiac:'pig',    najia:'钗钏金', name:'叶坚',   yi:'落叶归根\n知足常乐', ji:'消沉悲观\n自怨自艾', bio:'叶坚，辛亥之神，宽厚仁慈，落叶归根。守护者出生于金猪之年，一生平顺，晚年安康。' },
  { gz:'壬子', title:'桑林', zodiac:'rat',    najia:'桑柘木', name:'丘德',   yi:'桑林茂盛\n广积财富', ji:'吝啬守财\n失去人心', bio:'丘德，壬子之神，勤劳积累，桑林茂盛。守护者出生于木鼠之年，一生勤勉，广积财富。' },
  { gz:'癸丑', title:'厚土', zodiac:'ox',     najia:'桑柘木', name:'朱得',   yi:'厚土载物\n稳健前行', ji:'迟钝守旧\n错失机缘', bio:'朱得，癸丑之神，厚重踏实，厚土载物。守护者出生于木牛之年，一生稳健，终享成就。' },
  { gz:'甲寅', title:'溪行', zodiac:'tiger',  najia:'大溪水', name:'张朝',   yi:'溪水长流\n勇往直前', ji:'冲撞莽行\n得罪贵人', bio:'张朝，甲寅之神，勇猛果敢，溪水长流。守护者出生于水虎之年，一生英勇，成就卓著。' },
  { gz:'乙卯', title:'清泉', zodiac:'rabbit', najia:'大溪水', name:'万清',   yi:'清泉涓涓\n广受贵助', ji:'软弱无断\n受人摆布', bio:'万清，乙卯之神，温柔细腻，清泉涓涓。守护者出生于水兔之年，一生顺遂，贵人常伴。' },
  { gz:'丙辰', title:'沙丘', zodiac:'dragon', najia:'沙中土', name:'辛亚',   yi:'沙丘傲立\n气势不凡', ji:'散乱无章\n难以成事', bio:'辛亚，丙辰之神，气势磅礴，沙丘傲立。守护者出生于土龙之年，一生气势非凡，成就卓越。' },
  { gz:'丁巳', title:'潜龙', zodiac:'snake',  najia:'沙中土', name:'杨彦',   yi:'潜龙勿用\n蓄势待发', ji:'过度隐忍\n错失良机', bio:'杨彦，丁巳之神，深谋远虑，潜龙蓄势。守护者出生于土蛇之年，一生智慧，厚积薄发。' },
  { gz:'戊午', title:'天炎', zodiac:'horse',  najia:'天上火', name:'黎卿',   yi:'天炎炽烈\n热情奔放', ji:'急躁冲动\n伤及根本', bio:'黎卿，戊午之神，热情如火，天炎炽烈。守护者出生于火马之年，一生奔腾，热情成就大业。' },
  { gz:'己未', title:'田野', zodiac:'goat',   najia:'天上火', name:'傅党',   yi:'田野广阔\n耕耘有获', ji:'懒散不勤\n一事无成', bio:'傅党，己未之神，温厚仁慈，田野耕耘。守护者出生于火羊之年，一生勤劳，广受贵助。' },
  { gz:'庚申', title:'石榴', zodiac:'monkey', najia:'石榴木', name:'毛梓',   yi:'石榴多子\n多福多寿', ji:'炫耀自满\n招致嫉妒', bio:'毛梓，庚申之神，果实丰盛，石榴多子。守护者出生于木猴之年，一生聪慧，多子多福。' },
  { gz:'辛酉', title:'金秋', zodiac:'rooster',najia:'石榴木', name:'石政',   yi:'金秋收获\n财运亨通', ji:'刻薄寡恩\n失去人心', bio:'石政，辛酉之神，金秋丰收，财运亨通。守护者出生于木鸡之年，一生勤奋，终享丰收。' },
  { gz:'壬戌', title:'溟溟', zodiac:'dog',    najia:'大海水', name:'洪充',   yi:'海纳百川\n胸怀宽广', ji:'迷茫无向\n随波逐流', bio:'洪充，壬戌之神，海纳百川，胸怀宽广。守护者出生于水狗之年，一生忠义，福报深厚。' },
  { gz:'癸亥', title:'归海', zodiac:'pig',    najia:'大海水', name:'虞程',   yi:'百川归海\n圆满收成', ji:'守旧不前\n固步自封', bio:'虞程，癸亥之神，百川归海，圆满收成。守护者出生于水猪之年，一生平顺，晚年圆满。' },
]

function getYearInfo(year) {
  const off = ((year - 1924) % 60 + 60) % 60
  const d = JIAZI_DATA[off]
  return { ...d, index: off + 1 }
}

export default function SuiShiJiaZi_Result({ year = 1990, onRetry, onHome, onGoYearPicker }) {
  const info = getYearInfo(year)
  const godImg    = `/assets/gods/god_${String(info.index).padStart(2,'0')}.png`
  const zodiacImg = `/assets/year-picker/icon_zodiac_${info.zodiac}.png`
  const cardTitle = `${info.gz}${info.title}`

  const [pressedBtn, setPressedBtn] = useState(null)   // 'retry' | 'share'
  const [showShareTip, setShowShareTip] = useState(false)

  // 卡片尺寸常量
  const CL = 60, CT = 88, CW = 273, CH = 370

  // 分享：优先用 Web Share API，降级提示微信右上角
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: '岁时甲子',
        text: `我的${info.gz}年守护神将是${info.name}大将军，${info.yi.split('\n')[0]}。`,
        url: window.location.href,
      }).catch(() => {})
    } else {
      setShowShareTip(true)
      setTimeout(() => setShowShareTip(false), 3000)
    }
  }

  return (
    <div style={{
      position:'relative', width:'100%', height:'100%',
      overflow:'hidden',
      background:'linear-gradient(180deg,#4D3723 0%,#1A0F05 55%,#111111 100%)',
      fontFamily:"'AaGDMCK','Noto Serif SC',serif",
    }}>

      {/* ── 顶部导航（尺寸与 DrawCard 一致） ── */}
      <div onClick={onHome} style={{
        position:'absolute', left:24, top:21,
        width:22, height:22, cursor:'pointer', zIndex:10,
      }}>
        <img src="/assets/drawcard/btn_home.png" alt="home"
          style={{ width:'100%', height:'100%', objectFit:'contain' }} />
      </div>
      <div onClick={onRetry} style={{
        position:'absolute', right:24, top:13,
        width:17, height:38, cursor:'pointer', zIndex:10,
      }}>
        <img src="/assets/drawcard/btn_back.png" alt="back"
          style={{ width:'100%', height:'100%', objectFit:'contain' }} />
      </div>

      {/* ── 卡片主体（黄金渐变） ── */}
      <div style={{
        position:'absolute', left:CL, top:CT,
        width:CW, height:CH,
        borderRadius:'10px 10px 0 0',
        background:'radial-gradient(ellipse at 50% 45%,#FFFAF0 0%,#F5DFA8 40%,#E8C068 75%,#D4A030 100%)',
        overflow:'hidden',
      }}>
        {/* 标题 */}
        <div style={{
          position:'absolute', top:10, left:0, right:0,
          textAlign:'center',
          fontFamily:"'AlimamaDaoLiTi','AaGDMCK',serif",
          fontSize:42, fontWeight:700, color:'#FFFFFF',
          letterSpacing:8,
        }}>{cardTitle}</div>

        {/* 宜 */}
        <div style={{
          position:'absolute', left:8, top:108,
          display:'flex', flexDirection:'column', alignItems:'center', gap:3,
          width:58,
        }}>
          <img src="/assets/result/group_yi.png" alt="宜" style={{ width:40, height:40 }} />
          <div style={{
            fontFamily:"'AaGDMCK','Noto Serif SC',serif",
            fontSize:15, fontWeight:700, color:'#7A4A2A',
            textAlign:'center', lineHeight:1.2,
          }}>{info.yi.slice(0,2)}</div>
          <div style={{
            fontFamily:"'AaGDMCK','Noto Serif SC',serif",
            fontSize:10, color:'#9A6A4A', lineHeight:1.6,
            textAlign:'center', whiteSpace:'pre-line',
          }}>{info.yi.split('\n').join('\n')}</div>
        </div>

        {/* 忌 */}
        <div style={{
          position:'absolute', right:8, top:108,
          display:'flex', flexDirection:'column', alignItems:'center', gap:3,
          width:58,
        }}>
          <img src="/assets/result/group_ji.png" alt="忌" style={{ width:40, height:40 }} />
          <div style={{
            fontFamily:"'AaGDMCK','Noto Serif SC',serif",
            fontSize:15, fontWeight:700, color:'#7A4A2A',
            textAlign:'center', lineHeight:1.2,
          }}>{info.ji.slice(0,2)}</div>
          <div style={{
            fontFamily:"'AaGDMCK','Noto Serif SC',serif",
            fontSize:10, color:'#9A6A4A', lineHeight:1.6,
            textAlign:'center', whiteSpace:'pre-line',
          }}>{info.ji.split('\n').join('\n')}</div>
        </div>

        {/* 年份左下 */}
        <div style={{
          position:'absolute', bottom:8, left:14,
          fontFamily:"'GilbertColor',serif",
          fontSize:14, fontWeight:500, color:'rgba(255,255,255,0.9)',
          letterSpacing:0.5,
        }}>({year})</div>
        {/* 序号右下 */}
        <div style={{
          position:'absolute', bottom:8, right:14,
          fontFamily:"'GilbertColor',serif",
          fontSize:14, fontWeight:500, color:'rgba(255,255,255,0.9)',
          letterSpacing:0.5,
        }}>({String(info.index).padStart(2,'0')})</div>
      </div>

      {/* ── 传记栏 ── */}
      <div style={{
        position:'absolute', left:CL, top:CT+CH,
        width:CW, height:100,
        borderRadius:'0 0 10px 10px',
        background:'#C4BAA8',
        overflow:'hidden',
      }}>
        {/* 神将名横栏 */}
        <div style={{ display:'flex', height:26 }}>
          <div style={{
            background:'#8B5A3A', flex:'0 0 60%',
            display:'flex', alignItems:'center', paddingLeft:8,
          }}>
            <span style={{
              fontFamily:"'AaGDMCK','Noto Serif SC',serif",
              fontSize:13, color:'#F0C060', whiteSpace:'nowrap',
            }}>{info.name}大将军</span>
          </div>
          <div style={{
            background:'#C89830', flex:1,
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <span style={{
              fontFamily:"'AaGDMCK','Noto Serif SC',serif",
              fontSize:11, color:'#5A2A0A',
            }}>{info.najia}</span>
          </div>
        </div>

        {/* 右侧：生肖 + Group2 图标 */}
        <div style={{
          position:'absolute', right:4, top:28,
          width:60, height:70,
          display:'flex', flexDirection:'column', alignItems:'center', gap:2,
        }}>
          <img src={zodiacImg} alt={info.zodiac}
            style={{ width:52, height:52, objectFit:'contain' }} />
          <img src="/assets/result/Group 2.png" alt="icon"
            style={{ width:44, height:16, objectFit:'contain' }} />
        </div>

        {/* 传记文字 */}
        <div style={{
          position:'absolute', top:30, left:8, right:68,
          fontFamily:"'AaGDMCK','Noto Serif SC',serif",
          fontSize:12, color:'#5A3A1A', lineHeight:1.65,
        }}>{info.bio}</div>
      </div>

      {/* ── 神将人物：脚踩在金色卡片底边，不覆盖棕色栏 ── */}
      {/* CT+CH=458 为卡片底边 = 棕色栏顶边；图片 height=300，top=158 → bottom=458 ✓ */}
      <div style={{
        position:'absolute',
        left: CL + CW/2 - 135,
        top:  CT + CH - 300,      // 脚踩在卡片底边
        width: 270,
        height: 300,
        zIndex: 8,
        pointerEvents: 'none',
      }}>
        <img src={godImg} alt={info.name}
          style={{ width:'100%', height:'100%', objectFit:'contain', objectPosition:'bottom' }} />
      </div>

      {/* ── 长按提示文字（紧贴卡片下方，不再贴视口底部） ── */}
      {/* 卡片传记栏底边 = CT + CH + 100 = 558，下方留 30px 间距 */}
      <p style={{
        position:'absolute',
        top: CT + CH + 100 + 30,
        left:'50%', transform:'translateX(-50%)',
        margin:0, whiteSpace:'nowrap',
        fontFamily:"'AaGDMCK','Noto Serif SC',serif",
        fontSize:13, color:'rgba(255,255,255,0.55)',
        letterSpacing:1,
      }}>长按卡片可保存到相册</p>

      {/* ── 底部按钮（紧贴提示文字下方） ── */}
      <div style={{
        position:'absolute',
        top: CT + CH + 100 + 65,
        left:0, right:0,
        display:'flex', justifyContent:'center', gap:16,
      }}>
        {/* 重新抽取 → 跳回年份选择页 */}
        <div
          onClick={() => onGoYearPicker && onGoYearPicker()}
          onMouseDown={() => setPressedBtn('retry')}
          onMouseUp={() => setPressedBtn(null)}
          onMouseLeave={() => setPressedBtn(null)}
          onTouchStart={() => setPressedBtn('retry')}
          onTouchEnd={() => setPressedBtn(null)}
          style={{
            position:'relative', width:132, height:46,
            cursor:'pointer',
            transform: pressedBtn === 'retry' ? 'scale(0.97)' : 'scale(1)',
            transition:'transform 0.1s',
          }}>
          <img
            src={pressedBtn === 'retry'
              ? '/assets/result/btn_redraw_active.png'
              : '/assets/result/btn_redraw.png'}
            alt="重新抽取"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'fill' }} />
        </div>

        {/* 分享守护 */}
        <div
          onClick={handleShare}
          onMouseDown={() => setPressedBtn('share')}
          onMouseUp={() => setPressedBtn(null)}
          onMouseLeave={() => setPressedBtn(null)}
          onTouchStart={() => setPressedBtn('share')}
          onTouchEnd={() => setPressedBtn(null)}
          style={{
            position:'relative', width:132, height:46,
            cursor:'pointer',
            transform: pressedBtn === 'share' ? 'scale(0.97)' : 'scale(1)',
            transition:'transform 0.1s',
          }}>
          <img
            src={pressedBtn === 'share'
              ? '/assets/result/btn_share.png'           /* 填充态（深棕） */
              : '/assets/result/btn_redraw_normal.png'}  /* 描边态（浅米色）：注意文件名是 btn_redraw_normal，不是 btn_share_normal */
            alt="分享守护"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'fill' }} />
        </div>
      </div>

      {/* ── 微信分享引导蒙层（Web Share API 不可用时降级） ── */}
      {showShareTip && (
        <div
          onClick={() => setShowShareTip(false)}
          style={{
            position:'absolute', inset:0,
            background:'rgba(0,0,0,0.72)',
            zIndex:99,
            display:'flex', flexDirection:'column',
            alignItems:'flex-end',
            paddingTop:16, paddingRight:16,
          }}>
          <div style={{ fontSize:28, color:'#fff', marginBottom:6 }}>↗</div>
          <div style={{
            background:'rgba(255,255,255,0.13)',
            borderRadius:12, padding:'14px 18px',
            fontFamily:"'AaGDMCK','Noto Serif SC',serif",
            fontSize:15, color:'#fff', lineHeight:1.9,
            textAlign:'center',
          }}>
            点击右上角 <b>···</b><br/>
            选择「发送给朋友」<br/>或「分享到朋友圈」
          </div>
        </div>
      )}

    </div>
  )
}
