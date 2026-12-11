import React from 'react';
import { ProCard, ProDescriptions, ProTable, type ProColumns } from '@ant-design/pro-components';
import { Alert, Badge, Button, Checkbox, Divider, Drawer, Empty, Form, Input, InputNumber, Modal, Select, Space, Statistic, Tag, Typography, theme, message } from 'antd';
import { UndoOutlined, DownloadOutlined, HistoryOutlined, SearchOutlined, MinusOutlined, PlusOutlined, AimOutlined, LockOutlined, ReloadOutlined } from '@ant-design/icons';

type Segment = {
  id: string;
  person: string;
  team: string;
  role: string;
  start: string;
  end: string;
  strong?: string;
  automatic?: boolean;
  manual?: boolean;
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
type Dialog = 'edit' | 'add' | 'split' | 'delete' | 'discard' | 'impact' | 'approval' | 'log' | 'export' | null;

const teams = ['零售应用组', '批发应用组', '中后台应用组'];
const people = [
  { name: '张晨', team: teams[0] }, { name: '李悦', team: teams[0] }, { name: '王宁', team: teams[0] },
  { name: '刘洋', team: teams[1] }, { name: '陈静', team: teams[1] }, { name: '赵磊', team: teams[1] },
  { name: '孙敏', team: teams[2] }, { name: '周航', team: teams[2] }, { name: '吴桐', team: teams[2] },
];
const today = '2027-01-12';
const holidays = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-02-10', '2027-02-11'];
const makeupDays = ['2027-02-04', '2027-02-14'];
const dateAdd = (date: string, n: number) => {
const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const isWorkday = (date: string) => makeupDays.includes(date) || (!holidays.includes(date) && ![0, 6].includes(new Date(`${date}T12:00:00`).getDay()));
const workdays = (start: string, end: string) => {
  let count = 0;
  for (let d = start; d <= end; d = dateAdd(d, 1)) if (isWorkday(d)) count++;
  return count;
};
const nextWorkday = (date: string) => {
  let d = dateAdd(date, 1);
  while (!isWorkday(d)) d = dateAdd(d, 1);
  return d;
};
const finish = (start: string, amount: number) => {
  let d = start;
  while (!isWorkday(d)) d = dateAdd(d, 1);
  for (let n = 1; n < Math.max(1, amount); n++) d = nextWorkday(d);
  return d;
};
const signedDays = (a: string, b: string) => a === b ? 0 : a < b ? workdays(dateAdd(a, 1), b) : -workdays(dateAdd(b, 1), a);
const delivery = (r: Requirement) => r.segments.map(s => s.end).sort().at(-1) || '';
const status = (r: Requirement) => ['待评审', '评审中'].includes(r.accepted) ? '待评审' : r.segments.some(s => s.start <= today) ? '实施中' : '排期中';
const workload = (r: Requirement) => r.segments.reduce((a, s) => a + workdays(s.start, s.end), 0);
const clone = (rows: Requirement[]): Requirement[] => JSON.parse(JSON.stringify(rows));

const mockData: Requirement[] = [
  { id: 'XA2027001', name: '手机银行客户旅程优化', line: '零金', department: '个人金融部', owner: '许妍', contact: '李悦', priority: '高', accepted: '已受理', target: '2027-01-22', segments: [
    { id: 'XA2027001-01', person: '张晨', team: teams[0], role: '实施负责人', start: '2027-01-04', end: '2027-01-15', strong: '2027-01-15' },
    { id: 'XA2027001-02', person: '李悦', team: teams[0], role: '实施参与人', start: '2027-01-18', end: '2027-01-22' },
    { id: 'XA2027001-03', person: '李悦', team: teams[0], role: '上线投产', start: '2027-01-25', end: '2027-01-25', automatic: true },
  ] },
  { id: 'XA2027002', name: '财富产品适当性校验', line: '零金', department: '个人金融部', owner: '许妍', contact: '王宁', priority: '中', accepted: '已受理', target: '2027-02-02', segments: [
    { id: 'XA2027002-01', person: '张晨', team: teams[0], role: '实施负责人', start: '2027-01-13', end: '2027-01-26' },
    { id: 'XA2027002-02', person: '王宁', team: teams[0], role: '实施参与人', start: '2027-01-27', end: '2027-02-02' },
  ] },
  { id: 'XA2027003', name: '企业网银批量支付升级', line: '公金', department: '公司金融部', owner: '高远', contact: '刘洋', priority: '高', accepted: '已受理', target: '2027-01-29', segments: [
    { id: 'XA2027003-01', person: '刘洋', team: teams[1], role: '实施负责人', start: '2027-01-06', end: '2027-01-19' },
    { id: 'XA2027003-02', person: '陈静', team: teams[1], role: '实施参与人', start: '2027-01-20', end: '2027-01-29' },
  ] },
  { id: 'XA2027004', name: '供应链融资额度管理', line: '公金', department: '公司金融部', owner: '高远', contact: '赵磊', priority: '中', accepted: '待评审', target: '2027-02-18', segments: [
    { id: 'XA2027004-01', person: '赵磊', team: teams[1], role: '实施负责人', start: '2027-01-26', end: '2027-02-04' },
    { id: 'XA2027004-02', person: '刘洋', team: teams[1], role: '实施参与人', start: '2027-02-12', end: '2027-02-18' },
  ] },
  { id: 'XA2027005', name: '反洗钱名单实时核验', line: '风险合规', department: '风险管理部', owner: '郑琳', contact: '孙敏', priority: '高', accepted: '已受理', target: '2027-01-28', segments: [
    { id: 'XA2027005-01', person: '孙敏', team: teams[2], role: '实施负责人', start: '2027-01-05', end: '2027-01-18', strong: '2027-01-18' },
    { id: 'XA2027005-02', person: '周航', team: teams[2], role: '实施参与人', start: '2027-01-19', end: '2027-01-28' },
  ] },
  { id: 'XA2027006', name: '监管报送数据质量检查', line: '风险合规', department: '风险管理部', owner: '郑琳', contact: '吴桐', priority: '中', accepted: '已受理', target: '2027-02-03', segments: [
    { id: 'XA2027006-01', person: '吴桐', team: teams[2], role: '实施负责人', start: '2027-01-13', end: '2027-02-03' },
  ] },
  { id: 'XA2027007', name: '客户积分权益对接', line: '零金', department: '个人金融部', owner: '许妍', contact: '李悦', priority: '中', accepted: '评审中', target: '2027-02-19', segments: [
    { id: 'XA2027007-01', person: '李悦', team: teams[0], role: '实施负责人', start: '2027-02-01', end: '2027-02-19' },
  ] },
  { id: 'XA2027008', name: '对公账户开户流程改造', line: '公金', department: '运营管理部', owner: '徐清', contact: '陈静', priority: '中', accepted: '已受理', target: '2027-02-23', segments: [
    { id: 'XA2027008-01', person: '陈静', team: teams[1], role: '实施负责人', start: '2027-02-01', end: '2027-02-23' },
  ] },
  { id: 'XA2027009', name: '运营工单分派规则优化', line: '其他中后台', department: '运营管理部', owner: '徐清', contact: '周航', priority: '中', accepted: '已受理', target: '2027-02-25', segments: [
    { id: 'XA2027009-01', person: '周航', team: teams[2], role: '实施负责人', start: '2027-02-01', end: '2027-02-25' },
  ] },
  { id: 'XA2027010', name: '零售客户标签服务', line: '零金', department: '个人金融部', owner: '许妍', contact: '王宁', priority: '中', accepted: '已受理', target: '2027-02-26', segments: [
    { id: 'XA2027010-01', person: '王宁', team: teams[0], role: '实施负责人', start: '2027-02-12', end: '2027-02-26' },
  ] },
];

const DevelopmentRequirementScheduleReviewConsole: React.FC = () => {
const { token } = theme.useToken();
const [toast, contextHolder] = message.useMessage();
const [rows, setRows] = React.useState(() => clone(mockData));
const [history, setHistory] = React.useState<Requirement[][]>([]);
const [keyword, setKeyword] = React.useState('');
const [filters, setFilters] = React.useState<Record<string, string | undefined>>({});
const [selection, setSelection] = React.useState<{ requirement: string; segment: string } | null>(null);
const [hover, setHover] = React.useState<string | null>(null);
const [dialog, setDialog] = React.useState<Dialog>(null);
const [zoom, setZoom] = React.useState(2);
const [locked, setLocked] = React.useState<string[]>([]);
const [application, setApplication] = React.useState<{ id: string; time: string; count: number; delay: number; maximum: number } | null>(null);
const [logs, setLogs] = React.useState<{ id: string; time: string; count: number; delay: number; maximum: number; summaries: string[] }[]>([]);
const [form] = Form.useForm();
const values = Form.useWatch([], form) || {};
const timeline = React.useRef<HTMLDivElement>(null);
const widths = [8, 10, 12, 14, 17, 20, 24, 30];
const px = widths[zoom];
const dates = React.useMemo(() => {
const result: string[] = [];
    for (let d = '2026-12-28'; d <= '2027-02-28'; d = dateAdd(d, 1)) if (isWorkday(d)) result.push(d);
    return result;
  }, []);
const allSegments = rows.flatMap(r => r.segments.map(s => ({ ...s, requirement: r })));
const conflicts = allSegments.flatMap((a, i) => allSegments.slice(i + 1).filter(b => a.person === b.person && a.requirement.id !== b.requirement.id && a.start <= b.end && b.start <= a.end).map(b => [a, b]));
const conflictIds = new Set(conflicts.flatMap(pair => pair.map(s => s.requirement.id)));
const signature = (r?: Requirement) => r ? JSON.stringify(r.segments.map(({ id, ...s }) => s).sort((a, b) => a.start.localeCompare(b.start) || a.person.localeCompare(b.person))) : '';
const changed = rows.filter(r => signature(r) !== signature(mockData.find(b => b.id === r.id)));
const removed = mockData.filter(b => !rows.some(r => r.id === b.id));
const changedCount = changed.length + removed.length;
const impact = [...changed, ...removed].map(r => {
const baseline = mockData.find(b => b.id === r.id);
const current = rows.find(b => b.id === r.id);
const original = baseline ? delivery(baseline) : '';
const updated = current ? delivery(current) : '';
const days = original && updated ? signedDays(original, updated) : 0;
const risk = !original || !updated ? '结构变更' : updated > r.target
      ? original > r.target ? '存量超期' : '调整后超期'
      : days > 7 ? '延期较大' : days > 0 ? '交付顺延' : days < 0 ? '交付提前' : '已调整';
    return {
      id: r.id, name: r.name, original, updated, days, risk,
      summary: `${baseline?.segments.length || 0} → ${current?.segments.length || 0} 段`,
      type: !baseline ? '新增需求' : !current ? '需求移出' : current.segments.length > baseline.segments.length ? '拆分、排期重组' : current.segments.length < baseline.segments.length ? '排期删除' : '工期调整、人员调整、工作量调整',
      persons: [...new Set([...(baseline?.segments || []), ...(current?.segments || [])].map(s => s.person))].join('、'),
    };
  });
const delayCount = impact.filter(r => r.days > 0).length;
const maximum = Math.max(0, ...impact.map(r => r.days));
const visible = rows.filter(r => {
    if (delivery(r) < today) return false;
const text = [r.id, r.name, r.line, r.department, r.owner, r.contact, ...r.segments.flatMap(s => [s.team, s.person])].join(' ').toLowerCase();
    return text.includes(keyword.trim().toLowerCase())
      && (!filters.line || r.line === filters.line)
      && (!filters.department || r.department === filters.department)
      && (!filters.requirement || r.id === filters.requirement)
      && (!filters.team || r.segments.some(s => s.team === filters.team))
      && (!filters.status || status(r) === filters.status)
      && (!filters.risk || (filters.risk === '人员冲突' ? conflictIds.has(r.id) : filters.risk === '超期' ? delivery(r) > r.target : r.segments.length >= 2));
  });
const selectedRequirement = selection ? visible.find(r => r.id === selection.requirement) : undefined;
const selectedSegment = selectedRequirement?.segments.find(s => s.id === selection?.segment);
const visibleSegments = visible.flatMap(r => r.segments.map(s => ({ ...s, requirement: r })));
const participantCount = new Set(visibleSegments.map(s => s.person)).size;
const totalWorkload = visible.reduce((sum, r) => sum + workload(r), 0);
const selectedLocked = !!selectedRequirement?.segments.some(s => locked.includes(s.team));
const reset = () => { setKeyword(''); setFilters({}); };
const commit = (next: Requirement[]) => {
    if (locked.some(team => JSON.stringify(rows.flatMap(r => r.segments.filter(s => s.team === team))) !== JSON.stringify(next.flatMap(r => r.segments.filter(s => s.team === team))))) {
      toast.warning('审核中实施组排期不可调整'); return false;
    }
    setHistory(h => [...h.slice(-59), clone(rows)]);
    next.forEach(r => {
      r.segments.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.person.localeCompare(b.person));
      r.segments.forEach((s, i) => { s.id = `${r.id}-${String(i + 1).padStart(2, '0')}`; });
    });
    setRows(next);
    toast.success('候选排期已更新，正式基线保持不变');
    return true;
  };
const undo = () => {
    if (!history.length || locked.length) return;
    setRows(clone(history[history.length - 1]));
    setHistory(h => h.slice(0, -1));
    setSelection(null);
    toast.success('已撤销上一步');
  };
const open = (kind: Dialog) => {
    if (['edit', 'add', 'split', 'delete'].includes(kind || '') && selectedLocked) return;
    if (kind === 'impact' && !changedCount) { toast.info('当前排期与已确认基线一致'); return; }
    if (kind === 'split' && selectedSegment && workdays(selectedSegment.start, selectedSegment.end) < 2) { toast.warning('不足两个工作日，无法拆分'); return; }
    if (kind === 'delete' && selectedRequirement && selectedRequirement.segments.filter(s => !s.automatic).length <= 1) { toast.warning('不能删除需求最后一段'); return; }
    form.resetFields();
    if (kind === 'edit' && selectedSegment) form.setFieldsValue({ person: selectedSegment.person, start: selectedSegment.start, amount: workdays(selectedSegment.start, selectedSegment.end), noRelease: false });
    if (kind === 'add') form.setFieldsValue({ person: people[0].name, role: '实施参与人', start: nextWorkday(today), end: finish(nextWorkday(today), 10) });
    if (kind === 'split' && selectedSegment) form.setFieldsValue({ split: nextWorkday(selectedSegment.start), allocation: '按工作日分配' });
    setDialog(kind);
  };
const synchronizeRelease = (r: Requirement, segment: Segment, noRelease: boolean) => {
    r.segments = r.segments.filter(s => !(s.automatic && s.person === segment.person && s.start === '2027-01-25'));
    if (!noRelease && segment.end >= '2027-01-18' && segment.end <= '2027-01-22') {
      r.segments.push({ id: '', person: segment.person, team: segment.team, role: '上线投产', start: '2027-01-25', end: '2027-01-25', automatic: true });
    }
  };
const apply = async () => {
    try {
const v = await form.validateFields();
const next = clone(rows);
const r = next.find(item => item.id === selectedRequirement?.id);
const s = r?.segments.find(item => item.id === selectedSegment?.id);
      if (!r) return;
      if (dialog === 'edit' && s) {
        let start = v.start || s.start;
        while (!isWorkday(start)) start = dateAdd(start, 1);
        if (s.start > today && start < nextWorkday(today)) { toast.error('未来普通段不得早于下一工作日'); return; }
        s.person = v.person;
        s.team = people.find(p => p.name === v.person)!.team;
        s.start = start;
        s.end = finish(start, Math.max(1, Math.floor(v.amount || 1)));
        synchronizeRelease(r, s, !!v.noRelease);
      }
      if (dialog === 'add') {
        if (v.start < nextWorkday(today) || v.end < v.start) { toast.error('日期无效：开始不得早于下一工作日，结束不得早于开始'); return; }
const added: Segment = { id: '', person: v.person, team: people.find(p => p.name === v.person)!.team, role: v.role, start: v.start, end: v.end };
        r.segments.push(added);
        synchronizeRelease(r, added, false);
      }
      if (dialog === 'split' && s) {
        if (!isWorkday(v.split) || v.split <= s.start || v.split > s.end) { toast.error('拆分日须为原段开始之后、结束之前或当天的工作日'); return; }
        let previous = dateAdd(v.split, -1);
        while (!isWorkday(previous)) previous = dateAdd(previous, -1);
        r.segments.push({ ...s, id: '', start: v.split, manual: true });
        s.end = previous;
        s.manual = true;
      }
      if (commit(next)) { setDialog(null); setSelection(null); }
    } catch { /* Form displays validation errors locally. */ }
  };
const removeSegment = () => {
    if (!selectedRequirement || !selectedSegment) return;
const next = clone(rows);
const r = next.find(item => item.id === selectedRequirement.id)!;
const remaining = r.segments.filter(s => s.id !== selectedSegment.id && !(s.automatic && s.person === selectedSegment.person));
    if (!remaining.some(s => s.role === '实施负责人')) { toast.error('删除不得造成需求失去全部实施负责人'); return; }
    r.segments = remaining;
    if (commit(next)) { setDialog(null); setSelection(null); }
  };
const autoSchedule = () => {
const next = clone(rows);
    people.forEach(person => {
      if (locked.includes(person.team)) return;
const segments = next.flatMap(r => r.segments).filter(s => s.person === person.name && !s.automatic).sort((a, b) => a.start.localeCompare(b.start));
      let end = '';
      segments.forEach(s => {
        if (end && s.start <= end) {
const amount = workdays(s.start, s.end);
          s.start = nextWorkday(end);
          s.end = finish(s.start, amount);
        }
        end = s.end;
      });
    });
    if (JSON.stringify(next) === JSON.stringify(rows)) toast.info('当前排期无需调整');
    else commit(next);
  };
const download = (content: string, ext: string) => {
const url = URL.createObjectURL(new Blob([content], { type: ext === 'json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8' }));
const a = document.createElement('a');
    a.href = url; a.download = `研发排期_${today}.${ext}`; a.click();
    URL.revokeObjectURL(url);
    toast.success('排期数据已导出');
  };
const exportCSV = () => {
const headers = ['需求编号', '需求名称', '业务条线', '需求部门', '需求负责人', '需求对接人', '需求状态', '优先级', '目标交付日', '预计交付日', '排期编号', '实施组', '实施人员', '角色', '开始日期', '结束日期', '工作日', '工作量（人天）'];
const cells = rows.flatMap(r => r.segments.map(s => [r.id, r.name, r.line, r.department, r.owner, r.contact, status(r), r.priority, r.target, delivery(r), s.id, s.team, s.person, s.role, s.start, s.end, workdays(s.start, s.end), workdays(s.start, s.end)]));
    download('\uFEFF' + [headers, ...cells].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n'), 'csv');
  };
const submit = () => {
    if (!changedCount || changed.some(r => r.segments.some(s => locked.includes(s.team)))) { toast.warning('无可提交变更或涉及审核中实施组'); return; }
    Modal.confirm({
      title: '确认整体提交审核',
      content: '将提交全部发起和连带影响范围的完整人员排期；提交成功不等于正式生效。',
      okText: '确认提交', cancelText: '取消',
      onOk: () => {
const result = { id: `SQ${today.replace(/-/g, '')}${String(logs.length + 1).padStart(3, '0')}`, time: new Date().toLocaleString('zh-CN'), count: changedCount, delay: delayCount, maximum };
        setApplication(result);
        setLocked([...new Set(changed.flatMap(r => r.segments.map(s => s.team)))]);
        setLogs(previous => [{ ...result, summaries: impact.map(i => `${i.id} ${i.name}：${i.risk}，${i.days > 0 ? '+' : ''}${i.days} 工作日`) }, ...previous].slice(0, 40));
        setDialog('approval');
        toast.success('排期变更已提交审批');
      },
      okButtonProps: { 'data-action-id': 'submit_review', 'data-control-id': 'submit_review-control' } as React.ComponentProps<typeof Button>,
      cancelButtonProps: { 'data-action-id': 'close_dialog', 'data-control-id': 'close_dialog-control', 'data-ui-effect': '取消整体提交确认' } as React.ComponentProps<typeof Button>,
    });
  };
const impactColumns: ProColumns<(typeof impact)[number]>[] = [
    { title: '需求编号 / 名称', dataIndex: 'name', width: 200, render: (_, r) => <><Typography.Text type="secondary">{r.id}</Typography.Text><div>{r.name}</div></> },
    { title: '变化段数 / 类型', dataIndex: 'summary', width: 160, render: (_, r) => <>{r.summary}<div style={{ color: token.colorTextSecondary }}>{r.type}</div></> },
    { title: '原交付', dataIndex: 'original', width: 108 },
    { title: '新交付', dataIndex: 'updated', width: 108 },
    { title: '工作日变化', dataIndex: 'days', width: 100, render: (_, r) => <Typography.Text type={r.days > 0 ? 'warning' : undefined}>{r.days > 0 ? '+' : ''}{r.days}</Typography.Text> },
    { title: '影响人员', dataIndex: 'persons', width: 140 },
    { title: '风险标签', dataIndex: 'risk', width: 110, render: (_, r) => <Tag color={r.risk.includes('超期') ? 'error' : r.days > 0 ? 'warning' : 'default'}>{r.risk}</Tag> },
  ];
const panelStyle: React.CSSProperties = { border: `1px solid ${token.colorBorderSecondary}`, borderRadius: token.borderRadiusLG, background: token.colorBgContainer };
const trialStart = values.start || selectedSegment?.start || nextWorkday(today);
const trialEnd = finish(trialStart, Math.max(1, Math.floor(values.amount || 1)));
const titleMap: Record<Exclude<Dialog, null>, string> = { edit: '编辑排期段·试算', add: '新增排期段', split: '拆分排期段', delete: '删除排期段', discard: '放弃变更', impact: '排期变更影响分析', approval: '排期变更已提交审批', log: '排期变更日志', export: '导出排期数据' };

  return (
    <div style={{ padding: 24 }}>
      {contextHolder}
      <div
        tabIndex={0}
        style={{ outline: 'none', color: token.colorText }}
        onKeyDown={e => {
const target = e.target as HTMLElement;
const entering = !!target.closest('input,textarea,[contenteditable="true"],.ant-select');
          if (e.key === 'Escape') { if (dialog) setDialog(null); else setSelection(null); }
          if (!entering && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
          if (!entering && !dialog && ['Delete', 'Backspace'].includes(e.key) && selectedSegment && !selectedSegment.automatic) { e.preventDefault(); open('delete'); }
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          <div data-information-item-id="workspace_identity" data-control-id="workspace_identity-display">
            <Space align="start">
              <div style={{ width: 42, height: 42, borderRadius: token.borderRadiusLG, background: token.colorPrimaryBg, color: token.colorPrimary, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 20 }}>研</div>
              <div>
                <Typography.Title level={4} style={{ margin: '0 0 4px' }}>研发需求排期评审台</Typography.Title>
                <Typography.Text type="secondary">西安分行数字金融委员会</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  <Typography.Text strong>研发人员排期总表</Typography.Text>
                  <Typography.Text type="secondary">　{teams.length} 个在排团队 · {new Set(allSegments.map(s => s.person)).size} 人 · {rows.length} 项需求</Typography.Text>
                </div>
              </div>
            </Space>
          </div>
          <Space wrap>
            <Button icon={<UndoOutlined />} disabled={!history.length || !!locked.length} onClick={undo} data-action-id="undo" data-control-id="undo-control">撤销</Button>
            <Button disabled={!changedCount || !!locked.length} onClick={() => open('discard')} data-action-id="open_discard" data-control-id="open_discard-control" data-ui-effect="打开放弃全部变更确认弹窗">放弃变更</Button>
            <Button icon={<HistoryOutlined />} onClick={() => open('log')} data-action-id="open_log" data-control-id="open_log-control" data-ui-effect="打开近期变更日志弹窗">变更日志</Button>
            <Button icon={<DownloadOutlined />} onClick={() => open('export')} data-action-id="open_export" data-control-id="open_export-control" data-ui-effect="打开排期台账导入导出弹窗">导出</Button>
            <Button icon={<ReloadOutlined />} onClick={() => { reset(); setSelection(null); toast.info('已展示当前基线与审核锁定情况，未审批调整仍为候选排期'); }} data-action-id="refresh_schedule" data-control-id="refresh_schedule-control">刷新</Button>
            <Badge count={changedCount} size="small">
              <Button type="primary" disabled={!!locked.length} onClick={() => open('impact')} data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开排期变更影响分析弹窗">确认并回写</Button>
            </Badge>
          </Space>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(145px, 1fr))', gap: 12, overflowX: 'auto', paddingBottom: 4, marginBottom: 16 }}>
          <ProCard data-information-item-id="requirement_statistics" data-control-id="requirement_statistics-display" style={panelStyle}>
            <Statistic title="需求总数" value={visible.length} />
            <div style={{ marginTop: 10, fontSize: 12, color: token.colorTextSecondary }}>实施中 {visible.filter(r => status(r) === '实施中').length} · 排期中 {visible.filter(r => status(r) === '排期中').length} · 待评审 {visible.filter(r => status(r) === '待评审').length}</div>
            <div style={{ marginTop: 6, fontSize: 11, color: token.colorTextSecondary }}>{['零金', '公金', '风险合规', '其他中后台'].map(line => `${line} ${visible.filter(r => r.line === line).length}`).join(' · ')}</div>
          </ProCard>
          <ProCard data-information-item-id="segment_statistics" data-control-id="segment_statistics-display" style={panelStyle}>
            <Statistic title="排期段数" value={visibleSegments.length} suffix={<span style={{ fontSize: 12 }}>段</span>} />
            <div style={{ marginTop: 10, fontSize: 12, color: token.colorTextSecondary }}>多人协同 {visible.filter(r => new Set(r.segments.map(s => s.person)).size > 1).length} 项需求</div>
          </ProCard>
          <ProCard data-information-item-id="workload_statistics" data-control-id="workload_statistics-display" style={panelStyle}>
            <Statistic title="总工作量" value={totalWorkload} suffix={<span style={{ fontSize: 12 }}>人天</span>} />
            <div style={{ marginTop: 10, fontSize: 12, color: token.colorTextSecondary }}>{participantCount} 人参与 · 人均 {participantCount ? Math.round(totalWorkload / participantCount) : 0} 人天</div>
          </ProCard>
          <ProCard data-information-item-id="quarter_delivery" data-control-id="quarter_delivery-display" style={panelStyle}>
            <Statistic title="本季交付" value={visible.filter(r => delivery(r) >= '2026-12-01' && delivery(r) <= '2027-02-28').length} suffix={<span style={{ fontSize: 12 }}>项</span>} />
            <div style={{ marginTop: 10, fontSize: 12, color: token.colorTextSecondary }}>2026.12.01 — 2027.02.28</div>
          </ProCard>
          <ProCard data-information-item-id="conflict_statistics" data-control-id="conflict_statistics-display" style={panelStyle}>
            <Statistic title="人员排期冲突" value={conflicts.length} valueStyle={{ color: conflicts.length ? token.colorError : token.colorText }} suffix={<span style={{ fontSize: 12 }}>对</span>} />
            <div style={{ marginTop: 10, fontSize: 12, color: token.colorTextSecondary }}>全量排期 · 不同需求相交段对</div>
          </ProCard>
          <ProCard data-information-item-id="pending_changes" data-control-id="pending_changes-display" style={panelStyle}>
            <Statistic title="待确认变更" value={changedCount} valueStyle={{ color: changedCount ? token.colorWarning : token.colorText }} suffix={<span style={{ fontSize: 12 }}>项需求</span>} />
            <div style={{ marginTop: 10, fontSize: 12, color: token.colorTextSecondary }}>延期 {delayCount} 项 · 最大 {maximum} 工作日</div>
            <div style={{ marginTop: 6, fontSize: 11, color: token.colorTextSecondary }}>筛选内超期 {visible.filter(r => r.target && delivery(r) > r.target).length} 项</div>
          </ProCard>
        </div>

        <div style={{ ...panelStyle, padding: 16, marginBottom: 16 }} data-information-item-id="query_conditions" data-control-id="query_conditions-display">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <Input prefix={<SearchOutlined />} placeholder="需求编号、名称、人员…" allowClear value={keyword} style={{ width: 224 }} onChange={e => { setKeyword(e.target.value); setSelection(null); }} data-action-id="search" data-control-id="search-control" />
            <Select placeholder="业务条线" allowClear style={{ width: 128 }} value={filters.line} options={['零金', '公金', '风险合规', '其他中后台'].map(value => ({ value, label: value }))} onChange={line => { setFilters(f => ({ ...f, line })); setSelection(null); }} data-action-id="filter" data-control-id="filter-control" />
            <Select placeholder="需求部门" allowClear style={{ width: 140 }} value={filters.department} options={[...new Set(rows.map(r => r.department))].map(value => ({ value, label: value }))} onChange={department => { setFilters(f => ({ ...f, department })); setSelection(null); }} data-action-id="filter" data-control-id="filter-control" />
            <Select placeholder="具体需求" allowClear showSearch optionFilterProp="label" style={{ width: 190 }} value={filters.requirement} options={rows.map(r => ({ value: r.id, label: r.name }))} onChange={requirement => { setFilters(f => ({ ...f, requirement })); setSelection(null); }} data-action-id="filter" data-control-id="filter-control" />
            <Select placeholder="实施组" allowClear style={{ width: 140 }} value={filters.team} options={teams.map(value => ({ value, label: value }))} onChange={team => { setFilters(f => ({ ...f, team })); setSelection(null); }} data-action-id="filter" data-control-id="filter-control" />
            <Select placeholder="需求状态" allowClear style={{ width: 120 }} value={filters.status} options={['实施中', '排期中', '待评审'].map(value => ({ value, label: value }))} onChange={status => { setFilters(f => ({ ...f, status })); setSelection(null); }} data-action-id="filter" data-control-id="filter-control" />
            <Select placeholder="风险类型" allowClear style={{ width: 130 }} value={filters.risk} options={['人员冲突', '超期', '不少于两段'].map(value => ({ value, label: value }))} onChange={risk => { setFilters(f => ({ ...f, risk })); setSelection(null); }} data-action-id="filter" data-control-id="filter-control" />
          </div>
          <Divider style={{ margin: '12px 0' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <Typography.Text type="secondary">筛出 <Typography.Text strong>{visible.length}</Typography.Text> 项需求 · <Typography.Text strong>{visibleSegments.length}</Typography.Text> 段 · <Typography.Text strong>{participantCount}</Typography.Text> 人</Typography.Text>
            <Space wrap size={8}>
              <Button onClick={() => { reset(); setSelection(null); }} data-action-id="reset_filters" data-control-id="reset_filters-control">重置</Button>
              <Button onClick={autoSchedule} disabled={locked.length === teams.length} data-action-id="auto_schedule" data-control-id="auto_schedule-control">自动顺排</Button>
              <Button icon={<AimOutlined />} onClick={() => timeline.current?.scrollTo({ left: Math.max(0, dates.indexOf(today) * px - 100), behavior: 'smooth' })} data-action-id="locate_today" data-control-id="locate_today-control" data-ui-effect="将时间轴定位至业务今天附近">定位今天</Button>
              <Button icon={<MinusOutlined />} disabled={zoom === 0} onClick={() => setZoom(z => Math.max(0, z - 1))} data-action-id="zoom_out" data-control-id="zoom_out-control" data-ui-effect="缩小时间轴并更新工作日像素宽度" />
              <Typography.Text style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{px} px / 工作日</Typography.Text>
              <Button icon={<PlusOutlined />} disabled={zoom === widths.length - 1} onClick={() => setZoom(z => Math.min(widths.length - 1, z + 1))} data-action-id="zoom_in" data-control-id="zoom_in-control" data-ui-effect="放大时间轴并更新工作日像素宽度" />
            </Space>
          </div>
        </div>

        <div style={{ ...panelStyle, overflow: 'hidden' }} data-information-item-id="team_person_schedule" data-control-id="team_person_schedule-display">
          <div style={{ padding: '12px 16px', borderBottom: `1px solid ${token.colorBorderSecondary}`, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <Typography.Text strong>团队和人员排期</Typography.Text>
            <Space size={12} wrap style={{ fontSize: 12, color: token.colorTextSecondary }}>
              <span>点击查看需求 · 双击普通段编辑</span>
              <span style={{ color: token.colorError }}>▣ 冲突</span>
              <span style={{ color: token.colorPrimary }}>┄ 待确认修改</span>
              <span><LockOutlined /> 强约束</span>
              <span style={{ color: token.colorSuccess }}>┄ 上线投产</span>
            </Space>
          </div>
          {!visible.length ? <Empty style={{ padding: 64 }} description="当前筛选条件下没有排期数据" /> : (
            <div ref={timeline} style={{ overflow: 'auto', maxHeight: 'calc(100vh - 430px)', minHeight: 320 }}>
              <div style={{ minWidth: 220 + dates.length * px, position: 'relative' }}>
                <div style={{ display: 'flex', position: 'sticky', top: 0, zIndex: 6, background: token.colorBgContainer, borderBottom: `1px solid ${token.colorBorderSecondary}` }} data-information-item-id="calendar_and_markers" data-control-id="calendar_and_markers-display">
                  <div style={{ width: 220, flexShrink: 0, position: 'sticky', left: 0, zIndex: 7, padding: 14, background: token.colorBgContainer, borderRight: `1px solid ${token.colorBorderSecondary}` }}>
                    <Typography.Text strong>实施团队 / 人员</Typography.Text>
                    <div style={{ fontSize: 11, color: token.colorTextSecondary, marginTop: 5 }}>今天 {today} · 历史范围不可新增</div>
                  </div>
                  <div style={{ width: dates.length * px }}>
                    <div style={{ display: 'flex', height: 28, background: token.colorFillQuaternary }}>
                      {['2026-12', '2027-01', '2027-02'].map(month => <div key={month} style={{ width: dates.filter(d => d.startsWith(month)).length * px, paddingLeft: 5, borderRight: `1px solid ${token.colorBorderSecondary}`, fontSize: 12, lineHeight: '28px', overflow: 'hidden' }}>{month.replace('-', ' 年 ')} 月</div>)}
                    </div>
                    <div style={{ display: 'flex', height: 30 }}>
                      {dates.map(d => <div key={d} style={{ width: px, flexShrink: 0, fontSize: 10, textAlign: 'center', lineHeight: '30px', color: d === today ? token.colorPrimary : token.colorTextSecondary, background: d === today ? token.colorPrimaryBg : undefined, borderRight: `1px solid ${token.colorBorderSecondary}` }}>{d.slice(-2)}</div>)}
                    </div>
                  </div>
                </div>
                {teams.map(team => {
const teamSegments = visibleSegments.filter(s => s.team === team);
const teamPeople = people.filter(p => p.team === team && teamSegments.some(s => s.person === p.name));
                  return (
                    <React.Fragment key={team}>
                      <div style={{ display: 'flex', height: 38, background: token.colorFillQuaternary, borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
                        <div style={{ width: 220, flexShrink: 0, position: 'sticky', left: 0, zIndex: 3, background: token.colorFillSecondary, padding: '8px 12px', fontSize: 12 }}>
                          <Typography.Text strong>{team}</Typography.Text> {locked.includes(team) && <LockOutlined style={{ color: token.colorWarning }} />}
                        </div>
                        <div style={{ padding: '8px 12px', fontSize: 12, color: token.colorTextSecondary }}>{teamPeople.length} 人 · {teamSegments.length} 段 · {teamSegments.reduce((sum, s) => sum + workdays(s.start, s.end), 0)} 人天 {locked.includes(team) && ' · 审核中，排期已锁定'}</div>
                      </div>
                      {teamPeople.map(person => {
const segments = teamSegments.filter(s => s.person === person.name).sort((a, b) => a.start.localeCompare(b.start));
const laneEnds: string[] = [];
const assigned = segments.map(s => {
                          let lane = laneEnds.findIndex(end => end < s.start);
                          if (lane < 0) lane = laneEnds.length;
                          laneEnds[lane] = s.end;
                          return { ...s, lane };
                        });
                        return (
                          <div key={person.name} style={{ display: 'flex', minHeight: Math.max(1, laneEnds.length) * 64, borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
                            <div style={{ width: 220, flexShrink: 0, position: 'sticky', left: 0, zIndex: 3, background: token.colorBgContainer, borderRight: `1px solid ${token.colorBorderSecondary}`, padding: '13px 16px' }}>
                              <Typography.Text strong>{person.name}</Typography.Text>
                              <div style={{ marginTop: 6, fontSize: 11, color: token.colorTextSecondary }}>{new Set(segments.map(s => s.requirement.id)).size} 项需求 · {segments.length} 段 · {segments.reduce((sum, s) => sum + workdays(s.start, s.end), 0)} 人天</div>
                            </div>
                            <div style={{ width: dates.length * px, position: 'relative', backgroundImage: `repeating-linear-gradient(to right, transparent 0, transparent ${px - 1}px, ${token.colorBorderSecondary} ${px - 1}px, ${token.colorBorderSecondary} ${px}px)` }}>
                              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: dates.filter(d => d <= today).length * px, background: token.colorFillQuaternary, pointerEvents: 'none' }} />
                              <div style={{ position: 'absolute', left: dates.indexOf('2027-01-18') * px, top: 0, bottom: 0, width: 5 * px, background: `repeating-linear-gradient(135deg, ${token.colorErrorBg}, ${token.colorErrorBg} 4px, ${token.colorErrorBorder} 4px, ${token.colorErrorBorder} 5px)`, opacity: .65, pointerEvents: 'none' }} />
                              <div style={{ position: 'absolute', left: dates.indexOf(today) * px, top: 0, bottom: 0, borderLeft: `2px solid ${token.colorPrimary}`, pointerEvents: 'none' }} />
                              {assigned.map(s => {
const index = rows.findIndex(r => r.id === s.requirement.id);
const colors = [token.colorPrimary, token.colorSuccess, token.colorInfo, token.colorWarning, token.colorTextSecondary];
const color = s.automatic ? token.colorSuccess : colors[index % colors.length];
const startIndex = Math.max(0, dates.findIndex(d => d >= s.start));
const endIndex = dates.findLastIndex(d => d <= s.end);
const width = Math.max(px, (endIndex - startIndex + 1) * px - 4);
const isSelected = selection?.requirement === s.requirement.id;
const isChanged = changed.some(r => r.id === s.requirement.id);
const isConflict = conflicts.some(pair => pair.some(item => item.id === s.id));
                                return (
                                  <div key={s.id} style={{ position: 'absolute', left: startIndex * px + 2, top: s.lane * 64 + 10, width, height: 42, opacity: (selection && !isSelected) || (hover && hover !== s.requirement.id) ? .35 : 1 }}>
                                    <Button
                                      style={{
                                        width: '100%',
                                        height: 42,
                                        padding: '3px 6px',
                                        textAlign: 'left',
                                        display: 'block',
                                        overflow: 'hidden',
                                        background: `color-mix(in srgb, ${color} ${isSelected || hover === s.requirement.id ? '22%' : '14%'}, ${token.colorBgContainer})`,
                                        border: `2px ${s.automatic || isChanged ? 'dashed' : 'solid'} ${isConflict ? token.colorError : color}`,
                                        borderRadius: token.borderRadius,
                                        boxShadow: isSelected ? `0 0 0 2px ${token.colorPrimaryBg}` : undefined,
                                        color,
                                      }}
                                      onClick={() => setSelection({ requirement: s.requirement.id, segment: s.id })}
                                      onMouseEnter={() => setHover(s.requirement.id)} onMouseLeave={() => setHover(null)}
                                      onDoubleClick={() => { if (!s.automatic && !locked.includes(s.team)) { setSelection({ requirement: s.requirement.id, segment: s.id }); form.resetFields(); form.setFieldsValue({ person: s.person, start: s.start, amount: workdays(s.start, s.end) }); setDialog('edit'); } }}
                                      data-action-id="select_segment" data-control-id="select_segment-control" data-ui-effect="选中排期段并打开关联需求详情"
                                    >
                                      <div style={{ fontSize: 11, whiteSpace: 'normal', lineHeight: '15px', maxHeight: 30, overflow: 'hidden' }}>{isConflict && '！'}{s.strong && <LockOutlined />} {width > 55 ? s.requirement.name : s.id.slice(-2)}</div>
                                      {width > 125 && <div style={{ fontSize: 10 }}>{s.id.slice(-5)} · {workdays(s.start, s.end)} 工作日</div>}
                                    </Button>
                                    {!s.automatic && (isSelected || hover === s.requirement.id) && <div style={{ position: 'absolute', top: 48, left: 0, right: -4, borderTop: `1px dashed ${color}`, pointerEvents: 'none' }} />}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div style={{ ...panelStyle, padding: '12px 16px', marginTop: 12, background: changedCount ? token.colorWarningBg : token.colorBgContainer, borderColor: changedCount ? token.colorWarningBorder : token.colorBorderSecondary, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }} data-information-item-id="pending_changes" data-control-id="pending_changes-display">
          <Space wrap>
            <Badge status={changedCount ? 'warning' : 'success'} />
            <Typography.Text>{changedCount ? `${changedCount} 项需求待确认变更 · ${delayCount} 项延期 · 最大延期 ${maximum} 工作日` : '当前排期与已确认基线一致'}</Typography.Text>
            {changedCount > 0 && <Typography.Text type="secondary">例如：{changed[0]?.name || removed[0]?.name}</Typography.Text>}
          </Space>
          <Space>
            <Button disabled={!changedCount} onClick={() => open('impact')} data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开逐需求变更影响明细">查看影响明细</Button>
            <Button type="primary" disabled={!!locked.length} onClick={() => open('impact')} data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开影响分析以核对后提交审核">确认并回写</Button>
          </Space>
        </div>

        <Drawer
          title="需求详情" width={392} open={!!selectedRequirement} closable={false}
          onClose={() => setSelection(null)}
          extra={<Button type="text" onClick={() => setSelection(null)} data-action-id="close_details" data-control-id="close_details-control" data-ui-effect="关闭需求详情并清除选中状态">关闭</Button>}
        >
          {selectedRequirement && (
            <Space direction="vertical" size={20} style={{ width: '100%' }}>
              <div data-information-item-id="requirement_identity" data-control-id="requirement_identity-display">
                <Typography.Text type="secondary">{selectedRequirement.id}</Typography.Text>
                <Typography.Title level={5} style={{ margin: '6px 0 12px' }}>{selectedRequirement.name || '未命名需求'}</Typography.Title>
                <Space wrap><Tag color="processing">{status(selectedRequirement)}</Tag><Tag>{selectedRequirement.priority || '中'}优先级</Tag><Typography.Text type="secondary">{selectedRequirement.segments.length} 段 · {new Set(selectedRequirement.segments.map(s => s.person)).size} 人</Typography.Text></Space>
              </div>
              <ProDescriptions title="业务属性" column={1} size="small" data-information-item-id="requirement_business_attributes" data-control-id="requirement_business_attributes-display">
                <ProDescriptions.Item label="业务条线">{selectedRequirement.line}</ProDescriptions.Item>
                <ProDescriptions.Item label="需求部门">{selectedRequirement.department || '—'}</ProDescriptions.Item>
                <ProDescriptions.Item label="需求负责人">{selectedRequirement.owner}</ProDescriptions.Item>
                <ProDescriptions.Item label="需求对接人">{selectedRequirement.contact}</ProDescriptions.Item>
                <ProDescriptions.Item label="关联实施组">{[...new Set(selectedRequirement.segments.map(s => s.team))].join('、')}</ProDescriptions.Item>
                <ProDescriptions.Item label="总工作量">{workload(selectedRequirement)} 人天</ProDescriptions.Item>
              </ProDescriptions>
              <ProDescriptions title="交付信息" column={1} size="small" data-information-item-id="delivery_comparison" data-control-id="delivery_comparison-display">
                <ProDescriptions.Item label="预计交付日">{delivery(selectedRequirement)}</ProDescriptions.Item>
                <ProDescriptions.Item label="评审目标交付日">{selectedRequirement.target || '—'}</ProDescriptions.Item>
                <ProDescriptions.Item label="距目标交付">{selectedRequirement.target ? `${signedDays(delivery(selectedRequirement), selectedRequirement.target)} 工作日` : '—'}</ProDescriptions.Item>
              </ProDescriptions>
              <div data-information-item-id="segment_details" data-control-id="segment_details-display">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <Typography.Text strong>排期明细</Typography.Text>
                  <Button size="small" icon={<PlusOutlined />} disabled={selectedLocked} onClick={() => open('add')} data-action-id="open_add" data-control-id="open_add-control" data-ui-effect="打开当前需求新增排期段弹窗">新增排期段</Button>
                </div>
                {selectedRequirement.segments.map(s => (
                  <div key={s.id} style={{ ...panelStyle, padding: 12, marginBottom: 10, borderColor: selection?.segment === s.id ? token.colorPrimary : token.colorBorderSecondary, background: hover === selectedRequirement.id ? token.colorFillQuaternary : token.colorBgContainer }}>
                    <Button type="text" style={{ padding: 0, height: 'auto', width: '100%', textAlign: 'left', justifyContent: 'flex-start' }} onClick={() => setSelection({ requirement: selectedRequirement.id, segment: s.id })} data-action-id="select_segment" data-control-id="select_segment-control" data-ui-effect="选择明细排期行并高亮甘特图关联段">{s.person} · {s.role}</Button>
                    <div style={{ fontSize: 12, color: token.colorTextSecondary, marginTop: 7 }}>{s.team} · {s.id}<br />{s.start} → {s.end}<br />{workdays(s.start, s.end)} 工作日 · {workdays(s.start, s.end)} 人天<br />强约束日期：{s.strong || '—'}</div>
                    <Space wrap size={4} style={{ marginTop: 7 }}>{s.automatic && <Tag color="success">自动上线投产</Tag>}{s.manual && <Tag>手动拆分</Tag>}{changed.some(r => r.id === selectedRequirement.id) && <Tag color="purple">已修改</Tag>}</Space>
                    {!s.automatic && (
                      <Space size={0} wrap style={{ marginTop: 8 }}>
                        <Button type="link" size="small" disabled={selectedLocked} onClick={() => { setSelection({ requirement: selectedRequirement.id, segment: s.id }); form.resetFields(); form.setFieldsValue({ person: s.person, start: s.start, amount: workdays(s.start, s.end) }); setDialog('edit'); }} data-action-id="open_edit" data-control-id="open_edit-control" data-ui-effect="打开普通排期段编辑试算弹窗">编辑</Button>
                        <Button type="link" size="small" disabled={selectedLocked} onClick={() => { if (workdays(s.start, s.end) < 2) { toast.warning('不足两个工作日，无法拆分'); return; } setSelection({ requirement: selectedRequirement.id, segment: s.id }); form.resetFields(); form.setFieldsValue({ split: nextWorkday(s.start), allocation: '按工作日分配' }); setDialog('split'); }} data-action-id="open_split" data-control-id="open_split-control" data-ui-effect="打开普通排期段拆分预览弹窗">拆分</Button>
                        <Button type="link" size="small" danger disabled={selectedLocked} onClick={() => { if (selectedRequirement.segments.filter(item => !item.automatic).length <= 1) { toast.warning('不能删除需求最后一段'); return; } setSelection({ requirement: selectedRequirement.id, segment: s.id }); setDialog('delete'); }} data-action-id="open_delete" data-control-id="open_delete-control" data-ui-effect="打开删除排期段影响确认弹窗">删除</Button>
                        <Button type="link" size="small" disabled={selectedLocked} onClick={() => {
const baseline = mockData.find(r => r.id === selectedRequirement.id)?.segments.find(item => item.id === s.id);
                          if (!baseline) { toast.info('无基线的新段请使用全局撤销'); return; }
                          if (JSON.stringify(baseline) === JSON.stringify(s)) { toast.info('此段与基线一致，无需撤回'); return; }
                          if (history.length) { undo(); return; }
const next = clone(rows);
const r = next.find(item => item.id === selectedRequirement.id)!;
                          r.segments = r.segments.map(item => item.id === s.id ? { ...baseline } : item);
                          commit(next);
                        }} data-action-id="revert_segment" data-control-id="revert_segment-control">撤回</Button>
                      </Space>
                    )}
                  </div>
                ))}
              </div>
              {selectedLocked && <Alert type="warning" showIcon message="实施组审核中，调整入口已锁定" description="仍可查看需求详情与人员排期；提交不等于正式生效。" />}
            </Space>
          )}
        </Drawer>

        <Modal
          title={dialog ? titleMap[dialog] : ''} open={!!dialog} width={dialog === 'export' ? 640 : 900}
          centered closable={false} onCancel={() => setDialog(null)}
          styles={{ body: { maxHeight: '70vh', overflowY: 'auto', paddingTop: 12 } }}
          footer={
            <Space wrap>
              {dialog === 'impact' ? <Button onClick={() => setDialog(null)} data-action-id="continue_adjusting" data-control-id="continue_adjusting-control" data-ui-effect="关闭影响分析并返回继续调整">返回继续调整</Button> : <Button onClick={() => setDialog(null)} data-action-id="close_dialog" data-control-id="close_dialog-control" data-ui-effect="关闭弹窗且不应用未确认输入">{['approval', 'log', 'export'].includes(dialog || '') ? '关闭' : '取消'}</Button>}
              {dialog === 'edit' && <Button type="primary" onClick={apply} data-action-id="apply_edit" data-control-id="apply_edit-control">确认应用试算结果</Button>}
              {dialog === 'add' && <Button type="primary" onClick={apply} data-action-id="add_segment" data-control-id="add_segment-control">确认新增排期段</Button>}
              {dialog === 'split' && <Button type="primary" onClick={apply} data-action-id="split_segment" data-control-id="split_segment-control">确认拆分排期段</Button>}
              {dialog === 'delete' && <Button danger type="primary" onClick={removeSegment} data-action-id="delete_segment" data-control-id="delete_segment-control">确认删除排期段</Button>}
              {dialog === 'discard' && <Button danger type="primary" disabled={!!locked.length} onClick={() => { setRows(clone(mockData)); setHistory([]); setSelection(null); setDialog(null); toast.success('已恢复最近已确认基线'); }} data-action-id="discard_changes" data-control-id="discard_changes-control">确认放弃全部变更</Button>}
              {dialog === 'impact' && <Button type="primary" disabled={!!locked.length} onClick={submit} data-action-id="submit_review" data-control-id="submit_review-control" data-action-step-id="show_submission_result" data-ui-effect="整体提交审核成功后打开申请结果弹窗">确认整体提交审核</Button>}
            </Space>
          }
        >
          {dialog === 'edit' && selectedSegment && (
            <>
              <ProDescriptions title="原排期参照" column={2} size="small" data-information-item-id="edit_simulation" data-control-id="edit_simulation-display">
                <ProDescriptions.Item label="实施人员 / 团队">{selectedSegment.person} / {selectedSegment.team}</ProDescriptions.Item>
                <ProDescriptions.Item label="角色">{selectedSegment.role}</ProDescriptions.Item>
                <ProDescriptions.Item label="原日期">{selectedSegment.start} → {selectedSegment.end}</ProDescriptions.Item>
                <ProDescriptions.Item label="原工作量">{workdays(selectedSegment.start, selectedSegment.end)} 人天</ProDescriptions.Item>
              </ProDescriptions>
              <Divider />
              <Form form={form} layout="vertical" onValuesChange={() => {}} data-action-id="simulate_edit" data-control-id="simulate_edit-control">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0 24px' }}>
                  <Form.Item name="person" label="实施人员" rules={[{ required: true, message: '请选择实施人员' }]}><Select options={people.map(p => ({ value: p.name, label: `${p.name} · ${p.team}` }))} /></Form.Item>
                  <Form.Item name="start" label="开始日期" rules={[{ pattern: /^\d{4}-\d{2}-\d{2}$/, message: '请输入 YYYY-MM-DD 格式' }]}><Input placeholder="YYYY-MM-DD" /></Form.Item>
                  <Form.Item name="amount" label="整数工作量（工作日）"><InputNumber min={1} precision={0} style={{ width: '100%' }} /></Form.Item>
                  <Form.Item name="noRelease" valuePropName="checked" label="上线投产"><Checkbox>不涉及上线投产</Checkbox></Form.Item>
                </div>
              </Form>
              <div data-information-item-id="edit_simulation" data-control-id="edit_simulation-display" style={{ ...panelStyle, padding: 16, background: token.colorFillQuaternary }}>
                <Typography.Text strong>本段试算结果</Typography.Text>
                <div style={{ marginTop: 8 }}>{trialStart} → {trialEnd} · {workdays(trialStart, trialEnd)} 人天 · {values.person || selectedSegment.person} / {people.find(p => p.name === (values.person || selectedSegment.person))?.team}</div>
                <div style={{ marginTop: 8 }}>原交付 {selectedRequirement ? delivery(selectedRequirement) : '—'} · 试算交付 {selectedRequirement ? [...selectedRequirement.segments.filter(s => s.id !== selectedSegment.id).map(s => s.end), trialEnd].sort().at(-1) : trialEnd} · 本段变化 {signedDays(selectedSegment.end, trialEnd)} 工作日</div>
                <div style={{ marginTop: 8 }}>人员重叠段数：{allSegments.filter(s => s.person === (values.person || selectedSegment.person) && s.requirement.id !== selectedRequirement?.id && s.start <= trialEnd && s.end >= trialStart).length}</div>
                <div style={{ marginTop: 8 }}>强约束：{selectedSegment.strong && trialEnd > selectedSegment.strong ? `试算结束晚于 ${selectedSegment.strong}` : '未违反'}</div>
                <div style={{ marginTop: 8 }}>上线投产：{!values.noRelease && trialEnd >= '2027-01-18' && trialEnd <= '2027-01-22' ? '封网窗口结束，追加 2027-01-25 上线投产段' : '无需追加上线投产段'}</div>
              </div>
              <Alert style={{ marginTop: 12 }} showIcon type="info" message="试算不改变工作副本，最终完整连带影响以应用后的影响清单为准。" />
            </>
          )}
          {dialog === 'add' && (
            <div data-information-item-id="addition_and_split" data-control-id="addition_and_split-display">
              <Form form={form} layout="vertical">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0 24px' }}>
                  <Form.Item name="person" label="实施人员" rules={[{ required: true, message: '请选择实施人员' }]}><Select options={people.map(p => ({ value: p.name, label: `${p.name} · ${p.team}` }))} /></Form.Item>
                  <Form.Item name="role" label="角色" rules={[{ required: true }]}><Select options={['实施参与人', '实施负责人'].map(value => ({ value, label: value }))} /></Form.Item>
                  <Form.Item name="start" label="开始日期" rules={[{ required: true, message: '请输入开始日期' }, { pattern: /^\d{4}-\d{2}-\d{2}$/, message: '请输入 YYYY-MM-DD 格式' }]}><Input placeholder="YYYY-MM-DD" /></Form.Item>
                  <Form.Item name="end" label="结束日期" rules={[{ required: true, message: '请输入结束日期' }, { pattern: /^\d{4}-\d{2}-\d{2}$/, message: '请输入 YYYY-MM-DD 格式' }]}><Input placeholder="YYYY-MM-DD" /></Form.Item>
                </div>
              </Form>
              <Alert showIcon type="info" message={`试算工作量：${values.start && values.end ? workdays(values.start, values.end) : 0} 人天`} description="工作量按日期内工作日数确定，不提供独立人天修正；仅新增当前需求的排期段。" />
            </div>
          )}
          {dialog === 'split' && selectedSegment && (
            <div data-information-item-id="addition_and_split" data-control-id="addition_and_split-display">
              <Form form={form} layout="vertical" data-action-id="preview_split" data-control-id="preview_split-control">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0 24px' }}>
                  <Form.Item name="split" label="第二段开始日" rules={[{ required: true, message: '请输入拆分日' }, { pattern: /^\d{4}-\d{2}-\d{2}$/, message: '请输入 YYYY-MM-DD 格式' }]}><Input placeholder="YYYY-MM-DD" /></Form.Item>
                  <Form.Item name="allocation" label="工作量分配方式"><Select options={[{ value: '按工作日分配', label: '按工作日分配' }, { value: '均分预览', label: '均分预览' }]} /></Form.Item>
                </div>
              </Form>
              <ProDescriptions title="两段预览" column={1}>
                <ProDescriptions.Item label="第一段">{selectedSegment.start} → {values.split ? (() => { let d = dateAdd(values.split, -1); while (!isWorkday(d)) d = dateAdd(d, -1); return d; })() : '—'} · {values.split ? workdays(selectedSegment.start, dateAdd(values.split, -1)) : 0} 工作日 / 人天 · {selectedSegment.id}</ProDescriptions.Item>
                <ProDescriptions.Item label="第二段">{values.split || '—'} → {selectedSegment.end} · {values.split ? workdays(values.split, selectedSegment.end) : 0} 工作日 / 人天 · {selectedRequirement?.id}-{String(Number(selectedSegment.id.slice(-2)) + 1).padStart(2, '0')}</ProDescriptions.Item>
              </ProDescriptions>
              <Alert type="info" showIcon message="应用后每段工作量统一按工作日数确定，总工作量守恒，手动边界不自动合并。" />
            </div>
          )}
          {(dialog === 'delete' || dialog === 'discard') && (
            <div data-information-item-id="destructive_change_summary" data-control-id="destructive_change_summary-display">
              <Alert type="warning" showIcon message={dialog === 'delete' ? '请核对删除影响，确认后才会移除候选排期段' : `将放弃 ${changedCount} 项需求的未确认变更`} description={dialog === 'delete' ? '删除同时移除依赖上线投产子段，并重新计算交付；不允许删除最后一段或失去全部实施负责人。' : '恢复最近已确认基线并清空撤销历史；不会恢复更早正式生效记录，审核中锁定范围不允许回退。'} />
              {dialog === 'delete' && selectedSegment && <ProDescriptions column={2} style={{ marginTop: 20 }}>
                <ProDescriptions.Item label="实施人员">{selectedSegment.person}</ProDescriptions.Item>
                <ProDescriptions.Item label="工作量">{workdays(selectedSegment.start, selectedSegment.end)} 人天</ProDescriptions.Item>
                <ProDescriptions.Item label="日期">{selectedSegment.start} → {selectedSegment.end}</ProDescriptions.Item>
                <ProDescriptions.Item label="交付影响">{selectedRequirement ? delivery(selectedRequirement) : '—'} → {selectedRequirement?.segments.filter(s => s.id !== selectedSegment.id && !(s.automatic && s.person === selectedSegment.person)).map(s => s.end).sort().at(-1) || '—'}</ProDescriptions.Item>
              </ProDescriptions>}
            </div>
          )}
          {(dialog === 'impact' || dialog === 'approval') && (
            <>
              {dialog === 'approval' && application && <div data-information-item-id="approval_and_locking" data-control-id="approval_and_locking-display">
                <Alert type="success" showIcon message="排期变更已提交审批，尚未正式生效" />
                <ProDescriptions column={2} style={{ marginTop: 16 }}>
                  <ProDescriptions.Item label="申请编号">{application.id}</ProDescriptions.Item>
                  <ProDescriptions.Item label="提交时间">{application.time}</ProDescriptions.Item>
                  <ProDescriptions.Item label="当前审核状态"><Tag color="processing">审核中</Tag></ProDescriptions.Item>
                  <ProDescriptions.Item label="单级审核进展">已提交 → 待审核 → 待正式回写</ProDescriptions.Item>
                  <ProDescriptions.Item label="审核中实施组">{locked.join('、')}</ProDescriptions.Item>
                  <ProDescriptions.Item label="影响汇总">{application.count} 项需求 · {application.delay} 项延期 · 最大 {application.maximum} 工作日</ProDescriptions.Item>
                </ProDescriptions>
                <Typography.Paragraph type="secondary">实际按单级审核表达；旧多节点展示差异尚未明确。此处仅展示审核状态，不提供审批办理。</Typography.Paragraph>
              </div>}
              <div data-information-item-id="impact_summary" data-control-id="impact_summary-display" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(120px, 1fr))', gap: 12, marginBottom: 20, overflowX: 'auto' }}>
                <ProCard style={panelStyle}><Statistic title="受影响需求数" value={changedCount} /></ProCard>
                <ProCard style={panelStyle}><Statistic title="交付延期数" value={delayCount} /></ProCard>
                <ProCard style={panelStyle}><Statistic title="最大延期工作日" value={maximum} /></ProCard>
                <ProCard style={panelStyle}><Statistic title="调整后超期数量" value={impact.filter(i => i.risk === '调整后超期').length} /></ProCard>
              </div>
              <ProTable data-information-item-id="impact_details" data-control-id="impact_details-display" columns={impactColumns} dataSource={impact} rowKey="id" search={false} options={false} pagination={false} scroll={{ x: 1020 }} size="small" />
              <div data-information-item-id="risk_assessment" data-control-id="risk_assessment-display" style={{ margin: '16px 0' }}>
                <Typography.Text type="secondary">风险分级：</Typography.Text>
                <Space size={4} wrap>{['调整后超期', '存量超期', '延期较大', '交付顺延', '交付提前', '已调整', '结构变更'].map(risk => <Tag key={risk}>{risk}</Tag>)}</Space>
                <div style={{ fontSize: 12, marginTop: 8, color: token.colorTextSecondary }}>未被超期覆盖时，延期超过 7 工作日为延期较大，延期 1–7 工作日为交付顺延；调整后超期不含仅属存量超期的需求。</div>
              </div>
              {dialog === 'impact' && <div data-information-item-id="review_submission_scope" data-control-id="review_submission_scope-display">
                <Alert type="info" showIcon message="整体提交审核范围" description="覆盖发起及全部受影响需求与实施组组合，包含完整人员排期及未受影响成员原安排；同一组合不重复。审批通过并完成回写后才更新正式基线。" />
                <Form form={form} layout="vertical" style={{ marginTop: 16 }}><Form.Item name="description" label="变更说明（选填）"><Input.TextArea rows={3} placeholder="填写本次调整原因与需关注的交付影响" /></Form.Item></Form>
              </div>}
            </>
          )}
          {dialog === 'log' && <div data-information-item-id="change_history" data-control-id="change_history-display">
            <Typography.Paragraph type="secondary">按时间倒序展示最近 40 次申请和变更记录，每条默认显示前 8 项摘要。</Typography.Paragraph>
            {!logs.length ? <Empty description="暂无变更日志或审批记录" /> : logs.map(log => <ProCard key={log.id} style={{ ...panelStyle, marginBottom: 12 }} title={log.id} extra={<Typography.Text type="secondary">{log.time}</Typography.Text>}>
              <Typography.Paragraph>{log.count} 项受影响需求 · {log.delay} 项延期 · 最大延期 {log.maximum} 工作日</Typography.Paragraph>
              {log.summaries.slice(0, 8).map((summary, i) => <div key={i} style={{ padding: '4px 0', color: token.colorTextSecondary }}>{summary}</div>)}
              {log.summaries.length > 8 && <Typography.Text type="secondary">其余 {log.summaries.length - 8} 项</Typography.Text>}
            </ProCard>)}
          </div>}
          {dialog === 'export' && <div data-information-item-id="export_import_scope" data-control-id="export_import_scope-display">
            <Alert type="info" showIcon message="导出当前全量工作副本，不受筛选条件影响" description="文件名包含业务日期。JSON 包含导出元信息和排期内容，不包含历史基线、变更日志或审批记录，不是完整历史备份；CSV 为固定 18 列排期明细。" />
            <Space wrap style={{ margin: '24px 0' }}>
              <Button icon={<DownloadOutlined />} type="primary" onClick={() => download(JSON.stringify({ exportTime: new Date().toISOString(), businessDate: today, requirements: rows }, null, 2), 'json')} data-action-id="export_json" data-control-id="export_json-control">下载 JSON</Button>
              <Button icon={<DownloadOutlined />} onClick={exportCSV} data-action-id="export_csv" data-control-id="export_csv-control">下载 CSV</Button>
            </Space>
            <Divider />
            <Typography.Title level={5}>JSON 导入</Typography.Title>
            <Typography.Paragraph type="secondary">选择文件后直接替换候选排期，保留原基线与撤销机会，不直接改变正式排期；无法处理或影响审核中实施组时不应用。</Typography.Paragraph>
            <input type="file" accept=".json,application/json" data-action-id="import_json" data-control-id="import_json-control" onChange={async e => {
const file = e.target.files?.[0];
              if (!file) return;
              try {
const parsed = JSON.parse(await file.text());
const imported = Array.isArray(parsed) ? parsed : parsed.requirements;
                if (!Array.isArray(imported) || !imported.length || imported.some(r => typeof r.id !== 'string' || !Array.isArray(r.segments) || !r.segments.length || r.segments.some((s: Segment) => !s.person || !teams.includes(s.team) || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.end < s.start))) throw new Error();
const normalized: Requirement[] = imported.map(r => ({ ...r, name: r.name || '未命名需求', department: r.department || '—', priority: r.priority || '中', target: r.target || '', line: r.line || '其他中后台', accepted: r.accepted || '已受理', owner: r.owner || '—', contact: r.contact || '—' }));
                if (commit(normalized)) { reset(); setSelection(null); setDialog(null); toast.success('JSON 已导入候选排期，正式基线未改变'); }
              } catch { toast.error('导入失败：文件无法解析、内容为空或排期无法处理'); }
              e.target.value = '';
            }} />
          </div>}
        </Modal>
      </div>
    </div>
  );
};

export default DevelopmentRequirementScheduleReviewConsole;