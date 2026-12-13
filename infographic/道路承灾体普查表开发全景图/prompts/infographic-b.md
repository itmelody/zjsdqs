# 方案B：UI线框风（ui-wireframe）· dense-modules · 竖版长图 1728×3072

## 元信息
- 布局：dense-modules（7 大模块 SEC-1~SEC-7）
- 风格：ui-wireframe（灰阶界面线框 mock，红线标注规格）
- 宽高比：1728×3072 竖版长图
- 语言：中文
- 无参考图（纯文生图）

## 最终 Prompt

Create a professional vertical infographic: a UI wireframe specification poster for developers, grayscale interface mockup style with redline annotations.

## Image Specifications
- Type: Infographic (developer-facing requirement spec poster)
- Layout: dense-modules — 7 stacked module sections numbered SEC-1 to SEC-7, compact high-density, minimal whitespace
- Style: ui-wireframe — whitelist grey palette (light #E5E5E5, medium #9CA3AF, dark #374151, white background), wireframe boxes with placeholder lines, simple line icons, grid alignment, annotation callouts, blue #3B82F6 for interactive elements, red for emphasis/redline specs, X marks for image placeholders
- Aspect Ratio: 1728×3072 vertical long poster
- Language: Chinese (simplified)

## Structure and exact text content

**Top banner (dark grey wireframe header):** 「新增道路「承灾体普查表」开发需求全景图」＋「M01-1 · 优先级：高 · 交付：2026-12-17」

**SEC-1 入口与结构：** tab bar wireframe「基础信息｜道路资料卡｜承灾体普查表(新增·蓝高亮)｜检测整改记录」＋规格标注：「三列网格·标签左控件右；单位内嵌输入框右侧(浅灰块＋竖线)」「表单结构:一、道路设施信息／二、道路基本信息及安全信息／表尾:调查日期·调查人」

**SEC-2 第一部分·道路设施信息12字段：** dense spec table 字段/控件/规则:
「位置行政区划｜下拉·置灰｜来源:基础信息-归属地区」
「分段数量｜只读｜按分段列表自动生成,未分段=0」
「道路总长｜数字(公里)·置灰「高架数量｜无/有｜选有不展开输入框(红线圈注:与桥梁/隧道不同)」
「沿线立交数量｜无/有｜选有展开数量(处)」
「沿线交叉口数量｜无/有｜选有展开数量(处)」
「>8m高填方路基情况｜无/有｜选有展开(处)」
「>10m高挖方边坡情况｜无/有｜选有展开(处)」
「>6m高挡墙情况｜无/有｜选有展开(处)」
「沿线桥梁长度/数量｜无/有｜展开数量(处)＋合计长度(米)」
「沿线隧道长度/数量｜无/有｜展开数量(处)＋合计长度(米)」
「现阶段抗震设防烈度｜数字0~12(度内嵌)」

**SEC-3 第二部分·22字段：** grid of line-frame field cards:
「道路名称/编号｜置灰·资料卡」「是否分段｜否(左默认)/是｜是→分段列表」「道路起点/终点｜置灰(选否时展示)」「分段起点/终点｜文本＋至｜勾"以下无分段"→添加分段置灰」「工程投资｜万元内嵌」「是否为城市救灾生命线｜否(默认)」「道路等级｜下拉·置灰」「通车日期｜年份选择」「路幅形式｜下拉」「路面宽度｜一幅/三幅→总宽；两幅/四幅→左右双输入；未选→提示先选路幅形式」「最窄机动车道宽度｜3.75m/3.5m/3.25m＋机非混行/其他｜默认3.75＋机非混行」「机动车道数｜单向(默认)/双向＋车道数1~8」「最窄非机动车道宽度｜m内嵌」「最窄人行道宽度｜m内嵌」「红线宽度｜双数字＋至(m)」「设计速度｜km/h·置灰」「建设单位｜可填」「设计/管理/养护单位｜一行三栏·置灰」「设计阶段抗震设防烈度｜度内嵌」「区域地质简述｜多选19项」「最近一次大中修或改扩建｜无(默认)/大修/中修/改扩建→展开年份」「调查日期/调查人｜固定表尾」

**SEC-4 字段同源置灰(11项)：** wireframe diagram: 左「道路资料卡/基础信息」→(红色规格线,标注"置灰只读·实时同步·提交以录入点为准")→右「普查表」；清单:「位置行政区划←基础信息」「分段数量←自动」「道路总长←基础信息」「道路名称←基础信息」「编号←资料卡」「道路起点/终点←资料卡」「道路等级←基础信息」「设计速度←资料卡」「设计/管理/养护单位←资料卡」

**SEC-5 下拉选项全集：** drawn-open dropdown wireframes:「路幅形式:四幅路/三幅路/两幅路/一幅路/其他」「道路等级:快速路/主干路/次干路/支路/无」「大中修/改扩建:无/大修/中修/改扩建」「车道数:1~8」

**SEC-6 区域地质多选19项·4列网格：**「无｜滑坡地段路基｜崩塌地段路基｜岩堆地段路基｜泥石流地段路基｜岩溶地区路基｜软土地区路基｜膨胀土地区路基｜红黏土与高液限土地区路基｜盐渍土地区路基｜多年冻土地区路基｜风沙地区路基｜雪害地段路基｜涎流冰地段路基｜采空区路基｜滨海路基｜水库地段路基｜季节性冻土地区路基｜黄土地区路基」

**SEC-7 开发注意事项(红线标注板·7条):**
①「是否类统一:否左是右,默认否」②「否→分段数量置0;以下无分段→添加置灰+后端守卫」③「默认:3.75m＋机非混行/单向/无;编辑以记录为准」④「高架选有不展开(红线!)」⑤「提交以录入点覆盖写入」⑥「单位内嵌规范:灰块+竖线」⑦「调查人固定底部」

## Layout Guidelines
- 7 modules stacked, grey badge headers with coordinate labels (A-01 style markers, ruler ticks)
- Grid-based alignment, thin grey borders, compact info-dense
- Red redline arrows/measure marks for annotations

## Style Guidelines
- Grayscale wireframe: whites, greys, thin lines, placeholder X marks, blue only for interactive accents, red only for emphasis
- System sans-serif, small compact text, professional spec-sheet look
