/* 无用发明局 · 离线语料。解读、角色台词与配方均使用固定规则。 */
(() => {
  'use strict';
  const lab = window.ABG ||= {};
  const clean = s => String(s ?? '').trim();
  const stem = s => clean(s).replace(/[。！!?？；;，,.…\s]+$/u, '') || clean(s);
  const percent = n => Math.max(0, Math.min(100, Number(n) || 0));
  const pick = (s, ...xs) => xs[Math.abs(Math.floor(Number(s) || 0)) % xs.length];
  const compact = s => clean(s).replace(/\s+/gu, ' ');
  const say = s => /[。！？?!.…]$/u.test(s) ? s : s + '。';

  // 匹配时具体的句子优先于通用的学术搭配，每行后四列分别为两种直译、潜台词和玩笑。
  const glossary = [
    [/本人.{0,15}(?:到场|实验室|缺席)|研究人员.{0,10}(?:距离|实验室|在场)|实验室.{0,12}(?:主观条件|主观意愿|地理距离)|缺席组|远距离观察实验室|空间上的重叠/i,
      '我不想去实验室。','我今天想请假。','能不能线上汇报？','本研究唯一需要的设备是一张床。'],
    [/信息.{0,8}(?:遗漏|未被|丢失)|因素.{0,10}(?:关注尚不充分|未被.{0,5}纳入|没有被充分纳入)|未能.{0,10}(?:及时回忆|检索到)|记忆清零|inadvertently overlooked/i,
      '有件事忘了。','当时漏掉了这一点。','我现在想起来了。','严谨起见，已将锅移交给记忆系统。'],
    [/研究方案与实际操作|实验工作.{0,5}尚未落实|实验计划仍有待执行|experimental work has yet to begin/i,
      '实验还没做。','还没动手。','说实话，还停在计划那一步。','目前唯一完成的操作是新建文件夹。'],
    [/理解.{0,8}(?:不完整|困难|存在.{0,6}偏差)|阐释.{0,20}模糊性|认知步长|关键概念仍需|the reasoning behind.{0,20}unclear/i,
      '有些地方没看懂。','没太弄明白。','能不能说得再简单一点？','我准备把看不懂归因于作者表达能力有限。'],
    [/写作工作.{0,10}构思|尚未形成.{0,10}文本|drafting of the manuscript/i,
      '还没写出稿子。','还在想怎么写。','交稿还需要时间。','我已经克服了新建文档这一重大难关。'],
    [/did not yield the expected|未(?:能)?达到预期|未(?:能)?取得预期|没(?:有)?达到预期/i,
      '结果跟想的不一样。','没得到想要的结果。','得再看看哪里出了偏差。','终于找到一张适合放进组会、没法放进论文的图。'],
    [/growth inhibition|absence of (?:detectable )?growth|no (?:detectable |visible )?growth|(?:生长|萌发).{0,12}(?:受抑|停滞|未达|未能|未观察|不明)|未(?:能)?观察到.{0,16}(?:生长|萌发)/i,
      '没按预期长，原因还不清楚。','没长好，为什么还不知道。','我盯着它看了很久，还是没等到答案。','它和我的毕业进度保持同步。'],
    [/未(?:观察到|见|发现|达到).{0,14}(?:统计学|显著)|无(?:统计学)?显著(?:性)?(?:差异|影响|变化)|差异(?:无统计学意义|不显著)|not (?:statistically )?significant|no (?:statistically )?significant/i,
      '这次没看出统计上显著的差别。','这批数据还不能让我们断定有差别。','说两组完全一样，也早了点。','显著的是我盯着这张图的时长。'],
    [/样本量.{0,10}(?:有限|受限|较小|不足|偏小)|(?:扩大|增加)样本量|small sample size|limited (?:sample size|number of samples)|larger (?:cohort|sample)/i,
      '样本不够多。','还得多找些样本。','这点样本，结论不敢说得太满。','样本集合有点小，致谢名单倒是很长。'],
    [/preliminary observations? suggest|初步(?:的)?(?:观察|数据|结果|分析).{0,6}(?:提示|表明|显示)|preliminary (?:results|data|findings) (?:suggest|indicate|show)/i,
      '目前看到一点苗头，还不能下结论。','刚有点迹象，还得确认。','先别把这句话放进标题。','截图已经发给导师了，结果还没敢跟第二次见面。'],
    [/受限于.{0,15}(?:条件|资源|时间|经费)|(?:有|存在).{0,5}局限性|limitations? of (?:the|this) study|study has (?:several|some|a few) limitations/i,
      '这项研究有些地方还没做全。','现有条件下，有些问题没法回答。','我知道这里有个缺口。','钱没了，时间到了，先投再说。'],
    [/多个因素|多(?:种)?因素.{0,10}(?:影响|作用)|multiple factors|multifactorial/i,
      '可能有好几个原因。','这件事可能不只一个因素在起作用。','还没找到哪个原因最关键。','嫌疑人很多，破案率为零。'],
    [/机制.{0,20}(?:尚|未|待|不明|不清|有待)|有待.{0,8}(?:揭示|阐明).{0,10}机制|remain[s]? to be elucidated|mechanism.{0,36}(?:unclear|unknown|poorly understood)|not (?:yet )?fully understood/i,
      '还不知道为什么。','原因还没搞清楚。','现象能讲，原因还讲不明白。','我知道答案在宇宙里，暂时没定位到具体哪篇文章。'],
    [/优化.{0,10}(?:条件|方案|流程|参数)|条件.{0,6}优化|摸条件|further optimi[sz]ation/i,
      '条件还得再调。','现在的做法还要改。','目前这套办法还没稳定下来。','上周叫摸条件，这周叫优化条件，下周预计进入条件迭代。'],
    [/重复性.{0,6}(?:较差|有限|不足|有待)|可重复性.{0,6}(?:问题|待)|reproducibility (?:issues|concerns)|could not be reproduced/i,
      '再做一次不一定能得到同样结果。','结果还不太能复现。','第一次那张图，我现在特别珍惜。','那天的数据可能是限定款。'],
    [/correlation does not imply causation|association does not (?:imply|establish) causality|不能.{0,8}(?:推断|证明|确定).{0,6}因果|相关.{0,6}(?:不等于|不代表).{0,3}因果/i,
      '两件事一起出现，未必是谁造成了谁。','只看出有关联，还不能说谁导致谁。','因果关系这几个字先别写。','我每次来实验室导师都在，显然还不足以证明导师是我召唤来的。'],
    [/future (?:work|studies|research)|further (?:investigation|studies|research|validation)|(?:有待|亟待|仍需|需要).{0,8}(?:验证|探讨|研究|探索|分析|考察|确认)|后续.{0,6}(?:工作|研究).{0,5}(?:将|可)/i,
      '这个问题还得接着查。','目前还没弄清楚，得再研究。','这一篇先写到这儿。','下一届同学的课题有了。'],
    [/to (?:the best of )?our knowledge|据(?:我们|笔者|作者)?所知/i,
      '就我们目前查到的资料来看。','我们查过的资料里是这样。','资料可能没查全。','希望审稿人没写过一模一样的。'],
    [/the authors (?:fail|failed) to provide|insufficient evidence|lack of (?:supporting )?evidence|证据(?:尚|仍)?不(?:足|充分)|不足以支持/i,
      '证据不够，结论还站不住。','作者还没拿出足够的证据。','能不能把支撑这句话的图拿出来？','我把补充材料也翻完了，真的没有。'],
    [/major revision|大修|重大修改/i,
      '还得大改，暂时没被拒。','改动不少，改完还要再看。','请给修改留出足够的时间。','作者可以开始写第二篇了，题目叫《逐条回复》。'],
    [/minor revision|小修/i,
      '改一些地方再交。','还有几处要修。','离结束近了一步。','小，形容的是编辑写这两个字的工作量。'],
    [/超出.{0,6}范围|beyond the scope|outside the scope/i,
      '这个问题这次不讨论。','这项研究没有回答这个问题。','这部分先放一放。','多写一句就要多干半年。'],
    [/理论框架.{0,10}构建|前期.{0,8}(?:文献|准备工作)|文献.{0,8}(?:梳理|调研)阶段/i,
      '还在做前期准备。','还在看资料、理思路。','真正动手的部分还没多少可讲。','开了四十七个标签页，实验记录仍保持出厂设置。'],
    [/你.{0,6}(?:认真|自己).{0,6}(?:想过|思考)|你先想想|你再想想|自主思考/,
      '希望你先自己想一想。','你先说说自己的判断。','先带个方案来讨论。','这个问题我也得回去查一下。'],
    [/你.{0,6}(?:空|在实验室).{0,3}[吗？?]|方便.{0,5}(?:过来|聊|来一趟)|来.{0,4}办公室/,
      '想确认你有没有空。','有人想找你聊聊。','可能有件事想请你帮忙。','好消息，你被需要了。坏消息，今晚。'],
    [/简单.{0,5}(?:做|跑|补|验证)|顺便.{0,8}(?:做|测|跑|补)|再补.{0,5}(?:实验|数据|一组)|just (?:one|a) more experiment/i,
      '想让你再做一点。','还要补点东西。','旧任务还在，新任务来了。','简单是个副词，一般修饰布置任务的动作。'],
    [/有(?:一定|较大|重要|广阔|潜在).{0,10}(?:意义|价值|前景)|promising (?:results|approach)|great potential/i,
      '可能有用。','看起来值得再看看。','具体能派上什么用还得验证。','目前最大的用处是写在申请书最后一段。'],
    [/有(?:点|些)?意思|interesting (?:result|study|finding)|this is (?:very )?interesting/i,
      '这个结果值得留意。','这事有点特别。','得先想想怎么解释。','“有意思”是我没想好怎么接话时的万能回复。']
  ];
  function simplify(s) {
    return s
      .replace(/(?:总体而言|综上所述|不可否认的是|众所周知|值得(?:我们)?注意的是|需要指出的是|已有研究表明|从某种(?:意义|程度)上(?:来说|而言)?|基于以上(?:分析|结果)|不难发现|毋庸置疑)[，,：:\s]*/g,'')
      .replace(/(?:本研究的结果|本研究结果|研究结果|数据)(?:表明|显示|提示)[，,]?/g,'我们发现')
      .replace(/本研究(?:中)?/g,'我们').replace(/(?:该研究|此项工作)/g,'这项研究').replace(/(?:目前|当前)阶段/g,'现在')
      .replace(/(?:针对|对)(.{1,20}?)进行(?:了)?(?:较为|全面|深入|系统|详细|充分|的)*(研究|分析|评估|讨论|探讨|考察|比较|验证|调查|探索|优化)/g,'$2$1')
      .replace(/(?:进行|开展)(了)?(分析|研究|探索|讨论|比较|评估|考察|验证|试验|优化)/g,'$2$1')
      .replace(/(?:尚未|未能)/g,'还没').replace(/亟需/g,'急需').replace(/有待/g,'还得').replace(/进一步/g,'再')
      .replace(/(?:在一定程度上|从理论上讲|在某种程度上|某种意义上|某种程度的|具有一定的|一定程度的)/g,'')
      .replace(/(?:不具有|不具备|不存在着?)/g,'没有').replace(/(?:具有|具备|存在着?)/g,'有').replace(/(?:相关性|关联性)/g,'关联')
      .replace(/(?:呈现出|表现出|展现出)/g,'显示出').replace(/显著性水平/g,'显著性门槛')
      .replace(/有可能(?:会)?/g,'可能').replace(/(?:尚不明确|尚不清楚)/g,'还不清楚')
      .replace(/(?:予以|加以)(?=关注|重视|说明|解决|考虑)/g,'').replace(/(?:目前|迄今为止)为止/g,'到现在')
      .replace(/(?:结果|数据)尚不理想/g,'结果不太好').replace(/起(?:到|着)(?:了)?(?:至关)?重要(?:的)?作用/g,'很重要')
      .replace(/^我们我们/,'我们').replace(/^[，,\s]+/,'').trim();
  }
  const zh = s => /[\u3400-\u9fff]/.test(s);
  // 如果正向语料里能找到这一句，优先还原其主题。这里的归纳不能恢复用户原话。
  const originals={
    '生长停滞':'没按预期长出来。','不想进实验室':'我不想去实验室。','阅读困难':'我没看懂。',
    '论文未写':'我还没写。','差异不显著':'没看出明显差异。','考试冲击':'考完感觉被创飞了。',
    '未做实验':'我还没做实验。','复现困难':'做不出上次的结果。','实验失败':'这次没做成。',
    '遗忘':'我忘了。','样本不足':'样本或重复不够。','数据波动':'数据不太稳定。',
    '经费短缺':'经费不够了。','催稿':'又有人来催进度了。','进展缓慢':'没什么进展。',
    '条带缺席':'没看到预期的条带。','细胞状态':'细胞的状态不太好。','用途存疑':'我看不出有什么用。',
    '拒稿':'稿子被拒了。','写作受阻':'我写不下去了。','期限临近':'快到截止时间了。',
    '返工':'又要重新做。','科研倦怠':'不想干科研了。','进食需求':'我想吃东西。',
    '身心疲惫':'我想休息。','机制未知':'我也不知道为什么。'
  };
  lab.reverse = (raw,tone='直译',dose=60,seed=0) => {
    const text=compact(raw);
    if (!text) return '';
    const quoted=text.match(/^(?:原始记录|本次讨论的核心问题为|本阶段收集到一项值得关注的反馈——|本阶段的情况可概括为)“(.+?)”。/u)?.[1];
    const row=glossary.find(g=>g[0].test(text));
    const n=percent(dose), literal=tone==='直译'||!n;
    const original=originals[lab.generatedTopic?.(text)];
    if(literal&&(quoted||original))return quoted||original;
    if(!row&&!zh(text))return '本地词库还没认出这句英文。试试单独输入一句论文常用语。';
    const basic=original||(row?pick(seed,row[1],row[2]):simplify(text));
    if(literal) return basic && basic!==text ? basic : '没找到能省掉的套话。原话是“'+stem(text)+'”。';
    const wild=tone==='恶意揣测';
    const sub=row?row[wild?4:3]:wild?'“'+stem(basic||text)+'”。我把它写长一点，显得今天干了不少。':'“'+stem(basic||text)+'”。光凭这句，还猜不准对方想让谁来做。';
    const lead=wild?pick(seed,'纯属脑补','大胆乱猜','戏说一句'):pick(seed,'可能想说','听起来像','也许在说');
    return (n<30?basic+' ':'')+lead+'，'+sub+(n>=95&&wild?pick(seed,'（请勿转发给当事人。）','（这条批注阅后即焚。）'):'');
  };

  lab.roles=['本科生','硕士生','博士生','博后','导师','审稿人','基金申请人','论文英文','已毕业的师兄'];
  // 每个场景用同一事实分别从不同当事人的视角写，保留论文版的证据边界。
  const rolesBySituation = [
    [/(?:不想|不愿|不打算|不太想|不去了|不去|不想再去|想逃离|想逃出).{0,10}(?:实验室|学校|课题组|工位|上班|干活|去组会)|(?:想|要)(?:请假|翘班|摸鱼|放假|躺平)/,
      '老师，我今天能在宿舍做理论部分吗？','今天先远程整理一下数据。','我和实验室保持一点距离，看看灵感会不会追上来。','我今天居家办公，有事先看共享文档。','可以啊。正好今天不用通勤，晚上把图发我？','请解释研究人员缺席是否引入了选择偏倚。','拟探究弹性工作地点对科研人员主观能动性的影响。','The investigator expressed a preference for working off site.','我懂。我毕业那天连校园卡都没敢回头看。'],
    [/没.{0,4}(?:长出|长大|长高|发芽|萌发)|不(?:长|发芽)|长不出|长得(?:差|不好|慢)|没长/,
      '老师，它还是没长。我现在每天去看它都像在等消息。','培养条件还在摸，材料暂时没给反馈。','观察窗口内未见预期生长，原因待查。','先把没长的那批也记上，别只记长得好的。','你有没有认真想过这个问题？','作者如何区分生长停滞和观察时间不足？','拟解析预期生长表型缺失背后的限制因素。','The underlying mechanisms responsible for the observed growth inhibition remain to be elucidated.','它还没长啊？我走的时候就已经在等了。'],
    [/实验.{0,7}(?:失败|翻车|没成|不行|没成功|没做出来)|没(?:有)?做出来|实验又?崩|全军覆没|做砸了|做失败|失败了/,
      '老师，对不起，这次也没做出来。','目前还在摸条件。','这个结果其实也挺有意思的。','这个方向可能需要重新评估一下。','你师姐以前怎么能做出来？','The authors fail to provide convincing evidence.','前期研究提示该体系可能具有较高复杂性。','The experiment did not yield the expected outcome.','啊？你们还在做这个啊？'],
    [/没(?:有)?(?:做|开始|动).{0,4}实验|实验.{0,6}(?:还没做|没动|没开始)|还没动手/,
      '老师，我把实验日期先写上了，后面还空着。','现阶段主要在做前期准备。','我想先把问题想清楚，免得最后只能解释自己为什么做了这个实验。','现在手里还是方案，暂时没有数据。','行，那你给个能看到第一张图的时间。','文中多次提到实验，但我只找到了将来时。','本项目拟启动首轮探索性实验。','Experimental work has yet to begin.','先别急着买新本子，旧的应该还够。'],
    [/没(?:有)?(?:完全)?(?:看|听|读|弄|搞|学)(?:明白|懂)|看不懂|听不懂|读不懂|理解不了/,
      '老师，可以从“显然”前面那一步再讲一下吗？','大概思路在跟，细节还要再消化一下。','我对作者从图二跳到图三所需的隐含假设有一些疑问。','谁有这部分的笔记？我想对一下理解。','你先给大家讲一遍，我们看看卡在哪儿。','The rationale for this step is unclear.','拟弥合原始论述与读者认知之间的关键缺口。','The reasoning behind this point remains unclear to the reader.','我当年也没看懂，后来发现作者还有一篇勘误。'],
    [/忘(?:记|掉|了)|不记得|记不清/,
      '老师对不起，我现在就记到日历里。','这项工作在上次排期时遗漏了。','这个因素在前期框架中没有被充分纳入。','我漏了，咱们查一下还有没有别的遗漏。','那你觉得我为什么让你写实验记录？','请补充遗漏内容，并逐项说明。','拟构建跨周期的科研任务记忆补偿机制。','The item was inadvertently overlooked.','我提醒你那条消息还躺在我的草稿箱。'],
    [/(?:论文|文章|稿子|报告|毕业设计|毕设).{0,8}(?:没写|没动|写不|空白|没开始)|没.{0,5}写.{0,5}(?:论文|文章|报告)/,
      '老师，我能先把标题交了吗？','正在理大纲，正文还没动。','主要问题在于如何把目前的结果组织成一个完整的故事。','先把图按顺序放好，正文我另约时间写。','今晚先把第一版给我，写多少算多少。','尚未收到可供评阅的正文。','拟完成从空白文档到初步手稿的关键转化。','Drafting of the manuscript has not yet begun.','我当时连致谢都先写好了，就差前面几万字。'],
    [/不显著|无显著|没.{0,5}显著|没(?:有)?(?:什么|啥)?(?:差异|区别|变化)|p\s*[>＞≥]\s*0?\.0?5/i,
      '老师，两组看着差不多，我不敢给它加星号。','目前还没看出明显差异。','目前的证据不足以支持组间存在差异。','把原始点也放上去吧，别让大家光盯着星号。','你先说说，没看出差异和没有差异是一回事吗？','Please report effect sizes and confidence intervals.','拟探究微弱效应与观测不确定性的边界。','No clear difference was detected between the groups.','你看，这么多年过去了，那颗星还是没来。'],
    [/只(?:做|测|跑|试)了?一(?:次|遍)|[nN]\s*=\s*1\b|只有一[个份]样本/,
      '老师，今天这一次能算预实验吗？','目前有一轮初步结果。','该观察尚缺乏独立重复支持。','先别把初步观察写成普遍规律。','我问的是独立重复。','A single observation is insufficient to support this claim.','拟在初步观察基础上系统评估结果的稳定性。','Only one observation is available.','我当年也有这么一张舍不得删的图。'],
    [/不知道为啥|不知道为什么|搞不清原因|原因不明|不明白为什么/,
      '老师，我能描述这个现象，还不会解释。','原因目前还在排查。','现有结果尚不足以区分几种可能的解释。','原因不明这四个字可以先如实写上。','你有没有认真想过这个问题？','The proposed mechanism requires clarification.','拟揭示该现象背后的关键作用机制。','The underlying mechanism remains to be elucidated.','当时我也问过，后来这个问题成了我的毕设。']
  ];
  const englishStarts = [
    [/没(?:有)?(?:出现|看到|有)?(?:预期的)?条带|条带没出|跑不出.{0,4}(?:胶|条带)/, 'The expected band was not detected.'],
    [/细胞.{0,6}(?:死了|死光|全死)/, 'Cell death was observed.'],
    [/数据.{0,5}(?:不稳|不一致|波动|对不上)/, 'The measurements varied across observations.'],
    [/老板.{0,3}催|导师.{0,3}催/, 'The supervisor has requested a progress update.'],
    [/考砸|考崩|考试.{0,6}创飞|期末.{0,6}创飞/, 'The assessment proved challenging for the respondent.'],
    [/返工|重做|重新做/, 'The work requires revision.'],
    [/饿了|想吃|好饿/, 'The researcher expressed a desire to eat.'],
    [/不想做科研|不想搞科研/, 'The respondent reported reduced motivation to pursue research.'],
    [/想毕业/, 'The respondent expressed a desire to graduate.'],
    [/写不出来|写不下去/, 'The author reported difficulty drafting the text.'],
    [/没(?:有)?钱|没经费|经费.{0,5}(?:不够|不足|完了|用完)/, 'Funding is currently insufficient.'],
    [/累死|好累|太累|困死|好困|不想动|想睡觉|想休息/, 'The researcher reported a need for rest.'],
    [/复现不|无法复现|重复不出来/, 'The result could not be reproduced.'],
    [/没什么用|没用|没有意义/, 'The practical utility of this work remains unclear.'],
    [/进度.{0,5}(?:慢|落后)|没进展/, 'Progress has been limited.'],
    [/样本.{0,6}(?:不够|太少|不足)/, 'The sample size is limited.'],
    [/污染了|被污染|染菌|长菌了/, 'Contamination was observed.'],
    [/被拒|拒稿/, 'The manuscript was not accepted.'],
    [/来不及|赶不完|做不完|延期/, 'Completion within the planned timeframe appears unlikely.']
  ];
  const extras = [
    ['老师，我先把实话说了。','老师，我可以把这句写进周报吗？','我把原始记录带来了。','这次的周报可以不抄送家长吧？'],
    ['先同步一下本周进展。','这部分下周重点跟进。','这部分我先汇报到这里。','下周组会这页我争取换张图。'],
    ['这里存在一个需要澄清的问题。','这部分可能会单列一节讨论。','我想先限定一下讨论的边界。','如果讨论得足够久，应该能单独成章。'],
    ['我先把现状写进交接文档。','这个情况得记在交接单上。','我们先把已知和猜测分开。','等一下，为什么交接单的接收人还是我？'],
    ['你先别急。','你准备怎么解释？','我就问一个小问题。','讲清楚就行，五分钟，另外半小时留给我提问。'],
    ['关于这一点，','请在修订稿中回应。','有一个主要问题。','建议作者补充说明，最好不要再用“显然”二字。'],
    ['围绕这一关键问题，','相关工作将分阶段开展。','针对这一现实需求，','预期形成一套对申报书写作本身具有指导意义的方法。'],
    ['At present, ',' Further work is warranted.','In this context, ',' This issue merits further investigation.'],
    ['这题我熟。','听着真亲切。','你们组会居然还是这个流程。','你等等，我先把毕业证拿出来看一眼。']
  ];
  lab.role = (raw,role,dose=65,seed=0) => {
    const text=compact(raw);
    if(!text)return '';
    const n=percent(dose),id=lab.roles.indexOf(role),s=Math.abs(Math.floor(Number(seed)||0));
    if(id<0)return say(text);
    if(!n&&id!==7)return text;
    const row=rolesBySituation.find(r=>r[0].test(text));
    let base=row?.[id+1];
    const extra=extras[id];
    if(id===7){
      base=base||englishStarts.find(r=>r[0].test(text))?.[1];
      if(!base)return '本地英文词库还没有这句的对应表达。可以试试“我不知道为什么没长出来”或“实验又失败了”。';
      if(n<35)return base;
      const en=s%2?pick(s>>1,extra[0],extra[2])+base.charAt(0).toLowerCase()+base.slice(1):base;
      return en+(n>=80?pick(s,extra[1],extra[3]):'');
    }
    if(!base){
      const line=stem(text),quote='“'+line+'”';
      base=[
        '老师，'+line+'。这句能写进实验记录吗？',
        '这周主要卡在'+quote+'这件事上。我再想想怎么推进。',
        '目前可以确定的是'+quote+'。它与核心假设之间的关系还要再梳理一下。',
        quote+'，我记下了。先说说它对后面哪一步有影响。',
        '你说'+quote+'。先不看PPT，你自己怎么看？',
        '作者写道'+quote+'。请明确其适用范围，并提供相应依据。',
        '针对'+quote+'这一问题，拟系统梳理其成因并评估可行的解决方案。',
        '',quote+'？这话我上次听见的时候，你还是新生。'
      ][id];
    }
    const english=!zh(base);
    if(english)return base+(n>=85?pick(s,' Please address this point in the revision.',' The authors should clarify this issue.'):'');
    if(n<32)return base;
    let out=base;
    if(s%3===1)out=pick(Math.floor(s/3),extra[0],extra[2])+base.replace(/^老师[，,]/,id===0?'':'老师，');
    if(s%3===2)out+=extra[1];
    if(n>=90)out+=extra[3];
    return out;
  };

  const formula = {
    rigor: [
      ['这只是本次观察。','此处仅讨论已知情况。'],
      ['目前的证据尚不足以支持更广泛的推论。','这一判断的适用范围仅限于当前情境。'],
      ['在缺乏独立重复与外部验证的情况下，暂不建议把本人的遭遇推广至全人类。','本结论仅适用于此时此地的本人，任何跨时段、跨个体外推均需另行论证。']
    ],
    blame: [
      ['外部条件也可能有影响。','也得考虑环境因素。'],
      ['不排除现有资源配置与研究目标之间存在结构性错位。','此事或与任务设计、时间分配及其他不可控因素有关。'],
      ['为避免个人偏见，建议由当初说“这个很简单”的人牵头查明原因。','鉴于本研究未设置一个没有我的平行宇宙，暂时无法证明问题出在我身上。']
    ],
    fog: [
      ['也许还有别的解释。','这句话仍有讨论空间。'],
      ['具体到什么程度，需要等具体情况更具体以后再说。','对此，我们暂不排除在一定程度上保留判断的可能。'],
      ['在某些尚待界定的条件下，我们既无法完全确认上述判断，也不宜过早排除其反面。','明确这一问题的前提是先明确何谓明确，而这恰好是目前尚不明确的部分。']
    ],
    drama: [
      ['此事值得另开一页。','组会因此多了一张图。'],
      ['看来今天又得在致谢里加上咖啡的名字。','消息一出，课题组的周报集体切换到了被动语态。'],
      ['那一刻，整栋楼都沉默了。只有走廊尽头的离心机还在努力把我和我的理智分开。','这件事彻底改写了我的科研生涯。分界线就在刚才，文件名叫“最终版_真的不改了_17”。']
    ]
  };
  lab.brew=(raw,recipe={},dose=65,seed=0)=>{
    const text=compact(raw),n=percent(dose);
    if(!text||!n)return text;
    const sorted=Object.keys(formula).map(k=>[k,percent(recipe?.[k])]).filter(pair=>pair[1]>0).sort((a,b)=>b[1]-a[1]);
    if(!sorted.length)return text;
    const key=sorted[0][0], variant=Math.abs(Math.floor(Number(seed)||0));
    const tones={rigor:'冷幽默型',blame:'学术讽刺型',fog:'冷幽默型',drama:'发疯型'};
    const base=typeof lab.forward==='function'?lab.forward(text,tones[key],Math.min(55,n),variant):say(text);
    const ingredients=sorted.map(([name,weight],i)=>{
      const power=weight*(.55+.45*n/100);
      const words=formula[name][power>=68?2:power>=30?1:0];
      return pick(variant+i,...words);
    });
    return say(base)+ingredients.join('');
  };
})();

