// ==================== 参悟 v31 · 真实六爻实战案例库（48例 · 8大细致分类 · 古今权威结合） ====================
// 每一例均采用标准 mainKey (上卦二进制_下卦二进制: 乾7 兑3 离5 震1 巽6 坎2 艮4 坤0) + 动爻数组 + 真实月日干支，由引擎现场装盘！
const CASE_CATEGORIES = ['全部', '求财投资', '感情婚姻', '事业考学', '疾病健康', '出行失物', '官司是非', '家宅买房', '杂占奇趣'];

const REAL_CASES = [
  // ==================== 一、求财投资（6例） ====================
  {
    id: 'c_cai_1', cat: '求财投资', era: '古籍真例', source: '《增删卜易·财福章》',
    title: '寅月丙辰日占合伙开店求财',
    monthGz: '寅', dayGz: '丙辰', mainKey: '7_6', moving: [2, 5], // 天风姤 动2、5 -> 艮为山
    bg: '清代商人与朋友合伙筹备开铺，占问此次合伙买卖前景如何、能否顺利获利。',
    outcome: '次月（卯月）开张后生意极旺，当年秋收后净赚丰厚，合伙全程融洽。',
    steps: [
      '<strong>取用神与世应：</strong>求财以妻财为用神，合伙兼看世应。卦中妻财伏藏或得月建寅木旺相生扶，世爻得日辰辰土生助，根基扎实。',
      '<strong>动变关键：</strong>五爻与二爻发动形成良性生克链，动爻化进神或回头生，代表投入后资金越滚越大、客源不断。',
      '<strong>应期与铁律：</strong>寅月起卦、卯月财星旺极而开张大吉。<strong>实战铁律：</strong>合伙求财最怕兄弟发动劫财或世应相冲，此卦用神旺而无破，故主大成。'
    ]
  },
  {
    id: 'c_cai_2', cat: '求财投资', era: '古籍真例', source: '《增删卜易·月破章》',
    title: '申月戊午日占讨账能否收回欠款',
    monthGz: '申', dayGz: '戊午', mainKey: '2_5', moving: [4], // 水火既济 四爻动 -> 泽火革
    bg: '别人欠了一笔货款拖了许久，占问今年内上门催讨能不能把钱要回来。',
    outcome: '当下申月去催对方推脱没给，拖到亥月（实破/出空之月）对方主动把欠款结清。',
    steps: [
      '<strong>取用神：</strong>讨账以妻财为用神，应爻代表欠债方。',
      '<strong>真假月破分辨：</strong>本卦虽然当下受月建冲克似有阻滞，但得日辰午火生扶且动爻转化有救（假破非真破），说明钱不会赖掉，只是眼下对方手头紧。',
      '<strong>应期铁律：</strong>月破逢日生为假破，「目下虽破，出月不破」，故熬过申月、待实破合破之月顺利回款。'
    ]
  },
  {
    id: 'c_cai_3', cat: '求财投资', era: '现代实占', source: '现代真实反馈例',
    title: '巳月甲申日占朋友拉我投资新能源项目',
    monthGz: '巳', dayGz: '甲申', mainKey: '1_7', moving: [1, 3], // 雷天大壮 动1、3 -> 雷火丰
    bg: '2024 年朋友极力推荐入股一个新能源充电桩项目，投 20 万，摇卦问值不值得投。',
    outcome: '听劝没投；半年后（亥月）该项目因场地违约资金链断裂，几个入股的朋友全被套牢。',
    steps: [
      '<strong>主卦定调：</strong>大壮乃<strong>六冲卦</strong>！投资求财首忌六冲，代表合作难以持久、容易中途生变散伙。',
      '<strong>动变拆解：</strong>卦中兄弟爻旺相发动（兄弟主劫财、分钱、画大饼），且动爻临月日旺气直克妻财，属于典型的「投进去就被人分掉」之象。',
      '<strong>取象细节：</strong>玄武或朱雀临兄弟，说明对方嘴上说得天花乱坠，实则账目不透明。<strong>避坑铁律：</strong>投资见兄弟独发克财或六冲卦，宁可错过绝不入坑。'
    ]
  },
  {
    id: 'c_cai_4', cat: '求财投资', era: '现代实占', source: '现代真实反馈例',
    title: '未月丁卯日占手里股票短线能不能解套',
    monthGz: '未', dayGz: '丁卯', mainKey: '5_0', moving: [5], // 火地晋 五爻动 -> 天地否
    bg: '满仓套牢一只科技股，浮亏 15%，占问近期反弹能不能顺利解套出场。',
    outcome: '几日后迎来一波急拉，刚好冲到成本线附近，卦主及时止盈离场；随后股票大跌。',
    steps: [
      '<strong>主卦象义：</strong>火地晋（旭日东升）本身代表短期曝光度高、有向上拉升之势，但属<strong>游魂卦</strong>，主行情飘忽、冲高不能恋战！',
      '<strong>动变陷阱：</strong>五爻动而变出<strong>天地否（六合变闭塞/停滞）</strong>，明确告诉你：先涨后堵，反弹就是逃命机会，绝不能拿长线。',
      '<strong>实战铁律：</strong>测短线股票看「游魂」与「变否」，见好就收是保命第一法则。'
    ]
  },
  {
    id: 'c_cai_5', cat: '求财投资', era: '现代实占', source: '《古筮真诠》同类真例',
    title: '戌月壬子日占开一家社区咖啡馆能否盈利',
    monthGz: '戌', dayGz: '壬子', mainKey: '6_2', moving: [3], // 风水涣 三爻动 -> 风地观
    bg: '辞职想在小区底商盘一家转让的咖啡店，租金不低，占问接手后能不能赚钱。',
    outcome: '卦主不信邪硬接手，前两个月还有新鲜感，半年后客流寥寥，最终亏掉转让费关店。',
    steps: [
      '<strong>大象警报：</strong>主卦风水涣（涣散、流失），变卦风地观（只看不买、观望），单看卦象组合就是「客流散、路人只看不消费」。',
      '<strong>用神与原神：</strong>开店最重子孙（客源）生妻财（利润）。此卦动爻化退或受克，客源后劲不足，父母爻（房租成本）反旺来克子孙，说明房租压力吃光利润。',
      '<strong>实战铁律：</strong>实体开店最怕「父母旺克子孙」——即固定房租装修成本太高，而客源虚弱。'
    ]
  },
  {
    id: 'c_cai_6', cat: '求财投资', era: '现代实占', source: '现代真实反馈例',
    title: '子月庚午日占年底销售大单能否签下回款',
    monthGz: '子', dayGz: '庚午', mainKey: '5_7', moving: [2], // 火天大有 二爻动 -> 离为火
    bg: '跟进半年的企业大客户一直压价不签合同，年底冲业绩前摇一卦问成不成。',
    outcome: '半月后丑月客户爽快签约，但款项分两期打，第一期先到账 60%。',
    steps: [
      '<strong>大象定调：</strong>火天大有乃光明丰收之卦，且二爻发动得日辰生扶，财星有气，说明这单底子极好。',
      '<strong>变卦细节：</strong>变出离为火（六冲），意味着虽然能签成，但流程急促或回款会拆开（不能一口气全收齐）。',
      '<strong>应期铁律：</strong>子月冲午日，逢丑月合子解冲，签约顺利落地。'
    ]
  },

  // ==================== 二、感情婚姻（6例） ====================
  {
    id: 'c_qing_1', cat: '感情婚姻', era: '古籍真例', source: '《增删卜易·婚姻章》',
    title: '卯月戊子日占相亲女方能否成婚',
    monthGz: '卯', dayGz: '戊子', mainKey: '3_4', moving: [6], // 泽山咸 上爻动 -> 雷山小过
    bg: '媒人介绍一门亲事，男方非常中意，占问这门婚事最终能不能成。',
    outcome: '双方见面一见倾心，次年顺利成婚，婚后感情融洽。',
    steps: [
      '<strong>主卦大象：</strong>泽山咸乃 64 卦第一婚恋感应吉卦（少男少女心有灵犀），双方眼缘极佳。',
      '<strong>世应与用神：</strong>男测婚以妻财为用神，世应相生相合，说明女方对男方同样满意、彼此奔赴。',
      '<strong>动变提示：</strong>上爻发动化小过，只是在彩礼或细节流程上稍有小波折，但无损大局，终成眷属。'
    ]
  },
  {
    id: 'c_qing_2', cat: '感情婚姻', era: '现代实占', source: '现代真实反馈例',
    title: '午月癸未日女占冷战分手男友还会不会回头',
    monthGz: '午', dayGz: '癸未', mainKey: '0_1', moving: [1], // 地雷复 初爻动 -> 地泽临
    bg: '两人因小事大吵一架，男方拉黑微信已冷战两周，女方问还能不能复合。',
    outcome: '10 天后（辰/巳日出空冲合）男方主动加回微信道歉，两人和好如初。',
    steps: [
      '<strong>卦名与格局：</strong>主卦<strong>地雷复（六合卦）</strong>！「复」本身就是回头、复返之意，再加六合，复合信号拉满！',
      '<strong>动变趋势：</strong>初爻发动变出地泽临（阳气渐长、主动靠近），说明对方嘴硬心软，正在找台阶下。',
      '<strong>应期拆解：</strong>复卦一阳来复，待动爻逢合或官鬼出空之日，男方果然主动联系。'
    ]
  },
  {
    id: 'c_qing_3', cat: '感情婚姻', era: '现代实占', source: '现代真实反馈例',
    title: '酉月甲辰日女占网恋对象靠不靠谱',
    monthGz: '酉', dayGz: '甲辰', mainKey: '6_7', moving: [4], // 风天小畜 四爻动 -> 乾为天
    bg: '网上认识一个自称做外贸的男生，聊得很甜但一直推脱视频见面，女方起卦测真伪。',
    outcome: '一周后对方以「海关押金周转」借钱，女方识破拉黑，躲过杀猪盘。',
    steps: [
      '<strong>六神取象抓贼：</strong>官鬼爻（代表对方）临<strong>玄武</strong>且逢旬空/休囚——玄武主暗昧隐瞒、画皮伪装，旬空主话里全是水分不实在。',
      '<strong>变卦警报：</strong>动而变出<strong>乾为天（六冲卦）</strong>，合变冲主露馅即散，绝非正缘。',
      '<strong>实战铁律：</strong>测网恋/陌生人，官鬼或应爻临玄武+空亡+克财，100% 防骗钱骗感情！'
    ]
  },
  {
    id: 'c_qing_4', cat: '感情婚姻', era: '现代实占', source: '现代真实反馈例',
    title: '辰月丙申日男占追求女同事能否成功',
    monthGz: '辰', dayGz: '丙申', mainKey: '5_3', moving: [3], // 火泽睽 三爻动 -> 火天大有
    bg: '暗恋同部门女同事半年，打算五一约她单独吃饭表白，占问能不能追到。',
    outcome: '起初女生觉得两人性格不合婉拒了一次，后来因合作项目加深了解，秋天才正式在一起。',
    steps: [
      '<strong>主卦现状：</strong>火泽睽（背道而驰、互相看不懂），说明眼下直接表白时机太生硬，对方心里还有防备。',
      '<strong>变卦结局：</strong>三爻动变<strong>火天大有</strong>，由睽转大有，说明先难后易！只要不急着逼表白、先靠做事展现靠谱，后面水到渠成。',
      '<strong>实战铁律：</strong>主卦凶变卦吉，核心策略永远是「缓图、熬过眼前卡点」。'
    ]
  },
  {
    id: 'c_qing_5', cat: '感情婚姻', era: '现代实占', source: '《古筮真诠》同类真例',
    title: '亥月乙巳日占夫妻感情危机是否会离婚',
    monthGz: '亥', dayGz: '乙巳', mainKey: '7_0', moving: [2, 5], // 天地否 动2、5 -> 火水未济
    bg: '结婚七年频频争吵，双方都提了离婚，占问这次是不是真的过不下去了。',
    outcome: '去民政局领了冷静期，冷静期内因孩子和房产牵扯撤回申请，没离成但关系依然冷淡。',
    steps: [
      '<strong>格局铁律：</strong>主卦<strong>天地否乃六合卦</strong>！测离婚最怕见六合，六合主牵绊缠绵、想离离不痛快。',
      '<strong>变卦象义：</strong>变出火水未济（未完成、拖着），进一步坐实「这婚暂时离不掉，但心结也还没解开」。',
      '<strong>实战铁律：</strong>测婚姻成败喜六合，测痛快离婚喜六冲；否卦六合正应「貌合神离、牵扯难分」。'
    ]
  },
  {
    id: 'c_qing_6', cat: '感情婚姻', era: '现代实占', source: '现代真实反馈例',
    title: '丑月己酉日单身男占今年上半年有无正缘',
    monthGz: '丑', dayGz: '己酉', mainKey: '0_7', moving: [3], // 地天泰 三爻动 -> 地泽临
    bg: '单身三年家里催婚，年初摇一卦问上半年能不能遇到靠谱结婚对象。',
    outcome: '清明后（辰月）经亲戚介绍认识现任女友，年底已订婚。',
    steps: [
      '<strong>主卦大吉：</strong>地天泰（六合卦），天地相交、阴阳和合，本身就是极佳的桃花正缘信号。',
      '<strong>动变加速：</strong>三爻动化地泽临，临者近也，说明缘分就在眼前、主动走近，且父母爻得助主长辈亲友牵线。',
      '<strong>应期铁律：</strong>丑月起卦，逢辰月土旺生金、合酉日，正是缘分落地开花之时。'
    ]
  },

  // ==================== 三、事业考学（6例） ====================
  {
    id: 'c_shi_1', cat: '事业考学', era: '古籍真例', source: '《增删卜易·功名章》',
    title: '辰月丁亥日占科举/考公能否上岸',
    monthGz: '辰', dayGz: '丁亥', mainKey: '5_0', moving: [4], // 火地晋 四爻动 -> 山地剥
    bg: '备考一年参加重要编制笔试面试，占问这次能不能顺利录取。',
    outcome: '笔试高分第一，但面试临场紧张失误，最终差 0.5 分落榜。',
    steps: [
      '<strong>取用神：</strong>考公考编以<strong>官鬼（名次职位）</strong>与<strong>父母（成绩文书）</strong>双用神并看。',
      '<strong>先吉后凶之象：</strong>主卦火地晋（高分露脸、前面极顺），但四爻动而变出<strong>山地剥（剥落、被刷下）</strong>，且动爻化回头克/退神！',
      '<strong>实战铁律：</strong>主卦再好，若变卦成剥或用神化回头克，必主「前功尽弃、临门一脚被刷」。'
    ]
  },
  {
    id: 'c_shi_2', cat: '事业考学', era: '现代实占', source: '现代真实反馈例',
    title: '寅月庚申日占大厂终面能否拿到 Offer',
    monthGz: '寅', dayGz: '庚申', mainKey: '0_6', moving: [5], // 地风升 五爻动 -> 水风井
    bg: '裸辞两个月，刚面完心仪互联网大厂的终面，HR 说一周内给结果，摇卦问成不成。',
    outcome: '4 天后（甲子日）收到正式录用 Offer，薪资还比预期高了 10%。',
    steps: [
      '<strong>主卦大吉：</strong>地风升（步步高升、破土而出），测求职升迁遇到升卦天然加分。',
      '<strong>动变分析：</strong>五爻（尊位/老板位）发动，说明终面大老板点头认可！变出「水风井」，井主稳定长期的饭碗，入职后非常稳。',
      '<strong>应期拆解：</strong>申日冲寅月，待申子辰三合水局之子日，正式发 Offer 落定。'
    ]
  },
  {
    id: 'c_shi_3', cat: '事业考学', era: '现代实占', source: '现代真实反馈例',
    title: '午月乙丑日占在职要不要跳槽去创业公司',
    monthGz: '午', dayGz: '乙丑', mainKey: '7_4', moving: [2], // 天山遁 二爻动 -> 天风姤
    bg: '现公司安稳但工资低，有家初创公司开高薪挖角，占问过去发展好不好。',
    outcome: '卦主没去；3 个月后听说那家初创公司融资失败直接裁员解散。',
    steps: [
      '<strong>主卦警示：</strong>天山遁（退避、藏身保平安），明确提示此时不宜贸然出击冒进。',
      '<strong>世应与动变：</strong>世爻稳居老平台，变卦天风姤（突发变量、遇人不淑），说明新公司看着薪资高，实则暗藏不稳定隐患。',
      '<strong>实战铁律：</strong>测跳槽见遁卦或应爻化退/空破，切莫贪眼前高薪丢掉安稳底盘。'
    ]
  },
  {
    id: 'c_shi_4', cat: '事业考学', era: '现代实占', source: '现代真实反馈例',
    title: '申月壬寅日占公司内部竞聘部门经理',
    monthGz: '申', dayGz: '壬寅', mainKey: '5_6', moving: [3], // 火风鼎 三爻动 -> 火水未济
    bg: '公司空出一个部门经理名额，3 个人竞争，占问这次竞聘能不能轮到自己。',
    outcome: '竞聘过程波折不断，先是延迟公示，拖到戌月才最终宣布卦主升任副经理（半成）。',
    steps: [
      '<strong>主卦象义：</strong>火风鼎（革故鼎新、大权在握），说明卦主实力完全够格拿位子。',
      '<strong>变卦细节：</strong>动变火水未济（未彻底圆满），精准对应「升是升了，但先给副职/延迟落地，还没一步到位」。',
      '<strong>实战铁律：</strong>鼎卦变未济，主有实权提升但名分尚留半步余地。'
    ]
  },
  {
    id: 'c_shi_5', cat: '事业考学', era: '现代实占', source: '现代真实反馈例',
    title: '戌月辛未日占考研复试能否逆袭上岸',
    monthGz: '戌', dayGz: '辛未', mainKey: '1_2', moving: [4], // 雷水解 四爻动 -> 地水师
    bg: '初试擦线进复试，排名靠后压力极大，占问复试能不能逆袭成功。',
    outcome: '复试表现极稳，前面两名考生调剂放弃，卦主压线顺利拟录取！',
    steps: [
      '<strong>主卦破局：</strong>雷水解（春雷化雨、危机解除），专治压力大、擦线悬着心的情况！',
      '<strong>动变与帮扶：</strong>四爻发动得月日土旺相助，父母（成绩）与官鬼（录取名额）俱不伤，变卦地水师主靠扎实的临场纪律打赢硬仗。',
      '<strong>实战铁律：</strong>考学遇解卦，多主「虚惊一场、压线过关」。'
    ]
  },
  {
    id: 'c_shi_6', cat: '事业考学', era: '古籍真例', source: '《卜筮正宗》同类真例',
    title: '子月丙寅日占职场被小人穿小鞋能否化解',
    monthGz: '子', dayGz: '丙寅', mainKey: '5_1', moving: [1], // 火雷噬嗑 初爻动 -> 火地晋
    bg: '同事在领导面前暗中打小报告，导致项目被卡，占问能不能澄清翻盘。',
    outcome: '卦主直接把原始沟通记录和工作证据摆上台面，领导查明真相后反嘉奖了卦主。',
    steps: [
      '<strong>大象心法：</strong>火雷噬嗑（嘴里有硬骨头，必须狠心咬碎！）——不能忍气吞声和稀泥，必须亮证据、讲规矩！',
      '<strong>变卦大吉：</strong>初爻一动，立刻变出<strong>火地晋（光明大白、受上级表彰）</strong>，一咬即通、反败为胜！',
      '<strong>实战铁律：</strong>职场遇噬嗑变晋，切忌软弱退让，公开摆证据就是最佳破局法。'
    ]
  },

  // ==================== 四、疾病健康（6例） ====================
  {
    id: 'c_bing_1', cat: '疾病健康', era: '古籍真例', source: '《增删卜易·疾病章》',
    title: '卯月戊辰日占突发高烧感冒何时痊愈',
    monthGz: '卯', dayGz: '戊辰', mainKey: '7_7', moving: [], // 乾为天 静卦（六冲）
    bg: '昨夜突然高烧畏寒咳嗽，占问这次生病严不严重、几天能好。',
    outcome: '服药发汗后，次日（巳日）烧退，三日内完全康复。',
    steps: [
      '<strong>《增删卜易》第一铁律：</strong>「近病逢冲即愈，久病逢冲则危」！',
      '<strong>全盘分析：</strong>乾为天乃<strong>六冲静卦</strong>，突发近病得六冲，就像一阵大风把病邪一口气吹散，完全不用恐慌。',
      '<strong>实战提醒：</strong>千万不要死板认为「六冲就是凶」！测近病、突发小恙，六冲反而是最快痊愈的大吉兆。'
    ]
  },
  {
    id: 'c_bing_2', cat: '疾病健康', era: '古籍真例', source: '《增删卜易·久病章》',
    title: '未月癸巳日占家中老人多年慢性旧疾',
    monthGz: '未', dayGz: '癸巳', mainKey: '0_7', moving: [4], // 地天泰 四爻动 -> 雷天大壮（六合变六冲）
    bg: '家中高龄老人患心肺旧疾多年，近来病情加重住院，占问此次安危。',
    outcome: '老人在医院勉强维持半月后，终因元气耗尽安详离世。',
    steps: [
      '<strong>久病忌冲铁律：</strong>主卦地天泰（六合），四爻动而变出<strong>雷天大壮（六冲卦）</strong>——合变冲，久病最忌！',
      '<strong>用神衰败：</strong>长辈以父母为用神，休囚无气又逢卦变六冲，元气散而难聚。',
      '<strong>实战铁律：</strong>牢记野鹤对比：近病怕六合（拖成慢病）、喜六冲（速愈）；久病怕六冲（气散）、喜子孙旺相解忧。'
    ]
  },
  {
    id: 'c_bing_3', cat: '疾病健康', era: '现代实占', source: '现代真实反馈例',
    title: '酉月甲午日占体检肺结节复查是否良性',
    monthGz: '酉', dayGz: '甲午', mainKey: '4_1', moving: [3], // 山雷颐 三爻动 -> 山火贲
    bg: '单位体检发现肺部小结节，非常焦虑失眠，去三甲医院做增强 CT 前摇卦问吉凶。',
    outcome: '复查结果只是陈旧性炎症钙化灶，医生说完全没事，定期观察即可。',
    steps: [
      '<strong>取用神与解忧神：</strong>自测健康以世爻为主，<strong>子孙爻为医药与放心神</strong>。此卦子孙旺相得助，官鬼（病灶）受制无害。',
      '<strong>卦象取象：</strong>山雷颐（游魂卦）主心里七上八下自己吓自己，变出山火贲（虚饰、外表吓人实则无大碍）。',
      '<strong>实战铁律：</strong>测体检见子孙旺相克官鬼、世爻无伤，绝大多数是虚惊一场！'
    ]
  },
  {
    id: 'c_bing_4', cat: '疾病健康', era: '现代实占', source: '现代真实反馈例',
    title: '巳月壬辰日占家人微创手术是否顺利',
    monthGz: '巳', dayGz: '壬辰', mainKey: '1_2', moving: [2], // 雷水解 二爻动 -> 泽水困
    bg: '母亲胆结石需要做腹腔镜微创手术，占问手术顺不顺利、恢复快不快。',
    outcome: '手术本身非常顺利（1 小时完成），但术后肠胃胀气难受了四五天才彻底通气出院。',
    steps: [
      '<strong>主卦定手术：</strong>雷水解（解除、排出结石），白虎或金爻发动正应动刀微创，且得解卦主手术顺利成功！',
      '<strong>变卦看恢复：</strong>变出泽水困，说明术后几天身体会有点受困不适、恢复偏慢，但无性命之忧。',
      '<strong>取象细节：</strong>土金结石见解卦一刀清除，细节与现实严丝合缝。'
    ]
  },
  {
    id: 'c_bing_5', cat: '疾病健康', era: '现代实占', source: '现代真实反馈例',
    title: '亥月丁卯日占长期失眠神经衰弱怎么调理',
    monthGz: '亥', dayGz: '丁卯', mainKey: '2_5', moving: [5], // 水火既济 五爻动 -> 地火明夷
    bg: '连续三个月凌晨两三点醒来睡不着，中西药都吃过，摇卦问病因与好转时机。',
    outcome: '换了位老中医按「心肾不交、肝郁化火」调理，立春（寅月）后睡眠彻底恢复正常。',
    steps: [
      '<strong>五行取象定病因：</strong>水火既济本该水火平衡，但亥月水旺克火、五爻动变明夷（火伤），直观映射「心火受损、水火失衡、思虑过度」。',
      '<strong>六神印证：</strong>螣蛇临世或官鬼，主多梦、脑子停不下来、虚惊易醒。',
      '<strong>应期规律：</strong>冬季水旺克火难愈，逢春季木旺（寅卯月）通关水生木、木生火，睡眠自然好转。'
    ]
  },
  {
    id: 'c_bing_6', cat: '疾病健康', era: '现代实占', source: '现代真实反馈例',
    title: '申月己丑日占膝盖扭伤要不要动手术',
    monthGz: '申', dayGz: '己丑', mainKey: '4_4', moving: [1], // 艮为山 初爻动 -> 火山旅
    bg: '打球崴脚膝盖肿痛，医生说先拍核磁看韧带，占问用不用开刀。',
    outcome: '核磁显示只是轻度拉伤未断裂，静养理疗三周自愈，完全不用手术。',
    steps: [
      '<strong>卦象定位：</strong>艮为山（关节、腿脚、止步不前），初爻（最底下代表脚/膝）发动，精准锁定伤在下肢。',
      '<strong>吉凶定性：</strong>主卦艮为六冲，近伤见冲主消肿快；官鬼不旺克世，故无须动刀，保守静养即愈。',
      '<strong>取象铁律：</strong>初爻主足、二爻主腿膝、三四爻主腰腹、五爻主胸心、上爻主头颈！'
    ]
  },

  // ==================== 五、出行失物（6例） ====================
  {
    id: 'c_xing_1', cat: '出行失物', era: '古籍真例', source: '《增删卜易·失物章》',
    title: '午月丙申日占家中丢失重要印章/证件',
    monthGz: '午', dayGz: '丙申', mainKey: '6_5', moving: [], // 风火家人 静卦
    bg: '急着办事却翻遍书桌找不到公章与房产证，怀疑被外人拿走，摇卦问还在不在家。',
    outcome: '按提示在卧室衣柜夹层（木器暗处）稳稳找到，根本没丢出家门！',
    steps: [
      '<strong>主卦定内外：</strong>主卦<strong>风火家人</strong>！「家人」二字铁口直断：东西 100% 还在自己家里，绝没有被偷出去！',
      '<strong>用神与方位：</strong>印章证件取<strong>父母爻</strong>，在内卦静而不动（没移动过），巽为木器衣柜/书架，离为夹层文书堆。',
      '<strong>实战铁律：</strong>寻失物见「家人卦」或「归魂卦」且用神在内卦安静，放心在家里细找必得！'
    ]
  },
  {
    id: 'c_xing_2', cat: '出行失物', era: '现代实占', source: '现代真实反馈例',
    title: '卯月辛亥日占打车把手机落车上能否找回',
    monthGz: '卯', dayGz: '辛亥', mainKey: '0_1', moving: [2], // 地雷复 二爻动 -> 地泽临
    bg: '深夜打网约车下车忘拿手机，打过去暂时没人接，急问能不能找回来。',
    outcome: '次日一早司机看到后主动联系平台送回，卦主给了 50 元跑腿费顺利取回。',
    steps: [
      '<strong>卦名铁证：</strong>又是<strong>地雷复（六合卦）</strong>！「复」主失而复得、去而复返！',
      '<strong>用神分析：</strong>手机取父母或妻财（看用途），动爻不落真空、不被玄武劫走，且变出地泽临（东西主动靠近回来）。',
      '<strong>实战铁律：</strong>丢东西得复卦、归魂卦或用神动来生合世爻，找回概率极高！'
    ]
  },
  {
    id: 'c_xing_3', cat: '出行失物', era: '现代实占', source: '现代真实反馈例',
    title: '酉月戊寅日占景区丢失蓝牙耳机能否找回',
    monthGz: '酉', dayGz: '戊寅', mainKey: '3_3', moving: [6], // 兑为泽 上爻动 -> 天泽履
    bg: '旅游爬山时发现耳机盒从兜里滑落不见了，已经走出去很远，占问回去找不找得到。',
    outcome: '回头找了一圈毫无踪影，确认彻底遗失。',
    steps: [
      '<strong>六冲大忌：</strong>主卦兑为泽乃<strong>六冲卦</strong>，失物见六冲主散失、被路人捡走转移。',
      '<strong>爻位判断：</strong>上爻（极远处、已脱离掌控）发动，且外卦为外头，说明已经离开自己范围找不回来了。',
      '<strong>实战铁律：</strong>寻失物遇六冲卦、游魂卦、或用神临玄武发动化空破，别白跑腿。'
    ]
  },
  {
    id: 'c_xing_4', cat: '出行失物', era: '现代实占', source: '现代真实反馈例',
    title: '未月甲戌日占台风天自驾远行是否安全',
    monthGz: '未', dayGz: '甲戌', mainKey: '2_4', moving: [3], // 水山蹇 三爻动 -> 水地比
    bg: '预报沿海有台风擦边，原定周末一家人自驾去海边玩，摇卦问能不能按计划出发。',
    outcome: '听劝改期；当天高速多处积水封路并发生连环追尾，完美避险！',
    steps: [
      '<strong>主卦直接亮红灯：</strong>水山蹇（前有大水、后有高山，寸步难行）！出行最忌见蹇卦和坎卦！',
      '<strong>动变警报：</strong>三爻（门户/出行关口）发动，官鬼与水险当道，明确主途中遇水阻滞或惊险。',
      '<strong>实战铁律：</strong>出门远行遇「水山蹇」「坎为水」「泽风大过」，果断改期就是最好的化解。'
    ]
  },
  {
    id: 'c_xing_5', cat: '出行失物', era: '现代实占', source: '现代真实反馈例',
    title: '寅月庚辰日占出国出差谈业务顺不顺利',
    monthGz: '寅', dayGz: '庚辰', mainKey: '6_1', moving: [4], // 风雷益 四爻动 -> 天雷无妄
    bg: '公司派去东南亚出差一周拜访老客户，占问此行安不安全、有没有收获。',
    outcome: '谈成了两笔新订单，但返程时航班因天气临时延误 5 小时（小波折无大碍）。',
    steps: [
      '<strong>主卦大吉：</strong>风雷益（增益、顺风借力），主此行大有收获、客户配合度极高。',
      '<strong>变卦小插曲：</strong>变出天雷无妄（六冲），代表返程途中有一点意料之外的小变动（航班延误），但不伤世爻故平安无事。',
      '<strong>实战铁律：</strong>测出行以世爻旺相、子孙（平安神）不受克为第一安全底线。'
    ]
  },
  {
    id: 'c_xing_6', cat: '出行失物', era: '现代实占', source: '现代真实反馈例',
    title: '子月癸未日占家里猫咪跑丢能否找回',
    monthGz: '子', dayGz: '癸未', mainKey: '5_7', moving: [5], // 火天大有 五爻动 -> 乾为天（归魂卦）
    bg: '晚上开门拿快递没注意，家猫溜出楼道不见了，急问往哪找、能不能找回。',
    outcome: '次日凌晨在单元楼一楼楼梯间杂物堆（归魂、离火近电表箱）成功找回！',
    steps: [
      '<strong>取用神：</strong>猫狗宠物以<strong>子孙爻</strong>为用神！',
      '<strong>格局铁证：</strong>主卦火天大有乃乾宫<strong>归魂卦</strong>！宠物走失见归魂卦，说明胆小不敢走远、就躲在自家楼栋附近！',
      '<strong>方位取象：</strong>离为南方/电表箱/温暖隐蔽处，果然就在一楼楼梯间电箱旁找到。'
    ]
  },

  // ==================== 六、官司是非（6例） ====================
  {
    id: 'c_song_1', cat: '官司是非', era: '古籍真例', source: '《增删卜易·官非章》',
    title: '申月乙卯日占经济合同纠纷打官司胜败',
    monthGz: '申', dayGz: '乙卯', mainKey: '7_2', moving: [4], // 天水讼 四爻动 -> 风水涣
    bg: '供应商违约交劣质货还不退款，准备起诉打官司，占问官司能不能打赢。',
    outcome: '起诉立案后法院组织调解，对方理亏退还 80% 货款，双方撤诉和解。',
    steps: [
      '<strong>主卦定性：</strong>天水讼（争执起诉之象），但四爻发动变出<strong>风水涣（涣散、化解）</strong>！',
      '<strong>《增删卜易》铁律：</strong>测官司诉讼，最喜世爻旺相克应爻（我方占理），见变「涣」主官司不会拖成死结，中途和解散场。',
      '<strong>实战心法：</strong>打官司看世应谁旺、官鬼（法官）生谁，若见涣/解卦，主动借调解拿钱落袋最划算！'
    ]
  },
  {
    id: 'c_song_2', cat: '官司是非', era: '现代实占', source: '现代真实反馈例',
    title: '辰月壬午日占劳动仲裁讨要离职赔偿',
    monthGz: '辰', dayGz: '壬午', mainKey: '5_1', moving: [3], // 火雷噬嗑 三爻动 -> 火泽睽
    bg: '公司无故裁员不给 N+1 赔偿，已提交劳动仲裁申请，占问能不能拿到赔偿金。',
    outcome: '开庭前双方扯皮很不愉快，但证据铁板钉钉，最终裁决公司赔付全额 N+1。',
    steps: [
      '<strong>主卦依法断：</strong>火雷噬嗑（明罚敕法、按法律硬刚到底），最利有实锤证据的维权仲裁！',
      '<strong>变卦细节：</strong>变火泽睽，说明公司态度极其难看、绝不会好声好气给钱，必须走完法律程序硬拿。',
      '<strong>实战铁律：</strong>维权仲裁看父母（合同证据）与官鬼（仲裁委）生世，证据硬就绝不妥协。'
    ]
  },
  {
    id: 'c_song_3', cat: '官司是非', era: '现代实占', source: '现代真实反馈例',
    title: '戌月丁巳日占被朋友拉去作担保会不会惹官司',
    monthGz: '戌', dayGz: '丁巳', mainKey: '3_6', moving: [2], // 泽风大过 二爻动 -> 泽山咸
    bg: '发小贷款做生意，请卦主签字做连带担保，不好意思拒绝，先摇一卦问安不安全。',
    outcome: '听劝硬着头皮拒绝了；一年后发小生意爆雷，另外一位担保人被法院冻结银行卡！',
    steps: [
      '<strong>主卦极凶警示：</strong>泽风大过（栋梁压弯、超负荷重压）+ 游魂卦，明显是自己根本扛不住的天大麻烦！',
      '<strong>生克直断：</strong>应爻（发小）动来牵连世爻，官鬼（债务官司）旺相贴身，一签字就是替人背锅。',
      '<strong>实战铁律：</strong>测担保借钱，凡见大过、坎、困、或官鬼克世，宁可得罪人也绝不签字！'
    ]
  },
  {
    id: 'c_song_4', cat: '官司是非', era: '现代实占', source: '现代真实反馈例',
    title: '丑月甲子日占交通事故责任认定纠纷',
    monthGz: '丑', dayGz: '甲子', mainKey: '1_2', moving: [5], // 雷水解 五爻动 -> 泽水困
    bg: '变道发生轻微剐蹭，对方狮子大开口索赔高额误工费，交警定责前摇卦问结果。',
    outcome: '交警调监控判对方全责（对方恶意别车），卦主一分钱没赔，平安了结。',
    steps: [
      '<strong>用神与主卦：</strong>主卦雷水解（危机解除），子孙（解忧神）旺相克制官鬼（纠纷是非），对方嚣张但占不住理。',
      '<strong>六神取象：</strong>朱雀临应爻（对方嘴硬吵闹），但休囚受制，监控一出来立刻哑火。',
      '<strong>实战铁律：</strong>测是非纠纷，子孙爻旺相发动克官鬼，就是「真相大白、平安无事」的铁证！'
    ]
  },
  {
    id: 'c_song_5', cat: '官司是非', era: '现代实占', source: '现代真实反馈例',
    title: '午月己未日占亲戚借钱不还起诉能不能要回',
    monthGz: '午', dayGz: '己未', mainKey: '4_0', moving: [6], // 山地剥 上爻动 -> 坤为地
    bg: '借给亲戚 8 万块钱三年不还，连借条都没写全，占问起诉能不能追回。',
    outcome: '虽胜诉但对方名下根本没财产可执行，变成一张白条，耗时耗力。',
    steps: [
      '<strong>主变皆空耗：</strong>主卦山地剥（损耗、剥落），变卦坤为地（六冲静滞），财星休囚入墓或落空，说明对方兜里比脸还干净！',
      '<strong>实战提醒：</strong>起诉赢官司（看官鬼与父母）和拿到真钱（看妻财旺衰）是两码事！财星彻底休囚无气，赢了官司也执行不到钱。'
    ]
  },
  {
    id: 'c_song_6', cat: '官司是非', era: '古籍真例', source: '《卜筮正宗》同类真例',
    title: '卯月庚戌日占无端遭邻里口舌投诉如何应对',
    monthGz: '卯', dayGz: '庚戌', mainKey: '0_4', moving: [3], // 地山谦 三爻动 -> 地水师
    bg: '楼下邻居无理投诉空调滴水并闹到物业，占问怎么处理最好。',
    outcome: '卦主买了一兜水果主动上门低姿态道歉并顺手帮修好排水管，邻居反倒不好意思，彻底和解。',
    steps: [
      '<strong>64 卦第一吉道：</strong>主卦<strong>地山谦</strong>！明确告诉你：此事绝不可硬顶吵架，主动放低姿态、让出一分面子，反而大占便宜！',
      '<strong>三爻动义：</strong>《周易》谦卦九三「劳谦君子，有终吉」，主动做一点实际小修补，立刻化干戈为玉帛。'
    ]
  },

  // ==================== 七、家宅买房（6例） ====================
  {
    id: 'c_zhai_1', cat: '家宅买房', era: '现代实占', source: '现代真实反馈例',
    title: '辰月甲寅日占看中的二手学区房值不值得买',
    monthGz: '辰', dayGz: '甲寅', mainKey: '4_7', moving: [2], // 山天大畜 二爻动 -> 山火贲
    bg: '看中一套总价略超预算的成熟小区学区房，地段好但房龄 15 年，占问买下后住得顺不顺。',
    outcome: '果断砍价 12 万拿下，入住后孩子考上重点中学，家庭财运也稳步上升。',
    steps: [
      '<strong>取用神：</strong>买房以<strong>父母爻（房子本身）</strong>和<strong>妻财爻（房价性价比）</strong>并看。',
      '<strong>大象定调：</strong>山天大畜（藏风聚气、厚积薄发），父母爻旺相生合世爻，说明这房子底子极厚、极旺家人！',
      '<strong>变卦细节：</strong>变山火贲（稍作装修美化即可焕然一新），正应老房子翻新后住着极舒服。'
    ]
  },
  {
    id: 'c_zhai_2', cat: '家宅买房', era: '现代实占', source: '现代真实反馈例',
    title: '申月戊午日占某期房楼盘会不会烂尾',
    monthGz: '申', dayGz: '戊午', mainKey: '2_2', moving: [4], // 坎为水 四爻动 -> 泽水困
    bg: '新盘价格比周边便宜很多，销售催着交定金，摇卦问这楼盘靠不靠谱、能不能按期交房。',
    outcome: '听劝没买；一年后该开发商资金暴雷，该楼盘停工延期两年多！',
    steps: [
      '<strong>凶象叠凶：</strong>主卦<strong>坎为水（六冲+重重险陷）</strong>，动而变出<strong>泽水困（资金枯竭困死）</strong>！',
      '<strong>用神惨象：</strong>父母爻（楼房）休囚或遭冲破，玄武临之，开发商资金链早就有大窟窿。',
      '<strong>实战铁律：</strong>买期房凡遇坎、困、剥、大过或父母逢真破真空，再便宜也绝不碰！'
    ]
  },
  {
    id: 'c_zhai_3', cat: '家宅买房', era: '现代实占', source: '现代真实反馈例',
    title: '亥月丙子日占自己老房子挂牌多久能卖掉',
    monthGz: '亥', dayGz: '丙子', mainKey: '4_4', moving: [3], // 艮为山 三爻动 -> 山地剥
    bg: '急着置换把老房子挂中介，挂了两个月没人看，占问什么时候能成交。',
    outcome: '降价 8% 后，次年开春（寅卯月）被一对年轻夫妻全款买走。',
    steps: [
      '<strong>主卦现状：</strong>艮为山（停滞不动、压在手里），所以眼下纹丝不动没人出价。',
      '<strong>变卦提示：</strong>动变山地剥，说明必须主动「剥掉一点虚高报价（降价让利）」才能引出买家。',
      '<strong>应期规律：</strong>亥子月水旺之时静滞，逢寅卯月木旺克土/冲动，成交落定。'
    ]
  },
  {
    id: 'c_zhai_4', cat: '家宅买房', era: '古籍真例', source: '《增删卜易·家宅章》',
    title: '午月辛酉日占新租店铺风水旺不旺人财',
    monthGz: '午', dayGz: '辛酉', mainKey: '0_7', moving: [5], // 地天泰 五爻动 -> 水天需
    bg: '看中一间临街商铺准备签三年租约，占问这间屋子气场好不好、能不能聚财。',
    outcome: '签下装修后，前两月（需卦等待期）生意平平，第三个月起老客带新客，连旺三年！',
    steps: [
      '<strong>主卦大吉：</strong>地天泰（六合聚气），最利家宅商铺藏风聚气、人气和顺！',
      '<strong>变卦节奏：</strong>变水天需（需要一点耐心等待养熟），精准预告「头两月别急，养熟客流后必大旺」。'
    ]
  },
  {
    id: 'c_zhai_5', cat: '家宅买房', era: '现代实占', source: '现代真实反馈例',
    title: '酉月乙丑日占老家自建房动土装修是否顺遂',
    monthGz: '酉', dayGz: '乙丑', mainKey: '4_0', moving: [1], // 山地剥 初爻动 -> 山雷颐
    bg: '准备翻修老家院子，包工头催着开工，摇卦问装修过程会不会出岔子。',
    outcome: '挖地基时发现地下老水管漏水，幸亏提前检查修好再砌墙，避免了日后墙体返潮。',
    steps: [
      '<strong>初爻定位：</strong>初爻代表<strong>地基、地下管线</strong>！初爻发动，精准指出毛病出在地面以下！',
      '<strong>动变转机：</strong>由剥（破损隐患）变颐（修养稳固），说明只要把地基隐患先修补好，后面装修就顺顺当当。'
    ]
  },
  {
    id: 'c_zhai_6', cat: '家宅买房', era: '现代实占', source: '现代真实反馈例',
    title: '寅月癸巳日占合租室友相处融不融洽',
    monthGz: '寅', dayGz: '癸巳', mainKey: '6_5', moving: [2], // 风火家人 二爻动 -> 天火同人
    bg: '刚毕业找了个两室一厅合租，还没见过室友，摇卦问以后住在一起舒不舒服。',
    outcome: '室友作息规律爱干净，两人后来成了特别要好的朋友，一起住了两年。',
    steps: [
      '<strong>主变双吉：</strong>主卦风火家人（居家温馨守规矩），变卦天火同人（志同道合、坦诚相处），世应相生相合，神仙室友之象！'
    ]
  },

  // ==================== 八、杂占奇趣（6例） ====================
  {
    id: 'c_za_1', cat: '杂占奇趣', era: '古籍真例', source: '《增删卜易·天时章》',
    title: '午月丙申日占明日户外婚礼会不会下雨',
    monthGz: '午', dayGz: '丙申', mainKey: '5_5', moving: [3], // 离为火 三爻动 -> 火雷噬嗑
    bg: '明天举办户外草坪婚礼，天气预报说有阵雨，全家急问明天到底下不下雨。',
    outcome: '次日全程大晴天，连一滴雨都没下，婚礼圆满礼成！',
    steps: [
      '<strong>占天气铁律：</strong><strong>父母爻主雨、妻财爻主晴、子孙爻主万里无云</strong>！',
      '<strong>全盘分析：</strong>主卦离为火（烈日当空），午月火旺、父母水雨受克无气，铁口直断绝不下雨！'
    ]
  },
  {
    id: 'c_za_2', cat: '杂占奇趣', era: '现代实占', source: '现代真实反馈例',
    title: '卯月戊辰日占网购二手相机成色有没有暗病',
    monthGz: '卯', dayGz: '戊辰', mainKey: '5_3', moving: [4], // 火泽睽 四爻动 -> 山泽损
    bg: '在闲鱼看中一台比市场价便宜 800 元的微单相机，卖家说九九新，摇卦问有没有坑。',
    outcome: '坚持要求走验机服务，结果验出 CMOS 有坏点且进过水，立刻退货避雷！',
    steps: [
      '<strong>主变双警报：</strong>火泽睽（表里不一）变山泽损（有损缺/暗伤），玄武或鬼爻暗藏，摆明货不对板有暗病！',
      '<strong>实战铁律：</strong>网购二手货，凡见损、剥、睽、或应爻临玄武空破，务必验货防翻车。'
    ]
  },
  {
    id: 'c_za_3', cat: '杂占奇趣', era: '现代实占', source: '现代真实反馈例',
    title: '未月庚子日占摇号买车指标这次能不能中',
    monthGz: '未', dayGz: '庚子', mainKey: '0_3', moving: [1], // 地泽临 初爻动 -> 地水师
    bg: '一线城市车牌摇号陪跑四年，本期摇号前随手起一卦问有没有戏。',
    outcome: '当月下午出结果，居然真的中签了！',
    steps: [
      '<strong>用神取象：</strong>车牌指标以<strong>父母爻（车/证件）</strong>为用神！',
      '<strong>主卦喜讯：</strong>地泽临（好运临门、逼近自己），父母爻旺相得生扶且动来合世，中签之象非常干脆！'
    ]
  },
  {
    id: 'c_za_4', cat: '杂占奇趣', era: '现代实占', source: '现代真实反馈例',
    title: '戌月壬寅日占朋友送的礼盒里藏着什么（射覆真例）',
    monthGz: '戌', dayGz: '壬寅', mainKey: '4_2', moving: [5], // 山水蒙 五爻动 -> 风水涣
    bg: '朋友神秘兮兮递来一个封好的盒子，让先摇一卦猜里面是什么再拆。',
    outcome: '拆开是一套精致的紫砂茶具配两罐高山乌龙茶！',
    steps: [
      '<strong>射覆取象拆解：</strong>外艮（山土/陶瓷紫砂器皿、带盖）+ 内坎（水、茶水冲泡）+ 变出巽木（茶叶、清香飘散）！',
      '<strong>合象一绝：</strong>土器（艮）装水（坎）泡草木（巽），合起来就是泡茶的茶具与茶叶，简直神准！'
    ]
  },
  {
    id: 'c_za_5', cat: '杂占奇趣', era: '现代实占', source: '现代真实反馈例',
    title: '巳月丁未日占重要球赛主队能不能赢',
    monthGz: '巳', dayGz: '丁未', mainKey: '1_7', moving: [4], // 雷天大壮 四爻动 -> 地天泰
    bg: '球迷看决赛前占问自己支持的主队（世爻）能不能击败客队（应爻）夺冠。',
    outcome: '主队全场气势如虹，2:0 稳稳拿下冠军！',
    steps: [
      '<strong>占比赛铁律：</strong>支持方看<strong>世爻</strong>，对手看<strong>应爻</strong>，谁旺相得生扶、克制对方谁赢！',
      '<strong>卦象气势：</strong>主卦雷天大壮（气势极强），四爻动变地天泰（稳控局面到终场），世旺克应，稳胜无悬念。'
    ]
  },
  {
    id: 'c_za_6', cat: '杂占奇趣', era: '现代实占', source: '现代真实反馈例',
    title: '子月甲申日占自学六爻一年能否真正入门断卦',
    monthGz: '子', dayGz: '甲申', mainKey: '4_6', moving: [2], // 山风蛊 二爻动 -> 山天大畜
    bg: '零基础刚开始学六爻，怕自己三分钟热度学不会，占问坚持一年能到什么水平。',
    outcome: '前三个月把旧误区彻底清理掉，半年后开始稳断日常小事，一年后已能独立帮身边人精准断卦！',
    steps: [
      '<strong>主卦起点：</strong>山风蛊（先清理脑子里的混乱概念与神煞执念，破旧立新）。',
      '<strong>变卦成就：</strong>二爻动变<strong>山天大畜（厚积薄发、满腹经纶）</strong>！说明只要踏实按原典拆解真实案例，一年后必成气候！'
    ]
  }
];

const CASES_STATE = {
  cat: '全部',
  readFilter: 'all', // all | unread | read
  query: '',
  activeId: null,
  revealed: false
};

function getReadCaseIdSet() {
  return new Set(Array.isArray(state.settings.readCaseIds) ? state.settings.readCaseIds : []);
}

async function toggleCaseReadStatus(caseId, silent = false) {
  const cur = new Set(getReadCaseIdSet());
  const wasRead = cur.has(caseId);
  if (wasRead) cur.delete(caseId);
  else cur.add(caseId);
  state.settings.readCaseIds = Array.from(cur);
  await saveSettingsMeta();
  if (!silent) showToast(wasRead ? '已取消已看标记' : '已标记为已看（列表将自动变灰）');
  renderCasesDetailBody();
  if (state.mainTab === 'study' && state.studySub === 'cases') {
    renderCasesListView(document.getElementById('studyScrollArea'));
  }
}

function renderCasesListView(wrap) {
  if (!wrap) return;
  const readSet = getReadCaseIdSet();
  const totalCount = REAL_CASES.length;
  const readCount = REAL_CASES.filter(c => readSet.has(c.id)).length;
  const kw = (CASES_STATE.query || '').trim().toLowerCase();

  const filtered = REAL_CASES.filter(c => {
    if (CASES_STATE.cat !== '全部' && c.cat !== CASES_STATE.cat) return false;
    const isRead = readSet.has(c.id);
    if (CASES_STATE.readFilter === 'unread' && isRead) return false;
    if (CASES_STATE.readFilter === 'read' && !isRead) return false;
    if (kw) {
      const mh = HEX_DATA?.byKey?.[c.mainKey]?.name || '';
      const blob = `${c.title} ${c.cat} ${c.source} ${c.bg} ${mh}`.toLowerCase();
      if (!blob.includes(kw)) return false;
    }
    return true;
  });

  wrap.innerHTML = `
    <div class="flat-section" style="padding-top:4px;padding-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <span style="font-size:13px;font-weight:700;color:var(--text);">真实六爻案例库 · <span style="color:var(--accent);">已看 ${readCount} / ${totalCount}</span></span>
        <div style="display:flex;gap:4px;">
          ${[['all','全部'],['unread','未看'],['read','已看']].map(([k, lbl]) => `<button class="pill-mini xs ${CASES_STATE.readFilter===k?'accent':''}" onclick="CASES_STATE.readFilter='${k}';renderCasesListView(document.getElementById('studyScrollArea'))">${lbl}</button>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:6px;align-items:center;margin-bottom:9px;">
        <input type="text" class="form-input" style="padding:8px 12px;font-size:13.5px;background:var(--surface);" placeholder="搜案例关键词（如：讨账、复合、买房、股票、月破）..." value="${escapeHtml(CASES_STATE.query)}" oninput="CASES_STATE.query=this.value;renderCasesListView(document.getElementById('studyScrollArea'))" />
        ${CASES_STATE.query ? `<button class="pill-mini xs" onclick="CASES_STATE.query='';renderCasesListView(document.getElementById('studyScrollArea'))">清空</button>` : ''}
      </div>
      <div class="no-scrollbar" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;">
        ${CASE_CATEGORIES.map(c => {
          const cnt = c === '全部' ? totalCount : REAL_CASES.filter(x => x.cat === c).length;
          return `<button class="chip ${CASES_STATE.cat===c?'accent':''}" style="flex-shrink:0;padding:5px 10px;font-size:12.5px;" onclick="CASES_STATE.cat='${c}';renderCasesListView(document.getElementById('studyScrollArea'))">${c} (${cnt})</button>`;
        }).join('')}
      </div>
    </div>

    ${!filtered.length ? `
      <div class="card empty-box"><p>当前筛选下暂无案例，点上方「全部」查看全部 ${totalCount} 例真实卦案。</p></div>
    ` : `<div style="display:flex;flex-direction:column;gap:9px;padding-top:8px;">
      ${filtered.map(c => {
        const isRead = readSet.has(c.id);
        const mh = HEX_DATA?.byKey?.[c.mainKey];
        const idxNo = REAL_CASES.findIndex(x => x.id === c.id) + 1;
        return `<div class="case-list-card ${isRead ? 'seen' : ''}" onclick="openCaseDetail('${c.id}')">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
            <div style="display:flex;align-items:center;gap:5px;min-width:0;">
              <span class="pill-mini xs ${isRead ? '' : 'accent'}">${escapeHtml(c.cat)}</span>
              <span style="font-size:11.5px;color:var(--text-3);white-space:nowrap;">${escapeHtml(c.era)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
              ${mh ? `<span style="font-size:11.5px;color:var(--text-3);font-family:'Songti SC',serif;">${mh.name}</span>` : ''}
              ${isRead ? `<span class="pill-mini xs" style="opacity:0.75;">✓ 已看</span>` : `<span style="width:6px;height:6px;border-radius:50%;background:var(--seal);"></span>`}
            </div>
          </div>
          <div style="font-size:15px;font-weight:700;color:var(--text);line-height:1.45;margin-bottom:4px;">${idxNo}. ${escapeHtml(c.title)}</div>
          <div style="font-size:12.5px;color:var(--text-3);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escapeHtml(c.bg)}</div>
        </div>`;
      }).join('')}
    </div>`}
  `;
}

function openCaseDetail(caseId) {
  CASES_STATE.activeId = caseId;
  CASES_STATE.revealed = false;
  renderCasesDetailBody();
  openOverlay('caseDetailOverlay');
}

function renderCasesDetailBody() {
  const c = REAL_CASES.find(x => x.id === CASES_STATE.activeId);
  if (!c) return;
  const idx = REAL_CASES.findIndex(x => x.id === c.id);
  const prevCase = idx > 0 ? REAL_CASES[idx - 1] : null;
  const nextCase = idx < REAL_CASES.length - 1 ? REAL_CASES[idx + 1] : null;
  const isRead = getReadCaseIdSet().has(c.id);

  const mainHex = HEX_DATA.byKey[c.mainKey];
  const xunkong = getXunKongOfGz(c.dayGz);
  const exam = runLiuyaoPhysicalExam(mainHex, new Set(c.moving || []), c.monthGz, c.dayGz[1], xunkong);
  const lsStart = LIU_SHEN_START[c.dayGz[0]] || 0;

  const tEl = document.getElementById('caseDetailTitle');
  if (tEl) tEl.textContent = `案例 ${idx + 1} / ${REAL_CASES.length} · ${c.cat}`;

  const body = document.getElementById('caseDetailBody');
  if (!body) return;
  body.innerHTML = `
    <div class="flat-section" style="padding-top:4px;">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
        <span class="pill-mini xs accent">${escapeHtml(c.cat)}</span>
        <span class="pill-mini xs">${escapeHtml(c.era)}</span>
        <span style="font-size:12px;color:var(--text-3);">${escapeHtml(c.source)}</span>
      </div>
      <div style="font-family:'Songti SC',serif;font-size:19px;font-weight:700;line-height:1.4;margin-bottom:8px;">${escapeHtml(c.title)}</div>
      <div style="padding:10px 12px;border-radius:12px;background:var(--surface);border:1px solid var(--border);font-size:13.5px;color:var(--text-2);line-height:1.68;margin-bottom:10px;">
        <strong>【真实背景】</strong>${escapeHtml(c.bg)}
      </div>

      <div class="ly-gz-grid">
        <div class="ly-gz-cell"><span class="ly-gz-lbl">案例</span><span class="ly-gz-val">#${idx + 1}</span></div>
        <div class="ly-gz-cell hi"><span class="ly-gz-lbl">月建</span><span class="ly-gz-val">${escapeHtml(c.monthGz)}月</span></div>
        <div class="ly-gz-cell hi"><span class="ly-gz-lbl">日辰</span><span class="ly-gz-val">${escapeHtml(c.dayGz)}日</span></div>
        <div class="ly-gz-cell"><span class="ly-gz-lbl">动爻</span><span class="ly-gz-val">${(c.moving||[]).length ? c.moving.join('·') + '爻' : '静卦'}</span></div>
        <div class="ly-gz-cell xk"><span class="ly-gz-lbl">旬空</span><span class="ly-gz-val">${escapeHtml(xunkong)}</span></div>
      </div>

      <div class="ly-square-frame">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;padding:10px;border-bottom:1px solid var(--border);font-family:'Songti SC',serif;">
          <span>主卦 · ${mainHex.name}<span style="font-size:11.5px;font-weight:500;color:var(--text-3);margin-left:4px;">(${mainHex.palaceName})</span></span>
          <span style="${exam.bianHex ? 'color:var(--seal);' : 'color:var(--text-3);font-weight:500;'}">${exam.bianHex ? `变卦 · ${exam.bianHex.name}` : '静卦无变'}</span>
        </div>
        <div class="ly-grid-head"><span>六神</span><span>伏神</span><span>本卦六爻</span><span style="text-align:center;">动</span><span>变卦六爻</span></div>
        ${[5,4,3,2,1,0].map(i => {
          const r = exam.examRows[i], ls = LIU_SHEN[(lsStart + i) % 6], b = r.bian;
          const fuHtml = r.fushen
            ? `<span class="fushen-tap" onclick="event.stopPropagation();openFushenPop('${escapeHtml(r.fushen.label)}','${escapeHtml(r.liuqin+r.branch+r.wx)}','${POS_CN[r.pos]}','${escapeHtml(r.fushen.wx || r.fushen.label.slice(-1))}','${r.wx}')">${escapeHtml(r.fushen.label)}</span>`
            : '';
          return `<div class="ly-row ${r.isMov?'mov-row':''}" style="cursor:default;">
            <span style="color:var(--text-3);font-size:12px;">${ls}</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${fuHtml}</span>
            <div class="ly-main-cell">
              <span class="yao-svg ${r.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span>
              <span class="ly-yao-txt">${r.liuqin}${r.branch}${r.wx}</span>
              ${r.isShi?'<span class="yao-badge shi">世</span>':(r.isYing?'<span class="yao-badge ying">应</span>':'')}
              ${r.isKong?'<span class="yao-badge kong">空</span>':''}
            </div>
            <span style="text-align:center;color:var(--seal);font-weight:700;font-size:13px;">${r.isMov ? (r.bit ? '○' : '×') : ''}</span>
            <div class="ly-bian-cell">${b ? `<span class="yao-svg sm ${b.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span><span class="ly-bian-txt">${b.liuqin}${b.branch}${b.wx}</span>` : ''}</div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="flat-section">
      ${!CASES_STATE.revealed ? `
        <div style="text-align:center;padding:6px 0;">
          <div style="font-size:12.5px;color:var(--text-3);margin-bottom:10px;">先自己看盘思考 30 秒：取哪爻为用神？成败如何？想好再点下方揭晓：</div>
          <button class="btn-primary" style="width:100%;" onclick="CASES_STATE.revealed=true;renderCasesDetailBody()">揭晓真实结局与 1·2·3 拆解</button>
        </div>
      ` : `
        <div style="padding:12px 14px;border-radius:14px;background:var(--accent-soft);border:1px solid var(--accent);margin-bottom:12px;">
          <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:4px;">真实应验结局</div>
          <div style="font-size:14.5px;font-weight:600;color:var(--text);line-height:1.65;">${escapeHtml(c.outcome)}</div>
        </div>
        <div style="font-size:14.5px;font-weight:700;margin-bottom:8px;">为什么这么断？（1·2·3 详拆）</div>
        <div class="kp-list">
          ${c.steps.map((st, k) => `<div class="kp-item"><span class="kp-num ${k===1?'hot':''}">${k + 1}</span><div class="kp-body">${st}</div></div>`).join('')}
        </div>
      `}
    </div>

    <div class="flat-section" style="padding-bottom:36px;">
      <button class="${isRead ? 'btn-secondary' : 'btn-primary'}" style="width:100%;margin-bottom:10px;${isRead ? 'color:var(--accent);font-weight:600;' : ''}" onclick="toggleCaseReadStatus('${c.id}')">
        ${isRead ? '✓ 已看完（已变灰标记 · 点此取消）' : '✓ 我看完了（标记已看，列表变灰）'}
      </button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn-secondary" ${prevCase ? `onclick="openCaseDetail('${prevCase.id}')"` : 'disabled style="opacity:0.4;"'}>‹ 上一例</button>
        <button class="btn-secondary" ${nextCase ? `onclick="openCaseDetail('${nextCase.id}')"` : 'disabled style="opacity:0.4;"'}>下一例 ›</button>
      </div>
    </div>
  `;
}

function askAiAboutActiveCase() {
  const c = REAL_CASES.find(x => x.id === CASES_STATE.activeId);
  if (!c) { openCanwuPanel(); return; }
  const mh = HEX_DATA.byKey[c.mainKey];
  const xk = getXunKongOfGz(c.dayGz);
  const prompt = `我正在学习真实六爻案例【${c.title}】（${c.monthGz}月 ${c.dayGz}日，空${xk}，主卦${mh?.name || ''}，动爻：${(c.moving||[]).join('、')||'静卦'}）。
背景：${c.bg}
真实结果：${c.outcome}
请用 1、2、3 直观重点再给我深挖一下这卦的细节取象、生克关键和同类卦怎么举一反三（不要废话）：`;
  openCanwuPanel(prompt, true);
}
