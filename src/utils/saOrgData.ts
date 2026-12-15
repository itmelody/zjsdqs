// ============================================================
// 安评机构种子数据（与机构管理页 ThirdPartyAssessment 共享）
// 统一社会信用代码均符合 GB 32100-2015 编码规则（含校验位）
// ============================================================

export interface SaOrgCert {
  level: string        // 资质类别及等级
  certNo: string       // 资质证书编号
  validUntil: string   // 资质证有效期(至)
  certImage: string    // 资质证书图片（文件名）
  fetchStatus?: '' | 'fetching' | 'success' | 'fail'
}

export interface SaOrgRow {
  id: number; name: string; creditCode: string; region: string; address: string
  legalPerson: string; legalPhone: string; unitHead: string; headPhone: string
  dailyContact: string; contactPhone: string; status: string; supervisor: string
  remark: string; licenseImage?: string; licenseUrl?: string
  certificates?: SaOrgCert[]; noCertConfirmed?: boolean
}

export const SA_ORG_SEEDS: SaOrgRow[] = [
  {
    id: 1, name: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', address: '浙江省杭州市余杭区五常大道188号',
    legalPerson: '周国安', legalPhone: '13800004001', unitHead: '吴刚', headPhone: '13900004001', dailyContact: '郑辉', contactPhone: '13700004001',
    status: '启用', supervisor: '省住房和城乡建设厅', remark: '',
    certificates: [
      { level: '市政行业（道路工程）专业甲级', certNo: 'A133202608021', validUntil: '2029-06-30', certImage: 'cert-zjsafety-road.jpg', fetchStatus: 'success' },
      { level: '市政行业（桥梁工程）专业甲级', certNo: 'A133202608022', validUntil: '2028-09-30', certImage: 'cert-zjsafety-bridge.jpg', fetchStatus: 'success' },
      { level: '市政行业（隧道工程）专业甲级', certNo: 'A133202608023', validUntil: '2030-03-31', certImage: 'cert-zjsafety-tunnel.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 2, name: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', address: '浙江省宁波市海曙区中山西路500号',
    legalPerson: '钱国栋', legalPhone: '13800005001', unitHead: '冯明', headPhone: '13900005001', dailyContact: '何丽', contactPhone: '13700005001',
    status: '启用', supervisor: '宁波市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（桥梁工程）专业甲级', certNo: 'A133202608076', validUntil: '2028-11-15', certImage: 'cert-nb-bridge.jpg', fetchStatus: 'success' },
      { level: '市政行业（道路工程）专业甲级', certNo: 'A133202608077', validUntil: '2029-01-20', certImage: 'cert-nb-road.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 3, name: '温州诚达工程评估咨询有限公司', creditCode: '91330302MA2U1234WP', region: '温州市鹿城区', address: '浙江省温州市鹿城区府东路新时代大厦12楼',
    legalPerson: '李成达', legalPhone: '13800006001', unitHead: '李成达', headPhone: '13900006001', dailyContact: '王琼', contactPhone: '13700006001',
    status: '停用', supervisor: '温州市住房和城乡建设局', remark: '承接评估范围以资质证书为准',
    certificates: [
      { level: '市政行业（道路工程）专业乙级', certNo: '', validUntil: '', certImage: '', fetchStatus: '' },
    ],
  },
  {
    id: 4, name: '浙江中衡安全科技有限公司', creditCode: '91330106MA21P87749', region: '杭州市西湖区', address: '浙江省杭州市西湖区文三路199号创业大厦8楼',
    legalPerson: '孙立群', legalPhone: '13800007001', unitHead: '孙立群', headPhone: '13900007001', dailyContact: '林晓', contactPhone: '13700007001',
    status: '启用', supervisor: '杭州市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（道路工程）专业乙级', certNo: 'A133202608112', validUntil: '2028-05-31', certImage: 'cert-zh-road.jpg', fetchStatus: 'success' },
      { level: '市政行业（桥梁工程）专业乙级', certNo: 'A133202608113', validUntil: '2029-08-31', certImage: 'cert-zh-bridge.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 5, name: '杭州安途桥隧检测评估有限公司', creditCode: '91330105MA292JD10L', region: '杭州市拱墅区', address: '浙江省杭州市拱墅区莫干山路972号',
    legalPerson: '郑一凡', legalPhone: '13800008001', unitHead: '郑一凡', headPhone: '13900008001', dailyContact: '陈默', contactPhone: '13700008001',
    status: '启用', supervisor: '杭州市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（桥梁工程）专业乙级', certNo: 'A133202608131', validUntil: '2027-12-31', certImage: 'cert-at-bridge.jpg', fetchStatus: 'success' },
      { level: '市政行业（隧道工程）专业乙级', certNo: 'A133202608132', validUntil: '2029-03-31', certImage: 'cert-at-tunnel.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 6, name: '宁波市政安评咨询中心', creditCode: '91330203MA247GK0HX', region: '宁波市海曙区', address: '浙江省宁波市海曙区柳汀街568号',
    legalPerson: '何伟东', legalPhone: '13800009001', unitHead: '何伟东', headPhone: '13900009001', dailyContact: '徐蕾', contactPhone: '13700009001',
    status: '启用', supervisor: '宁波市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（隧道工程）专业乙级', certNo: 'A133202608156', validUntil: '2028-07-31', certImage: 'cert-nbz-tunnel.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 7, name: '绍兴建安工程评估有限公司', creditCode: '91330603MA49D7EJ8K', region: '绍兴市越城区', address: '浙江省绍兴市越城区胜利东路360号',
    legalPerson: '金国强', legalPhone: '13800010001', unitHead: '金国强', headPhone: '13900010001', dailyContact: '董洁', contactPhone: '13700010001',
    status: '启用', supervisor: '绍兴市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（道路工程）专业乙级', certNo: 'A133202608178', validUntil: '2029-10-31', certImage: 'cert-sx-road.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 8, name: '湖州吴兴桥隧安全评估所', creditCode: '91330502MA13NDA84H', region: '湖州市吴兴区', address: '浙江省湖州市吴兴区二环东路788号',
    legalPerson: '沈建明', legalPhone: '13800011001', unitHead: '沈建明', headPhone: '13900011001', dailyContact: '吴敏', contactPhone: '13700011001',
    status: '启用', supervisor: '湖州市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（桥梁工程）专业乙级', certNo: 'A133202608192', validUntil: '2028-04-30', certImage: 'cert-hz-bridge.jpg', fetchStatus: 'success' },
    ],
  },
  {
    id: 9, name: '金华路隧安全技术服务有限公司', creditCode: '91330702MA4632C3BF', region: '金华市婺城区', address: '浙江省金华市婺城区双溪西路118号',
    legalPerson: '章立成', legalPhone: '13800012001', unitHead: '章立成', headPhone: '13900012001', dailyContact: '傅晶', contactPhone: '13700012001',
    status: '启用', supervisor: '金华市住房和城乡建设局', remark: '',
    certificates: [
      { level: '市政行业（隧道工程）专业乙级', certNo: 'A133202608205', validUntil: '2029-11-30', certImage: 'cert-jh-tunnel.jpg', fetchStatus: 'success' },
      { level: '市政行业（道路工程）专业乙级', certNo: 'A133202608206', validUntil: '2028-06-30', certImage: 'cert-jh-road.jpg', fetchStatus: 'success' },
    ],
  },
]
