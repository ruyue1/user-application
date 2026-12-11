import React from 'react';
import { ProCard, ProDescriptions, ProTable } from '@ant-design/pro-components';
import { Alert, Badge, Button, Card, Checkbox, Col, Drawer, Empty, Form, Input, InputNumber, Modal, Row, Select, Space, Statistic, Tag, Typography, Upload, message, theme } from 'antd';
import { AppstoreOutlined, UndoOutlined, DownloadOutlined, HistoryOutlined, AimOutlined, MinusOutlined, PlusOutlined, CloseOutlined, LockOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

type Segment = {
  id: string;
  person: string;
  team: string;
  role: string;
  start: string;
  end: string;
  protected?: boolean;
  split?: boolean;
  noRelease?: boolean;
  parent?: string;
};
type Requirement = {
  id: string;
  name: string;
  line: string;
  department: string;
  owner: string;
  contact: string;
  priority: string;
  accepted: string;
  target: string;
  segments: Segment[];
};
type Dialog = 'edit' | 'add' | 'split' | 'delete' | 'discard' | 'impact' | 'audit' | 'log' | 'export' | null;

const TODAY = '2027-01-06';
const TEAMS = ['零售应用组', '批发应用组', '中后台应用组'];
const PEOPLE = [
  { name: '陈晨', team: TEAMS[0] }, { name: '李欣', team: TEAMS[0] }, { name: '王浩', team: TEAMS[0] },
  { name: '张远', team: TEAMS[1] }, { name: '刘洋', team: TEAMS[1] }, { name: '赵敏', team: TEAMS[1] },
  { name: '周宁', team: TEAMS[2] }, { name: '孙悦', team: TEAMS[2] }, { name: '吴桐', team: TEAMS[2] },
];
const REQUIREMENT_COLORS = [
  { background: '#e6f4ff', color: '#0958d9', border: '#69b1ff' },
  { background: '#fff0f6', color: '#c41d7f', border: '#ff85c0' },
  { background: '#f9f0ff', color: '#722ed1', border: '#b37feb' },
  { background: '#e6fffb', color: '#08979c', border: '#5cdbd3' },
  { background: '#fff7e6', color: '#ad6800', border: '#ffc069' },
  { background: '#f0f5ff', color: '#1d39c4', border: '#85a5ff' },
  { background: '#fcffe6', color: '#5b8c00', border: '#d3f261' },
  { background: '#fff2e8', color: '#d4380d', border: '#ff9c6e' },
  { background: '#f6ffed', color: '#389e0d', border: '#95de64' },
  { background: '#fffbe6', color: '#ad8b00', border: '#ffe58f' },
];
const date = (s: string) => new Date(`${s}T12:00:00`);
const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const move = (s: string, n: number) => { const d = date(s); d.setDate(d.getDate() + n); return fmt(d); };
const working = (s: string) => {
  if (['2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-02-10', '2027-02-11', '2027-02-12'].includes(s)) return false;
  if (['2027-02-20'].includes(s)) return true;
  return ![0, 6].includes(date(s).getDay());
};
const normalize = (s: string) => { let v = s; while (!working(v)) v = move(v, 1); return v; };
const nextWork = (s: string) => normalize(move(s, 1));
const prevWork = (s: string) => { let v = move(s, -1); while (!working(v)) v = move(v, -1); return v; };
const days = (start: string, end: string) => {
  let count = 0;
  for (let s = start; s <= end; s = move(s, 1)) if (working(s)) count++;
  return count;
};
const endFor = (start: string, count: number) => {
  let s = normalize(start);
  for (let n = 1; n < Math.max(1, Math.min(260, Math.round(count || 1))); n++) s = nextWork(s);
  return s;
};
const delta = (a: string, b: string) => a === b ? 0 : a < b ? days(nextWork(a), b) : -days(nextWork(b), a);
const delivery = (r: Requirement) => r.segments.reduce((v, s) => s.end > v ? s.end : v, '');
const load = (s: Segment) => days(s.start, s.end);
const stateOf = (r: Requirement) => ['待评审', '评审中'].includes(r.accepted) ? '待评审' : r.segments.some(s => s.start <= TODAY) ? '实施中' : '排期中';
const segment = (id: string, p: number, start: string, end: string, role = '实施负责人'): Segment => ({
  id, person: PEOPLE[p].name, team: PEOPLE[p].team, role, start, end,
});
const mockData: Requirement[] = [
  { id: 'XF-2027-001', name: '手机银行客户资产总览优化', line: '零金', department: '个人金融部', owner: '杨帆', contact: '林静', priority: '高', accepted: '已受理', target: '2027-01-28', segments: [segment('s1', 0, '2026-12-28', '2027-01-15'), segment('s2', 1, '2027-01-11', '2027-01-27', '实施参与人')] },
  { id: 'XF-2027-002', name: '信用卡分期申请流程优化', line: '零金', department: '银行卡部', owner: '许莹', contact: '陈璐', priority: '中', accepted: '已受理', target: '2027-01-22', segments: [segment('s3', 0, '2027-01-11', '2027-01-22')] },
  { id: 'XF-2027-003', name: '个人养老金账户服务升级', line: '零金', department: '个人金融部', owner: '杨帆', contact: '林静', priority: '高', accepted: '已受理', target: '2027-02-05', segments: [segment('s4', 2, '2027-01-07', '2027-02-04')] },
  { id: 'XF-2027-004', name: '企业网银批量代付改造', line: '公金', department: '公司金融部', owner: '郑凯', contact: '王璇', priority: '高', accepted: '已受理', target: '2027-01-29', segments: [segment('s5', 3, '2027-01-04', '2027-01-19'), segment('s6', 4, '2027-01-20', '2027-01-29', '实施参与人')] },
  { id: 'XF-2027-005', name: '普惠授信额度管理', line: '公金', department: '普惠金融部', owner: '何平', contact: '孙杰', priority: '中', accepted: '待评审', target: '2027-02-19', segments: [segment('s7', 5, '2027-01-25', '2027-02-19')] },
  { id: 'XF-2027-006', name: '供应链融资对账服务', line: '公金', department: '公司金融部', owner: '郑凯', contact: '王璇', priority: '中', accepted: '已受理', target: '2027-02-26', segments: [segment('s8', 3, '2027-01-26', '2027-02-25')] },
  { id: 'XF-2027-007', name: '反洗钱交易监测规则升级', line: '风险合规', department: '风险管理部', owner: '冯蕾', contact: '谢文', priority: '高', accepted: '已受理', target: '2027-01-29', segments: [{ ...segment('s9', 6, '2027-01-04', '2027-01-28'), protected: true }] },
  { id: 'XF-2027-008', name: '监管数据报送校验优化', line: '风险合规', department: '合规管理部', owner: '邓佳', contact: '沈浩', priority: '高', accepted: '已受理', target: '2027-02-03', segments: [segment('s10', 7, '2027-01-07', '2027-02-03')] },
  { id: 'XF-2027-009', name: '运营工单协同处理', line: '其他中后台', department: '运营管理部', owner: '唐宁', contact: '高远', priority: '中', accepted: '评审中', target: '2027-02-26', segments: [segment('s11', 8, '2027-01-18', '2027-02-22')] },
  { id: 'XF-2027-010', name: '客户信息质量治理', line: '其他中后台', department: '运营管理部', owner: '唐宁', contact: '高远', priority: '中', accepted: '已受理', target: '2027-02-26', segments: [segment('s12', 6, '2027-02-01', '2027-02-26')] },
];
const derive = (rows: Requirement[]): Requirement[] => rows.map(r => {
const ordinary = r.segments.filter(s => s.role !== '上线投产');
  return {
    ...r,
    segments: ordinary.flatMap(s => s.end >= '2027-01-18' && s.end <= '2027-01-22' && !s.noRelease
      ? [s, { ...s, id: `${s.id}-release`, parent: s.id, role: '上线投产', start: '2027-01-25', end: '2027-01-25', protected: false }]
      : [s]),
  };
});
const BASELINE = derive(mockData);
const fingerprint = (r?: Requirement) => r ? JSON.stringify({ ...r, segments: [...r.segments].sort((a, b) => a.id.localeCompare(b.id)) }) : '';
const ordered = (r: Requirement) => [...r.segments].sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.person.localeCompare(b.person, 'zh'));
const numberOf = (r: Requirement, s: Segment) => `${r.id}-${String(ordered(r).findIndex(x => x.id === s.id) + 1).padStart(2, '0')}`;
const calendar = (() => {
const list: string[] = [];
  for (let s = '2026-12-21'; s <= '2027-03-05'; s = move(s, 1)) if (working(s)) list.push(s);
  return list;
})();
const emptyFilters = { keyword: '', line: '', department: '', requirement: '', team: '', status: '', risk: '' };

const DevelopmentRequirementScheduleReviewConsole: React.FC = () => {
const { token } = theme.useToken();
const [msg, holder] = message.useMessage();
const [rows, setRows] = React.useState<Requirement[]>(BASELINE);
const [history, setHistory] = React.useState<Requirement[][]>([]);
const [filters, setFilters] = React.useState(emptyFilters);
const [selection, setSelection] = React.useState<{ requirement: string; segment: string } | null>(null);
const [hover, setHover] = React.useState<string | null>(null);
const [dialog, setDialog] = React.useState<Dialog>(null);
const [zoom, setZoom] = React.useState(2);
const [locked, setLocked] = React.useState<string[]>([]);
const [remark, setRemark] = React.useState('');
const [application, setApplication] = React.useState<{ id: string; time: string } | null>(null);
const [candidate, setCandidate] = React.useState<Record<string, any>>({});
const [form] = Form.useForm();
const scrollRef = React.useRef<HTMLDivElement>(null);
const requirementColorMap = React.useRef(new Map(
    BASELINE.map((r, index) => [r.id, REQUIREMENT_COLORS[index % REQUIREMENT_COLORS.length]]),
  ));
const getRequirementColor = (id: string) => {
    let palette = requirementColorMap.current.get(id);
    if (!palette) {
      palette = REQUIREMENT_COLORS[requirementColorMap.current.size % REQUIREMENT_COLORS.length];
      requirementColorMap.current.set(id, palette);
    }
    return palette;
  };
const px = [8, 10, 12, 14, 17, 20, 24, 30][zoom];
const allSegments = rows.flatMap(r => r.segments.map(s => ({ ...s, requirement: r.id })));
const conflictPairs = allSegments.flatMap((s, i) => allSegments.slice(i + 1).filter(t => t.person === s.person && t.requirement !== s.requirement && t.start <= s.end && s.start <= t.end).map(t => [s.id, t.id]));
const conflictIds = new Set(conflictPairs.flat());
const changes = rows.filter(r => fingerprint(r) !== fingerprint(BASELINE.find(b => b.id === r.id)));
const impact = changes.map(r => {
const b = BASELINE.find(x => x.id === r.id);
const shift = b ? delta(delivery(b), delivery(r)) : 0;
const changed = r.segments.filter(s => JSON.stringify(s) !== JSON.stringify(b?.segments.find(x => x.id === s.id)));
const types: string[] = [];
    if (!b) types.push('导入新增');
    if (b && b.segments.some(s => !r.segments.some(t => t.id === s.id))) types.push('删除');
    if (changed.some(s => s.split)) types.push('拆分');
    if (changed.some(s => b?.segments.find(t => t.id === s.id)?.person !== s.person)) types.push('人员调整');
    if (changed.some(s => { const old = b?.segments.find(t => t.id === s.id); return old && load(old) !== load(s); })) types.push('工作量调整');
    if (!types.length) types.push('日期平移');
    return {
      id: r.id, name: r.name, count: changed.length || 1, types: types.join('、'),
      before: b ? delivery(b) : '—', after: delivery(r), shift,
      people: [...new Set([...(b?.segments || []), ...r.segments].map(s => s.person))].join('、'),
      risk: r.target && delivery(r) > r.target ? '调整后超期' : shift > 7 ? '延期较大' : shift > 0 ? '交付顺延' : shift < 0 ? '交付提前' : '已调整',
    };
  }).sort((a, b) => b.shift - a.shift);
const delayed = impact.filter(i => i.shift > 0).length;
const maxDelay = Math.max(0, ...impact.map(i => i.shift));
const visible = rows.filter(r => {
    if (delivery(r) < TODAY) return false;
const q = filters.keyword.trim().toLowerCase();
const text = [r.id, r.name, r.line, r.department, r.owner, r.contact, ...r.segments.flatMap(s => [s.person, s.team])].join(' ').toLowerCase();
    return (!q || text.includes(q)) && (!filters.line || r.line === filters.line)
      && (!filters.department || r.department === filters.department)
      && (!filters.requirement || r.id === filters.requirement)
      && (!filters.team || r.segments.some(s => s.team === filters.team))
      && (!filters.status || stateOf(r) === filters.status)
      && (!filters.risk || (filters.risk === '人员冲突' ? r.segments.some(s => conflictIds.has(s.id)) : filters.risk === '超期' ? !!r.target && delivery(r) > r.target : r.segments.length >= 2));
  });
const active = rows.find(r => r.id === selection?.requirement);
const selected = active?.segments.find(s => s.id === selection?.segment);
const visibleSegments = visible.flatMap(r => r.segments);
const peopleCount = new Set(visibleSegments.map(s => s.person)).size;
const totalWork = visibleSegments.reduce((n, s) => n + load(s), 0);
const selectedLocked = active?.segments.some(s => locked.includes(s.team)) || false;
const colors = [token.colorPrimary, token.colorInfo, token.colorSuccess];

const close = () => { setDialog(null); form.resetFields(); };
const commit = (next: Requirement[]) => {
    if (locked.length) {
const invalid = rows.some(r => r.segments.some(s => locked.includes(s.team)) && fingerprint(r) !== fingerprint(next.find(n => n.id === r.id)));
      if (invalid) { msg.warning('审核中实施组不可调整'); return; }
    }
    setHistory(h => [...h.slice(-59), rows]);
    setRows(derive(next));
  };
const undo = () => {
    if (!history.length || locked.length) return;
    setRows(history[history.length - 1]);
    setHistory(h => h.slice(0, -1));
  };
const updateFilters = (patch: Partial<typeof filters>) => {
    setFilters(f => ({ ...f, ...patch }));
    setSelection(null);
  };
const open = (kind: Dialog) => {
    if (['edit', 'split', 'delete'].includes(kind || '') && (!selected || selected.role === '上线投产' || selectedLocked)) return;
    if (kind === 'delete' && active && (active.segments.filter(s => s.role !== '上线投产').length <= 1 || (selected?.role === '实施负责人' && active.segments.filter(s => s.role === '实施负责人').length <= 1))) {
      msg.warning('不能删除最后一段或唯一的实施负责人排期'); return;
    }
    if (kind === 'split' && selected && load(selected) < 2) { msg.warning('不足两个工作日，不能拆分'); return; }
    if (kind === 'impact' && !changes.length) { msg.info('与已确认基线一致'); return; }
    let values: Record<string, any> = {};
    if (kind === 'edit' && selected) values = { person: selected.person, start: selected.start, workload: load(selected), noRelease: selected.noRelease || false };
    if (kind === 'add') values = { person: PEOPLE[0].name, role: '实施参与人', start: nextWork(TODAY), end: endFor(nextWork(TODAY), 10) };
    if (kind === 'split' && selected) values = { splitDate: nextWork(selected.start), allocation: '按工作日分配' };
    form.setFieldsValue(values); setCandidate(values); setDialog(kind);
  };
const revert = () => {
    if (!active || !selected || selectedLocked) return;
const old = BASELINE.find(r => r.id === active.id)?.segments.find(s => s.id === selected.id);
    if (!old) { msg.info('此段无基线对应安排，请使用全局回退'); return; }
    commit(rows.map(r => r.id === active.id ? { ...r, segments: r.segments.map(s => s.id === selected.id ? old : s) } : r));
  };
const reorder = () => {
const next = rows.map(r => ({ ...r, segments: r.segments.map(s => ({ ...s })) }));
    let changed = false;
    PEOPLE.forEach(p => {
      if (locked.includes(p.team)) return;
const list = next.flatMap(r => r.segments.filter(s => s.person === p.name && s.role !== '上线投产').map(s => ({ s, r }))).sort((a, b) => a.s.start.localeCompare(b.s.start));
      for (let i = 1; i < list.length; i++) {
const prev = list[i - 1]; const current = list[i];
        if (prev.r.id !== current.r.id && current.s.start <= prev.s.end && current.s.start > TODAY) {
const amount = load(current.s); current.s.start = nextWork(prev.s.end); current.s.end = endFor(current.s.start, amount); changed = true;
        }
      }
    });
    if (changed) commit(next); else msg.info('当前排期无需调整');
  };
const applyForm = async () => {
    try {
const values = await form.validateFields();
      if (!active) return;
const person = PEOPLE.find(p => p.name === values.person);
      let segments = [...active.segments];
      if (dialog === 'edit' && selected && person) {
const start = normalize(values.start || selected.start);
        if (start < nextWork(TODAY) && !(selected.start <= TODAY && start === selected.start)) { msg.warning('开始日期不得早于下一工作日'); return; }
        segments = segments.map(s => s.id === selected.id ? { ...s, person: person.name, team: person.team, start, end: endFor(start, values.workload), noRelease: values.noRelease } : s);
      }
      if (dialog === 'add' && person) {
        if (values.start < nextWork(TODAY) || values.end < values.start) { msg.warning('请检查起止日期及下一工作日排期下限'); return; }
        segments.push({ id: `local-${Date.now()}`, person: person.name, team: person.team, role: values.role, start: normalize(values.start), end: working(values.end) ? values.end : prevWork(values.end) });
      }
      if (dialog === 'split' && selected) {
const d = values.splitDate;
        if (!working(d) || d <= selected.start || d > selected.end) { msg.warning('拆分日须为段内且严格晚于开始日的工作日'); return; }
        segments = segments.flatMap(s => s.id === selected.id ? [{ ...s, end: prevWork(d), split: true }, { ...s, id: `split-${Date.now()}`, start: d, split: true }] : [s]);
      }
      if (!segments.some(s => s.role === '实施负责人')) { msg.warning('需求必须保留至少一名实施负责人'); return; }
      if (segments.some(s => locked.includes(s.team))) { msg.warning('审核中实施组不可调整'); return; }
      commit(rows.map(r => r.id === active.id ? { ...r, segments } : r));
      close();
    } catch { /* Form displays validation feedback. */ }
  };
const download = (kind: 'json' | 'csv') => {
const fields = ['需求编号', '需求名称', '业务条线', '需求部门', '需求负责人', '需求对接人', '需求状态', '优先级', '目标交付日', '预计交付日', '排期编号', '实施组', '实施人员', '角色', '开始日期', '结束日期', '工作日', '工作量（人天）'];
const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const content = kind === 'json' ? JSON.stringify({ businessDate: TODAY, exportedAt: new Date().toISOString(), requirements: rows }, null, 2)
      : '\uFEFF' + [fields, ...rows.flatMap(r => ordered(r).map(s => [r.id, r.name, r.line, r.department, r.owner, r.contact, stateOf(r), r.priority, r.target, delivery(r), numberOf(r, s), s.team, s.person, s.role, s.start, s.end, load(s), load(s)]))].map(row => row.map(escape).join(',')).join('\r\n');
const url = URL.createObjectURL(new Blob([content], { type: kind === 'json' ? 'application/json' : 'text/csv;charset=utf-8' }));
const a = document.createElement('a'); a.href = url; a.download = `研发人员排期-${TODAY}.${kind}`; a.click(); URL.revokeObjectURL(url);
  };
const impactColumns: any[] = [
    { title: '需求 / 变化段数', dataIndex: 'name', width: 220, render: (_: unknown, r: any) => <div><Typography.Text strong>{r.name}</Typography.Text><div style={{ color: token.colorTextSecondary }}>{r.id} · {r.count} 段</div></div> },
    { title: '变更类型', dataIndex: 'types', width: 130 },
    { title: '原交付', dataIndex: 'before', width: 110 },
    { title: '新交付', dataIndex: 'after', width: 110 },
    { title: '工作日变化', dataIndex: 'shift', width: 100, render: (_: unknown, r: any) => <Typography.Text type={r.shift > 0 ? 'warning' : undefined}>{r.shift > 0 ? '+' : ''}{r.shift}</Typography.Text> },
    { title: '原新实施人', dataIndex: 'people', width: 120 },
    { title: '风险', dataIndex: 'risk', width: 120, render: (_: unknown, r: any) => <Tag color={r.shift > 0 ? 'warning' : 'processing'}>{r.risk}</Tag> },
  ];
const candidateStart = normalize(candidate.start || selected?.start || nextWork(TODAY));
const candidateEnd = endFor(candidateStart, candidate.workload || 1);
const candidateTeam = PEOPLE.find(p => p.name === candidate.person)?.team;
const previewOverlap = allSegments.filter(s => s.id !== selected?.id && s.person === candidate.person && s.requirement !== active?.id && s.start <= candidateEnd && s.end >= candidateStart).length;
const titles: Record<Exclude<Dialog, null>, string> = { edit: '编辑排期段 · 试算', add: '新增排期段', split: '拆分排期段', delete: '删除排期段', discard: '放弃变更', impact: '排期变更影响分析', audit: '排期变更已提交审批', log: '排期变更日志', export: '导出排期数据' };

  return (
    <div style={{ padding: 24, background: token.colorBgLayout, color: token.colorText, minHeight: '100%', fontVariantNumeric: 'tabular-nums' }}>
      {holder}
      <div
        tabIndex={-1}
        onKeyDown={e => {
          if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName) || (e.target as HTMLElement).isContentEditable || (e.target as HTMLElement).closest('.ant-select')) return;
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
          if ((e.key === 'Delete' || e.key === 'Backspace') && selection && !dialog) { e.preventDefault(); open('delete'); }
        }}
      >
        <div data-information-item-id="application_context" data-control-id="application_context-display" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          <Space align="start" size={12}>
            <div style={{ background: token.colorPrimaryBg, color: token.colorPrimary, padding: 11, borderRadius: token.borderRadiusLG, fontSize: 23 }}><AppstoreOutlined /></div>
            <div>
              <Typography.Title level={4} style={{ margin: 0 }}>研发需求排期评审台</Typography.Title>
              <Typography.Text type="secondary">西安分行数字金融委员会</Typography.Text>
              <div style={{ marginTop: 10 }}><Typography.Text strong>研发人员排期总表</Typography.Text><Typography.Text type="secondary">　{TEAMS.length} 个团队 · {new Set(allSegments.map(s => s.person)).size} 人 · {rows.length} 项需求</Typography.Text></div>
            </div>
          </Space>
          <Space wrap>
            <Button icon={<UndoOutlined />} disabled={!history.length || !!locked.length} data-action-id="undo" data-control-id="undo-control" onClick={undo}>撤销</Button>
            <Button disabled={!changes.length || !!locked.length} data-action-id="open_discard" data-control-id="open_discard-control" data-ui-effect="打开放弃变更确认弹窗" onClick={() => open('discard')}>放弃变更</Button>
            <Button icon={<HistoryOutlined />} data-action-id="open_log" data-control-id="open_log-control" data-ui-effect="打开正式回写变更日志" onClick={() => open('log')}>变更日志</Button>
            <Button icon={<DownloadOutlined />} data-action-id="open_export" data-control-id="open_export-control" data-ui-effect="打开台账导入导出弹窗" onClick={() => open('export')}>导出</Button>
            <Badge count={changes.length} color={token.colorPrimary}><Button type="primary" disabled={!!locked.length} data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开排期变更影响分析" onClick={() => open('impact')}>确认并回写</Button></Badge>
          </Space>
        </div>

        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={12} lg={8} xl={4}><ProCard data-information-item-id="requirement_statistics" data-control-id="requirement_statistics-display" bordered style={{ height: '100%' }}><Statistic title="需求总数" value={visible.length} suffix={<span style={{ fontSize: 12 }}>项</span>} /><div style={{ fontSize: 12, color: token.colorTextSecondary, marginTop: 8 }}>{['实施中', '排期中', '待评审'].map(s => `${s} ${visible.filter(r => stateOf(r) === s).length}`).join(' · ')}</div><div style={{ fontSize: 11, color: token.colorTextSecondary, marginTop: 4 }}>{['零金', '公金', '风险合规', '其他中后台'].map(l => `${l} ${visible.filter(r => r.line === l).length}`).join(' / ')}</div></ProCard></Col>
          <Col xs={12} lg={8} xl={4}><ProCard data-information-item-id="segment_statistics" data-control-id="segment_statistics-display" bordered style={{ height: '100%' }}><Statistic title="排期段数" value={visibleSegments.length} suffix={<span style={{ fontSize: 12 }}>段</span>} /><Typography.Text type="secondary" style={{ fontSize: 12 }}>多人协同 {visible.filter(r => new Set(r.segments.map(s => s.person)).size > 1).length} 项需求</Typography.Text></ProCard></Col>
          <Col xs={12} lg={8} xl={4}><ProCard data-information-item-id="workload_statistics" data-control-id="workload_statistics-display" bordered style={{ height: '100%' }}><Statistic title="总工作量" value={totalWork} suffix={<span style={{ fontSize: 12 }}>人天</span>} /><Typography.Text type="secondary" style={{ fontSize: 12 }}>参与 {peopleCount} 人 · 人均 {peopleCount ? Math.round(totalWork / peopleCount) : 0} 人天</Typography.Text></ProCard></Col>
          <Col xs={12} lg={8} xl={4}><ProCard data-information-item-id="quarter_delivery_statistics" data-control-id="quarter_delivery_statistics-display" bordered style={{ height: '100%' }}><Statistic title="本季交付" value={visible.filter(r => delivery(r) >= '2026-12-01' && delivery(r) <= '2027-02-28').length} suffix={<span style={{ fontSize: 12 }}>项</span>} /><Typography.Text type="secondary" style={{ fontSize: 12 }}>2026.12.01 — 2027.02.28</Typography.Text></ProCard></Col>
          <Col xs={12} lg={8} xl={4}><ProCard data-information-item-id="personnel_conflicts" data-control-id="personnel_conflicts-display" bordered style={{ height: '100%' }}><Statistic title="人员冲突" value={conflictPairs.length} valueStyle={{ color: conflictPairs.length ? token.colorError : token.colorText }} suffix={<span style={{ fontSize: 12 }}>对</span>} /><Typography.Text type="secondary" style={{ fontSize: 12 }}>全量口径 · 同人不同需求相交</Typography.Text></ProCard></Col>
          <Col xs={12} lg={8} xl={4}><ProCard data-information-item-id="pending_changes" data-control-id="pending_changes-display" bordered style={{ height: '100%' }}><Statistic title="待确认变更" value={changes.length} suffix={<span style={{ fontSize: 12 }}>项</span>} /><Typography.Text type="secondary" style={{ fontSize: 12 }}>{changes.length ? `延期 ${delayed} 项 · 最大 ${maxDelay} 工作日` : '与已确认基线一致'} · 筛选内超期 {visible.filter(r => r.target && delivery(r) > r.target).length} 项</Typography.Text></ProCard></Col>
        </Row>

        <Card size="small" style={{ marginBottom: 12 }} data-information-item-id="filter_conditions" data-control-id="filter_conditions-display">
          <Space wrap size={[8, 10]} style={{ width: '100%' }}>
            <Input allowClear placeholder="搜索编号、名称、人员…" style={{ width: 210 }} value={filters.keyword} data-action-id="filter" data-control-id="filter-control" onChange={e => updateFilters({ keyword: e.target.value })} />
            <Select aria-label="业务条线" placeholder="全部条线" allowClear style={{ width: 126 }} value={filters.line || undefined} options={['零金', '公金', '风险合规', '其他中后台'].map(value => ({ value }))} data-action-id="filter" data-control-id="filter-control" onChange={v => updateFilters({ line: v || '' })} />
            <Select aria-label="需求部门" placeholder="全部部门" allowClear style={{ width: 134 }} value={filters.department || undefined} options={[...new Set(rows.map(r => r.department))].sort((a, b) => a.localeCompare(b, 'zh')).map(value => ({ value }))} data-action-id="filter" data-control-id="filter-control" onChange={v => updateFilters({ department: v || '' })} />
            <Select aria-label="具体需求" placeholder="全部需求" allowClear showSearch optionFilterProp="label" style={{ width: 170 }} value={filters.requirement || undefined} options={[...rows].sort((a, b) => a.id.localeCompare(b.id)).map(r => ({ value: r.id, label: `${r.id} ${r.name}` }))} data-action-id="filter" data-control-id="filter-control" onChange={v => updateFilters({ requirement: v || '' })} />
            <Select aria-label="实施组" placeholder="全部实施组" allowClear style={{ width: 138 }} value={filters.team || undefined} options={TEAMS.map(value => ({ value }))} data-action-id="filter" data-control-id="filter-control" onChange={v => updateFilters({ team: v || '' })} />
            <Select aria-label="派生状态" placeholder="全部状态" allowClear style={{ width: 114 }} value={filters.status || undefined} options={['实施中', '排期中', '待评审'].map(value => ({ value }))} data-action-id="filter" data-control-id="filter-control" onChange={v => updateFilters({ status: v || '' })} />
            <Select aria-label="风险" placeholder="全部风险" allowClear style={{ width: 122 }} value={filters.risk || undefined} options={['人员冲突', '超期', '多段排期'].map(value => ({ value }))} data-action-id="filter" data-control-id="filter-control" onChange={v => updateFilters({ risk: v || '' })} />
          </Space>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', paddingTop: 14 }}>
            <Space wrap><Typography.Text type="secondary">筛出 <Typography.Text strong>{visible.length}</Typography.Text> 项需求、{visibleSegments.length} 段、{peopleCount} 人</Typography.Text><Button type="link" size="small" data-action-id="reset_filters" data-control-id="reset_filters-control" onClick={() => updateFilters(emptyFilters)}>重置筛选</Button></Space>
            <Space wrap>
              <Button size="small" disabled={locked.length === TEAMS.length} data-action-id="auto_reorder" data-control-id="auto_reorder-control" onClick={reorder}>自动顺排</Button>
              <Button size="small" icon={<AimOutlined />} data-action-id="locate_today" data-control-id="locate_today-control" data-ui-effect="平滑定位到业务今天附近" onClick={() => scrollRef.current?.scrollTo({ left: Math.max(0, calendar.indexOf(TODAY) * px - 70), behavior: 'smooth' })}>定位今天</Button>
              <Button size="small" icon={<MinusOutlined />} disabled={zoom === 0} data-action-id="zoom_out" data-control-id="zoom_out-control" data-ui-effect="缩小时间轴一个档位" onClick={() => setZoom(z => Math.max(0, z - 1))} />
              <Typography.Text type="secondary">{px} px / 工作日</Typography.Text>
              <Button size="small" icon={<PlusOutlined />} disabled={zoom === 7} data-action-id="zoom_in" data-control-id="zoom_in-control" data-ui-effect="放大时间轴一个档位" onClick={() => setZoom(z => Math.min(7, z + 1))} />
            </Space>
          </div>
        </Card>

        <div data-information-item-id="audit_team_lock" data-control-id="audit_team_lock-display">
          {!!locked.length && <Alert style={{ marginBottom: 12 }} showIcon icon={<LockOutlined />} type="info" message={`${locked.join('、')}审核中，暂不可继续调整或再次提交。审批通过并回写、驳回或申请撤回后释放锁定。`} />}
        </div>

        <Card size="small" styles={{ body: { padding: 0 } }} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
          <div data-information-item-id="business_calendar" data-control-id="business_calendar-display" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
            <Space><Badge status="processing" /><Typography.Text strong>业务今天 {TODAY}</Typography.Text><Typography.Text type="secondary" style={{ fontSize: 12 }}>新增下限 {nextWork(TODAY)} · 调休上班日优先计入工作日</Typography.Text></Space>
            <Space size={10} style={{ fontSize: 12 }}><span style={{ color: token.colorError }}>! 人员冲突</span><span style={{ color: token.colorPrimary }}>┄ 待确认变更</span><span><LockOutlined /> 强约束</span></Space>
          </div>
          <div ref={scrollRef} style={{ overflow: 'auto', height: 576, position: 'relative' }}>
            {!visible.length ? <Empty style={{ padding: 90 }} description="当前筛选条件下没有排期数据" /> : (
              <div style={{ width: 220 + calendar.length * px, minWidth: '100%', position: 'relative', isolation: 'isolate' }}>
                <div style={{ position: 'sticky', top: 0, zIndex: 8, display: 'flex', height: 64, background: token.colorBgContainer, borderBottom: `1px solid ${token.colorBorder}` }}>
                  <div style={{ width: 220, flexShrink: 0, position: 'sticky', left: 0, zIndex: 9, background: token.colorBgContainer, padding: '20px 16px', borderRight: `1px solid ${token.colorBorder}` }}><Typography.Text strong>团队 / 研发人员</Typography.Text></div>
                  <div style={{ width: calendar.length * px }}>
                    <div style={{ display: 'flex', height: 30, borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
                      {['2026-12', '2027-01', '2027-02', '2027-03'].map(month => <div key={month} style={{ width: calendar.filter(d => d.startsWith(month)).length * px, flexShrink: 0, overflow: 'hidden', borderRight: `1px solid ${token.colorBorderSecondary}`, paddingLeft: 6, lineHeight: '30px', fontSize: 12, fontWeight: 600 }}>{month.replace('-', '年')}月</div>)}
                    </div>
                    <div style={{ display: 'flex', height: 34 }}>{calendar.map(d => <div key={d} style={{ width: px, flexShrink: 0, fontSize: px < 12 ? 9 : 10, textAlign: 'center', lineHeight: '34px', color: d === TODAY ? token.colorPrimary : token.colorTextSecondary, background: d === TODAY ? token.colorPrimaryBg : undefined, borderRight: `1px solid ${token.colorBorderSecondary}` }}>{Number(d.slice(-2))}</div>)}</div>
                  </div>
                </div>
                {TEAMS.map((team, ti) => {
const teamSegments = visibleSegments.filter(s => s.team === team);
const people = PEOPLE.filter(p => p.team === team && teamSegments.some(s => s.person === p.name));
                  return (
                    <div key={team} data-information-item-id="team_personnel_summary" data-control-id="team_personnel_summary-display">
                      <div style={{ height: 38, background: token.colorFillAlter, borderBottom: `1px solid ${token.colorBorderSecondary}`, display: 'flex', alignItems: 'center' }}>
                        <div style={{ position: 'sticky', left: 0, paddingLeft: 16, zIndex: 3, whiteSpace: 'nowrap', background: token.colorFillAlter, width: 218, fontSize: 12 }}><Typography.Text strong>{team}</Typography.Text>{locked.includes(team) && <LockOutlined style={{ marginLeft: 8 }} />}<span style={{ color: token.colorTextSecondary, marginLeft: 8 }}>{people.length} 人</span></div>
                        <Typography.Text type="secondary" style={{ fontSize: 12, paddingLeft: 12 }}>{teamSegments.length} 段 · {teamSegments.reduce((n, s) => n + load(s), 0)} 人天</Typography.Text>
                      </div>
                      {people.map(p => {
const personSegments = visible.flatMap(r => r.segments.filter(s => s.person === p.name).map(s => ({ r, s }))).sort((a, b) => a.s.start.localeCompare(b.s.start));
const tracks: string[] = [];
const positioned = personSegments.map(entry => {
                          let lane = tracks.findIndex(end => end < entry.s.start);
                          if (lane < 0) lane = tracks.length;
                          tracks[lane] = entry.s.end;
                          return { ...entry, lane };
                        });
const height = Math.max(1, tracks.length) * 64;
                        return (
                          <div key={p.name} style={{ display: 'flex', height, borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
                            <div style={{ position: 'sticky', left: 0, width: 220, flexShrink: 0, padding: '12px 16px', background: token.colorBgContainer, zIndex: 4, borderRight: `1px solid ${token.colorBorder}` }}>
                              <Space size={9}><span style={{ background: token.colorFillSecondary, borderRadius: '50%', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: colors[ti] }}>{p.name.slice(-1)}</span><Typography.Text strong>{p.name}</Typography.Text>{personSegments.some(x => conflictIds.has(x.s.id)) && <ExclamationCircleOutlined style={{ color: token.colorError }} />}</Space>
                              <div style={{ fontSize: 11, color: token.colorTextSecondary, marginTop: 4 }}>{new Set(personSegments.map(x => x.r.id)).size} 项需求 · {personSegments.length} 段 · {personSegments.reduce((n, x) => n + load(x.s), 0)} 人天</div>
                            </div>
                            <div data-information-item-id="schedule_segments" data-control-id="schedule_segments-display" style={{ position: 'relative', width: calendar.length * px, backgroundImage: `repeating-linear-gradient(to right, transparent 0, transparent ${px - 1}px, ${token.colorBorderSecondary} ${px - 1}px, ${token.colorBorderSecondary} ${px}px)` }}>
                              <div style={{ position: 'absolute', top: 0, bottom: 0, left: calendar.indexOf(TODAY) * px, width: px, background: token.colorPrimaryBg, borderLeft: `1px solid ${token.colorPrimary}` }} />
                              <div style={{ position: 'absolute', top: 0, bottom: 0, left: calendar.indexOf('2027-01-18') * px, width: 5 * px, background: `repeating-linear-gradient(135deg, ${token.colorErrorBg}, ${token.colorErrorBg} 4px, ${token.colorErrorBorder} 4px, ${token.colorErrorBorder} 5px)`, opacity: 0.5 }} />
                              {positioned.map(({ r, s, lane }) => {
const startIndex = calendar.findIndex(d => d >= s.start);
const width = Math.max(px, calendar.filter(d => d >= s.start && d <= s.end).length * px - 3);
const changed = changes.some(c => c.id === r.id);
const release = s.role === '上线投产';
const palette = getRequirementColor(r.id);
const color = palette.color;
const borderColor = conflictIds.has(s.id) ? token.colorError : release ? token.colorSuccess : palette.border;
                                return (
                                  <button
                                    key={s.id}
                                    data-action-id="select_segment"
                                    data-control-id="select_segment-control"
                                    data-ui-effect="选择排期段并从右侧打开需求详情抽屉"
                                    onClick={() => setSelection({ requirement: r.id, segment: s.id })}
                                    onDoubleClick={() => {
                                      setSelection({ requirement: r.id, segment: s.id });
                                      if (!release && !locked.includes(s.team)) {
const v = { person: s.person, start: s.start, workload: load(s), noRelease: !!s.noRelease };
                                        form.setFieldsValue(v); setCandidate(v); setDialog('edit');
                                      }
                                    }}
                                    onMouseEnter={() => {
                                      setHover(r.id);
                                      if (active?.id === r.id) document.getElementById(`detail-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                    }}
                                    onMouseLeave={() => setHover(null)}
                                    style={{
                                      position: 'absolute',
                                      left: Math.max(0, startIndex) * px + 2,
                                      top: lane * 64 + 10,
                                      width,
                                      height: 42,
                                      boxSizing: 'border-box',
                                      textAlign: 'left',
                                      padding: width > 45 ? '4px 7px' : '3px 1px',
                                      borderRadius: 5,
                                      cursor: 'pointer',
                                      overflow: 'hidden',
                                      background: palette.background,
                                      color,
                                      border: `${selection?.segment === s.id ? 2 : 1}px ${changed || release ? 'dashed' : 'solid'} ${borderColor}`,
                                      boxShadow: selection?.segment === s.id ? `0 0 0 2px ${palette.background}` : undefined,
                                      opacity: hover && hover !== r.id ? 0.25 : 1,
                                      transition: 'opacity .15s',
                                      outline: hover === r.id ? `1px dashed ${color}` : undefined,
                                      outlineOffset: 2,
                                    }}
                                  >
                                    <div style={{ fontSize: 11, lineHeight: '15px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{s.protected && <LockOutlined />}{conflictIds.has(s.id) && '! '}{width < 70 ? r.id.slice(-3) : release ? '上线投产' : r.name}</div>
                                    {width > 100 && <div style={{ fontSize: 9, opacity: 0.8 }}>{load(s)} 工作日{s.split ? ' · 手动拆分' : ''}{changed ? ' · 已修改' : ''}</div>}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div data-information-item-id="release_segments" data-control-id="release_segments-display" style={{ padding: '10px 16px', borderTop: `1px solid ${token.colorBorderSecondary}`, color: token.colorTextSecondary, fontSize: 12 }}>
            <Space wrap><Tag color="error">封网 01.18 — 01.22</Tag><span>封网期间研发工作日正常计算；符合条件的上线投产顺延至 01.25，绿色虚线段不可直接调整。</span><span>业务今天以前不作为新增排期空间。</span></Space>
          </div>
        </Card>

        <div style={{ marginTop: 12, padding: '12px 16px', borderRadius: token.borderRadius, border: `1px solid ${changes.length ? token.colorWarningBorder : token.colorBorderSecondary}`, background: changes.length ? token.colorWarningBg : token.colorBgContainer, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <Space><Badge status={changes.length ? 'warning' : 'success'} /><Typography.Text>{changes.length ? `${changes.length} 项需求待确认 · ${delayed} 项延期 · 最大延期 ${maxDelay} 工作日 · ${changes[0].name}` : '当前排期与已确认基线一致'}</Typography.Text></Space>
          <Space><Button type="link" data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开排期变更影响明细" onClick={() => open('impact')}>查看影响明细</Button><Button type="primary" disabled={!!locked.length} data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开影响分析以确认并回写" onClick={() => open('impact')}>确认并回写</Button></Space>
        </div>

        <Drawer
          placement="right"
          width={392}
          open={!!active}
          closable={false}
          mask={false}
          keyboard={!dialog}
          zIndex={1000}
          onClose={() => setSelection(null)}
          styles={{ body: { padding: 16, overflowY: 'auto' } }}
          afterOpenChange={isOpen => {
            if (isOpen && selection) document.getElementById(`detail-${selection.segment}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }}
        >
          {active && (
            <>
              <div data-information-item-id="requirement_identity" data-control-id="requirement_identity-display">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography.Text type="secondary">{active.id}</Typography.Text>
                  <Button size="small" type="text" icon={<CloseOutlined />} data-action-id="close_details" data-control-id="close_details-control" data-ui-effect="关闭需求详情抽屉并取消选择" onClick={() => setSelection(null)} />
                </div>
                <Typography.Title level={5} style={{ margin: '8px 0 12px' }}>{active.name || '未命名需求'}</Typography.Title>
                <Space><Tag color="processing">{stateOf(active)}</Tag><Tag>{active.priority || '中'}优先级</Tag><Typography.Text type="secondary">{active.segments.length} 段 · {new Set(active.segments.map(s => s.person)).size} 人</Typography.Text></Space>
              </div>
              <ProDescriptions column={1} size="small" title="需求业务属性" style={{ marginTop: 20 }} data-information-item-id="requirement_business_attributes" data-control-id="requirement_business_attributes-display">
                <ProDescriptions.Item label="条线 / 部门">{active.line} / {active.department || '—'}</ProDescriptions.Item>
                <ProDescriptions.Item label="需求负责人">{active.owner}</ProDescriptions.Item>
                <ProDescriptions.Item label="需求对接人">{active.contact}</ProDescriptions.Item>
                <ProDescriptions.Item label="关联实施组">{[...new Set(active.segments.map(s => s.team))].join('、')}</ProDescriptions.Item>
                <ProDescriptions.Item label="总工作量">{active.segments.reduce((n, s) => n + load(s), 0)} 人天</ProDescriptions.Item>
              </ProDescriptions>
              <ProDescriptions column={1} size="small" title="交付信息" data-information-item-id="delivery_information" data-control-id="delivery_information-display">
                <ProDescriptions.Item label="预计交付">{delivery(active)}</ProDescriptions.Item>
                <ProDescriptions.Item label="评审目标交付">{active.target || '—'}</ProDescriptions.Item>
                <ProDescriptions.Item label="距目标交付">{active.target ? `${delta(delivery(active), active.target)} 工作日` : '—'}</ProDescriptions.Item>
              </ProDescriptions>
              <div style={{ padding: 10, background: token.colorFillAlter, borderRadius: 6, fontSize: 12, marginBottom: 16 }}>本次调整影响：{impact.find(i => i.id === active.id) ? `${impact.find(i => i.id === active.id)?.types} · 交付变化 ${impact.find(i => i.id === active.id)?.shift} 工作日` : '与已确认基线一致'}</div>
              <div data-information-item-id="segment_details" data-control-id="segment_details-display">
                <Typography.Text strong>全部排期明细</Typography.Text>
                {ordered(active).map(s => (
                  <div key={s.id} id={`detail-${s.id}`} style={{ marginTop: 10, border: `1px ${s.role === '上线投产' ? 'dashed' : 'solid'} ${selection?.segment === s.id || hover === active.id ? token.colorPrimary : token.colorBorderSecondary}`, padding: 10, borderRadius: 6, background: selection?.segment === s.id ? token.colorPrimaryBg : undefined }}>
                    <Button type="text" block style={{ padding: 0, height: 'auto', textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal' }} data-action-id="select_segment" data-control-id="select_segment-control" data-ui-effect="选择明细排期段并同步甘特图高亮" onClick={() => setSelection({ requirement: active.id, segment: s.id })}>
                      <div><div style={{ fontSize: 11, color: token.colorTextSecondary }}>{numberOf(active, s)}</div><Typography.Text strong>{s.person} · {s.role}</Typography.Text><div style={{ fontSize: 12 }}>{s.team} · {s.start} — {s.end}</div><div style={{ fontSize: 12 }}>{load(s)} 工作日 / {load(s)} 人天 {s.protected && '· 强约束'} {s.split && '· 手动拆分'} {changes.some(r => r.id === active.id) && '· 已修改'}</div></div>
                    </Button>
                    {s.role !== '上线投产' && <Space size={0} wrap style={{ marginTop: 5 }}>
                      <Button size="small" type="link" disabled={selectedLocked} data-action-id="open_edit" data-control-id="open_edit-control" data-ui-effect="打开当前排期段编辑试算弹窗" onClick={() => {
                        setSelection({ requirement: active.id, segment: s.id });
const v = { person: s.person, start: s.start, workload: load(s), noRelease: !!s.noRelease };
                        form.setFieldsValue(v); setCandidate(v); setDialog('edit');
                      }}>编辑</Button>
                      <Button size="small" type="link" disabled={selectedLocked || load(s) < 2} data-action-id="open_split" data-control-id="open_split-control" data-ui-effect="打开当前排期段手动拆分弹窗" onClick={() => {
                        setSelection({ requirement: active.id, segment: s.id });
const v = { splitDate: nextWork(s.start), allocation: '按工作日分配' };
                        form.setFieldsValue(v); setCandidate(v); setDialog('split');
                      }}>拆分</Button>
                      <Button size="small" type="link" danger disabled={selectedLocked || active.segments.filter(t => t.role !== '上线投产').length < 2 || (s.role === '实施负责人' && active.segments.filter(t => t.role === '实施负责人').length === 1)} data-action-id="open_delete" data-control-id="open_delete-control" data-ui-effect="打开当前排期段删除确认弹窗" onClick={() => { setSelection({ requirement: active.id, segment: s.id }); setDialog('delete'); }}>删除</Button>
                      <Button size="small" type="link" disabled={selectedLocked} data-action-id="revert_segment" data-control-id="revert_segment-control" onClick={() => {
const old = BASELINE.find(r => r.id === active.id)?.segments.find(t => t.id === s.id);
                        if (!old) { msg.info('此段无基线对应安排，请使用全局回退'); return; }
                        commit(rows.map(r => r.id === active.id ? { ...r, segments: r.segments.map(t => t.id === s.id ? old : t) } : r));
                      }}>撤回此段修改</Button>
                    </Space>}
                  </div>
                ))}
              </div>
              <Button block style={{ marginTop: 12 }} icon={<PlusOutlined />} disabled={selectedLocked} data-action-id="open_add" data-control-id="open_add-control" data-ui-effect="打开当前需求新增排期段弹窗" onClick={() => open('add')}>新增排期段</Button>
              <div data-information-item-id="schedule_operation_rules" data-control-id="schedule_operation_rules-display" style={{ fontSize: 12, color: token.colorTextSecondary, lineHeight: 1.8, marginTop: 16 }}>
                工作日按统一业务日历计算，人天等于工作日数。通过编辑表单改期，不支持拖拽拉伸；应用后以当前段为锚点顺排，同人同角色同组的相邻段可合并，手动拆分段保留。编号按日期与人员连续生成。撤销回退上一步及连带结果；单段撤回恢复基线，放弃变更恢复全部未确认安排。
              </div>
            </>
          )}
        </Drawer>
      </div>

      <Modal
        open={!!dialog}
        title={dialog ? titles[dialog] : ''}
        centered
        zIndex={1100}
        width={dialog === 'impact' || dialog === 'audit' ? 900 : dialog === 'delete' || dialog === 'discard' ? 560 : 800}
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto', paddingTop: 12 } }}
        onCancel={close}
        closeIcon={<span data-action-id="close_dialog" data-control-id="close_dialog-control" data-ui-effect="关闭当前弹窗且不应用未确认输入"><CloseOutlined /></span>}
        footer={(
          <Space wrap>
            {dialog === 'impact' ? <Button data-action-id="return_to_adjustment" data-control-id="return_to_adjustment-control" data-ui-effect="关闭影响分析并返回继续调整" onClick={close}>返回继续调整</Button> : <Button data-action-id="close_dialog" data-control-id="close_dialog-control" data-ui-effect="关闭当前弹窗且保留已完成操作" onClick={close}>{['audit', 'log', 'export'].includes(dialog || '') ? '关闭' : '取消'}</Button>}
            {dialog === 'edit' && <><Button disabled={selectedLocked} data-action-id="revert_segment" data-control-id="revert_segment-control" onClick={() => { revert(); close(); }}>撤回此段修改</Button><Button type="primary" data-action-id="apply_edit" data-control-id="apply_edit-control" onClick={applyForm}>确认应用试算结果</Button></>}
            {dialog === 'add' && <Button type="primary" data-action-id="add_segment" data-control-id="add_segment-control" onClick={applyForm}>确认新增排期段</Button>}
            {dialog === 'split' && <Button type="primary" data-action-id="split_segment" data-control-id="split_segment-control" onClick={applyForm}>确认手动拆分</Button>}
            {dialog === 'delete' && <Button danger type="primary" data-action-id="delete_segment" data-control-id="delete_segment-control" onClick={() => {
              if (active && selected) commit(rows.map(r => r.id === active.id ? { ...r, segments: r.segments.filter(s => s.id !== selected.id && s.parent !== selected.id) } : r));
              setSelection(null); close();
            }}>确认删除排期段</Button>}
            {dialog === 'discard' && <Button danger type="primary" data-action-id="discard_changes" data-control-id="discard_changes-control" onClick={() => { if (locked.length) return; setRows(BASELINE); setHistory([]); setSelection(null); close(); }}>确认放弃变更</Button>}
            {dialog === 'impact' && <Button type="primary" disabled={!changes.length || !!locked.length} data-action-id="submit_audit" data-control-id="submit_audit-control" data-action-step-id="show_application" data-ui-effect="展示排期变更申请及审核中状态" onClick={() => {
              if (!changes.length || locked.length) return;
              if (changes.some(r => !r.segments.some(s => s.role === '实施负责人') || r.segments.some(s => PEOPLE.find(p => p.name === s.person)?.team !== s.team))) { msg.warning('排期须保留实施负责人且人员与实施组一致'); return; }
              setApplication({ id: `LOCAL-${Date.now()}`, time: new Date().toLocaleString('zh-CN', { hour12: false }) });
              setLocked([...new Set(changes.flatMap(r => r.segments.map(s => s.team)))]);
              setDialog('audit');
            }}>确认整体提交审核</Button>}
          </Space>
        )}
      >
        {(dialog === 'edit' || dialog === 'add' || dialog === 'split') && (
          <Form form={form} layout="vertical" onValuesChange={(_, all) => setCandidate(all)}>
            <Row gutter={24}>
              <Col xs={24} md={12}>
                {dialog !== 'split' && <>
                  <Form.Item name="person" label="实施人员" rules={[{ required: true, message: '请选择实施人员' }]}><Select options={PEOPLE.map(p => ({ value: p.name, label: `${p.name} · ${p.team}`, disabled: locked.includes(p.team) }))} /></Form.Item>
                  <Typography.Paragraph type="secondary">对应团队：{candidateTeam || '—'}</Typography.Paragraph>
                  {dialog === 'add' && <Form.Item name="role" label="角色" rules={[{ required: true }]}><Select options={['实施参与人', '实施负责人'].map(value => ({ value }))} /></Form.Item>}
                  <Form.Item name="start" label="开始日期" rules={dialog === 'add' ? [{ required: true, message: '请选择开始日期' }] : []}><Input type="date" /></Form.Item>
                  {dialog === 'edit' ? <>
                    <Form.Item name="workload" label="工作量（工作日 / 人天）"><InputNumber min={1} max={260} step={1} precision={0} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="noRelease" valuePropName="checked"><Checkbox>不涉及上线投产</Checkbox></Form.Item>
                    <Button type="link" data-action-id="simulate_edit" data-control-id="simulate_edit-control" onClick={() => setCandidate(form.getFieldsValue())}>修改候选安排并试算</Button>
                  </> : <>
                    <Form.Item name="end" label="结束日期" rules={[{ required: true, message: '请选择结束日期' }]}><Input type="date" /></Form.Item>
                    <Button type="link" data-action-id="configure_add" data-control-id="configure_add-control" data-ui-effect="显示当前新增排期人员角色与日期" onClick={() => setCandidate(form.getFieldsValue())}>填写新增排期安排</Button>
                  </>}
                </>}
                {dialog === 'split' && <>
                  <Form.Item name="splitDate" label="第二段开始日" rules={[{ required: true, message: '请选择拆分日' }]}><Input type="date" /></Form.Item>
                  <Form.Item name="allocation" label="分配方式"><Select options={[{ value: '按工作日分配' }]} /></Form.Item>
                  <Button type="link" data-action-id="preview_split" data-control-id="preview_split-control" onClick={() => setCandidate(form.getFieldsValue())}>更新拆分预览</Button>
                </>}
              </Col>
              <Col xs={24} md={12}>
                {dialog === 'edit' && selected && active && <Card size="small" title="当前摘要与即时试算" data-information-item-id="edit_simulation" data-control-id="edit_simulation-display">
                  <ProDescriptions column={1} size="small">
                    <ProDescriptions.Item label="原安排">{selected.person} · {selected.start} — {selected.end} · {load(selected)} 人天</ProDescriptions.Item>
                    <ProDescriptions.Item label="候选安排">{candidate.person} / {candidateTeam}<br />{candidateStart} — {candidateEnd} · {days(candidateStart, candidateEnd)} 人天</ProDescriptions.Item>
                    <ProDescriptions.Item label="原交付">{delivery(active)}</ProDescriptions.Item>
                    <ProDescriptions.Item label="试算交付">{[candidateEnd, ...active.segments.filter(s => s.id !== selected.id && s.parent !== selected.id).map(s => s.end)].sort().pop()}</ProDescriptions.Item>
                    <ProDescriptions.Item label="本段变化">{delta(selected.end, candidateEnd)} 工作日</ProDescriptions.Item>
                    <ProDescriptions.Item label="人员重叠">{previewOverlap} 段</ProDescriptions.Item>
                    <ProDescriptions.Item label="强约束">{selected.protected && (candidateStart !== selected.start || candidateEnd !== selected.end) ? '候选安排违反强约束，请核对' : '未发现强约束违反'}</ProDescriptions.Item>
                    <ProDescriptions.Item label="封网上线">{candidateEnd >= '2027-01-18' && candidateEnd <= '2027-01-22' && !candidate.noRelease ? '追加 2027-01-25 上线投产段' : '不追加上线投产段'}</ProDescriptions.Item>
                  </ProDescriptions>
                  <Alert type="info" message="本段试算不改变排期；完整连带影响以应用后的影响清单为准。" />
                </Card>}
                {dialog === 'add' && <Card size="small" title="新增排期安排"><Typography.Paragraph>{candidate.person} · {candidateTeam}</Typography.Paragraph><Typography.Paragraph>{candidate.role}</Typography.Paragraph><Typography.Paragraph>{candidate.start} — {candidate.end}</Typography.Paragraph><Alert type="info" message="校验通过后按区间工作日计算人天，仅加入当前需求的工作副本。" /></Card>}
                {dialog === 'split' && selected && active && <Card size="small" title="两段预览" data-information-item-id="split_preview" data-control-id="split_preview-display">
                  {candidate.splitDate > selected.start && candidate.splitDate <= selected.end && working(candidate.splitDate) ? <>
                    <Typography.Paragraph>{numberOf(active, selected)}<br />{selected.start} — {prevWork(candidate.splitDate)}<br />{days(selected.start, prevWork(candidate.splitDate))} 工作日 / 人天</Typography.Paragraph>
                    <Typography.Paragraph>{active.id}-{String(ordered(active).findIndex(s => s.id === selected.id) + 2).padStart(2, '0')}<br />{candidate.splitDate} — {selected.end}<br />{days(candidate.splitDate, selected.end)} 工作日 / 人天</Typography.Paragraph>
                  </> : <Alert type="warning" message="请选择有效的段内工作日。" />}
                  <Typography.Text type="secondary">人员、团队与角色沿用原段。各段人天等于各自工作日数，总工作量守恒，最终编号随全部排期连续重排。</Typography.Text>
                </Card>}
              </Col>
            </Row>
          </Form>
        )}

        {(dialog === 'delete' || dialog === 'discard') && <div data-information-item-id="destructive_change_summary" data-control-id="destructive_change_summary-display">
          <Alert type="warning" showIcon message={dialog === 'delete' ? '确认移除此普通排期段？' : `确认放弃 ${changes.length} 项需求的未确认变更？`} />
          <Typography.Paragraph style={{ marginTop: 16 }}>{dialog === 'delete' && selected ? `${selected.person} · ${selected.start} — ${selected.end} · ${load(selected)} 人天。删除后重新计算预计交付，并尝试相关安排补位与相邻合并，完整影响以更新后的影响清单为准。` : '恢复最近已确认基线，清空可撤销历史；不恢复更早正式历史，也不撤回审核申请。'}</Typography.Paragraph>
          <Typography.Text type="secondary">仅改变工作副本，不直接改变正式排期。</Typography.Text>
        </div>}

        {(dialog === 'impact' || dialog === 'audit') && <>
          {dialog === 'audit' && <div data-information-item-id="audit_application" data-control-id="audit_application-display">
            <Alert type="info" showIcon message="工作副本已进入本地模拟审核中，尚未正式回写。" description="独立预览不接入审批系统；下列为本地申请标识，并非正式申请编号。" style={{ marginBottom: 16 }} />
            <ProDescriptions column={2} size="small">
              <ProDescriptions.Item label="正式申请编号">—（未接入正式审批）</ProDescriptions.Item>
              <ProDescriptions.Item label="本地申请标识">{application?.id}</ProDescriptions.Item>
              <ProDescriptions.Item label="提交时间">{application?.time}</ProDescriptions.Item>
              <ProDescriptions.Item label="审核状态"><Tag color="processing">审核中（本地模拟）</Tag></ProDescriptions.Item>
              <ProDescriptions.Item label="涉及需求">{changes.length} 项</ProDescriptions.Item>
              <ProDescriptions.Item label="延期 / 最大延期">{delayed} 项 / {maxDelay} 工作日</ProDescriptions.Item>
            </ProDescriptions>
            <Typography.Paragraph type="secondary">任务中心单级审批；本页面不提供审批办理入口。提交不更新正式排期或已确认基线。</Typography.Paragraph>
          </div>}
          <Row gutter={[12, 12]} data-information-item-id="impact_summary" data-control-id="impact_summary-display" style={{ marginBottom: 20 }}>
            <Col span={6}><Card size="small"><Statistic title="受影响需求" value={changes.length} suffix="项" /></Card></Col>
            <Col span={6}><Card size="small"><Statistic title="交付延期" value={delayed} suffix="项" /></Card></Col>
            <Col span={6}><Card size="small"><Statistic title="最大延期" value={maxDelay} suffix="工作日" /></Card></Col>
            <Col span={6}><Card size="small"><Statistic title="超出目标交付" value={impact.filter(i => i.risk === '调整后超期').length} suffix="项" /></Card></Col>
          </Row>
          <ProTable data-information-item-id="impact_details" data-control-id="impact_details-display" columns={impactColumns} dataSource={impact} rowKey="id" search={false} options={false} pagination={false} size="small" scroll={{ x: 1010 }} />
          {dialog === 'impact' && <div style={{ marginTop: 18 }}><Typography.Paragraph>变更说明（非必填）</Typography.Paragraph><Input.TextArea rows={3} value={remark} placeholder="填写本次排期调整的业务说明" data-action-id="edit_remark" data-control-id="edit_remark-control" data-ui-effect="更新当前申请的非必填变更说明" onChange={e => setRemark(e.target.value)} /></div>}
        </>}

        {dialog === 'log' && <div data-information-item-id="change_log" data-control-id="change_log-display"><Typography.Paragraph type="secondary">按时间倒序展示最近四十次正式回写记录，每条最多展示前八项摘要。工作副本调整及审核提交不计入正式回写日志。</Typography.Paragraph><Empty description="暂无记录" /></div>}

        {dialog === 'export' && <div data-information-item-id="ledger_exchange" data-control-id="ledger_exchange-display">
          <Alert showIcon type="info" message="导出当前全量工作副本，不受筛选条件影响。" description="文件名包含业务日期。JSON 不包含历史基线、变更日志和审批记录，不是完整历史备份；导入后仍需影响评审及提交审核。" />
          <Space wrap style={{ margin: '24px 0' }}>
            <Button icon={<DownloadOutlined />} type="primary" data-action-id="export_json" data-control-id="export_json-control" onClick={() => download('json')}>全量 JSON</Button>
            <Button icon={<DownloadOutlined />} data-action-id="export_csv" data-control-id="export_csv-control" onClick={() => download('csv')}>全量 CSV</Button>
            <Upload data-action-id="import_json" data-control-id="import_json-control" accept=".json,application/json" showUploadList={false} beforeUpload={file => {
              if (locked.length) { msg.warning('审核中实施组不可被导入改变'); return false; }
const reader = new FileReader();
              reader.onload = () => {
                try {
const parsed = JSON.parse(String(reader.result));
const imported = parsed.requirements;
                  if (!Array.isArray(imported) || !imported.length || imported.some((r: any) => !r.id || !r.name || !Array.isArray(r.segments) || !r.segments.length || !r.segments.some((s: any) => s.role === '实施负责人') || r.segments.some((s: any) => !s.id || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.end < s.start || !PEOPLE.some(p => p.name === s.person && p.team === s.team)))) throw new Error('台账为空或排期字段无法处理');
                  if (new Set(imported.map((r: Requirement) => r.id)).size !== imported.length) throw new Error('需求编号重复');
                  commit(imported); setFilters(emptyFilters); setSelection(null); msg.success('已导入工作副本，请核对影响后提交审核');
                } catch (error) { msg.error(error instanceof Error ? error.message : 'JSON 解析失败，原排期未改变'); }
              };
              reader.onerror = () => msg.error('文件读取失败，原排期未改变');
              reader.readAsText(file);
              return false;
            }}>
              <Button disabled={!!locked.length} data-action-id="import_json" data-control-id="import_json-control">选择 JSON 并导入</Button>
            </Upload>
          </Space>
          <Typography.Paragraph type="secondary">CSV 按排期段平铺为固定十八列，包含需求业务属性、交付日期、排期编号、实施组与人员、角色、起止日期、工作日及工作量，可直接用于 Excel 分析。</Typography.Paragraph>
        </div>}
      </Modal>
    </div>
  );
};

export default DevelopmentRequirementScheduleReviewConsole;