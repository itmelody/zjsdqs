// ============================================================
// 安评机构从业人员种子库（与政府端「机构人员管理-从业人员管理-安全评估单位从业人员」同源）
// 供角色端选人：项目负责人（编制基础信息）、报告校核/审核（提交流转选人）
// ============================================================

export interface SaStaffRow {
  id: number; unitName: string; creditCode: string; region: string
  name: string; idCard: string; birthDate?: string; gender: string; phone: string; education: string
  roles: string[]; quals: string[]; professional: string; titleLevel: string
  qualImage: string; status: string
}

export const SA_STAFF_SEEDS: SaStaffRow[] = [
  { id: 1, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '周国安', idCard: '330110197506151234', birthDate: '1975-06-15', gender: '男', phone: '13800004010', education: '硕士', roles: ['报告审核'], quals: ['注册土木工程师（道路工程）'], professional: '道路桥梁与渡河工程', titleLevel: '正高级工程师', qualImage: 'cert-zhou.pdf.jpg', status: '启用' },
  { id: 2, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '吴刚', idCard: '330110198211203016', birthDate: '1982-11-20', gender: '男', phone: '13800004011', education: '硕士', roles: ['项目负责人', '报告审核'], quals: ['一级注册结构工程师'], professional: '桥梁工程', titleLevel: '高级工程师', qualImage: 'cert-wu.pdf.jpg', status: '启用' },
  { id: 3, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '陈立新', idCard: '330106198509181230', birthDate: '1985-09-18', gender: '男', phone: '13800004012', education: '本科', roles: ['报告校核'], quals: ['一级注册结构工程师'], professional: '隧道工程', titleLevel: '高级工程师', qualImage: 'cert-chen.pdf.jpg', status: '启用' },
  { id: 4, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '郑辉', idCard: '330105199203115617', birthDate: '1992-03-11', gender: '男', phone: '13800004013', education: '本科', roles: ['报告编制', '现场检查'], quals: ['二级注册结构工程师'], professional: '道路工程', titleLevel: '工程师', qualImage: 'cert-zheng.pdf.jpg', status: '启用' },
  { id: 5, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '林建国', idCard: '330108198807224319', birthDate: '1988-07-22', gender: '男', phone: '13800004014', education: '本科', roles: ['现场检查', '报告编制'], quals: ['无'], professional: '桥梁工程', titleLevel: '工程师', qualImage: '', status: '启用' },
  { id: 6, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '钱国栋', idCard: '330212197203051018', birthDate: '1972-03-05', gender: '男', phone: '13800005010', education: '硕士', roles: ['报告审核', '项目负责人'], quals: ['一级注册结构工程师'], professional: '桥梁工程', titleLevel: '正高级工程师', qualImage: 'cert-qian.pdf.jpg', status: '启用' },
  { id: 7, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '冯明', idCard: '330203198004176612', birthDate: '1980-04-17', gender: '男', phone: '13800005011', education: '硕士', roles: ['项目负责人'], quals: ['注册土木工程师（道路工程）'], professional: '道路工程', titleLevel: '高级工程师', qualImage: 'cert-feng.pdf.jpg', status: '启用' },
  { id: 8, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '徐浩', idCard: '330204198612097723', birthDate: '1986-12-09', gender: '男', phone: '13800005012', education: '本科', roles: ['报告校核'], quals: ['一级注册结构工程师'], professional: '隧道工程', titleLevel: '高级工程师', qualImage: 'cert-xu.pdf.jpg', status: '启用' },
  { id: 9, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '何丽', idCard: '330205199501288826', birthDate: '1995-01-28', gender: '女', phone: '13800005013', education: '本科', roles: ['报告编制', '现场检查'], quals: ['无'], professional: '桥梁工程', titleLevel: '工程师', qualImage: '', status: '启用' },
  // 不合规演示案例
  { id: 10, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '赵磊', idCard: '33011019891205033X', birthDate: '1989-12-05', gender: '男', phone: '13800004015', education: '本科', roles: ['项目负责人'], quals: ['无'], professional: '桥梁工程', titleLevel: '工程师', qualImage: '', status: '启用' },
  { id: 11, unitName: '宁波市桥梁安全评估中心', creditCode: '91330203MA2T8899KB', region: '宁波市海曙区', name: '方晓丹', idCard: '330205199809156629', birthDate: '1998-09-15', gender: '女', phone: '13800005014', education: '本科', roles: ['现场检查'], quals: ['无'], professional: '其他专业', titleLevel: '助理工程师', qualImage: '', status: '启用' },
  // 现场检查人员扩充（演示数据：专职检查人，供编制页「编辑评估主体-检查人」选择与分配）
  { id: 12, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '孙志强', idCard: '330110199003256230', birthDate: '1990-03-25', gender: '男', phone: '13800004016', education: '本科', roles: ['现场检查'], quals: ['无'], professional: '隧道工程', titleLevel: '工程师', qualImage: '', status: '启用' },
  { id: 13, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '马文斌', idCard: '330110199110083317', birthDate: '1991-10-08', gender: '男', phone: '13800004017', education: '本科', roles: ['现场检查'], quals: ['二级注册结构工程师'], professional: '道路工程', titleLevel: '工程师', qualImage: 'cert-ma.pdf.jpg', status: '启用' },
  { id: 14, unitName: '浙江省安全评估有限公司', creditCode: '91330110MA2K4567XF', region: '杭州市余杭区', name: '韩雪梅', idCard: '330110199507124522', birthDate: '1995-07-12', gender: '女', phone: '13800004018', education: '本科', roles: ['现场检查'], quals: ['无'], professional: '桥梁工程', titleLevel: '助理工程师', qualImage: '', status: '启用' },
]

/** 某机构的指定角色人员（导则 3.0.1 准入口径的角色名单，用于编制页选人） */
export function staffOfRole(orgName: string, role: string): SaStaffRow[] {
  return SA_STAFF_SEEDS.filter(s => s.unitName === orgName && s.status === '启用' && s.roles.includes(role))
}
