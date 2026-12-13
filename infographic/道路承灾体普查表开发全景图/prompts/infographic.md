# 方案A：原型标注风（参考图直传）· dense-modules · 竖版长图 1728×3072

## 元信息
- 布局：dense-modules（高密度模块化，7 大模块，模块编号 SEC-1 ~ SEC-7）
- 风格：参考图直传——政务系统原型标注图（用户提供的《检查表单配置.png》同款手法）
- 宽高比：1728×3072 竖版长图（比例约 9:16）
- 语言：中文
- 参考文件：refs/01-ref-prototype-annotation.png（usage: direct）

## 最终 Prompt

Create a professional vertical infographic: a product-requirement annotation poster for developers, in the EXACT same visual language as the reference image (government-style UI prototypes annotated with bright yellow sticky-note rule blocks, orange arrows pointing from notes to controls, red dashed circle/box highlights around linked controls, and dropdown menus drawn open showing their option lists).

## Image Specifications
- Type: Infographic (developer-facing requirement annotation poster)
- Layout: dense-modules — 7 stacked module sections numbered SEC-1 to SEC-7, compact high-density spacing, every module packed with concrete fields and rules, minimal empty space
- Style: SAME as reference image — clean white/government-blue-grey system UI mockups (deep blue header bars, light grey table headers, blue primary buttons), annotation layer with lemon-yellow sticky notes (black text), orange curved arrows, red dashed circles, dropdown popovers drawn open with listed options
- Aspect Ratio: 1728×3072 vertical long poster
- Language: Chinese (simplified)

## Structure and exact text content

**Top banner (government blue gradient bar):** 大标题「新增道路「承灾体普查表」开发需求全景图」副标题「浙江省城市道桥隧安全监管系统 · 档案管理 M01-1 · 优先级：高 · 交付：2026-12-17」

**SEC-1 入口与结构：** a horizontal tab bar mockup with tabs 「基础信息」「道路资料卡」「承灾体普查表（新增，红色高亮）」「检测整改记录」; below it a yellow sticky note: 「表单结构：一、道路设施信息 ／ 二、道路基本信息及安全信息 ／ 表尾：调查日期·调查人」and 「三列网格布局，标签左、控件右；单位内嵌输入框右侧（浅灰底色块＋竖线）」，with orange arrows pointing at a small form-grid mockup showing 3 columns.

**SEC-2 第一部分·道路设施信息（12个字段）：** a compact table-style module with three columns 字段／控件／规则, rows (keep text small and dense):
「位置行政区划｜下拉·置灰｜来源：基础信息-归属地区」
「分段数量｜只读数字｜按分段列表自动生成，未分段=0」
「道路总长｜数字(公里内嵌)｜置灰，来源基础信息」
「高架数量｜无/有单选｜选"有"不展开输入框」(红色虚线圈选"不展开")
「沿线立交数量｜无/有单选｜选"有"展开数量(处)」
「沿线交叉口数量｜无/有单选｜选"有"展开数量(处)」
「>8m高填方路基情况｜无/有单选｜选"有"展开数量(处)」
「>10m高挖方边坡情况｜无/有单选｜选"有"展开数量(处)」
「>6m高挡墙情况｜无/有单选｜选"有"展开数量(处)」
「沿线桥梁长度/数量｜无/有单选｜展开:数量(处)＋合计长度(米)」
「沿线隧道长度/数量｜无/有单选｜展开:数量(处)＋合计长度(米)」
「现阶段抗震设防烈度｜数字(0~12度内嵌)｜普查填报」

**SEC-3 第二部分·基本信息及安全信息（22个字段）：** dense grid of field cards, each card = field name + control + tiny rule tag:
「道路名称/编号｜文本×2同行｜置灰·资料卡填写」「是否分段｜否左(默认)/是右｜是→展开分段列表」「道路起点/终点｜文本×2｜置灰（选"否"时展示）」「分段起点/终点｜文本＋"至"｜可增删段；勾选"以下无分段"→添加分段按钮置灰」「工程投资｜数字(万元内嵌)」「是否为城市救灾生命线｜否(默认)/是」「道路等级｜下拉·置灰｜基本信息里填写」「通车日期｜年份选择器("年"内嵌)」「路幅形式｜下拉｜选"其他"→展开输入框」「路面宽度｜按路幅联动｜一幅/三幅→总宽单输入；两幅/四幅→左右双输入；未选→提示"请先选择路幅形式"」「最窄机动车道宽度｜两组单选｜3.75m/3.5m/3.25m＋机非混行/其他；默认3.75m＋机非混行」「机动车道数｜单向/双向(默认单向)＋车道数下拉1~8」「最窄非机动车道宽度｜数字(m内嵌)」「最窄人行道宽度｜数字(m内嵌)」「红线宽度｜双数字＋"至"(m)」「设计速度｜数字(km/h)·置灰」「建设单位｜文本·可填」「设计/管理/养护单位｜一行三栏·置灰」「设计阶段抗震设防烈度｜数字("度"内嵌)」「区域地质构造及不良地质简述｜多选19项」「最近一次大中修或改扩建时间｜无(默认)/大修/中修/改扩建｜选后三项→展开年份选择器」「调查日期/调查人｜日期＋文本｜固定表单底部」

**SEC-4 字段同源置灰规则（11项）：** left side a small mockup of 来源页签「道路资料卡/基础信息」, right side the survey form, thick orange arrows flowing from left to right passing a grey lock badge 「置灰只读·实时同步·提交以录入点为准」; list:「位置行政区划←基础信息-归属地区」「分段数量←系统自动」「道路总长←基础信息」「道路名称←基础信息」「编号←资料卡」「道路起点/终点←资料卡」「道路等级←基础信息」「设计速度←资料卡」「设计/管理/养护单位←资料卡」with tip bubble 「只读位置统一提示"资料卡内填写"／"基础信息内填写"」

**SEC-5 下拉选项全集：** three dropdown popovers drawn open (same as reference image): 路幅形式 popover listing 「四幅路／三幅路／两幅路／一幅路／其他」; 道路等级 popover listing 「快速路／主干路／次干路／支路／无」; 最近一次大中修 popover listing 「无／大修／中修／改扩建」; plus a small 「车道数：1~8」stepper and 最窄机动车道宽度 radio groups 「标准组:3.75m 3.5m 3.25m｜特殊组:机非混行 其他」

**SEC-6 区域地质多选（19项·4列网格）：** a checkbox grid module, 19 checkboxes in 4 columns:「无」「滑坡地段路基」「崩塌地段路基」「岩堆地段路基」「泥石流地段路基」「岩溶地区路基」「软土地区路基」「膨胀土地区路基」「红黏土与高液限土地区路基」「盐渍土地区路基」「多年冻土地区路基」「风沙地区路基」「雪害地段路基」「涎流冰地段路基」「采空区路基」「滨海路基」「水库地段路基」「季节性冻土地区路基」「黄土地区路基」annotation:「常量 geologicalOptions · 多选」

**SEC-7 开发注意事项（黄色便签墙，7条）:** yellow sticky notes each with black text:
①「"是否"类字段统一:否在左、是在右,默认均为"否"」
②「是否分段=否→分段数量自动置0；勾"以下无分段"→添加分段置灰,后端同步守卫」
③「默认值:3.75m＋机非混行/单向行驶/大中修=无；编辑时以记录值为准」
④「高架数量选"有"不展开输入框(与桥梁/隧道不同!)」用红色虚线圈出
⑤「提交时同源字段以录入点数据覆盖写入」
⑥「单位内嵌:浅灰底块＋竖线,在输入框右侧,不写在标签上」
⑦「调查人信息区固定表单底部」

## Layout Guidelines
- 7 modules stacked vertically, each with a blue badge header「SEC-1 入口与结构」etc.
- Dense but organized; small text acceptable; info-dense like the reference
- Orange arrows connect sticky notes to related controls; red dashed circles mark special rules
- UI mockups in government blue/grey/white theme identical to the reference image

## Style Guidelines
- Same annotation language as reference: yellow sticky notes, orange arrows, red dashed highlights, open dropdown popovers
- Blue #1677ff primary for UI elements; body text dark grey; crisp, professional, developer-friendly
- No decorative clutter; all space carries information
