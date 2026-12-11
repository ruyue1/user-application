import React from 'react';
import { ProCard, ProDescriptions, ProTable } from '@ant-design/pro-components';
import type { ProColumns } from '@ant-design/pro-components';
import {
  Alert, Badge, Button, Checkbox, DatePicker, Divider, Drawer, Empty, Form,
  Input, InputNumber, Modal, Select, Space, Statistic, Tag, Timeline,
  Typography, Upload, message, theme,
} from 'antd';
import {
  ApartmentOutlined, ArrowLeftOutlined, CalendarOutlined, CloseOutlined,
  DownloadOutlined, EditOutlined, LockOutlined, MinusOutlined, PlusOutlined,
  SearchOutlined, UndoOutlined,
} from '@ant-design/icons';

type Segment = {
  key: string;
  person: string;
  team: string;
  role: string;
  start: string;
  end: string;
  manual?: boolean;
  automatic?: boolean;
  noLaunch?: boolean;
  constraint?: string;
};
type Requirement = {
  id: string;
  name: string;
  line: string;
  department: string;
  owner: string;
  contact: string;
  status: string;
  priority: string;
  target: string;
  segments: Segment[];
};
type Dialog = 'edit' | 'add' | 'split' | 'delete' | 'discard' | 'impact' | 'audit' | 'log' | 'export' | null;

const TODAY = '2027-01-11';
const teams = ['零售应用组', '批发应用组', '中后台应用组'];
const people = [
  { name: '陈晨', team: teams[0] }, { name: '李悦', team: teams[0] },
  { name: '王磊', team: teams[1] }, { name: '赵宁', team: teams[1] },
  { name: '刘洋', team: teams[2] }, { name: '周敏', team: teams[2] },
];
const mockData: Requirement[] = [
  { id: 'RD-2027-001', name: '手机银行客户旅程优化', line: '零售金融', department: '个人金融部', owner: '张静', contact: '李悦', status: '实施中', priority: '高', target: '2027-01-22', segments: [
    { key: 's1', person: '陈晨', team: teams[0], role: '实施负责人', start: '2027-01-04', end: '2027-01-15', constraint: '2027-01-15' },
    { key: 's2', person: '李悦', team: teams[0], role: '实施参与人', start: '2027-01-12', end: '2027-01-20' },
    { key: 's2-launch', person: '李悦', team: teams[0], role: '实施参与人', start: '2027-01-25', end: '2027-01-25', automatic: true },
  ] },
  { id: 'RD-2027-002', name: '零售客户标签完善', line: '零售金融', department: '个人金融部', owner: '孙洁', contact: '陈晨', status: '排期中', priority: '中', target: '2027-01-29', segments: [
    { key: 's3', person: '陈晨', team: teams[0], role: '实施参与人', start: '2027-01-12', end: '2027-01-26', noLaunch: true },
  ] },
  { id: 'RD-2027-003', name: '对公开户流程线上化', line: '公司金融', department: '公司业务部', owner: '吴迪', contact: '王磊', status: '实施中', priority: '高', target: '2027-02-05', segments: [
    { key: 's4', person: '王磊', team: teams[1], role: '实施负责人', start: '2027-01-06', end: '2027-01-28' },
    { key: 's5', person: '赵宁', team: teams[1], role: '实施参与人', start: '2027-01-26', end: '2027-02-04' },
  ] },
  { id: 'RD-2027-004', name: '供应链融资额度校验', line: '公司金融', department: '交易银行部', owner: '郑涛', contact: '赵宁', status: '排期中', priority: '中', target: '2027-02-02', segments: [
    { key: 's6', person: '赵宁', team: teams[1], role: '实施参与人', start: '2027-01-12', end: '2027-01-29', constraint: '2027-01-29' },
  ] },
  { id: 'RD-2027-005', name: '运营工单闭环管理', line: '其他中后台', department: '运营管理部', owner: '高琳', contact: '刘洋', status: '实施中', priority: '中', target: '2027-01-29', segments: [
    { key: 's7', person: '刘洋', team: teams[2], role: '实施负责人', start: '2027-01-05', end: '2027-01-15' },
    { key: 's8', person: '周敏', team: teams[2], role: '实施参与人', start: '2027-01-26', end: '2027-01-29' },
  ] },
  { id: 'RD-2027-006', name: '风险预警规则升级', line: '其他中后台', department: '风险管理部', owner: '唐欣', contact: '周敏', status: '待评审', priority: '高', target: '2027-02-26', segments: [
    { key: 's9', person: '周敏', team: teams[2], role: '实施负责人', start: '2027-02-01', end: '2027-02-05' },
  ] },
  { id: 'RD-2027-007', name: '财富产品信息披露', line: '零售金融', department: '财富管理部', owner: '何颖', contact: '李悦', status: '排期中', priority: '中', target: '2027-02-26', segments: [
    { key: 's10', person: '李悦', team: teams[0], role: '实施参与人', start: '2027-02-01', end: '2027-02-05' },
  ] },
  { id: 'RD-2027-008', name: '经营报表口径统一', line: '其他中后台', department: '计划财务部', owner: '马超', contact: '刘洋', status: '待评审', priority: '中', target: '2027-03-12', segments: [
    { key: 's11', person: '刘洋', team: teams[2], role: '实施参与人', start: '2027-02-18', end: '2027-03-05' },
  ] },
];

const holidays = new Set([
  '2027-01-01', '2027-02-06', '2027-02-07', '2027-02-08',
  '2027-02-09', '2027-02-10', '2027-02-11', '2027-02-12',
]);
const makeupDays = new Set(['2027-02-20']);
function nextDate(value: string, step = 1) {
const d = new Date(`${value}T12:00:00`);
  d.setDate(d.getDate() + step);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function isWorkday(date: string) {
const day = new Date(`${date}T12:00:00`).getDay();
  return makeupDays.has(date) || (!holidays.has(date) && day !== 0 && day !== 6);
}
function workdays(start: string, end: string) {
  if (!start || !end || start > end) return 0;
  let count = 0;
  for (let d = start; d <= end; d = nextDate(d)) if (isWorkday(d)) count++;
  return count;
}
function normalizeDay(date: string) {
  let d = date;
  while (!isWorkday(d)) d = nextDate(d);
  return d;
}
function endFor(start: string, amount: number) {
  let d = normalizeDay(start);
  for (let i = 1; i < Math.max(1, Math.round(amount || 1)); i++) d = normalizeDay(nextDate(d));
  return d;
}
function previousWorkday(date: string) {
  let d = nextDate(date, -1);
  while (!isWorkday(d)) d = nextDate(d, -1);
  return d;
}
function delivery(r: Requirement) {
  return r.segments.reduce((v, s) => s.end > v ? s.end : v, '');
}
function delta(a: string, b: string) {
  return !a || !b || a === b ? 0 : a < b ? workdays(nextDate(a), b) : -workdays(nextDate(b), a);
}
function derivedStatus(r: Requirement) {
  return r.status === '待评审' ? '待评审' : r.segments.some(s => s.start <= TODAY) ? '实施中' : '排期中';
}
function signature(r: Requirement) {
  return JSON.stringify(r.segments.map(({ key, ...s }) => s).sort((a, b) =>
    `${a.start}${a.end}${a.person}`.localeCompare(`${b.start}${b.end}${b.person}`)));
}
function numbered(r: Requirement) {
  return [...r.segments].sort((a, b) => `${a.start}${a.end}${a.person}`.localeCompare(`${b.start}${b.end}${b.person}`))
    .map((s, i) => ({ ...s, number: `${r.id}-${String(i + 1).padStart(2, '0')}` }));
}
function regenerate(r: Requirement): Requirement {
const ordinary = r.segments.filter(s => !s.automatic);
const launch = ordinary.filter(s => !s.noLaunch && s.end >= '2027-01-18' && s.end <= '2027-01-22')
    .map(s => ({ ...s, key: `${s.key}-launch`, start: '2027-01-25', end: '2027-01-25', automatic: true, constraint: undefined }));
  return { ...r, segments: [...ordinary, ...launch] };
}
const calendar: string[] = [];
for (let d = '2027-01-04'; d <= '2027-03-12'; d = nextDate(d)) if (isWorkday(d)) calendar.push(d);

const ResearchDevelopmentRequirementScheduleReviewConsole: React.FC = () => {
const { token } = theme.useToken();
const [messageApi, contextHolder] = message.useMessage();
const [rows, setRows] = React.useState<Requirement[]>(mockData);
const [history, setHistory] = React.useState<Requirement[][]>([]);
const [filters, setFilters] = React.useState({ keyword: '', line: '', department: '', requirement: '', team: '', status: '', risk: '' });
const [selected, setSelected] = React.useState<{ id: string; key: string } | null>(null);
const [hover, setHover] = React.useState('');
const [dialog, setDialog] = React.useState<Dialog>(null);
const [zoom, setZoom] = React.useState(30);
const [locked, setLocked] = React.useState<string[]>([]);
const [application, setApplication] = React.useState<{ number: string; time: string } | null>(null);
const [description, setDescription] = React.useState('');
const [form] = Form.useForm();
const watched = Form.useWatch([], form) || {};
const scrollRef = React.useRef<HTMLDivElement>(null);
const baseline = mockData;
const flat = rows.flatMap(r => r.segments.map(s => ({ ...s, requirement: r })));
const conflicts = flat.flatMap((a, i) => flat.slice(i + 1).filter(b =>
    a.person === b.person && a.requirement.id !== b.requirement.id && a.start <= b.end && b.start <= a.end
  ).map(b => [a, b]));
const conflictKeys = new Set(conflicts.flatMap(pair => pair.map(s => s.key)));
const changed = rows.filter(r => {
const original = baseline.find(b => b.id === r.id);
    return !original || signature(original) !== signature(r);
  });
const impactRows = changed.map(r => {
const original = baseline.find(b => b.id === r.id);
const oldDate = original ? delivery(original) : '';
const newDate = delivery(r);
const days = delta(oldDate, newDate);
const overdue = !!r.target && newDate > r.target;
const stock = original && !!original.target && oldDate > original.target;
    return {
      id: r.id, name: r.name, original: oldDate || '—', next: newDate, days,
      segments: `${original?.segments.length || 0} → ${r.segments.length} 段`,
      type: original && original.segments.length !== r.segments.length ? '结构变更、排期调整' : '排期调整',
      persons: [...new Set([...(original?.segments || []), ...r.segments].map(s => s.person))].join('、'),
      risk: overdue ? stock ? '存量超期' : '调整后超期' : days > 7 ? '延期较大' : days > 0 ? '交付顺延' : days < 0 ? '交付提前' : '已调整',
      newOverdue: overdue && !stock,
    };
  });
const delayed = impactRows.filter(r => r.days > 0).length;
const maxDelay = Math.max(0, ...impactRows.map(r => r.days));
const visible = rows.filter(r => {
const keyword = filters.keyword.trim().toLowerCase();
const haystack = [r.id, r.name, r.line, r.department, r.owner, r.contact, ...r.segments.flatMap(s => [s.team, s.person])].join(' ').toLowerCase();
    return delivery(r) >= TODAY &&
      (!keyword || haystack.includes(keyword)) &&
      (!filters.line || r.line === filters.line) &&
      (!filters.department || r.department === filters.department) &&
      (!filters.requirement || r.id === filters.requirement) &&
      (!filters.team || r.segments.some(s => s.team === filters.team)) &&
      (!filters.status || derivedStatus(r) === filters.status) &&
      (!filters.risk || (filters.risk === '人员冲突' ? r.segments.some(s => conflictKeys.has(s.key))
        : filters.risk === '超期需求' ? !!r.target && delivery(r) > r.target : r.segments.length >= 2));
  });
const current = selected && visible.find(r => r.id === selected.id);
const segment = current?.segments.find(s => s.key === selected?.key);
const isLocked = !!current?.segments.some(s => locked.includes(s.team));
const visibleSegments = visible.flatMap(r => r.segments);
const workload = visibleSegments.reduce((v, s) => v + workdays(s.start, s.end), 0);
const participantCount = new Set(visibleSegments.map(s => s.person)).size;
const options = (values: string[]) => [...new Set(values)].map(value => ({ value, label: value }));
const reset = () => setFilters({ keyword: '', line: '', department: '', requirement: '', team: '', status: '', risk: '' });
const changeFilter = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value || '' }));
    setSelected(null);
  };
function commit(next: Requirement[]) {
    if (next.some(r => r.segments.some(s => locked.includes(s.team)) &&
      signature(r) !== signature(rows.find(old => old.id === r.id) || r))) {
      messageApi.warning('审核中实施组不可调整');
      return;
    }
    setHistory(h => [...h.slice(-59), rows]);
    setRows(next.map(regenerate));
    setDialog(null);
    messageApi.success('候选排期已更新');
  }
function undo() {
    if (!history.length || locked.length) return;
    setRows(history[history.length - 1]);
    setHistory(h => h.slice(0, -1));
  }
function openEditor(kind: Dialog) {
    if (!current || !segment || isLocked || segment.automatic) return;
    if (kind === 'delete' && current.segments.filter(s => !s.automatic).length <= 1) {
      messageApi.warning('仅剩一个排期段，禁止删除');
      return;
    }
    if (kind === 'split' && workdays(segment.start, segment.end) < 2) {
      messageApi.warning('不足两个工作日，无法拆分');
      return;
    }
    form.resetFields();
    form.setFieldsValue({
      person: segment.person, role: kind === 'add' ? '实施参与人' : segment.role,
      start: kind === 'add' ? normalizeDay(nextDate(TODAY)) : segment.start,
      end: kind === 'add' ? endFor(normalizeDay(nextDate(TODAY)), 10) : segment.end,
      workload: workdays(segment.start, segment.end), noLaunch: !!segment.noLaunch,
      splitDate: normalizeDay(nextDate(segment.start)), allocation: '按工作日分配',
    });
    setDialog(kind);
  }
function openImpact() {
    if (!changed.length) { messageApi.info('当前排期与已确认基线一致'); return; }
    setDialog('impact');
  }
function sequenceAll() {
    let next = rows.map(r => ({ ...r, segments: r.segments.map(s => ({ ...s })) }));
    let updated = false;
    for (const person of people) {
      if (locked.includes(person.team)) continue;
const segments = next.flatMap(r => r.segments.filter(s => s.person === person.name && !s.automatic)
        .map(s => ({ r, s }))).sort((a, b) => a.s.start.localeCompare(b.s.start));
      let previous: Segment | undefined;
      for (const item of segments) {
        if (previous && item.s.start <= previous.end) {
const length = workdays(item.s.start, item.s.end);
          item.s.start = normalizeDay(nextDate(previous.end));
          item.s.end = endFor(item.s.start, length);
          updated = true;
        }
        previous = item.s;
      }
    }
    if (updated) commit(next);
    else messageApi.info('无需调整');
  }
  async function applyForm() {
const values = await form.validateFields().catch(() => null);
    if (!values || !current || !segment) return;
const person = people.find(p => p.name === values.person)!;
    if (locked.includes(person.team)) { messageApi.warning('审核中实施组不可调整'); return; }
const start = normalizeDay(values.start);
const end = dialog === 'edit' ? endFor(start, values.workload) : values.end;
    let segments = [...current.segments];
    if (dialog === 'edit') {
      segments = segments.map(s => s.key === segment.key ? {
        ...s, person: person.name, team: person.team, start, end, noLaunch: values.noLaunch,
      } : s);
    } else if (dialog === 'add') {
      segments.push({
        key: `new-${Date.now()}`, person: person.name, team: person.team,
        role: values.role, start, end,
      });
    } else if (dialog === 'split') {
const splitDate = values.splitDate;
      if (!isWorkday(splitDate) || splitDate <= segment.start || splitDate > segment.end) {
        form.setFields([{ name: 'splitDate', errors: ['拆分日须为工作日，晚于开始且不晚于结束'] }]);
        return;
      }
      segments = segments.filter(s => s.key !== segment.key && s.key !== `${segment.key}-launch`);
      segments.push(
        { ...segment, end: previousWorkday(splitDate), manual: true },
        { ...segment, key: `split-${Date.now()}`, start: splitDate, manual: true },
      );
    }
    commit(rows.map(r => r.id === current.id ? { ...r, segments } : r));
  }
function revert() {
    if (!current || !segment || isLocked) return;
const original = baseline.find(r => r.id === current.id)?.segments.find(s => s.key === segment.key);
    if (!original) { messageApi.info('新增段请使用全局撤销或放弃变更'); return; }
    if (JSON.stringify(original) === JSON.stringify(segment)) { messageApi.info('无需撤回'); return; }
    if (history.length && signature(history[history.length - 1].find(r => r.id === current.id)!) === signature(baseline.find(r => r.id === current.id)!)) {
      undo();
    } else commit(rows.map(r => r.id === current.id ? { ...r, segments: r.segments.map(s => s.key === segment.key ? original : s) } : r));
  }
function download(format: 'json' | 'csv') {
const headers = ['需求编号', '需求名称', '业务条线', '需求部门', '需求负责人', '需求对接人', '需求状态', '优先级', '目标交付日', '预计交付日', '排期编号', '实施组', '实施人员', '角色', '开始日期', '结束日期', '工作日', '工作量（人天）'];
const quote = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const content = format === 'json'
      ? JSON.stringify({ description: '全量当前工作副本，不含历史基线、日志及审批记录', time: new Date().toISOString(), requirements: rows }, null, 2)
      : '\uFEFF' + [headers, ...rows.flatMap(r => numbered(r).map(s => [
        r.id, r.name, r.line, r.department, r.owner, r.contact, derivedStatus(r), r.priority,
        r.target, delivery(r), s.number, s.team, s.person, s.role, s.start, s.end,
        workdays(s.start, s.end), workdays(s.start, s.end),
      ]))].map(row => row.map(quote).join(',')).join('\r\n');
const url = URL.createObjectURL(new Blob([content], { type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8' }));
const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `研发人员排期总表_${TODAY}.${format}`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
const impactColumns: ProColumns<(typeof impactRows)[number]>[] = [
    { title: '需求编号 / 名称', dataIndex: 'name', width: 220, render: (_, r) => <Space direction="vertical" size={0}><Typography.Text>{r.name}</Typography.Text><Typography.Text type="secondary">{r.id}</Typography.Text></Space> },
    { title: '变化段数', dataIndex: 'segments', width: 90 },
    { title: '变更类型', dataIndex: 'type', width: 150 },
    { title: '原交付', dataIndex: 'original', width: 105 },
    { title: '新交付', dataIndex: 'next', width: 105 },
    { title: '工作日变化', dataIndex: 'days', width: 100, render: (_, r) => `${r.days > 0 ? '+' : ''}${r.days}` },
    { title: '实施人并集', dataIndex: 'persons', width: 130 },
    { title: '风险', dataIndex: 'risk', width: 110, render: (_, r) => <Tag>{r.risk}</Tag> },
  ];
const candidateStart = watched.start ? normalizeDay(watched.start) : segment?.start || TODAY;
const candidateEnd = endFor(candidateStart, watched.workload || 1);
const candidatePerson = people.find(p => p.name === watched.person);
const splitDate = watched.splitDate || '';
const panelStyle: React.CSSProperties = { border: `1px solid ${token.colorBorderSecondary}`, borderRadius: token.borderRadiusLG, background: token.colorBgContainer };
const palette = [token.colorPrimary, token.colorInfo, token.colorSuccess, token.colorWarning, token.colorTextSecondary, token.colorPrimaryActive, token.colorSuccessActive, token.colorWarningActive];

  return (
    <div
      style={{ padding: 24 }}
      tabIndex={-1}
      onKeyDown={event => {
const target = event.target as HTMLElement;
        if (target.closest('input,textarea,.ant-select,[contenteditable="true"]')) return;
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); undo(); }
        if ((event.key === 'Delete' || event.key === 'Backspace') && selected && !dialog) { event.preventDefault(); openEditor('delete'); }
      }}
    >
      {contextHolder}
      <style>{`
        .schedule-stat-grid { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:12px; }
        .schedule-input-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 20px; }
        .schedule-block:hover { filter:brightness(1.08); }
        @media(max-width:1250px) { .schedule-stat-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
        @media(max-width:700px) { .schedule-stat-grid,.schedule-input-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      `}</style>

      <ProCard style={{ ...panelStyle, marginBottom: 16 }} bodyStyle={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <div data-information-item-id="application_overview" data-control-id="application_overview-display">
            <Space align="start">
              <ApartmentOutlined style={{ fontSize: 28, color: token.colorPrimary, paddingTop: 5 }} />
              <div>
                <Typography.Title level={4} style={{ margin: 0 }}>研发需求排期评审台</Typography.Title>
                <Typography.Text type="secondary">西安分行数字金融委员会 · 研发人员排期总表</Typography.Text>
                <div style={{ marginTop: 6, fontSize: 12 }}>在排团队 {teams.length} / 人数 {people.length} / 需求 {rows.filter(r => delivery(r) >= TODAY).length}</div>
              </div>
            </Space>
          </div>
          <Space wrap>
            <Button icon={<UndoOutlined />} disabled={!history.length || !!locked.length} data-action-id="undo" data-control-id="undo-control" onClick={undo}>撤销</Button>
            <Button disabled={!changed.length || !!locked.length} data-action-id="open_discard" data-control-id="open_discard-control" data-ui-effect="打开放弃变更确认弹窗" onClick={() => setDialog('discard')}>放弃变更</Button>
            <Button data-action-id="open_log" data-control-id="open_log-control" data-ui-effect="打开排期变更日志弹窗" onClick={() => setDialog('log')}>变更日志</Button>
            <Button icon={<DownloadOutlined />} data-action-id="open_export" data-control-id="open_export-control" data-ui-effect="打开导出排期数据弹窗" onClick={() => setDialog('export')}>导出</Button>
            <Badge count={changed.length} size="small">
              <Button type="primary" disabled={!!locked.length} data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开排期变更影响分析弹窗" onClick={openImpact}>确认并回写</Button>
            </Badge>
          </Space>
        </div>
      </ProCard>

      <div className="schedule-stat-grid" style={{ marginBottom: 16 }}>
        <ProCard data-information-item-id="requirement_statistics" data-control-id="requirement_statistics-display" style={panelStyle} bodyStyle={{ padding: 16 }}>
          <Statistic title="需求总数" value={visible.length} valueStyle={{ fontVariantNumeric: 'tabular-nums' }} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            实施中 {visible.filter(r => derivedStatus(r) === '实施中').length} · 排期中 {visible.filter(r => derivedStatus(r) === '排期中').length} · 待评审 {visible.filter(r => derivedStatus(r) === '待评审').length}
          </Typography.Text>
          <div style={{ fontSize: 11, color: token.colorTextSecondary, marginTop: 6 }}>{options(visible.map(r => r.line)).map(o => `${o.label} ${visible.filter(r => r.line === o.value).length}`).join(' / ')}</div>
        </ProCard>
        <ProCard data-information-item-id="segment_statistics" data-control-id="segment_statistics-display" style={panelStyle} bodyStyle={{ padding: 16 }}>
          <Statistic title="排期段数" value={visibleSegments.length} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>多人协同需求 {visible.filter(r => new Set(r.segments.map(s => s.person)).size > 1).length}</Typography.Text>
        </ProCard>
        <ProCard data-information-item-id="workload_statistics" data-control-id="workload_statistics-display" style={panelStyle} bodyStyle={{ padding: 16 }}>
          <Statistic title="总工作量" value={workload} suffix={<span style={{ fontSize: 12 }}>人天</span>} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>参与 {participantCount} 人 · 人均 {participantCount ? Math.round(workload / participantCount) : 0} 人天</Typography.Text>
        </ProCard>
        <ProCard data-information-item-id="quarter_delivery_statistics" data-control-id="quarter_delivery_statistics-display" style={panelStyle} bodyStyle={{ padding: 16 }}>
          <Statistic title="本季交付" value={visible.filter(r => delivery(r) >= '2026-12-01' && delivery(r) <= '2027-02-28').length} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>2026.12.01 — 2027.02.28</Typography.Text>
        </ProCard>
        <ProCard data-information-item-id="conflict_statistics" data-control-id="conflict_statistics-display" style={panelStyle} bodyStyle={{ padding: 16 }}>
          <Statistic title="人员排期冲突" value={conflicts.length} valueStyle={{ color: conflicts.length ? token.colorError : token.colorText }} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>全量口径 · 相交排期段对数</Typography.Text>
        </ProCard>
        <ProCard data-information-item-id="pending_change_statistics" data-control-id="pending_change_statistics-display" style={panelStyle} bodyStyle={{ padding: 16 }}>
          <Statistic title="待确认变更" value={changed.length} valueStyle={{ color: changed.length ? token.colorWarning : token.colorText }} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {changed.length ? `延期 ${delayed} 项 · 最大 ${maxDelay} 工作日` : `筛选内超期 ${visible.filter(r => r.target && delivery(r) > r.target).length} 项`}
          </Typography.Text>
        </ProCard>
      </div>

      <ProCard style={{ ...panelStyle, marginBottom: 16 }} bodyStyle={{ padding: 16 }}>
        <div data-information-item-id="query_conditions" data-control-id="query_conditions-display" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input prefix={<SearchOutlined />} placeholder="需求编号、名称或人员关键词" value={filters.keyword} style={{ width: 250 }}
            data-action-id="search" data-control-id="search-control" onChange={e => changeFilter('keyword', e.target.value)} />
          <Select aria-label="业务条线" placeholder="全部业务条线" allowClear value={filters.line || undefined} options={options(rows.map(r => r.line))} style={{ width: 150 }}
            data-action-id="filter_business_line" data-control-id="filter_business_line-control" onChange={v => changeFilter('line', v)} />
          <Select aria-label="需求部门" placeholder="全部需求部门" allowClear value={filters.department || undefined} options={options(rows.map(r => r.department))} style={{ width: 150 }}
            data-action-id="filter_department" data-control-id="filter_department-control" onChange={v => changeFilter('department', v)} />
          <Select aria-label="具体需求" placeholder="全部具体需求" allowClear showSearch optionFilterProp="label" value={filters.requirement || undefined} options={rows.map(r => ({ value: r.id, label: `${r.id} ${r.name}` }))} style={{ width: 220 }}
            data-action-id="filter_requirement" data-control-id="filter_requirement-control" onChange={v => changeFilter('requirement', v)} />
          <Select aria-label="实施组" placeholder="全部实施组" allowClear value={filters.team || undefined} options={options(teams)} style={{ width: 150 }}
            data-action-id="filter_team" data-control-id="filter_team-control" onChange={v => changeFilter('team', v)} />
          <Select aria-label="需求状态" placeholder="全部需求状态" allowClear value={filters.status || undefined} options={options(['实施中', '排期中', '待评审'])} style={{ width: 145 }}
            data-action-id="filter_status" data-control-id="filter_status-control" onChange={v => changeFilter('status', v)} />
          <Select aria-label="风险类型" placeholder="全部排期" allowClear value={filters.risk || undefined} options={options(['人员冲突', '超期需求', '多段排期'])} style={{ width: 145 }}
            data-action-id="filter_risk" data-control-id="filter_risk-control" onChange={v => changeFilter('risk', v)} />
        </div>
        <Divider style={{ margin: '12px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <Typography.Text data-information-item-id="query_result_summary" data-control-id="query_result_summary-display" type="secondary">
            当前命中 <Typography.Text strong>{visible.length}</Typography.Text> 个需求 / {visibleSegments.length} 段 / {participantCount} 人
          </Typography.Text>
          <Space wrap size={8}>
            <Button data-action-id="reset_filters" data-control-id="reset_filters-control" onClick={reset}>重置筛选</Button>
            <Button disabled={!!locked.length} data-action-id="auto_sequence" data-control-id="auto_sequence-control" onClick={sequenceAll}>自动顺排</Button>
            <Button icon={<CalendarOutlined />} data-action-id="locate_today" data-control-id="locate_today-control" data-ui-effect="将今天附近时间轴滚动至可见区域" onClick={() => scrollRef.current?.scrollTo({ left: Math.max(0, calendar.indexOf(TODAY) * zoom - 80), behavior: 'smooth' })}>定位今天</Button>
            <Button icon={<MinusOutlined />} disabled={zoom <= 20} data-action-id="zoom_out" data-control-id="zoom_out-control" data-ui-effect="缩小工作日时间轴显示密度" onClick={() => setZoom(z => Math.max(20, z - 10))} />
            <Typography.Text type="secondary">{zoom}px / 工作日</Typography.Text>
            <Button icon={<PlusOutlined />} disabled={zoom >= 60} data-action-id="zoom_in" data-control-id="zoom_in-control" data-ui-effect="放大工作日时间轴显示密度" onClick={() => setZoom(z => Math.min(60, z + 10))} />
          </Space>
        </div>
      </ProCard>

      <div style={{ ...panelStyle, overflow: 'hidden' }}>
        <div data-information-item-id="schedule_markers" data-control-id="schedule_markers-display" style={{ padding: '10px 16px', borderBottom: `1px solid ${token.colorBorderSecondary}`, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', fontSize: 12 }}>
          <Typography.Text strong>研发人员排期总表</Typography.Text>
          <Tag color="error">! 人员冲突</Tag><Tag>未确认修改 · 虚线</Tag><Tag>拆分顺延</Tag><Tag>手动拆分</Tag>
          <Tag icon={<LockOutlined />}>强约束</Tag><Tag color="success">自动上线投产</Tag><Tag>审核中实施组锁定</Tag>
        </div>
        {!visible.length ? <Empty style={{ padding: 64 }} description="当前筛选条件下没有排期数据" /> : (
          <div ref={scrollRef} style={{ overflow: 'auto', maxHeight: 'calc(100vh - 410px)', minHeight: 360 }}>
            <div style={{ minWidth: 220 + calendar.length * zoom }}>
              <div data-information-item-id="workday_timeline" data-control-id="workday_timeline-display" style={{ display: 'flex', position: 'sticky', top: 0, zIndex: 5, background: token.colorBgContainer, borderBottom: `1px solid ${token.colorBorder}` }}>
                <div style={{ width: 220, flexShrink: 0, position: 'sticky', left: 0, zIndex: 6, padding: 16, background: token.colorBgContainer, borderRight: `1px solid ${token.colorBorderSecondary}` }}>
                  <Typography.Text strong>团队 / 实施人员</Typography.Text><div style={{ color: token.colorTextSecondary, fontSize: 12 }}>需求 · 排期段 · 工作量</div>
                </div>
                <div>
                  <div style={{ display: 'flex', height: 30 }}>
                    {['2027-01', '2027-02', '2027-03'].map(month => <div key={month} style={{ width: calendar.filter(d => d.startsWith(month)).length * zoom, paddingLeft: 10, lineHeight: '30px', background: token.colorFillAlter, borderRight: `1px solid ${token.colorBorderSecondary}`, fontWeight: 600 }}>{month.replace('-', '年')}月</div>)}
                  </div>
                  <div style={{ display: 'flex', height: 36 }}>
                    {calendar.map(date => <div key={date} style={{ width: zoom, flexShrink: 0, textAlign: 'center', fontSize: 11, paddingTop: 8, background: date === TODAY ? token.colorPrimaryBg : date >= '2027-01-18' && date <= '2027-01-22' ? token.colorErrorBg : date < TODAY ? token.colorFillAlter : undefined, color: date === TODAY ? token.colorPrimary : token.colorTextSecondary, borderRight: `1px solid ${token.colorBorderSecondary}` }}>{date === TODAY ? '今天' : date.slice(8)}</div>)}
                  </div>
                  <div style={{ fontSize: 11, padding: '3px 8px', color: token.colorTextSecondary }}>今天 {TODAY} · 历史范围不可新增 · 封网 01.18—01.22</div>
                </div>
              </div>
              {teams.map(team => {
const teamSegments = visibleSegments.filter(s => s.team === team);
const teamRequirements = visible.filter(r => r.segments.some(s => s.team === team));
                return <React.Fragment key={team}>
                  <div data-information-item-id="team_schedule_summary" data-control-id="team_schedule_summary-display" style={{ display: 'flex', background: token.colorFillAlter, height: 38, borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
                    <div style={{ position: 'sticky', left: 0, width: 220, flexShrink: 0, zIndex: 3, background: token.colorFillAlter, padding: '8px 14px', fontWeight: 600 }}>{team} {locked.includes(team) && <LockOutlined />}</div>
                    <Typography.Text type="secondary" style={{ padding: '9px 12px', fontSize: 12 }}>{new Set(teamSegments.map(s => s.person)).size} 人 · {teamRequirements.length} 个需求 · {teamSegments.length} 段 · {teamSegments.reduce((n, s) => n + workdays(s.start, s.end), 0)} 人天</Typography.Text>
                  </div>
                  {people.filter(p => p.team === team).map(person => {
const items = visible.flatMap(r => numbered(r).filter(s => s.person === person.name).map(s => ({ ...s, requirement: r }))).sort((a, b) => a.start.localeCompare(b.start));
const trackEnds: string[] = [];
const tracked = items.map(s => {
                      let track = trackEnds.findIndex(end => end < s.start);
                      if (track < 0) track = trackEnds.length;
                      trackEnds[track] = s.end;
                      return { ...s, track };
                    });
const height = Math.max(1, trackEnds.length) * 64;
                    return <div key={person.name} style={{ display: 'flex', height, borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
                      <div data-information-item-id="person_schedule_summary" data-control-id="person_schedule_summary-display" style={{ width: 220, flexShrink: 0, position: 'sticky', left: 0, zIndex: 3, background: token.colorBgContainer, borderRight: `1px solid ${token.colorBorderSecondary}`, padding: '12px 14px' }}>
                        <Space><span style={{ background: token.colorPrimaryBg, color: token.colorPrimary, width: 28, height: 28, lineHeight: '28px', textAlign: 'center', borderRadius: '50%' }}>{person.name.slice(-1)}</span><Typography.Text strong>{person.name}</Typography.Text></Space>
                        <div style={{ color: token.colorTextSecondary, fontSize: 11, marginTop: 5 }}>{person.team} · {new Set(items.map(s => s.requirement.id)).size} 需求 / {items.length} 段 / {items.reduce((n, s) => n + workdays(s.start, s.end), 0)} 人天</div>
                      </div>
                      <div data-information-item-id="schedule_segments" data-control-id="schedule_segments-display" style={{ position: 'relative', width: calendar.length * zoom }}>
                        <div style={{ display: 'flex', position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                          {calendar.map(date => <div key={date} style={{
                            width: zoom, flexShrink: 0, borderRight: `1px solid ${token.colorBorderSecondary}`,
                            background: date >= '2027-01-18' && date <= '2027-01-22'
                              ? `repeating-linear-gradient(135deg, ${token.colorErrorBg}, ${token.colorErrorBg} 4px, ${token.colorFillQuaternary} 4px, ${token.colorFillQuaternary} 8px)`
                              : date < TODAY ? token.colorFillAlter : undefined,
                            borderLeft: date === TODAY ? `2px solid ${token.colorPrimary}` : undefined,
                          }} />)}
                        </div>
                        {tracked.map(s => {
const startIndex = calendar.findIndex(d => d >= s.start);
const endIndex = calendar.reduce((n, d, i) => d <= s.end ? i : n, -1);
const color = palette[rows.findIndex(r => r.id === s.requirement.id) % palette.length];
const active = current?.id || hover;
const changedSegment = changed.some(r => r.id === s.requirement.id);
                          return <div key={s.key} style={{ position: 'absolute', top: s.track * 64 + 10, left: Math.max(0, startIndex) * zoom + 3, width: Math.max(zoom - 6, (endIndex - Math.max(0, startIndex) + 1) * zoom - 6), height: 42 }}>
                            <Button className="schedule-block" type="primary"
                              data-action-id="select_segment" data-control-id="select_segment-control" data-ui-effect="选择排期段并打开关联需求详情"
                              onClick={() => setSelected({ id: s.requirement.id, key: s.key })}
                              onMouseEnter={() => setHover(s.requirement.id)} onMouseLeave={() => setHover('')}
                              style={{ width: '100%', height: 42, padding: '3px 9px', textAlign: 'left', display: 'block', overflow: 'hidden', background: color, opacity: active && active !== s.requirement.id ? 0.3 : 1, border: conflictKeys.has(s.key) ? `2px solid ${token.colorError}` : `${changedSegment || s.automatic || active === s.requirement.id ? '2px dashed' : '1px solid'} ${s.automatic ? token.colorSuccess : changedSegment ? token.colorPrimaryActive : color}`, borderTop: s.constraint ? `3px dashed ${token.colorText}` : undefined }}>
                              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>{conflictKeys.has(s.key) && '! '}{s.constraint && <LockOutlined />} {s.automatic ? '上线投产' : s.requirement.name}</div>
                              <div style={{ fontSize: 10, opacity: 0.9 }}>{s.number.slice(-2)} · {s.start.slice(5)}—{s.end.slice(5)} · {workdays(s.start, s.end)} 工作日 {s.manual && '· 手动拆分'}</div>
                            </Button>
                            {!s.automatic && <span
                              data-action-id="open_edit" data-control-id="open_edit-control" data-ui-effect="双击普通排期段打开编辑试算弹窗"
                              onDoubleClick={() => {
                                if (locked.includes(s.team)) return;
                                setSelected({ id: s.requirement.id, key: s.key });
                                form.resetFields();
                                form.setFieldsValue({ person: s.person, role: s.role, start: s.start, end: s.end, workload: workdays(s.start, s.end), noLaunch: !!s.noLaunch });
                                setDialog('edit');
                              }}
                              onClick={() => setSelected({ id: s.requirement.id, key: s.key })}
                              style={{ position: 'absolute', inset: 0, cursor: 'pointer' }}
                              aria-label={`双击编辑${s.requirement.name}`}
                            />}
                          </div>;
                        })}
                      </div>
                    </div>;
                  })}
                </React.Fragment>;
              })}
            </div>
          </div>
        )}
      </div>

      <div data-information-item-id="current_change_summary" data-control-id="current_change_summary-display" style={{ ...panelStyle, marginTop: 12, padding: '12px 16px', background: changed.length ? token.colorWarningBg : token.colorBgContainer, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Space wrap>
          <Badge status={changed.length ? 'warning' : 'success'} />
          <Typography.Text>{changed.length ? `${changed.length} 个需求有变更 · 延期 ${delayed} 项 · 最大延期 ${maxDelay} 工作日 · ${changed[0].name}` : '当前排期与已确认基线一致'}</Typography.Text>
          {current && changed.some(r => r.id === current.id) && <Typography.Text type="secondary">{impactRows.find(r => r.id === current.id)?.type} · 交付 {impactRows.find(r => r.id === current.id)?.original} → {delivery(current)}</Typography.Text>}
        </Space>
        {changed.length > 0 && <Space>
          <Button data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开排期变更影响分析弹窗" onClick={openImpact}>查看影响明细</Button>
          <Button type="primary" disabled={!!locked.length} data-action-id="open_impact" data-control-id="open_impact-control" data-ui-effect="打开排期变更影响分析弹窗" onClick={openImpact}>确认并回写</Button>
        </Space>}
      </div>

      <div data-information-item-id="operation_rules" data-control-id="operation_rules-display" style={{ marginTop: 12, color: token.colorTextSecondary, fontSize: 12, lineHeight: 1.8 }}>
        工作量按工作日计算，扣除登记节假日并计入调休上班日。未来排期从下一工作日起，进行中段可保留原历史起点。普通段双击试算，不支持拖拽或拉伸。
        顺排保持工作量及远期独立计划；相邻同需求、人员、角色、实施组可合并，手动拆分受保护。排期编号自动连续生成。支持 Ctrl / Command + Z 撤销（最多60步）；Delete / Backspace 发起普通段删除，输入时不触发。审核中实施组锁定，提交不等于正式生效。
      </div>

      <Drawer open={!!current} width={392} closable={false} title="需求详情" onClose={() => setSelected(null)} extra={
        <Button type="text" icon={<CloseOutlined />} data-action-id="close_detail" data-control-id="close_detail-control" data-ui-effect="关闭需求详情并解除排期选中" onClick={() => setSelected(null)} />
      }>
        {current && <>
          <ProDescriptions column={1} size="small" title="需求基本信息" data-information-item-id="requirement_identity" data-control-id="requirement_identity-display">
            <ProDescriptions.Item label="需求编号">{current.id}</ProDescriptions.Item>
            <ProDescriptions.Item label="名称">{current.name || '未命名需求'}</ProDescriptions.Item>
            <ProDescriptions.Item label="派生状态"><Tag color="processing">{derivedStatus(current)}</Tag></ProDescriptions.Item>
            <ProDescriptions.Item label="优先级">{current.priority || '中'}</ProDescriptions.Item>
            <ProDescriptions.Item label="排期 / 参与">{current.segments.length} 段 / {new Set(current.segments.map(s => s.person)).size} 人</ProDescriptions.Item>
          </ProDescriptions>
          <Divider />
          <ProDescriptions column={1} size="small" title="需求业务属性" data-information-item-id="requirement_business_attributes" data-control-id="requirement_business_attributes-display">
            <ProDescriptions.Item label="业务条线">{current.line || '其他中后台'}</ProDescriptions.Item>
            <ProDescriptions.Item label="需求部门">{current.department || '—'}</ProDescriptions.Item>
            <ProDescriptions.Item label="需求负责人">{current.owner}</ProDescriptions.Item>
            <ProDescriptions.Item label="需求对接人">{current.contact}</ProDescriptions.Item>
            <ProDescriptions.Item label="关联实施组">{[...new Set(current.segments.map(s => s.team))].join('、')}</ProDescriptions.Item>
            <ProDescriptions.Item label="总工作量">{current.segments.reduce((n, s) => n + workdays(s.start, s.end), 0)} 人天</ProDescriptions.Item>
          </ProDescriptions>
          <Divider />
          <ProDescriptions column={1} size="small" title="需求交付情况" data-information-item-id="requirement_delivery" data-control-id="requirement_delivery-display">
            <ProDescriptions.Item label="评审目标">{current.target || '—'}</ProDescriptions.Item>
            <ProDescriptions.Item label="预计交付">{delivery(current)}</ProDescriptions.Item>
            <ProDescriptions.Item label="交付差值">{current.target ? `${delivery(current) > current.target ? '超期' : '距目标'} ${Math.abs(delta(current.target, delivery(current)))} 工作日` : '—'}</ProDescriptions.Item>
          </ProDescriptions>
          <Divider />
          <div data-information-item-id="requirement_segment_details" data-control-id="requirement_segment_details-display">
            <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
              <Typography.Text strong>需求排期明细</Typography.Text>
              <Button size="small" disabled={isLocked} icon={<PlusOutlined />} data-action-id="open_add" data-control-id="open_add-control" data-ui-effect="为当前需求打开新增排期段弹窗" onClick={() => openEditor('add')}>新增排期段</Button>
            </Space>
            {numbered(current).map(s => <div key={s.key} onMouseEnter={() => setHover(current.id)} onMouseLeave={() => setHover('')} style={{ ...panelStyle, padding: 12, marginBottom: 10, borderColor: selected?.key === s.key ? token.colorPrimary : token.colorBorderSecondary, background: hover === current.id ? token.colorPrimaryBg : token.colorBgContainer }}>
              <Button type="text" block style={{ height: 'auto', textAlign: 'left', padding: 0 }} data-action-id="select_detail_segment" data-control-id="select_detail_segment-control" data-ui-effect="选择明细排期段并同步甘特图高亮" onClick={() => setSelected({ id: current.id, key: s.key })}>
                <div><Typography.Text strong>{s.person} · {s.automatic ? '自动上线投产段' : '普通段'}</Typography.Text></div>
                <div style={{ fontSize: 12, color: token.colorTextSecondary }}>{s.role} / {s.team}</div>
                <div style={{ fontSize: 12 }}>{s.start} — {s.end}</div>
                <div style={{ fontSize: 11 }}>{workdays(s.start, s.end)} 工作日 / {workdays(s.start, s.end)} 人天 · {s.number}</div>
                <div style={{ fontSize: 11 }}>强约束日期：{s.constraint || '—'} {s.manual && '· 手动拆分'} {conflictKeys.has(s.key) && '· 人员冲突'} {locked.includes(s.team) && '· 审核中锁定'}</div>
              </Button>
              {!s.automatic && <Space size={0} wrap style={{ marginTop: 6 }}>
                <Button type="link" size="small" disabled={isLocked} data-action-id="open_edit" data-control-id="open_edit-control" data-ui-effect="打开普通段编辑试算弹窗" onClick={() => { setSelected({ id: current.id, key: s.key }); form.resetFields(); form.setFieldsValue({ person: s.person, start: s.start, end: s.end, workload: workdays(s.start, s.end), role: s.role, noLaunch: !!s.noLaunch }); setDialog('edit'); }}>编辑</Button>
                <Button type="link" size="small" disabled={isLocked} data-action-id="open_split" data-control-id="open_split-control" data-ui-effect="打开普通段拆分预览弹窗" onClick={() => { setSelected({ id: current.id, key: s.key }); if (workdays(s.start, s.end) < 2) { messageApi.warning('不足两个工作日，无法拆分'); return; } form.resetFields(); form.setFieldsValue({ splitDate: normalizeDay(nextDate(s.start)), allocation: '按工作日分配' }); setDialog('split'); }}>拆分</Button>
                <Button type="link" size="small" danger disabled={isLocked} data-action-id="open_delete" data-control-id="open_delete-control" data-ui-effect="打开普通段删除影响确认弹窗" onClick={() => { setSelected({ id: current.id, key: s.key }); if (current.segments.filter(x => !x.automatic).length <= 1) messageApi.warning('仅剩一个排期段，禁止删除'); else setDialog('delete'); }}>删除</Button>
                <Button type="link" size="small" disabled={isLocked || selected?.key !== s.key} data-action-id="revert_segment" data-control-id="revert_segment-control" onClick={revert}>撤回此段修改</Button>
              </Space>}
            </div>)}
          </div>
        </>}
      </Drawer>

      <Modal
        open={!!dialog} width={dialog === 'export' || dialog === 'discard' || dialog === 'delete' ? 620 : 900}
        centered closable={false} destroyOnClose
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
        title={dialog === 'edit' ? '编辑排期段 · 试算' : dialog === 'add' ? '新增排期段' : dialog === 'split' ? '拆分排期段' : dialog === 'delete' ? '删除排期段' : dialog === 'discard' ? '放弃变更' : dialog === 'impact' ? '排期变更影响分析' : dialog === 'audit' ? '排期变更已提交审批' : dialog === 'log' ? '排期变更日志' : '导出排期数据'}
        onCancel={() => setDialog(null)}
        footer={<Space wrap>
          {dialog === 'impact' ? <Button icon={<ArrowLeftOutlined />} data-action-id="continue_adjustment" data-control-id="continue_adjustment-control" data-ui-effect="关闭影响分析并保留候选调整" onClick={() => setDialog(null)}>返回继续调整</Button> :
            <Button data-action-id="close_dialog" data-control-id="close_dialog-control" data-ui-effect="关闭弹窗且不应用未确认输入" onClick={() => setDialog(null)}>{dialog === 'audit' || dialog === 'log' || dialog === 'export' ? '关闭' : '取消'}</Button>}
          {dialog === 'edit' && <Button type="primary" data-action-id="apply_edit" data-control-id="apply_edit-control" onClick={applyForm}>确认应用试算结果</Button>}
          {dialog === 'add' && <Button type="primary" data-action-id="add_segment" data-control-id="add_segment-control" onClick={applyForm}>确认新增排期段</Button>}
          {dialog === 'split' && <Button type="primary" data-action-id="split_segment" data-control-id="split_segment-control" onClick={applyForm}>确认拆分排期段</Button>}
          {dialog === 'delete' && <Button danger type="primary" data-action-id="delete_segment" data-control-id="delete_segment-control" onClick={() => {
            if (!current || !segment || isLocked) return;
            commit(rows.map(r => r.id === current.id ? { ...r, segments: r.segments.filter(s => s.key !== segment.key && s.key !== `${segment.key}-launch`) } : r));
            setSelected(null);
          }}>确认删除</Button>}
          {dialog === 'discard' && <Button danger type="primary" disabled={!!locked.length} data-action-id="discard_changes" data-control-id="discard_changes-control" onClick={() => { setRows(baseline); setHistory([]); setSelected(null); setDialog(null); }}>确认放弃全部变更</Button>}
          {dialog === 'impact' && <Button type="primary" disabled={!!locked.length || !changed.length}
            data-action-id="submit_audit" data-control-id="submit_audit-control"
            data-action-step-id="show_application" data-ui-effect="提交成功后打开审核中申请与实际进度展示"
            onClick={() => {
              if (locked.length || !changed.length) return;
              setApplication({ number: `SQ-${TODAY.replace(/-/g, '')}-${String(Date.now()).slice(-6)}`, time: new Date().toLocaleString('zh-CN') });
              setLocked([...new Set(changed.flatMap(r => r.segments.map(s => s.team)))]);
              setHistory([]);
              setDialog('audit');
              messageApi.success('排期变更已提交审批');
            }}>确认并回写并提交审批</Button>}
        </Space>}
      >
        {(dialog === 'edit' || dialog === 'add') && current && segment && <>
          <div data-information-item-id="edit_reference" data-control-id="edit_reference-display">
            {dialog === 'edit' && <Alert type="info" showIcon message={`原排期：${segment.person} / ${segment.team} / ${segment.role}`} description={`${segment.start} — ${segment.end} · ${workdays(segment.start, segment.end)} 工作日 / ${workdays(segment.start, segment.end)} 人天`} style={{ marginBottom: 20 }} />}
          </div>
          <div data-information-item-id="new_segment_inputs" data-control-id="new_segment_inputs-display">
            {dialog === 'add' && <Typography.Paragraph>当前需求：{current.id} · {current.name}。工作量由起止日期自动计算。</Typography.Paragraph>}
            <Form form={form} layout="vertical">
              <div className="schedule-input-grid">
                <Form.Item label="实施人员" name="person" rules={[{ required: true, message: '请选择实施人员' }]}>
                  <Select options={people.map(p => ({ value: p.name, label: `${p.name} · ${p.team}`, disabled: locked.includes(p.team) }))} />
                </Form.Item>
                <Form.Item label="实施角色" name="role" rules={[{ required: true }]}>
                  <Select disabled={dialog === 'edit'} options={options(['实施参与人', '实施负责人'])} />
                </Form.Item>
                <Form.Item label="开始日期" name="start" rules={[{ required: true, message: '请输入开始日期' }, {
                  validator: (_, v) => !v || (dialog === 'edit' && v === segment.start && segment.start <= TODAY) || v >= normalizeDay(nextDate(TODAY)) ? Promise.resolve() : Promise.reject(new Error('开始日期不得早于下一工作日')),
                }]}>
                  <Input type="date" />
                </Form.Item>
                {dialog === 'edit' ? <Form.Item label="工作量（整数工作日）" name="workload"><InputNumber min={1} precision={0} style={{ width: '100%' }} /></Form.Item> :
                  <Form.Item label="结束日期" name="end" rules={[{ required: true, message: '请输入结束日期' }, { validator: (_, v) => !v || v >= form.getFieldValue('start') ? Promise.resolve() : Promise.reject(new Error('结束日期不得早于开始日期')) }]}><Input type="date" /></Form.Item>}
                {dialog === 'edit' && <Form.Item name="noLaunch" valuePropName="checked"><Checkbox>不涉及上线投产</Checkbox></Form.Item>}
              </div>
              {dialog === 'edit' && <Button size="small" data-action-id="update_simulation" data-control-id="update_simulation-control" onClick={() => form.validateFields()}>调整试算条件</Button>}
            </Form>
          </div>
          {dialog === 'edit' && <ProCard title="排期试算结果" bordered style={{ marginTop: 16 }} data-information-item-id="simulation_results" data-control-id="simulation_results-display">
            <ProDescriptions column={2} size="small">
              <ProDescriptions.Item label="候选人员 / 团队">{candidatePerson?.name} / {candidatePerson?.team}</ProDescriptions.Item>
              <ProDescriptions.Item label="候选日期">{candidateStart} — {candidateEnd}</ProDescriptions.Item>
              <ProDescriptions.Item label="工作量">{workdays(candidateStart, candidateEnd)} 人天</ProDescriptions.Item>
              <ProDescriptions.Item label="原交付">{delivery(current)}</ProDescriptions.Item>
              <ProDescriptions.Item label="试算交付">{[candidateEnd, ...current.segments.filter(s => s.key !== segment.key && !s.automatic).map(s => s.end)].sort().at(-1)}</ProDescriptions.Item>
              <ProDescriptions.Item label="交付工作日变化">{delta(delivery(current), [candidateEnd, ...current.segments.filter(s => s.key !== segment.key && !s.automatic).map(s => s.end)].sort().at(-1) || candidateEnd)}</ProDescriptions.Item>
              <ProDescriptions.Item label="人员重叠段数">{flat.filter(s => s.key !== segment.key && s.person === watched.person && s.start <= candidateEnd && s.end >= candidateStart).length}</ProDescriptions.Item>
              <ProDescriptions.Item label="强约束">{segment.constraint && candidateEnd > segment.constraint ? '违反强约束日期' : '未违反'}</ProDescriptions.Item>
              <ProDescriptions.Item label="封网上线">{!watched.noLaunch && candidateEnd >= '2027-01-18' && candidateEnd <= '2027-01-22' ? '将生成01.25上线投产段' : '未触发'}</ProDescriptions.Item>
            </ProDescriptions>
            <Typography.Text type="secondary">尚未修改工作副本；最终连带影响以应用后的影响分析为准。</Typography.Text>
          </ProCard>}
        </>}

        {dialog === 'split' && segment && current && <div data-information-item-id="split_preview" data-control-id="split_preview-display">
          <Alert type="info" message={`原段：${segment.person} · ${segment.start} — ${segment.end} · ${workdays(segment.start, segment.end)} 人天`} style={{ marginBottom: 20 }} />
          <Form form={form} layout="vertical">
            <div className="schedule-input-grid">
              <Form.Item label="拆分日（第二段开始日）" name="splitDate" rules={[{ required: true, message: '请输入拆分日' }]}><Input type="date" /></Form.Item>
              <Form.Item label="工作量分配预览选项" name="allocation"><Select options={options(['按工作日分配'])} /></Form.Item>
            </div>
            <Button data-action-id="update_split_preview" data-control-id="update_split_preview-control" onClick={() => form.validateFields()}>调整拆分预览</Button>
          </Form>
          <Divider />
          <ProDescriptions column={1}>
            <ProDescriptions.Item label="第一段">{segment.start} — {splitDate ? previousWorkday(splitDate) : '—'} · {splitDate ? workdays(segment.start, previousWorkday(splitDate)) : 0} 工作日 / 人天 · {current.id}-01</ProDescriptions.Item>
            <ProDescriptions.Item label="第二段">{splitDate || '—'} — {segment.end} · {splitDate ? workdays(splitDate, segment.end) : 0} 工作日 / 人天 · {current.id}-02</ProDescriptions.Item>
          </ProDescriptions>
          <Typography.Text type="secondary">最终各段人天按工作日计算；编号按需求所有排期段重新连续生成，手动拆分不会自动合并。</Typography.Text>
        </div>}

        {dialog === 'delete' && segment && <Alert data-information-item-id="delete_confirmation_details" data-control-id="delete_confirmation_details-display" type="warning" showIcon message="请核对待删除普通段" description={<div>{segment.person} · {segment.start} — {segment.end} · {workdays(segment.start, segment.end)} 人天。删除后预计交付可能提前，相关人员后续排期可能补位；正式排期不变。</div>} />}
        {dialog === 'discard' && <Alert data-information-item-id="discard_confirmation_details" data-control-id="discard_confirmation_details-display" type="warning" showIcon message={`确认放弃 ${changed.length} 个需求的未确认变更？`} description="恢复最近已确认基线并清空候选撤销历史。放弃变更不等于撤回审核申请，也不能恢复更早的已生效基线。" />}

        {(dialog === 'impact' || dialog === 'audit') && <>
          {dialog === 'audit' && application && <div data-information-item-id="audit_application" data-control-id="audit_application-display">
            <Alert type="info" showIcon message="审核中，尚未正式生效" description="审批通过且完整回写完成后才正式生效。当前展示为本地模拟提交结果，不代表真实审批完成。" />
            <ProDescriptions column={2} style={{ marginTop: 16 }}>
              <ProDescriptions.Item label="申请编号">{application.number}</ProDescriptions.Item>
              <ProDescriptions.Item label="提交时间">{application.time}</ProDescriptions.Item>
              <ProDescriptions.Item label="审核状态"><Tag color="processing">审核中</Tag></ProDescriptions.Item>
              <ProDescriptions.Item label="影响汇总">{changed.length} 个需求 / 延期 {delayed} 项 / 最大 {maxDelay} 工作日</ProDescriptions.Item>
            </ProDescriptions>
            <Timeline items={[{ color: token.colorPrimary, children: `申请已提交 · ${application.time}` }, { color: token.colorTextQuaternary, children: '单级审批：审核中，等待实际审核结果' }]} />
          </div>}
          <ProCard data-information-item-id="impact_summary" data-control-id="impact_summary-display" gutter={16} wrap style={{ marginBottom: 16 }}>
            <ProCard colSpan="25%"><Statistic title="受影响需求" value={changed.length} /></ProCard>
            <ProCard colSpan="25%"><Statistic title="交付延期" value={delayed} /></ProCard>
            <ProCard colSpan="25%"><Statistic title="最大延期工作日" value={maxDelay} /></ProCard>
            <ProCard colSpan="25%"><Statistic title="调整后超期" value={impactRows.filter(r => r.newOverdue).length} /></ProCard>
          </ProCard>
          <ProTable data-information-item-id="impact_details" data-control-id="impact_details-display" columns={impactColumns} dataSource={impactRows} rowKey="id" search={false} options={false} toolBarRender={false} pagination={false} scroll={{ x: 1100 }} size="small" />
          {dialog === 'impact' && <div data-information-item-id="audit_submission_scope" data-control-id="audit_submission_scope-display" style={{ marginTop: 20 }}>
            <Alert type="info" message="提交范围包含发起组及全部受影响需求实施组的完整成员排期" description={`${[...new Set(changed.flatMap(r => r.segments.map(s => s.team)))].join('、')}；组合不重复，未受影响成员保留原安排。提交后相关实施组锁定，不立即正式回写。`} />
            <Form layout="vertical" style={{ marginTop: 16 }}><Form.Item label="变更说明（非必填）" name="description"><Input.TextArea rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="填写本次候选排期调整说明" /></Form.Item></Form>
          </div>}
        </>}

        {dialog === 'log' && <div data-information-item-id="change_history" data-control-id="change_history-display"><Empty description="暂无已确认变更日志" /><Typography.Paragraph type="secondary" style={{ textAlign: 'center', marginTop: 16 }}>仅记录已确认变更，按时间倒序展示最近40次；审核中申请不计入已确认记录。</Typography.Paragraph></div>}

        {dialog === 'export' && <div data-information-item-id="export_import_scope" data-control-id="export_import_scope-display">
          <Alert type="info" showIcon message="导出全量当前工作副本，不受筛选影响" description="文件名包含业务日期。JSON包含导出说明和时间，不包含历史基线、日志或审批记录；CSV包含固定18列排期明细。" />
          <Space wrap style={{ margin: '24px 0' }}>
            <Button icon={<DownloadOutlined />} type="primary" data-action-id="export_json" data-control-id="export_json-control" onClick={() => download('json')}>下载JSON排期数据</Button>
            <Button icon={<DownloadOutlined />} data-action-id="export_csv" data-control-id="export_csv-control" onClick={() => download('csv')}>下载CSV排期明细</Button>
          </Space>
          <Divider />
          <Typography.Paragraph>JSON导入将整体替换工作副本，保留原基线及撤销机会，进入差异评审，不直接更新正式排期。</Typography.Paragraph>
          <Upload accept=".json,application/json" showUploadList={false} disabled={!!locked.length}
            data-action-id="import_json" data-control-id="import_json-control"
            beforeUpload={async file => {
              if (locked.length) { messageApi.warning('审核中实施组不可导入调整'); return false; }
              try {
const parsed = JSON.parse(await file.text());
const imported = parsed.requirements;
                if (!Array.isArray(imported) || !imported.length || imported.some((r: Requirement) =>
                  !r.id || !r.name || !Array.isArray(r.segments) || !r.segments.length ||
                  r.segments.some(s => !people.some(p => p.name === s.person && p.team === s.team) ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.end < s.start))) {
                  throw new Error('文件内容无法处理');
                }
                commit(imported);
                reset();
                setSelected(null);
              } catch {
                messageApi.error('JSON导入失败，当前排期保持不变');
              }
              return false;
            }}>
            <Button disabled={!!locked.length} data-action-id="import_json" data-control-id="import_json-control">选择JSON并导入排期</Button>
          </Upload>
        </div>}
      </Modal>
    </div>
  );
};

export default ResearchDevelopmentRequirementScheduleReviewConsole;