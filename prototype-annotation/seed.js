/* =========================================================================
   原型标注系统 · 预置演示数据
   基于：浙江省城市道桥隧安全运行管理系统 · 安全评估模块
   覆盖：角色权限说明表中的全部角色与模块（机构人员管理 / 安全评估项配置 /
        安全评估任务管理 / 安全评估结果管理 / 各角色端）
   ========================================================================= */
(function () {
  'use strict';

  const D17 = '2026-12-17';
  const D16 = '2026-12-16';
  let seq = 0;
  const nid = (p) => (p || 'n') + '_' + (++seq);

  /* ---------------- 排版估算（种子初始排布用） ---------------- */
  function charW(c) { return /[\x00-\xff]/.test(c) ? 8.2 : 15.5; }
  function estNoteH(tag, text, w) {
    const innerW = (w || 560) - 30, lineH = 25.1;
    const tagW = tag ? tag.length * 12.5 + 23 : 0;
    let lines = 1, cur = 0;
    const str = text || '';
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === '\n') { lines++; cur = 0; continue; }
      const w = charW(c);
      const limit = lines === 1 ? innerW - tagW : innerW;
      if (cur + w > limit) { lines++; cur = 0; }
      cur += w;
    }
    return Math.round(25 + lines * lineH);
  }
  function estCardH(text) {
    const innerW = 1152, lineH = 23.2;
    let lines = 1, cur = 0;
    const str = text || '';
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === '\n') { lines++; cur = 0; continue; }
      const w = /[\x00-\xff]/.test(c) ? 7.8 : 14.5;
      if (cur + w > innerW) { lines++; cur = 0; }
      cur += w;
    }
    return Math.round(24 + 26 + 8 + lines * lineH);
  }

  /* ---------------- 页面构建 ---------------- */
  function buildPage(id, meta) {
    const els = [];
    let z = 0;
    const push = (o) => { o.id = id + '_e' + (++z); els.push(o); return o; };

    /* 横幅头 */
    push({
      type: 'banner', x: 0, y: 0, w: 2850, h: 92,
      title: meta.bannerTitle || (meta.page + ' · 开发需求全景图'),
      meta: meta.role + ' ｜ ' + meta.module + ' ｜ 优先级 ' + meta.priority + ' ｜ ' + meta.status + ' ' + meta.date
    });

    let boardH = 0;
    let note1Y = 0, card1Y = 0;

    /* 中列：系统页面截图占位 */
    if (meta.image !== false) {
      push({
        type: 'image', x: 596, y: 128, w: 1044, h: 640,
        assetId: null, src: null
      });
      boardH = 128 + 640 + 40;
    }

    /* 左列：规则便签 */
    let ly = 140;
    function addNote(tag, color, text) {
      if (!text) return;
      const h = estNoteH(tag, text);
      push({ type: 'note', x: 12, y: ly, w: 560, h, tag: tag, tagColor: color, text: text });
      if (!note1Y) note1Y = ly + h / 2;
      ly += h + 14;
    }
    if (meta.perms) {
      const p = meta.perms;
      if (p.length === 1 && p[0] === '无操作权限') {
        addNote('权限', 'warn', '该角色在本模块无任何操作权限（菜单不展示、接口无授权）。');
      } else {
        addNote('权限', 'blue', '可操作：' + p.join('、') + '。');
      }
    }
    if (meta.rules && meta.rules.length) {
      addNote('规则', 'orange', meta.rules.map((r, i) => (i + 1) + '. ' + r).join('\n'));
    }
    if (meta.note) addNote('备注', 'green', meta.note);

    /* 右列：联动卡 */
    let ry = 140;
    function addCard(no, title, text) {
      if (!text) return;
      const h = estCardH(text);
      push({ type: 'linkcard', x: 1660, y: ry, w: 1180, h, no: no, title: title, text: text });
      if (!card1Y) card1Y = ry + h / 2;
      ry += h + 14;
    }
    if (meta.entry) addCard('①', '角色与入口', meta.entry);
    if (meta.accept) addCard('②', '验收口径', meta.accept);

    /* 橙箭头示例：便签 → 截图、截图 ← 联动卡 */
    if (meta.image !== false) {
      if (note1Y) push({ type: 'arrow', x1: 572, y1: Math.round(note1Y), x2: 596, y2: Math.min(note1Y + 40, 700) });
      if (card1Y) push({ type: 'arrow', x1: 1660, y1: Math.round(card1Y), x2: 1640, y2: Math.min(card1Y + 30, 720) });
    }

    boardH = Math.max(boardH, ly + 30, ry + 30);
    const page = {
      id: id,
      title: meta.page,
      date: meta.date,
      priority: meta.priority,
      status: meta.status,
      remark: meta.remark || '',
      board: { w: 2850, h: Math.round(boardH), bg: '#ffffff' },
      elements: els
    };
    return page;
  }

  /* ---------------- 角色权限总览页（自定义版式） ---------------- */
  function buildRoleOverview(id) {
    const els = [];
    let z = 0;
    const push = (o) => { o.id = id + '_e' + (++z); els.push(o); return o; };

    push({ type: 'banner', x: 0, y: 0, w: 2850, h: 92, title: '安全评估模块 · 角色权限总览 · 开发需求全景图', meta: '角色权限说明表（9 类角色） ｜ 优先级 高 ｜ 交付 2026-12-17' });

    const colW = 1390, gap = 36;
    const x1 = 12, x2 = x1 + colW + gap;
    let y1 = 130, y2 = 130;

    function note(col, tag, color, text) {
      const y = col === 1 ? y1 : y2;
      const h = estNoteH(tag, text, colW);
      push({ type: 'note', x: col === 1 ? x1 : x2, y: y, w: colW, tag: tag, tagColor: color, text: text });
      if (col === 1) y1 += h + 14; else y2 += h + 14;
    }

    note(1, '政府端 · jst001', 'blue',
      '机构人员管理：安全评估单位、安全评估单位从业人员（新增 / 查看 / 编辑 / 重置密码 / 删除）。\n' +
      '安全评估配置管理：独占操作权限（仅 jst001 账号可见可用）。\n' +
      '安全评估任务：新增 / 详情 / 查看安评报告附件 / 作废。\n' +
      '安全评估记录管理：详情 / 查看安评报告附件 / 导出。\n' +
      '安全评估隐患管理：详情 / 导出 / 确认隐患 / 整改转发。\n' +
      '安全评估统计：查看 / 导出。');
    note(1, '政府端 · 一般账号', 'green',
      '权限与 jst001 一致，唯一差异：不展示「安全评估配置管理」菜单，无任何配置操作入口。\n' +
      '适用于各级管理单位的一般业务账号。');
    note(1, '安评机构侧 · 机构 / 项目负责人', 'blue',
      '安全评估单位（安评机构）：仅管理本单位从业人员（新增 / 查看 / 编辑 / 重置密码 / 删除）；安全评估管理：详情 / 查看安评报告附件；安全评估隐患管理：仅详情。\n' +
      '项目负责人：权限与安评机构完全一致——人员管理 + 查看安评记录与安评隐患。');
    note(1, '安评机构侧 · 三级签署', 'orange',
      '报告编制人：安全评估管理（认领 / 编制 / 详情 / 查看安评报告附件）；隐患管理（审核整改结果 / 详情）。\n' +
      '报告校对人：安全评估管理（校对 / 详情 / 查看安评报告附件）；隐患管理（详情）。\n' +
      '报告审核人：安全评估管理（审核 / 详情 / 查看安评报告附件）；隐患管理（详情）。');

    note(2, '养护单位', 'blue',
      '安全评估记录管理：详情 / 查看安评报告附件。\n' +
      '安全评估隐患管理：确认隐患 / 隐患转发 / 整改填报（详情）。\n' +
      '整改填报须先确认整改时限；已转发隐患不可再次转发或填报，仅保留详情。');
    note(2, '现场检查人', 'warn',
      '全部模块无任何操作权限。\n' +
      '单独授权，不能登录系统——不产生待办、不展示菜单。');
    note(2, '通用约束', 'green',
      '1. 菜单可见性即权限：无权限模块不渲染菜单入口。\n' +
      '2. 列表默认只读、编辑统一收口到详情或弹窗。\n' +
      '3. 所有角色数据范围受所属机构 / 设施范围约束。');
    note(2, '说明', 'orange',
      '本总览页与各角色端页面配合使用：\n' +
      '左侧目录按「日期 → 角色端 → 模块」组织，逐个页面标注操作入口与验收口径；\n' +
      '上传系统真实截图后，将蓝框拖到对应字段、箭头连到便签即可导出标注图。');

    const boardH = Math.max(y1, y2) + 30;
    return {
      id, title: '角色权限总览', date: D17, priority: '高', status: '交付',
      remark: '角色权限说明表 9 类角色总览',
      board: { w: 2850, h: Math.round(boardH), bg: '#ffffff' }, elements: els
    };
  }

  /* ---------------- 报告三级签署流程页（自定义版式） ---------------- */
  function buildSignFlow(id) {
    const els = [];
    let z = 0;
    const push = (o) => { o.id = id + '_e' + (++z); els.push(o); return o; };

    push({ type: 'banner', x: 0, y: 0, w: 2850, h: 92, title: '报告三级签署流程 · 开发需求全景图', meta: '安全评估结果管理 ｜ 编制人 → 校对人 → 审核人 ｜ 交付 2026-12-17' });

    const w = 900, gap = 60, y = 170, h = 104;
    push({ type: 'note', x: 12, y: y, w: w, h: h, tag: '① 编制', tagColor: 'blue',
      text: '报告编制人认领任务后进入编制，按评估单元逐项填报。\n提交后流转至校对人；校对人驳回则退回编制人修订，重新提交。' });
    push({ type: 'note', x: 12 + w + gap, y: y, w: w, h: h, tag: '② 校对', tagColor: 'orange',
      text: '报告校对人核对内容完整性与数据一致性。\n通过后流转至审核人；驳回退回编制人（须填写驳回意见），全程留痕。' });
    push({ type: 'note', x: 12 + (w + gap) * 2, y: y, w: w, h: h, tag: '③ 审核', tagColor: 'green',
      text: '报告审核人审核结论与签署材料。\n通过后报告生效、通知委托单位，并触发隐患自动归集；驳回退回编制人。' });

    push({ type: 'arrow', x1: 12 + w + 4, y1: y + 52, x2: 12 + w + gap - 4, y2: y + 52 });
    push({ type: 'arrow', x1: 12 + (w + gap) + w + 4, y1: y + 52, x2: 12 + (w + gap) * 2 - 4, y2: y + 52 });

    push({ type: 'linkcard', x: 12, y: y + h + 40, w: 2800, no: '规', title: '签署规则与回退口径',
      text: '三级签署顺序固定：编制 → 校对 → 审核，任一环节驳回均退回编制人修订；每轮签署记录签署人、时间与意见。\n' +
            '审核通过后：报告状态置为「已生效」，同时将任务全部隐患自动归集至「安全评估隐患管理」模块。' });

    return {
      id, title: '报告三级签署流程', date: D17, priority: '高', status: '交付',
      remark: '编制→校对→审核，驳回退回编制人',
      board: { w: 2850, h: 480, bg: '#ffffff' }, elements: els
    };
  }

  /* ---------------- 页面定义（角色权限说明表全量） ---------------- */
  const PAGES = [
    /* ===== 政府端（jst001） ===== */
    {
      key: 'govunit', role: '政府端（jst001）', module: '机构人员管理', page: '安全评估单位',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '查看', '编辑', '重置密码', '删除'],
      rules: [
        '列表默认只读、每页 10 条、按更新时间倒序；',
        '新增 / 编辑走弹窗，表单必填校验，机构名称重复校验；',
        '重置密码、删除需二次确认，删除后关联账号不可登录。'
      ],
      note: '仅 jst001 超管可维护全部安全评估单位；单位与从业人员为两级归属关系。',
      entry: '登录政府端 → 机构人员管理 → 安全评估单位',
      accept: '列表筛选、新增、编辑、重置密码、删除全链路可用；单位删除后其下从业人员一并失效。'
    },
    {
      key: 'govworker', role: '政府端（jst001）', module: '机构人员管理', page: '安全评估单位从业人员',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '查看', '编辑', '重置密码', '删除'],
      rules: [
        '从业人员按所属单位分组展示，同单位字段纵向合并单元格；',
        '新增时指定角色类型：项目负责人 / 报告编制人 / 报告校对人 / 报告审核人 / 现场检查人；',
        '重置密码、删除需二次确认。'
      ],
      note: '从业人员是安评机构侧登录账号的来源池；现场检查人单独授权、不能登录系统。',
      entry: '登录政府端 → 机构人员管理 → 安全评估单位从业人员',
      accept: '按单位分组正确；角色类型按要求下发；重置密码后新密码可登录。'
    },
    {
      key: 'govconfig', role: '政府端（jst001）', module: '安全评估项配置', page: '安全评估配置管理',
      priority: '高', status: '交付', date: D17,
      perms: ['全部操作权限'],
      rules: [
        '仅 jst001 账号可见并可操作，政府端一般账号不展示入口；',
        '配置项含评估对象、评估单元、检查表模板与隐患等级判定口径；',
        '配置变更留痕，仅影响新建任务，已开工任务按原配置执行。'
      ],
      note: '该模块是 jst001 的独占能力，权限表备注明确「仅有 jst001 账号来操作」。',
      entry: '登录 jst001 → 安全评估项配置 → 安全评估配置管理',
      accept: '一般账号登录后菜单不可见；配置变更生成留痕记录。'
    },
    {
      key: 'govtask', role: '政府端（jst001）', module: '安全评估任务管理', page: '安全评估任务',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '详情', '查看安评报告附件', '作废'],
      rules: [
        '任务按「委托单位 + 设施范围 + 评估年度」发起，新增后进入待认领；',
        '详情展示任务进度与编制 → 校对 → 审核三级签署时间线；',
        '作废须填写原因，作废后安评机构侧同步不可见。'
      ],
      note: '任务「审核通过」后，全部隐患（检查项为「是」的项 + 检查范围外隐患）自动归集至安全评估隐患管理。',
      entry: '登录政府端 → 安全评估任务管理 → 安全评估任务',
      accept: '新增-认领-编制-签署-生效全流程可走通；作废任务在四端列表均不可见。'
    },
    {
      key: 'govrec', role: '政府端（jst001）', module: '安全评估结果管理', page: '安全评估记录管理',
      priority: '高', status: '交付', date: D17,
      perms: ['详情', '查看安评报告附件', '导出'],
      rules: [
        '列表支持按任务名称、委托单位、安评机构、评估结论、时间筛选；',
        '详情完整展示报告正文与全部附件，附件在线预览；',
        '导出为报告文件包（PDF + 附件 + 签署记录）。'
      ],
      note: '政府端侧边栏菜单名为「安全评估记录管理」，与各角色端「安全评估管理」为同一业务模块。',
      entry: '登录政府端 → 安全评估结果管理 → 安全评估记录管理',
      accept: '详情数据完整（基础信息、材料信息、编制信息、检查表隐患项、附图）；导出文件包内容齐全。'
    },
    {
      key: 'govhaz', role: '政府端（jst001）', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '高', status: '交付', date: D17,
      perms: ['详情', '导出', '确认隐患', '整改转发'],
      rules: [
        '归集口径：任务「审核通过」后，检查项为「是」的隐患与范围外隐患自动归集；',
        '「待我整改」列表提供整改填报入口，操作列只保留整改填报按钮；',
        '支持确认隐患、将整改任务转发至设施主体对应管理单位责任人。'
      ],
      note: '隐患状态分「待确认整改时限 / 待整改 / 已整改待审核」；待确认整改时限须先确认时限才可填报。',
      entry: '登录政府端 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '筛选「待确认整改时限」「待我整改」计数联动正确；转发后养护端仅保留详情。'
    },
    {
      key: 'govstat', role: '政府端（jst001）', module: '安全评估结果管理', page: '安全评估统计',
      priority: '中', status: '交付', date: D17,
      perms: ['查看', '导出'],
      rules: [
        '按地区、设施类型、评估结论、隐患等级、时间多维统计；',
        '图表与明细联动，点击图表下钻到对应任务 / 隐患列表；',
        '导出 Excel 报表。'
      ],
      note: '统计口径与任务管理、隐患管理实时联动。',
      entry: '登录政府端 → 安全评估结果管理 → 安全评估统计',
      accept: '各维度筛选统计数与明细列表一致；导出报表字段完整。'
    },

    /* ===== 政府端（一般账号） ===== */
    {
      key: 'gov2unit', role: '政府端（一般账号）', module: '机构人员管理', page: '安全评估单位',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '查看', '编辑', '重置密码', '删除'],
      rules: [
        '列表默认只读、每页 10 条、按更新时间倒序；',
        '新增 / 编辑走弹窗，表单必填校验，机构名称重复校验；',
        '重置密码、删除需二次确认。'
      ],
      note: '与 jst001 权限一致，仅不展示「安全评估配置管理」菜单。',
      entry: '登录政府端（一般账号）→ 机构人员管理 → 安全评估单位',
      accept: '单位维护全链路可用；安全评估项配置菜单不可见。'
    },
    {
      key: 'gov2worker', role: '政府端（一般账号）', module: '机构人员管理', page: '安全评估单位从业人员',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '查看', '编辑', '重置密码', '删除'],
      rules: [
        '从业人员按所属单位分组展示，同单位字段纵向合并单元格；',
        '新增时指定角色类型；',
        '重置密码、删除需二次确认。'
      ],
      note: '与 jst001 权限一致。',
      entry: '登录政府端（一般账号）→ 机构人员管理 → 安全评估单位从业人员',
      accept: '分组展示正确；人员维护全链路可用。'
    },
    {
      key: 'gov2task', role: '政府端（一般账号）', module: '安全评估任务管理', page: '安全评估任务',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '详情', '查看安评报告附件', '作废'],
      rules: [
        '任务按「委托单位 + 设施范围 + 评估年度」发起；',
        '详情展示任务进度与三级签署时间线；',
        '作废须填写原因。'
      ],
      note: '与 jst001 权限一致。',
      entry: '登录政府端（一般账号）→ 安全评估任务管理 → 安全评估任务',
      accept: '任务全流程可走通。'
    },
    {
      key: 'gov2rec', role: '政府端（一般账号）', module: '安全评估结果管理', page: '安全评估记录管理',
      priority: '高', status: '交付', date: D17,
      perms: ['详情', '查看安评报告附件', '导出'],
      rules: [
        '列表按任务、机构、结论、时间筛选；',
        '详情完整展示报告与附件；',
        '导出报告文件包。'
      ],
      note: '与 jst001 权限一致。',
      entry: '登录政府端（一般账号）→ 安全评估结果管理 → 安全评估记录管理',
      accept: '详情数据完整；导出可用。'
    },
    {
      key: 'gov2haz', role: '政府端（一般账号）', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '高', status: '交付', date: D17,
      perms: ['详情', '导出', '确认隐患', '整改转发'],
      rules: [
        '隐患来自任务审核通过后的自动归集；',
        '支持确认隐患与整改转发；',
        '「待我整改」操作列只保留整改填报按钮。'
      ],
      note: '与 jst001 权限一致。',
      entry: '登录政府端（一般账号）→ 安全评估结果管理 → 安全评估隐患管理',
      accept: '筛选与操作与 jst001 表现一致。'
    },
    {
      key: 'gov2stat', role: '政府端（一般账号）', module: '安全评估结果管理', page: '安全评估统计',
      priority: '中', status: '交付', date: D17,
      perms: ['查看', '导出'],
      rules: ['多维统计与下钻；', '导出 Excel 报表。'],
      note: '与 jst001 权限一致。',
      entry: '登录政府端（一般账号）→ 安全评估结果管理 → 安全评估统计',
      accept: '统计与明细一致；导出可用。'
    },

    /* ===== 安评机构端 ===== */
    {
      key: 'orgworker', role: '安评机构（安全评估单位）', module: '机构人员管理', page: '安全评估单位从业人员',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '查看', '编辑', '重置密码', '删除'],
      rules: [
        '安评机构仅可管理本机构的从业人员；',
        '新增人员默认继承本机构，不可跨机构调动；',
        '重置密码、删除需二次确认。'
      ],
      note: '安评机构只能进行人员管理和查看安评记录、安评隐患。',
      entry: '安评机构账号登录 → 机构人员管理 → 安全评估单位从业人员',
      accept: '仅能看到本机构人员；单位管理、配置管理、任务管理菜单均不可见。'
    },
    {
      key: 'orgmgr', role: '安评机构（安全评估单位）', module: '安全评估结果管理', page: '安全评估管理',
      priority: '高', status: '交付', date: D17,
      perms: ['详情', '查看安评报告附件'],
      rules: [
        '仅展示本机构承接的任务，按状态分组（编制中 / 校对中 / 审核中 / 已完成）；',
        '详情含评估报告与三级签署记录，附件在线预览；',
        '不提供新增、作废、导出入口。'
      ],
      note: '安评机构侧只读；报告的编制、校对、审核由机构内对应角色完成。',
      entry: '安评机构账号登录 → 安全评估结果管理 → 安全评估管理',
      accept: '列表仅本机构数据；详情与附件可查看。'
    },
    {
      key: 'orghaz', role: '安评机构（安全评估单位）', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '中', status: '交付', date: D17,
      perms: ['详情'],
      rules: [
        '隐患数据来自本机构承接任务的归集结果；',
        '仅可查看详情，整改填报由养护单位完成、报告编制人审核；',
        '支持按设施类型、隐患等级、整改状态筛选。'
      ],
      note: '安评机构侧隐患管理为纯查看视角。',
      entry: '安评机构账号登录 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '列表四端口径一致；详情完整；无任何操作按钮。'
    },

    /* ===== 项目负责人端 ===== */
    {
      key: 'leadworker', role: '项目负责人', module: '机构人员管理', page: '安全评估单位从业人员',
      priority: '高', status: '交付', date: D17,
      perms: ['新增', '查看', '编辑', '重置密码', '删除'],
      rules: [
        '项目负责人可管理本机构从业人员；',
        '新增人员默认继承本机构；',
        '重置密码、删除需二次确认。'
      ],
      note: '项目负责人权限与安评机构一致：人员管理 + 查看安评记录与安评隐患。',
      entry: '项目负责人账号登录 → 机构人员管理 → 安全评估单位从业人员',
      accept: '人员维护全链路可用。'
    },
    {
      key: 'leadmgr', role: '项目负责人', module: '安全评估结果管理', page: '安全评估管理',
      priority: '高', status: '交付', date: D17,
      perms: ['详情', '查看安评报告附件'],
      rules: [
        '仅展示本机构承接任务；',
        '详情含报告与签署记录、附件在线预览；',
        '不提供编制 / 校对 / 审核操作。'
      ],
      note: '项目负责人仅查看，不参与签署。',
      entry: '项目负责人账号登录 → 安全评估结果管理 → 安全评估管理',
      accept: '详情完整；无签署入口。'
    },
    {
      key: 'leadhaz', role: '项目负责人', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '中', status: '交付', date: D17,
      perms: ['详情'],
      rules: ['仅查看本机构任务归集的隐患详情。'],
      note: '与安评机构一致，纯查看。',
      entry: '项目负责人账号登录 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '详情完整；无操作按钮。'
    },

    /* ===== 报告编制人端 ===== */
    {
      key: 'compmgr', role: '报告编制人', module: '安全评估结果管理', page: '安全评估管理',
      priority: '高', status: '交付', date: D17,
      perms: ['认领', '编制', '详情', '查看安评报告附件'],
      rules: [
        '任务列表可认领，认领后状态变为「编制中」并留在列表页；',
        '一键填报按评估单元逐项填报，重要风险源识别已标注项按钮文字置红；',
        '提交后进入校对人环节；校对人驳回退回编制人修订后重新提交。'
      ],
      note: '报告编制人是最先接触任务的角色；认领按钮在操作列就地变为编制按钮。',
      entry: '报告编制人账号登录 → 安全评估结果管理 → 安全评估管理',
      accept: '认领后刷新列表、按钮变编制；编制提交后时间线出现「编制」节点。'
    },
    {
      key: 'comphaz', role: '报告编制人', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '高', status: '交付', date: D17,
      perms: ['审核（整改结果）', '详情'],
      rules: [
        '养护单位整改上报后，由报告编制人审核整改结果；',
        '审核驳回须填写原因，养护单位重新填报后再次提交；',
        '审核通过后隐患闭环，两轮填报记录均保留可追溯。'
      ],
      note: '流程线拆分为：上报 → 整改① → 审核 → 整改②（驳回后重新填报）。',
      entry: '报告编制人账号登录 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '驳回后可看到重新填报内容；审核通过状态流转「已整改」。'
    },

    /* ===== 报告校对人端 ===== */
    {
      key: 'revmgr', role: '报告校对人', module: '安全评估结果管理', page: '安全评估管理',
      priority: '高', status: '交付', date: D17,
      perms: ['校对', '详情', '查看安评报告附件'],
      rules: [
        '校对报告内容完整性与数据一致性，通过后流转至审核人；',
        '驳回退回编制人，须填写驳回意见；',
        '校对环节留痕：记录校对人、时间与意见。'
      ],
      note: '提交至校对的报告在「待校对」列表中展示。',
      entry: '报告校对人账号登录 → 安全评估结果管理 → 安全评估管理',
      accept: '校对通过流转审核人；驳回退回编制人并有留痕。'
    },
    {
      key: 'revhaz', role: '报告校对人', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '中', status: '交付', date: D17,
      perms: ['详情'],
      rules: ['仅查看隐患详情。'],
      note: '校对人关注报告，不参与隐患审核。',
      entry: '报告校对人账号登录 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '详情完整；无操作按钮。'
    },

    /* ===== 报告审核人端 ===== */
    {
      key: 'audmgr', role: '报告审核人', module: '安全评估结果管理', page: '安全评估管理',
      priority: '高', status: '交付', date: D17,
      perms: ['审核', '详情', '查看安评报告附件'],
      rules: [
        '审核报告结论与签署材料，通过后报告生效并通知委托单位；',
        '驳回退回编制人；',
        '审核通过后触发隐患自动归集。'
      ],
      note: '审核人是三级签署最后一环。',
      entry: '报告审核人账号登录 → 安全评估结果管理 → 安全评估管理',
      accept: '审核通过后报告状态「已生效」，隐患归集完成。'
    },
    {
      key: 'audhaz', role: '报告审核人', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '中', status: '交付', date: D17,
      perms: ['详情'],
      rules: ['仅查看隐患详情。'],
      note: '审核人关注报告，不参与隐患审核。',
      entry: '报告审核人账号登录 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '详情完整；无操作按钮。'
    },

    /* ===== 养护单位端 ===== */
    {
      key: 'mntrec', role: '养护单位', module: '安全评估结果管理', page: '安全评估记录管理',
      priority: '高', status: '交付', date: D17,
      perms: ['详情', '查看安评报告附件'],
      rules: [
        '养护单位仅查看本设施相关的安评记录与报告附件；',
        '按设施类型、年度、评估结论筛选；',
        '报告附件在线预览。'
      ],
      note: '养护单位是后续「安全评估结果管理」模块的使用主体。',
      entry: '养护单位账号登录 → 安全评估结果管理 → 安全评估记录管理',
      accept: '仅本设施数据可见；附件可预览。'
    },
    {
      key: 'mnthaz', role: '养护单位', module: '安全评估结果管理', page: '安全评估隐患管理',
      priority: '高', status: '交付', date: D17,
      perms: ['确认隐患', '隐患转发', '整改填报（详情）'],
      rules: [
        '确认隐患后设置整改时限，才可进行整改填报；',
        '整改填报含整改情况与整改照片，上报后由报告编制人审核；',
        '可将隐患转发至设施主体对应管理单位责任人；已转发隐患仅保留详情。'
      ],
      note: '审核驳回重新填报时回显上一次整改内容；时间逻辑为上报 → 整改 → 审核。',
      entry: '养护单位账号登录 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '待确认整改时限不可填报；已转发隐患操作列只有详情。'
    },

    /* ===== 现场检查人（无权限角色，单独说明） ===== */
    {
      key: 'inspector', role: '现场检查人', module: '全部模块', page: '现场检查人（不登录系统）',
      priority: '高', status: '交付', date: D17, image: false,
      perms: ['无操作权限'],
      rules: [
        '不产生待办、不展示任何菜单入口；',
        '单独授权，不能登录系统。',
        '由安评机构在从业人员中指定，仅作为现场检查任务中的人员标识。'
      ],
      note: '该角色出现在「安全评估单位从业人员」的角色类型选项中，但无任何系统权限。',
      entry: '无系统入口：不能登录系统，不展示菜单。',
      accept: '用该角色账号登录被拒绝；其他角色不受影响。'
    }
  ];

  /* ---------------- 组装 ---------------- */
  function pageNode(key) { return { id: nid('tn'), type: 'page', pageId: 'pg_' + key }; }
  function folder(name, children, open) {
    return { id: nid('tn'), type: 'folder', name: name, open: open !== false, children: children || [] };
  }
  function findPage(key) { return PAGES.find(function (p) { return p.key === key; }); }

  window.PANNO_SEED = function () {
    const pages = {};
    PAGES.forEach(function (meta) {
      const id = 'pg_' + meta.key;
      pages[id] = buildPage(id, meta);
    });
    pages['pg_roles'] = buildRoleOverview('pg_roles');
    pages['pg_flow'] = buildSignFlow('pg_flow');

    const pick = function (keys) { return keys.map(pageNode); };

    const tree = [
      folder(D17 + ' 安全评估模块需求', [
        folder('政府端（jst001）', [
          folder('机构人员管理', pick(['govunit', 'govworker'])),
          folder('安全评估项配置', pick(['govconfig'])),
          folder('安全评估任务管理', pick(['govtask'])),
          folder('安全评估结果管理', pick(['govrec', 'govhaz', 'govstat']))
        ]),
        folder('政府端（一般账号）', [
          folder('机构人员管理', pick(['gov2unit', 'gov2worker'])),
          folder('安全评估任务管理', pick(['gov2task'])),
          folder('安全评估结果管理', pick(['gov2rec', 'gov2haz', 'gov2stat']))
        ]),
        folder('安评机构端（安全评估单位）', [
          folder('机构人员管理', pick(['orgworker'])),
          folder('安全评估结果管理', pick(['orgmgr', 'orghaz']))
        ]),
        folder('项目负责人端', [
          folder('机构人员管理', pick(['leadworker'])),
          folder('安全评估结果管理', pick(['leadmgr', 'leadhaz']))
        ]),
        folder('报告编制人端', [
          folder('安全评估结果管理', pick(['compmgr', 'comphaz']))
        ]),
        folder('报告校对人端', [
          folder('安全评估结果管理', pick(['revmgr', 'revhaz']))
        ]),
        folder('报告审核人端', [
          folder('安全评估结果管理', pick(['audmgr', 'audhaz']))
        ]),
        folder('养护单位端', [
          folder('安全评估结果管理', pick(['mntrec', 'mnthaz']))
        ]),
        folder('通用说明', pick(['roles', 'flow', 'inspector']))
      ]),
      folder(D16 + ' 隐患管理口径调整', [
        pageNode('fixmnt'),
        pageNode('fixfilter')
      ], false)
    ];

    /* 12-16 历史需求页面（简短版） */
    pages['pg_fixmnt'] = buildPage('pg_fixmnt', {
      role: '养护单位', module: '安全评估结果管理', page: '已转发隐患仅保留详情',
      priority: '高', status: '交付', date: D16,
      perms: ['详情'],
      rules: [
        '已转发隐患不可再次转发、不可整改填报；',
        '操作列只保留「详情」按钮。'
      ],
      note: '涉及第 1 至第 6 条转发种子数据，未转发隐患操作不受影响。',
      entry: '养护单位账号登录 → 安全评估结果管理 → 安全评估隐患管理',
      accept: '转发种子行操作列仅剩详情；未转发行不出现回归。'
    });
    pages['pg_fixfilter'] = buildPage('pg_fixfilter', {
      role: '政府端 / 养护单位', module: '安全评估结果管理', page: '待确认整改时限筛选',
      priority: '中', status: '交付', date: D16,
      perms: ['详情'],
      rules: [
        '政府端与养护端隐患管理搜索栏新增「待确认整改时限」筛选项，位于「督办隐患」右侧；',
        '点击后列表只保留待确认时限的隐患，计数联动。'
      ],
      note: '待确认整改时限不可直接整改填报，须先确认时限。',
      entry: '政府端 / 养护单位 → 安全评估隐患管理 → 搜索栏「待确认整改时限」',
      accept: '政府端筛选 149→4 条、养护端 91→4 条（演示数据口径）。'
    });

    return { v: 1, tree: tree, pages: pages };
  };
})();
