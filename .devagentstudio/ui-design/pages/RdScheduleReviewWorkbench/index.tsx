import React, { useMemo, useRef, useState } from 'react';
import { ProCard, ProDescriptions } from '@ant-design/pro-components';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  Descriptions,
  Divider,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Steps,
  Table,
  Tag,
  Timeline,
  Tooltip,
  Typography,
  Upload,
  theme,
} from 'antd';
import {
  AimOutlined,
  AlertOutlined,
  BranchesOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  CompressOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LockOutlined,
  PlusOutlined,
  RollbackOutlined,
  SearchOutlined,
  SplitCellsOutlined,
  UndoOutlined,
  UploadOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons';

const { Text, Title } = Typography;

type TeamName = '零售应用组' | '批发应用组' | '中后台应用组';
type RequirementStatus = '实施中' | '排期中' | '待评审';
type PriorityType = 'P0' | 'P1' | 'P2';

interface ScheduleSegment {
  id: string;
  scheduleNo: string;
  reqId: string;
  assignee: string;
  role: string;
  team: TeamName;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  workdays: number;
  effort: number;
  hardConstraint: boolean;
  noRelease?: boolean;
  isManualSplit?: boolean;
  isAutoRelease?: boolean;
  isModified?: boolean;
}

interface RequirementItem {
  reqId: string;
  name: string;
  status: RequirementStatus;
  priority: PriorityType;
  businessLine: '零售金融' | '对公批发' | '运营中台';
  department: string;
  owner: string;
  liaison: string;
  team: TeamName;
  targetDeliveryDate: string;
  color: string;
}

interface ChangeLogItem {
  id: string;
  applyNo: string;
  time: string;
  operator: string;
  summary: string;
  affectedCount: number;
  delayedCount: number;
  details: string[];
}

const TEAM_ORDER: TeamName[] = ['零售应用组', '批发应用组', '中后台应用组'];
const ZOOM_LEVELS = [8, 10, 12, 14, 17, 20, 24, 30];
const TODAY_STR = '2026-07-15';
const FREEZE_DATES = new Set(['2026-07-23', '2026-07-24', '2026-08-06', '2026-08-07']);

// 生成 2026-07-06 至 2026-08-21 的工作日列表（跳过周末）
const WORKDAYS: string[] = [
  '2026-07-06', '2026-07-07', '2026-07-08', '2026-07-09', '2026-07-10',
  '2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17',
  '2026-07-20', '2026-07-21', '2026-07-22', '2026-07-23', '2026-07-24',
  '2026-07-27', '2026-07-28', '2026-07-29', '2026-07-30', '2026-07-31',
  '2026-08-03', '2026-08-04', '2026-08-05', '2026-08-06', '2026-08-07',
  '2026-08-10', '2026-08-11', '2026-08-12', '2026-08-13', '2026-08-14',
  '2026-08-17', '2026-08-18', '2026-08-19', '2026-08-20', '2026-08-21',
];

const INITIAL_REQUIREMENTS: RequirementItem[] = [
  {
    reqId: 'REQ-2026-101',
    name: '手机银行极速转账改版',
    status: '实施中',
    priority: 'P0',
    businessLine: '零售金融',
    department: '个人网银部',
    owner: '陈志明',
    liaison: '林小燕',
    team: '零售应用组',
    targetDeliveryDate: '2026-07-29',
    color: '#1677ff',
  },
  {
    reqId: 'REQ-2026-102',
    name: '财富专区基金定投智能诊断',
    status: '实施中',
    priority: 'P1',
    businessLine: '零售金融',
    department: '财富管理部',
    owner: '周海涛',
    liaison: '吴佳琪',
    team: '零售应用组',
    targetDeliveryDate: '2026-08-05',
    color: '#13c2c2',
  },
  {
    reqId: 'REQ-2026-103',
    name: '信用卡账单分期风控策略升级',
    status: '排期中',
    priority: 'P1',
    businessLine: '零售金融',
    department: '信用卡中心',
    owner: '徐建华',
    liaison: '郑思敏',
    team: '零售应用组',
    targetDeliveryDate: '2026-08-12',
    color: '#2f54eb',
  },
  {
    reqId: 'REQ-2026-201',
    name: '对公供应链票据在线贴现',
    status: '实施中',
    priority: 'P0',
    businessLine: '对公批发',
    department: '交易银行部',
    owner: '刘国强',
    liaison: '马晓琳',
    team: '批发应用组',
    targetDeliveryDate: '2026-07-31',
    color: '#722ed1',
  },
  {
    reqId: 'REQ-2026-202',
    name: '企业网银跨境汇款自动核销',
    status: '排期中',
    priority: 'P1',
    businessLine: '对公批发',
    department: '国际业务部',
    owner: '孙文博',
    liaison: '胡婷婷',
    team: '批发应用组',
    targetDeliveryDate: '2026-08-14',
    color: '#eb2f96',
  },
  {
    reqId: 'REQ-2026-301',
    name: '统一客户标签中心实时计算引擎',
    status: '实施中',
    priority: 'P0',
    businessLine: '运营中台',
    department: '数据中台部',
    owner: '赵立军',
    liaison: '杨雪梅',
    team: '中后台应用组',
    targetDeliveryDate: '2026-08-04',
    color: '#fa8c16',
  },
  {
    reqId: 'REQ-2026-302',
    name: '全行消息中心多通道容灾切换',
    status: '待评审',
    priority: 'P2',
    businessLine: '运营中台',
    department: '平台运维部',
    owner: '黄志远',
    liaison: '郭晨曦',
    team: '中后台应用组',
    targetDeliveryDate: '2026-08-18',
    color: '#52c41a',
  },
  {
    reqId: 'REQ-2026-303',
    name: '监管报送1104报表自动化校验',
    status: '排期中',
    priority: 'P1',
    businessLine: '运营中台',
    department: '合规风控部',
    owner: '高明远',
    liaison: '何静怡',
    team: '中后台应用组',
    targetDeliveryDate: '2026-08-11',
    color: '#fa541c',
  },
];

const INITIAL_SEGMENTS: ScheduleSegment[] = [
  {
    id: 'seg-1',
    scheduleNo: 'REQ-2026-101-01',
    reqId: 'REQ-2026-101',
    assignee: '张伟',
    role: '后端开发',
    team: '零售应用组',
    startDate: '2026-07-13',
    endDate: '2026-07-21',
    workdays: 7,
    effort: 7,
    hardConstraint: true,
  },
  {
    id: 'seg-2',
    scheduleNo: 'REQ-2026-101-02',
    reqId: 'REQ-2026-101',
    assignee: '李娜',
    role: '前端开发',
    team: '零售应用组',
    startDate: '2026-07-15',
    endDate: '2026-07-22',
    workdays: 6,
    effort: 6,
    hardConstraint: false,
  },
  {
    id: 'seg-2-rel',
    scheduleNo: 'REQ-2026-101-REL',
    reqId: 'REQ-2026-101',
    assignee: '张伟',
    role: '上线投产',
    team: '零售应用组',
    startDate: '2026-07-27',
    endDate: '2026-07-27',
    workdays: 1,
    effort: 1,
    hardConstraint: false,
    isAutoRelease: true,
  },
  {
    id: 'seg-3',
    scheduleNo: 'REQ-2026-102-01',
    reqId: 'REQ-2026-102',
    assignee: '张伟',
    role: '后端开发',
    team: '零售应用组',
    startDate: '2026-07-20',
    endDate: '2026-07-28',
    workdays: 7,
    effort: 7,
    hardConstraint: false,
  },
  {
    id: 'seg-4',
    scheduleNo: 'REQ-2026-102-02',
    reqId: 'REQ-2026-102',
    assignee: '王强',
    role: '测试工程师',
    team: '零售应用组',
    startDate: '2026-07-29',
    endDate: '2026-08-04',
    workdays: 5,
    effort: 5,
    hardConstraint: false,
  },
  {
    id: 'seg-5',
    scheduleNo: 'REQ-2026-103-01',
    reqId: 'REQ-2026-103',
    assignee: '李娜',
    role: '前端开发',
    team: '零售应用组',
    startDate: '2026-07-28',
    endDate: '2026-08-06',
    workdays: 8,
    effort: 8,
    hardConstraint: false,
  },
  {
    id: 'seg-6',
    scheduleNo: 'REQ-2026-201-01',
    reqId: 'REQ-2026-201',
    assignee: '刘洋',
    role: '后端开发',
    team: '批发应用组',
    startDate: '2026-07-13',
    endDate: '2026-07-24',
    workdays: 10,
    effort: 10,
    hardConstraint: true,
  },
  {
    id: 'seg-7',
    scheduleNo: 'REQ-2026-201-02',
    reqId: 'REQ-2026-201',
    assignee: '陈静',
    role: '测试工程师',
    team: '批发应用组',
    startDate: '2026-07-27',
    endDate: '2026-07-31',
    workdays: 5,
    effort: 5,
    hardConstraint: false,
  },
  {
    id: 'seg-8',
    scheduleNo: 'REQ-2026-202-01',
    reqId: 'REQ-2026-202',
    assignee: '刘洋',
    role: '后端开发',
    team: '批发应用组',
    startDate: '2026-07-29',
    endDate: '2026-08-11',
    workdays: 10,
    effort: 10,
    hardConstraint: false,
  },
  {
    id: 'seg-9',
    scheduleNo: 'REQ-2026-301-01',
    reqId: 'REQ-2026-301',
    assignee: '赵敏',
    role: '大数据开发',
    team: '中后台应用组',
    startDate: '2026-07-14',
    endDate: '2026-07-27',
    workdays: 10,
    effort: 10,
    hardConstraint: false,
  },
  {
    id: 'seg-10',
    scheduleNo: 'REQ-2026-302-01',
    reqId: 'REQ-2026-302',
    assignee: '孙磊',
    role: '架构师',
    team: '中后台应用组',
    startDate: '2026-07-29',
    endDate: '2026-08-12',
    workdays: 11,
    effort: 11,
    hardConstraint: false,
  },
  {
    id: 'seg-11',
    scheduleNo: 'REQ-2026-303-01',
    reqId: 'REQ-2026-303',
    assignee: '赵敏',
    role: '大数据开发',
    team: '中后台应用组',
    startDate: '2026-07-28',
    endDate: '2026-08-07',
    workdays: 9,
    effort: 9,
    hardConstraint: false,
  },
];

const INITIAL_LOGS: ChangeLogItem[] = [
  {
    id: 'log-1',
    applyNo: 'SCH-20260714-008',
    time: '2026-07-14 17:42:10',
    operator: '陈志明',
    summary: '调整 2 项需求排期，延期 1 项（最大延期 2 个工作日）',
    affectedCount: 2,
    delayedCount: 1,
    details: [
      'REQ-2026-101 手机银行极速转账改版：后端开发延后 2 个工作日',
      'REQ-2026-102 财富专区基金定投智能诊断：顺排调整起止日期',
    ],
  },
  {
    id: 'log-2',
    applyNo: 'SCH-20260710-003',
    time: '2026-07-10 11:15:32',
    operator: '刘国强',
    summary: '调整 1 项需求排期，无交付延期',
    affectedCount: 1,
    delayedCount: 0,
    details: ['REQ-2026-201 对公供应链票据在线贴现：新增测试工程师排期段'],
  },
];

const ALL_ASSIGNEES: { name: string; team: TeamName }[] = [
  { name: '张伟', team: '零售应用组' },
  { name: '李娜', team: '零售应用组' },
  { name: '王强', team: '零售应用组' },
  { name: '刘洋', team: '批发应用组' },
  { name: '陈静', team: '批发应用组' },
  { name: '赵敏', team: '中后台应用组' },
  { name: '孙磊', team: '中后台应用组' },
];

function getWorkdayIndex(dateStr: string): number {
const idx = WORKDAYS.indexOf(dateStr);
  if (idx !== -1) return idx;
  for (let i = 0; i < WORKDAYS.length; i++) {
    if (WORKDAYS[i] >= dateStr) return i;
  }
  return WORKDAYS.length - 1;
}

function calcWorkdaysBetween(start: string, end: string): number {
const s = getWorkdayIndex(start);
const e = getWorkdayIndex(end);
  return Math.max(1, e - s + 1);
}

function addWorkdays(start: string, days: number): string {
const s = getWorkdayIndex(start);
const target = Math.min(WORKDAYS.length - 1, Math.max(0, s + days - 1));
  return WORKDAYS[target];
}

function getReqDeliveryDate(reqId: string, segs: ScheduleSegment[]): string {
const list = segs.filter((s) => s.reqId === reqId);
  if (list.length === 0) return TODAY_STR;
  return list.reduce((max, cur) => (cur.endDate > max ? cur.endDate : max), list[0].endDate);
}

const RdScheduleReviewWorkbench: React.FC = () => {
const { token } = theme.useToken();
const ganttScrollRef = useRef<HTMLDivElement | null>(null);

  // 工作副本与基线
const [baselineSegments, setBaselineSegments] = useState<ScheduleSegment[]>(INITIAL_SEGMENTS);
const [segments, setSegments] = useState<ScheduleSegment[]>(INITIAL_SEGMENTS);
const [undoStack, setUndoStack] = useState<ScheduleSegment[][]>([]);
const [lockedTeams, setLockedTeams] = useState<TeamName[]>([]);
const [changeLogs, setChangeLogs] = useState<ChangeLogItem[]>(INITIAL_LOGS);

  // 筛选条件
const [keyword, setKeyword] = useState('');
const [filterLine, setFilterLine] = useState<string | undefined>(undefined);
const [filterDept, setFilterDept] = useState<string | undefined>(undefined);
const [filterReq, setFilterReq] = useState<string | undefined>(undefined);
const [filterTeam, setFilterTeam] = useState<TeamName | undefined>(undefined);
const [filterStatus, setFilterStatus] = useState<RequirementStatus | undefined>(undefined);
const [filterRisk, setFilterRisk] = useState<string | undefined>(undefined);

  // 视图与选中状态
const [zoomIndex, setZoomIndex] = useState<number>(4); // 17px
const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
const [selectedSegId, setSelectedSegId] = useState<string | null>(null);
const [hoveredReqId, setHoveredReqId] = useState<string | null>(null);

  // 弹窗状态
const [editModalSeg, setEditModalSeg] = useState<ScheduleSegment | null>(null);
const [addModalOpen, setAddModalOpen] = useState(false);
const [splitModalSeg, setSplitModalSeg] = useState<ScheduleSegment | null>(null);
const [deleteModalSeg, setDeleteModalSeg] = useState<ScheduleSegment | null>(null);
const [discardModalOpen, setDiscardModalOpen] = useState(false);
const [impactModalOpen, setImpactModalOpen] = useState(false);
const [approvalModalOpen, setApprovalModalOpen] = useState(false);
const [latestApproval, setLatestApproval] = useState<ChangeLogItem | null>(null);
const [logsModalOpen, setLogsModalOpen] = useState(false);
const [dataModalOpen, setDataModalOpen] = useState(false);

const [editForm] = Form.useForm();
const [addForm] = Form.useForm();
const [splitForm] = Form.useForm();

const colWidth = ZOOM_LEVELS[zoomIndex];

  // 计算冲突段
const conflictSegmentIds = useMemo(() => {
const ids = new Set<string>();
const byPerson = new Map<string, ScheduleSegment[]>();
    segments.forEach((s) => {
const arr = byPerson.get(s.assignee) || [];
      arr.push(s);
      byPerson.set(s.assignee, arr);
    });
    byPerson.forEach((list) => {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
const a = list[i];
const b = list[j];
          if (!(a.endDate < b.startDate || b.endDate < a.startDate)) {
            ids.add(a.id);
            ids.add(b.id);
          }
        }
      }
    });
    return ids;
  }, [segments]);

const conflictPairCount = useMemo(() => {
    let pairs = 0;
const byPerson = new Map<string, ScheduleSegment[]>();
    segments.forEach((s) => {
const arr = byPerson.get(s.assignee) || [];
      arr.push(s);
      byPerson.set(s.assignee, arr);
    });
    byPerson.forEach((list) => {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
const a = list[i];
const b = list[j];
          if (!(a.endDate < b.startDate || b.endDate < a.startDate)) {
            pairs += 1;
          }
        }
      }
    });
    return pairs;
  }, [segments]);

  // 计算变更影响分析
const impactItems = useMemo(() => {
    return INITIAL_REQUIREMENTS.map((req) => {
const baseSegs = baselineSegments.filter((s) => s.reqId === req.reqId);
const currSegs = segments.filter((s) => s.reqId === req.reqId);
const baseDelivery = getReqDeliveryDate(req.reqId, baseSegs);
const newDelivery = getReqDeliveryDate(req.reqId, currSegs);
const changed =
        baseSegs.length !== currSegs.length ||
        currSegs.some((cs) => {
const bs = baseSegs.find((b) => b.id === cs.id);
          return (
            !bs ||
            bs.startDate !== cs.startDate ||
            bs.endDate !== cs.endDate ||
            bs.assignee !== cs.assignee ||
            bs.effort !== cs.effort
          );
        });
      if (!changed) return null;
const diffDays = getWorkdayIndex(newDelivery) - getWorkdayIndex(baseDelivery);
const overTarget = newDelivery > req.targetDeliveryDate;
const assignees = Array.from(new Set(currSegs.map((s) => s.assignee))).join('、');
const riskTags: string[] = [];
      if (overTarget) riskTags.push('超目标交付');
      if (diffDays > 0) riskTags.push(`延期${diffDays}天`);
      if (currSegs.some((s) => conflictSegmentIds.has(s.id))) riskTags.push('存在人员冲突');
      if (riskTags.length === 0) riskTags.push('正常调整');

      return {
        reqId: req.reqId,
        name: req.name,
        team: req.team,
        changeType: baseSegs.length !== currSegs.length ? '增删/拆分段' : '改期/换人',
        changedCount: Math.max(1, Math.abs(currSegs.length - baseSegs.length)),
        baseDelivery,
        newDelivery,
        diffDays,
        overTarget,
        assignees,
        riskTags,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [baselineSegments, segments, conflictSegmentIds]);

const delayedImpactCount = impactItems.filter((i) => i.diffDays > 0).length;
const maxDelayDays = impactItems.reduce((max, i) => Math.max(max, i.diffDays), 0);
const overTargetImpactCount = impactItems.filter((i) => i.overTarget).length;

  // 过滤逻辑
const hasActiveFilters = Boolean(
    keyword.trim() || filterLine || filterDept || filterReq || filterTeam || filterStatus || filterRisk,
  );

const filteredRequirements = useMemo(() => {
    return INITIAL_REQUIREMENTS.filter((req) => {
const reqSegs = segments.filter((s) => s.reqId === req.reqId);
      if (keyword.trim()) {
const kw = keyword.trim().toLowerCase();
const matchReq =
          req.reqId.toLowerCase().includes(kw) ||
          req.name.toLowerCase().includes(kw) ||
          req.owner.toLowerCase().includes(kw) ||
          reqSegs.some((s) => s.assignee.toLowerCase().includes(kw));
        if (!matchReq) return false;
      }
      if (filterLine && req.businessLine !== filterLine) return false;
      if (filterDept && req.department !== filterDept) return false;
      if (filterReq && req.reqId !== filterReq) return false;
      if (filterTeam && req.team !== filterTeam) return false;
      if (filterStatus && req.status !== filterStatus) return false;
      if (filterRisk) {
const delivery = getReqDeliveryDate(req.reqId, reqSegs);
const hasConflict = reqSegs.some((s) => conflictSegmentIds.has(s.id));
const isOverdue = delivery > req.targetDeliveryDate;
const isModified = impactItems.some((i) => i.reqId === req.reqId);
        if (filterRisk === 'conflict' && !hasConflict) return false;
        if (filterRisk === 'overdue' && !isOverdue) return false;
        if (filterRisk === 'modified' && !isModified) return false;
      }
      return true;
    });
  }, [
    keyword,
    filterLine,
    filterDept,
    filterReq,
    filterTeam,
    filterStatus,
    filterRisk,
    segments,
    conflictSegmentIds,
    impactItems,
  ]);

const filteredReqIds = useMemo(
    () => new Set(filteredRequirements.map((r) => r.reqId)),
    [filteredRequirements],
  );

const filteredSegments = useMemo(
    () => segments.filter((s) => filteredReqIds.has(s.reqId)),
    [segments, filteredReqIds],
  );

  // 若当前选中需求被筛除则自动收起详情侧栏
const activeSelectedReq = useMemo(() => {
    if (!selectedReqId || !filteredReqIds.has(selectedReqId)) return null;
    return INITIAL_REQUIREMENTS.find((r) => r.reqId === selectedReqId) || null;
  }, [selectedReqId, filteredReqIds]);

const pushUndo = (prev: ScheduleSegment[]) => {
    setUndoStack((stack) => [...stack.slice(-59), prev]);
  };

  // 操作处理
const handleResetFilters = () => {
    setKeyword('');
    setFilterLine(undefined);
    setFilterDept(undefined);
    setFilterReq(undefined);
    setFilterTeam(undefined);
    setFilterStatus(undefined);
    setFilterRisk(undefined);
  };

const handleLocateToday = () => {
    if (ganttScrollRef.current) {
const todayIdx = getWorkdayIndex(TODAY_STR);
      ganttScrollRef.current.scrollTo({
        left: Math.max(0, todayIdx * colWidth - 160),
        behavior: 'smooth',
      });
    }
    message.info(`已定位至今天（${TODAY_STR}）`);
  };

const handleZoom = (delta: number) => {
    setZoomIndex((idx) => Math.min(ZOOM_LEVELS.length - 1, Math.max(0, idx + delta)));
  };

const handleUndo = () => {
    if (undoStack.length === 0) return;
const prev = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setSegments(prev);
    message.success('已撤销上一步排期调整');
  };

const handleAutoCompact = () => {
    pushUndo(segments);
const next = [...segments];
    let changed = false;
    ALL_ASSIGNEES.forEach(({ name, team }) => {
      if (lockedTeams.includes(team)) return;
const personSegs = next
        .filter((s) => s.assignee === name && !s.isAutoRelease)
        .sort((a, b) => a.startDate.localeCompare(b.startDate));
      for (let i = 1; i < personSegs.length; i++) {
const prev = personSegs[i - 1];
const curr = personSegs[i];
const prevEndIdx = getWorkdayIndex(prev.endDate);
const currStartIdx = getWorkdayIndex(curr.startDate);
        if (currStartIdx <= prevEndIdx) {
const newStart = WORKDAYS[Math.min(WORKDAYS.length - 1, prevEndIdx + 1)];
const newEnd = addWorkdays(newStart, curr.workdays);
          curr.startDate = newStart;
          curr.endDate = newEnd;
          curr.isModified = true;
          changed = true;
        }
      }
    });
    if (changed) {
      setSegments(next);
      message.success('已完成全员自动顺排，消除同人排期重叠');
    } else {
      setUndoStack((s) => s.slice(0, -1));
      message.info('当前全员排期无重叠，无需自动顺排');
    }
  };

const openEditDialog = (seg: ScheduleSegment) => {
    if (lockedTeams.includes(seg.team)) {
      message.warning(`${seg.team}处于审核中锁定状态，暂不可编辑`);
      return;
    }
    if (seg.isAutoRelease) {
      message.info('自动生成的上线投产段不可直接编辑');
      return;
    }
    setEditModalSeg(seg);
    editForm.setFieldsValue({
      assignee: seg.assignee,
      startDate: seg.startDate,
      effort: seg.effort,
      noRelease: Boolean(seg.noRelease),
    });
  };

const handleApplyEdit = async () => {
    if (!editModalSeg) return;
const values = await editForm.validateFields();
    pushUndo(segments);
const assigneeMeta = ALL_ASSIGNEES.find((a) => a.name === values.assignee);
const newTeam = assigneeMeta ? assigneeMeta.team : editModalSeg.team;
const newEnd = addWorkdays(values.startDate, values.effort);
    setSegments((prev) =>
      prev.map((s) =>
        s.id === editModalSeg.id
          ? {
              ...s,
              assignee: values.assignee,
              team: newTeam,
              startDate: values.startDate,
              endDate: newEnd,
              workdays: values.effort,
              effort: values.effort,
              noRelease: values.noRelease,
              isModified: true,
            }
          : s,
      ),
    );
    setEditModalSeg(null);
    message.success('已应用排期段试算调整至工作副本');
  };

const handleConfirmAdd = async () => {
    if (!activeSelectedReq) return;
const values = await addForm.validateFields();
    if (values.endDate < values.startDate) {
      message.error('结束日期不能早于开始日期');
      return;
    }
    pushUndo(segments);
const assigneeMeta = ALL_ASSIGNEES.find((a) => a.name === values.assignee);
const workdays = calcWorkdaysBetween(values.startDate, values.endDate);
const existingCount = segments.filter((s) => s.reqId === activeSelectedReq.reqId).length;
const newSeg: ScheduleSegment = {
      id: `seg-${Date.now()}`,
      scheduleNo: `${activeSelectedReq.reqId}-0${existingCount + 1}`,
      reqId: activeSelectedReq.reqId,
      assignee: values.assignee,
      role: values.role,
      team: assigneeMeta ? assigneeMeta.team : activeSelectedReq.team,
      startDate: values.startDate,
      endDate: values.endDate,
      workdays,
      effort: workdays,
      hardConstraint: false,
      isModified: true,
    };
    setSegments((prev) => [...prev, newSeg]);
    setAddModalOpen(false);
    addForm.resetFields();
    message.success('已新增排期段至当前工作副本');
  };

const openSplitDialog = (seg: ScheduleSegment) => {
    if (lockedTeams.includes(seg.team)) {
      message.warning(`${seg.team}处于审核中锁定状态，暂不可拆分`);
      return;
    }
    if (seg.workdays < 2) {
      message.warning('该排期段不足 2 个工作日，无法拆分');
      return;
    }
    setSplitModalSeg(seg);
const midIdx = getWorkdayIndex(seg.startDate) + Math.floor(seg.workdays / 2);
    splitForm.setFieldsValue({
      splitDate: WORKDAYS[Math.min(WORKDAYS.length - 1, midIdx)],
    });
  };

const handleConfirmSplit = async () => {
    if (!splitModalSeg) return;
const values = await splitForm.validateFields();
const splitIdx = getWorkdayIndex(values.splitDate);
const startIdx = getWorkdayIndex(splitModalSeg.startDate);
const endIdx = getWorkdayIndex(splitModalSeg.endDate);
    if (splitIdx <= startIdx || splitIdx > endIdx) {
      message.error('拆分日必须在当前排期段有效工作日范围内');
      return;
    }
    pushUndo(segments);
const firstEnd = WORKDAYS[splitIdx - 1];
const firstDays = splitIdx - startIdx;
const secondStart = WORKDAYS[splitIdx];
const secondDays = endIdx - splitIdx + 1;
const segA: ScheduleSegment = {
      ...splitModalSeg,
      endDate: firstEnd,
      workdays: firstDays,
      effort: firstDays,
      isManualSplit: true,
      isModified: true,
    };
const segB: ScheduleSegment = {
      ...splitModalSeg,
      id: `${splitModalSeg.id}-split-${Date.now()}`,
      scheduleNo: `${splitModalSeg.scheduleNo}B`,
      startDate: secondStart,
      workdays: secondDays,
      effort: secondDays,
      isManualSplit: true,
      isModified: true,
    };
    setSegments((prev) => prev.flatMap((s) => (s.id === splitModalSeg.id ? [segA, segB] : [s])));
    setSplitModalSeg(null);
    message.success('已手动拆分排期段');
  };

const handleConfirmDelete = () => {
    if (!deleteModalSeg) return;
const reqSegs = segments.filter((s) => s.reqId === deleteModalSeg.reqId && !s.isAutoRelease);
    if (reqSegs.length <= 1) {
      message.warning('需求仅剩最后一段排期，禁止删除');
      setDeleteModalSeg(null);
      return;
    }
    pushUndo(segments);
    setSegments((prev) => prev.filter((s) => s.id !== deleteModalSeg.id));
    setDeleteModalSeg(null);
    message.success('已删除该排期段');
  };

const handleRevertSegment = (seg: ScheduleSegment) => {
const base = baselineSegments.find((b) => b.id === seg.id);
    if (!base) {
      message.info('该段为本次新增排期，请通过删除移除');
      return;
    }
    if (
      base.startDate === seg.startDate &&
      base.endDate === seg.endDate &&
      base.assignee === seg.assignee &&
      base.effort === seg.effort
    ) {
      message.info('该排期段与基线一致，无需撤回');
      return;
    }
    pushUndo(segments);
    setSegments((prev) => prev.map((s) => (s.id === seg.id ? { ...base, isModified: false } : s)));
    setEditModalSeg(null);
    message.success('已撤回该排期段修改');
  };

const handleDiscardAll = () => {
    setSegments(baselineSegments);
    setUndoStack([]);
    setDiscardModalOpen(false);
    message.success('已放弃全部未确认变更，恢复至最近已确认基线');
  };

const handleConfirmWriteback = () => {
    if (impactItems.length === 0) {
      message.info('当前无待回写变更');
      return;
    }
const affectedTeams = Array.from(new Set(impactItems.map((i) => i.team)));
const newLog: ChangeLogItem = {
      id: `log-${Date.now()}`,
      applyNo: `SCH-20260715-0${changeLogs.length + 1}`,
      time: '2026-07-15 15:20:00',
      operator: '当前评审人',
      summary: `调整 ${impactItems.length} 项需求排期，延期 ${delayedImpactCount} 项（最大延期 ${maxDelayDays} 个工作日）`,
      affectedCount: impactItems.length,
      delayedCount: delayedImpactCount,
      details: impactItems.map(
        (i) => `${i.reqId} ${i.name}：${i.baseDelivery} → ${i.newDelivery}（${i.riskTags.join('、')}）`,
      ),
    };
    setBaselineSegments(segments.map((s) => ({ ...s, isModified: false })));
    setSegments((prev) => prev.map((s) => ({ ...s, isModified: false })));
    setUndoStack([]);
    setLockedTeams((prev) => Array.from(new Set([...prev, ...affectedTeams])));
    setChangeLogs((prev) => [newLog, ...prev.slice(0, 39)]);
    setLatestApproval(newLog);
    setImpactModalOpen(false);
    setApprovalModalOpen(true);
    message.success(`已提交排期变更审批（${newLog.applyNo}），涉及实施组已锁定`);
  };

const handleExportJson = () => {
    message.success(`已导出全量排期 JSON 文件：rd_schedule_${TODAY_STR}.json`);
  };

const handleExportCsv = () => {
    message.success(`已导出 18 列 UTF-8 排期明细 CSV：rd_schedule_${TODAY_STR}.csv`);
  };

const handleImportJson = () => {
    pushUndo(segments);
    handleResetFilters();
    setSelectedReqId(null);
    setDataModalOpen(false);
    message.success('已导入外部 JSON 排期数据并重算派生指标与影响差异');
    return false;
  };

  // 统计指标计算
const totalEffort = filteredSegments.reduce((sum, s) => sum + s.effort, 0);
const filteredAssignees = new Set(filteredSegments.map((s) => s.assignee));
const avgEffort = filteredAssignees.size > 0 ? (totalEffort / filteredAssignees.size).toFixed(1) : '0.0';
const multiPersonReqs = filteredRequirements.filter((r) => {
const people = new Set(filteredSegments.filter((s) => s.reqId === r.reqId).map((s) => s.assignee));
    return people.size > 1;
  }).length;
const q3DeliveryCount = filteredRequirements.filter(
    (r) => getReqDeliveryDate(r.reqId, filteredSegments) <= '2026-09-30',
  ).length;
const statusCounts = {
    实施中: filteredRequirements.filter((r) => r.status === '实施中').length,
    排期中: filteredRequirements.filter((r) => r.status === '排期中').length,
    待评审: filteredRequirements.filter((r) => r.status === '待评审').length,
  };

const todayIndex = getWorkdayIndex(TODAY_STR);

  return (
    <div
      style={{
        padding: 16,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        background: token.colorBgLayout,
      }}
    >
      {/* 1. 顶部工作台概览栏 */}
      <ProCard
        bordered
        bodyStyle={{ padding: '12px 16px' }}
        data-information-item-id="header_overview"
        data-control-id="header_overview-display"
      >
        <Row align="middle" justify="space-between" gutter={[16, 12]}>
          <Col>
            <Space size={16} wrap>
              <Space size={8}>
                <CalendarOutlined style={{ fontSize: 20, color: token.colorPrimary }} />
                <Title level={5} style={{ margin: 0 }}>
                  研发需求排期评审台
                </Title>
              </Space>
              <Divider type="vertical" />
              <Space size={12} wrap>
                <Text type="secondary">
                  在排团队 <Text strong>{TEAM_ORDER.length}</Text> 个
                </Text>
                <Text type="secondary">
                  参与人数 <Text strong>{ALL_ASSIGNEES.length}</Text> 人
                </Text>
                <Text type="secondary">
                  需求总数 <Text strong>{INITIAL_REQUIREMENTS.length}</Text> 项
                </Text>
                {lockedTeams.length > 0 && (
                  <Tag icon={<LockOutlined />} color="processing">
                    审核中锁定：{lockedTeams.join('、')}
                  </Tag>
                )}
              </Space>
            </Space>
          </Col>
          <Col>
            <Space wrap>
              <Button
                icon={<UndoOutlined />}
                disabled={undoStack.length === 0}
                onClick={handleUndo}
                data-action-id="undo_last_change"
                data-control-id="undo_last_change-control"
              >
                撤销{undoStack.length > 0 ? ` (${undoStack.length})` : ''}
              </Button>
              <Button
                icon={<RollbackOutlined />}
                disabled={impactItems.length === 0}
                onClick={() => setDiscardModalOpen(true)}
                data-action-id="discard_all_changes"
                data-control-id="discard_all_changes-control"
              >
                放弃变更
              </Button>
              <Button
                icon={<HistoryOutlined />}
                onClick={() => setLogsModalOpen(true)}
                data-action-id="open_change_logs"
                data-control-id="open_change_logs-control"
                data-ui-effect="打开排期变更日志弹窗"
              >
                变更日志
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={() => setDataModalOpen(true)}
                data-action-id="open_data_exchange_dialog"
                data-control-id="open_data_exchange_dialog-control"
                data-ui-effect="打开导出与导入排期数据弹窗"
              >
                导出
              </Button>
              <Badge count={impactItems.length} offset={[-4, 2]}>
                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  onClick={() => {
                    if (impactItems.length === 0) {
                      message.info('当前无待回写变更');
                    } else {
                      setImpactModalOpen(true);
                    }
                  }}
                  data-action-id="open_impact_analysis"
                  data-control-id="open_impact_analysis-control"
                  data-ui-effect="打开排期变更影响分析弹窗"
                >
                  确认并回写
                </Button>
              </Badge>
            </Space>
          </Col>
        </Row>
      </ProCard>

      {/* 2. 六项统计指标卡片区 */}
      <Row
        gutter={[12, 12]}
        data-information-item-id="kpi_summary_cards"
        data-control-id="kpi_summary_cards-display"
      >
        <Col xs={24} sm={12} lg={8} xl={4}>
          <ProCard bordered bodyStyle={{ padding: '12px 16px' }}>
            <Statistic title="需求总数" value={filteredRequirements.length} suffix="项" />
            <Text type="secondary" style={{ fontSize: 12 }}>
              实施中 {statusCounts.实施中} · 排期中 {statusCounts.排期中} · 待评审 {statusCounts.待评审}
            </Text>
          </ProCard>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <ProCard bordered bodyStyle={{ padding: '12px 16px' }}>
            <Statistic title="排期段数" value={filteredSegments.length} suffix="段" />
            <Text type="secondary" style={{ fontSize: 12 }}>
              多人协同需求 {multiPersonReqs} 项
            </Text>
          </ProCard>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <ProCard bordered bodyStyle={{ padding: '12px 16px' }}>
            <Statistic title="总工作量" value={totalEffort} suffix="人天" />
            <Text type="secondary" style={{ fontSize: 12 }}>
              参与 {filteredAssignees.size} 人 · 人均 {avgEffort} 人天
            </Text>
          </ProCard>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <ProCard bordered bodyStyle={{ padding: '12px 16px' }}>
            <Statistic title="本季交付需求" value={q3DeliveryCount} suffix="项" />
            <Text type="secondary" style={{ fontSize: 12 }}>
              2026 Q3 预计交付口径
            </Text>
          </ProCard>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <ProCard bordered bodyStyle={{ padding: '12px 16px' }}>
            <Statistic
              title="人员排期冲突"
              value={conflictPairCount}
              suffix="对"
              valueStyle={{ color: conflictPairCount > 0 ? token.colorError : token.colorSuccess }}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              全量口径同人重叠段对
            </Text>
          </ProCard>
        </Col>
        <Col xs={24} sm={12} lg={8} xl={4}>
          <ProCard bordered bodyStyle={{ padding: '12px 16px' }}>
            <Statistic
              title="待确认变更需求"
              value={impactItems.length}
              suffix="项"
              valueStyle={{ color: impactItems.length > 0 ? token.colorWarning : token.colorText }}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              延期 {delayedImpactCount} 项 · 最大延期 {maxDelayDays} 工作日
            </Text>
          </ProCard>
        </Col>
      </Row>

      {/* 3. 筛选与视图工具栏 */}
      <ProCard bordered bodyStyle={{ padding: '12px 16px' }}>
        <Space direction="vertical" size={10} style={{ width: '100%' }}>
          <Row gutter={[8, 8]} align="middle">
            <Col xs={24} sm={12} md={6} lg={4}>
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="搜索需求/编号/人员"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                data-action-id="filter_schedules"
                data-control-id="filter_schedules-control"
              />
            </Col>
            <Col xs={12} sm={8} md={4} lg={3}>
              <Select
                allowClear
                style={{ width: '100%' }}
                placeholder="业务条线"
                value={filterLine}
                onChange={setFilterLine}
                options={[
                  { label: '零售金融', value: '零售金融' },
                  { label: '对公批发', value: '对公批发' },
                  { label: '运营中台', value: '运营中台' },
                ]}
                data-action-id="filter_schedules"
                data-control-id="filter_schedules-control"
              />
            </Col>
            <Col xs={12} sm={8} md={4} lg={3}>
              <Select
                allowClear
                style={{ width: '100%' }}
                placeholder="需求部门"
                value={filterDept}
                onChange={setFilterDept}
                options={Array.from(new Set(INITIAL_REQUIREMENTS.map((r) => r.department))).map((d) => ({
                  label: d,
                  value: d,
                }))}
                data-action-id="filter_schedules"
                data-control-id="filter_schedules-control"
              />
            </Col>
            <Col xs={12} sm={8} md={5} lg={4}>
              <Select
                allowClear
                showSearch
                style={{ width: '100%' }}
                placeholder="具体需求"
                value={filterReq}
                onChange={setFilterReq}
                options={INITIAL_REQUIREMENTS.map((r) => ({
                  label: `${r.reqId} ${r.name}`,
                  value: r.reqId,
                }))}
                data-action-id="filter_schedules"
                data-control-id="filter_schedules-control"
              />
            </Col>
            <Col xs={12} sm={8} md={4} lg={3}>
              <Select
                allowClear
                style={{ width: '100%' }}
                placeholder="实施组"
                value={filterTeam}
                onChange={setFilterTeam}
                options={TEAM_ORDER.map((t) => ({ label: t, value: t }))}
                data-action-id="filter_schedules"
                data-control-id="filter_schedules-control"
              />
            </Col>
            <Col xs={12} sm={8} md={4} lg={3}>
              <Select
                allowClear
                style={{ width: '100%' }}
                placeholder="派生需求状态"
                value={filterStatus}
                onChange={setFilterStatus}
                options={[
                  { label: '实施中', value: '实施中' },
                  { label: '排期中', value: '排期中' },
                  { label: '待评审', value: '待评审' },
                ]}
                data-action-id="filter_schedules"
                data-control-id="filter_schedules-control"
              />
            </Col>
            <Col xs={12} sm={8} md={4} lg={4}>
              <Select
                allowClear
                style={{ width: '100%' }}
                placeholder="风险类型"
                value={filterRisk}
                onChange={setFilterRisk}
                options={[
                  { label: '存在人员冲突', value: 'conflict' },
                  { label: '超出目标交付日', value: 'overdue' },
                  { label: '存在未确认变更', value: 'modified' },
                ]}
                data-action-id="filter_schedules"
                data-control-id="filter_schedules-control"
              />
            </Col>
          </Row>

          <Row align="middle" justify="space-between" gutter={[8, 8]}>
            <Col>
              <Space
                size={12}
                wrap
                data-information-item-id="filter_hit_summary"
                data-control-id="filter_hit_summary-display"
              >
                <Text type="secondary">
                  命中需求 <Text strong>{filteredRequirements.length}</Text> 项 · 排期段{' '}
                  <Text strong>{filteredSegments.length}</Text> 段 · 实施人{' '}
                  <Text strong>{filteredAssignees.size}</Text> 人
                </Text>
                {hasActiveFilters && (
                  <Button
                    size="small"
                    type="link"
                    onClick={handleResetFilters}
                    data-action-id="reset_filters"
                    data-control-id="reset_filters-control"
                  >
                    重置筛选
                  </Button>
                )}
              </Space>
            </Col>
            <Col>
              <Space wrap>
                <Button
                  size="small"
                  icon={<CompressOutlined />}
                  onClick={handleAutoCompact}
                  data-action-id="auto_compact_schedules"
                  data-control-id="auto_compact_schedules-control"
                >
                  自动顺排
                </Button>
                <Button
                  size="small"
                  icon={<AimOutlined />}
                  onClick={handleLocateToday}
                  data-action-id="locate_today"
                  data-control-id="locate_today-control"
                  data-ui-effect="甘特图时间轴滚动定位至今天"
                >
                  定位今天
                </Button>
                <Space.Compact size="small">
                  <Button
                    icon={<ZoomOutOutlined />}
                    disabled={zoomIndex === 0}
                    onClick={() => handleZoom(-1)}
                    data-action-id="zoom_timeline"
                    data-control-id="zoom_timeline-control"
                    data-ui-effect="缩小时间轴每工作日像素宽度"
                  />
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0 8px',
                      fontSize: 12,
                      color: token.colorTextSecondary,
                      borderTop: `1px solid ${token.colorBorder}`,
                      borderBottom: `1px solid ${token.colorBorder}`,
                      background: token.colorBgContainer,
                    }}
                  >
                    {colWidth}px/日
                  </span>
                  <Button
                    icon={<ZoomInOutlined />}
                    disabled={zoomIndex === ZOOM_LEVELS.length - 1}
                    onClick={() => handleZoom(1)}
                    data-action-id="zoom_timeline"
                    data-control-id="zoom_timeline-control"
                    data-ui-effect="放大时间轴每工作日像素宽度"
                  />
                </Space.Compact>
              </Space>
            </Col>
          </Row>
        </Space>
      </ProCard>

      {/* 4. 人员排期甘特图主区域 */}
      <ProCard
        bordered
        bodyStyle={{ padding: 0, overflow: 'hidden' }}
        style={{ flex: 1, minHeight: 420 }}
        data-information-item-id="gantt_schedule_board"
        data-control-id="gantt_schedule_board-display"
      >
        {filteredSegments.length === 0 ? (
          <div style={{ padding: 64 }}>
            <Empty description="当前筛选条件下无匹配排期数据" />
          </div>
        ) : (
          <div
            ref={ganttScrollRef}
            style={{
              overflow: 'auto',
              maxHeight: 520,
              position: 'relative',
            }}
          >
            <div style={{ minWidth: 220 + WORKDAYS.length * colWidth }}>
              {/* 吸顶工作日表头 */}
              <div
                style={{
                  display: 'flex',
                  position: 'sticky',
                  top: 0,
                  zIndex: 20,
                  background: token.colorBgContainer,
                  borderBottom: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                <div
                  style={{
                    width: 220,
                    minWidth: 220,
                    position: 'sticky',
                    left: 0,
                    zIndex: 25,
                    background: token.colorBgContainer,
                    borderRight: `1px solid ${token.colorBorderSecondary}`,
                    padding: '8px 12px',
                    fontWeight: 600,
                  }}
                >
                  团队 / 实施人员
                </div>
                <div style={{ display: 'flex' }}>
                  {WORKDAYS.map((day) => {
const isToday = day === TODAY_STR;
const isFreeze = FREEZE_DATES.has(day);
                    return (
                      <div
                        key={day}
                        style={{
                          width: colWidth,
                          minWidth: colWidth,
                          textAlign: 'center',
                          padding: '6px 0',
                          fontSize: 11,
                          borderRight: `1px solid ${token.colorSplit}`,
                          background: isToday
                            ? token.colorPrimaryBg
                            : isFreeze
                              ? token.colorWarningBg
                              : 'transparent',
                          color: isToday ? token.colorPrimary : token.colorTextSecondary,
                          fontWeight: isToday ? 700 : 400,
                        }}
                        title={isFreeze ? `${day}（封网期）` : day}
                      >
                        {colWidth >= 14 ? day.slice(8) : ''}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 团队分组与人员行 */}
              {TEAM_ORDER.map((teamName) => {
const isTeamLocked = lockedTeams.includes(teamName);
const teamAssignees = ALL_ASSIGNEES.filter((a) => a.team === teamName);
const teamSegs = filteredSegments.filter((s) => s.team === teamName);
                if (teamSegs.length === 0) return null;
const teamEffort = teamSegs.reduce((sum, s) => sum + s.effort, 0);

                return (
                  <div key={teamName} style={{ opacity: isTeamLocked ? 0.65 : 1 }}>
                    {/* 团队分组汇总行 */}
                    <div
                      style={{
                        display: 'flex',
                        background: token.colorFillAlter,
                        borderBottom: `1px solid ${token.colorBorderSecondary}`,
                      }}
                    >
                      <div
                        style={{
                          width: 220,
                          minWidth: 220,
                          position: 'sticky',
                          left: 0,
                          zIndex: 10,
                          background: token.colorFillAlter,
                          borderRight: `1px solid ${token.colorBorderSecondary}`,
                          padding: '6px 12px',
                        }}
                      >
                        <Space size={6}>
                          <Text strong>{teamName}</Text>
                          {isTeamLocked && (
                            <Tag color="default" icon={<LockOutlined />} style={{ margin: 0 }}>
                              审核中
                            </Tag>
                          )}
                        </Space>
                        <div style={{ fontSize: 11, color: token.colorTextSecondary }}>
                          {teamAssignees.length} 人 · {teamSegs.length} 段 · {teamEffort} 人天
                        </div>
                      </div>
                      <div style={{ flex: 1, position: 'relative' }} />
                    </div>

                    {/* 人员行 */}
                    {teamAssignees.map((person) => {
const pSegs = teamSegs.filter((s) => s.assignee === person.name);
                      if (pSegs.length === 0) return null;
const pReqCount = new Set(pSegs.map((s) => s.reqId)).size;
const pEffort = pSegs.reduce((sum, s) => sum + s.effort, 0);

                      // 简单分轨：若与前一段重叠则放入第二轨
const tracks: ScheduleSegment[][] = [];
                      pSegs
                        .slice()
                        .sort((a, b) => a.startDate.localeCompare(b.startDate))
                        .forEach((seg) => {
                          let placed = false;
                          for (const track of tracks) {
const last = track[track.length - 1];
                            if (last.endDate < seg.startDate) {
                              track.push(seg);
                              placed = true;
                              break;
                            }
                          }
                          if (!placed) tracks.push([seg]);
                        });

const rowHeight = Math.max(46, tracks.length * 32 + 12);

                      return (
                        <div
                          key={person.name}
                          style={{
                            display: 'flex',
                            borderBottom: `1px solid ${token.colorBorderSecondary}`,
                            minHeight: rowHeight,
                          }}
                        >
                          {/* 固定左侧人员栏 */}
                          <div
                            style={{
                              width: 220,
                              minWidth: 220,
                              position: 'sticky',
                              left: 0,
                              zIndex: 10,
                              background: token.colorBgContainer,
                              borderRight: `1px solid ${token.colorBorderSecondary}`,
                              padding: '8px 12px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                            }}
                          >
                            <Avatar size={28} style={{ backgroundColor: token.colorPrimary }}>
                              {person.name.slice(0, 1)}
                            </Avatar>
                            <div style={{ lineHeight: 1.3 }}>
                              <Text strong>{person.name}</Text>
                              <div style={{ fontSize: 11, color: token.colorTextSecondary }}>
                                {pReqCount} 需求 · {pSegs.length} 段 · {pEffort} 人天
                              </div>
                            </div>
                          </div>

                          {/* 时间轴单元格与色块 */}
                          <div
                            style={{
                              position: 'relative',
                              width: WORKDAYS.length * colWidth,
                              minWidth: WORKDAYS.length * colWidth,
                            }}
                          >
                            {/* 背景网格 + 封网带 + 今天标线 */}
                            <div style={{ display: 'flex', position: 'absolute', inset: 0 }}>
                              {WORKDAYS.map((day, idx) => {
const isFreeze = FREEZE_DATES.has(day);
const isPast = idx < todayIndex;
                                return (
                                  <div
                                    key={day}
                                    style={{
                                      width: colWidth,
                                      minWidth: colWidth,
                                      height: '100%',
                                      borderRight: `1px solid ${token.colorSplit}`,
                                      background: isFreeze
                                        ? 'repeating-linear-gradient(45deg, rgba(250,173,20,0.12), rgba(250,173,20,0.12) 4px, transparent 4px, transparent 8px)'
                                        : isPast
                                          ? 'rgba(0,0,0,0.02)'
                                          : 'transparent',
                                    }}
                                  />
                                );
                              })}
                            </div>

                            {/* 今天垂直标线 */}
                            <div
                              style={{
                                position: 'absolute',
                                top: 0,
                                bottom: 0,
                                left: todayIndex * colWidth + colWidth / 2,
                                width: 2,
                                background: token.colorPrimary,
                                zIndex: 5,
                                pointerEvents: 'none',
                              }}
                            />

                            {/* 排期色块 */}
                            {tracks.map((track, trackIdx) =>
                              track.map((seg) => {
const req = INITIAL_REQUIREMENTS.find((r) => r.reqId === seg.reqId);
const startIdx = getWorkdayIndex(seg.startDate);
const endIdx = getWorkdayIndex(seg.endDate);
const left = startIdx * colWidth + 2;
const width = Math.max(colWidth - 4, (endIdx - startIdx + 1) * colWidth - 4);
const isConflict = conflictSegmentIds.has(seg.id);
const isSelected = selectedReqId === seg.reqId;
const isDimmed =
                                  (selectedReqId && selectedReqId !== seg.reqId) ||
                                  (hoveredReqId && hoveredReqId !== seg.reqId);

                                return (
                                  <Tooltip
                                    key={seg.id}
                                    title={`${seg.scheduleNo} | ${req?.name} (${seg.startDate} ~ ${seg.endDate}, ${seg.effort}人天)`}
                                  >
                                    <div
                                      onClick={() => {
                                        setSelectedReqId(seg.reqId);
                                        setSelectedSegId(seg.id);
                                      }}
                                      onDoubleClick={() => openEditDialog(seg)}
                                      onMouseEnter={() => setHoveredReqId(seg.reqId)}
                                      onMouseLeave={() => setHoveredReqId(null)}
                                      data-action-id="select_schedule_segment"
                                      data-control-id="select_schedule_segment-control"
                                      data-ui-effect="选中需求并高亮同需求关联排期段，打开右侧详情侧栏"
                                      style={{
                                        position: 'absolute',
                                        top: 6 + trackIdx * 32,
                                        left,
                                        width,
                                        height: 26,
                                        borderRadius: 4,
                                        padding: '0 6px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 4,
                                        cursor: isTeamLocked ? 'not-allowed' : 'pointer',
                                        fontSize: 12,
                                        color: seg.isAutoRelease ? token.colorSuccess : '#fff',
                                        background: seg.isAutoRelease
                                          ? token.colorSuccessBg
                                          : req?.color || token.colorPrimary,
                                        border: isConflict
                                          ? `2px solid ${token.colorError}`
                                          : seg.isModified
                                            ? '2px dashed #722ed1'
                                            : seg.isAutoRelease
                                              ? `1px dashed ${token.colorSuccess}`
                                              : isSelected
                                                ? `2px solid ${token.colorText}`
                                                : 'none',
                                        opacity: isDimmed ? 0.35 : 1,
                                        zIndex: isSelected ? 12 : 8,
                                        overflow: 'hidden',
                                        whiteSpace: 'nowrap',
                                        transition: 'opacity 0.15s',
                                      }}
                                    >
                                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {seg.isAutoRelease ? '上线' : req?.name}
                                      </span>
                                      <Space size={2}>
                                        {seg.hardConstraint && <LockOutlined style={{ fontSize: 11 }} />}
                                        {isConflict && (
                                          <ExclamationCircleOutlined
                                            style={{ fontSize: 12, color: '#ffccc7' }}
                                          />
                                        )}
                                      </Space>
                                    </div>
                                  </Tooltip>
                                );
                              }),
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </ProCard>

      {/* 5. 底部变更提示条 */}
      <ProCard
        bordered
        bodyStyle={{ padding: '10px 16px' }}
        data-information-item-id="bottom_change_bar"
        data-control-id="bottom_change_bar-display"
      >
        <Row align="middle" justify="space-between" gutter={[12, 8]}>
          <Col>
            {impactItems.length === 0 ? (
              <Space>
                <CheckCircleOutlined style={{ color: token.colorSuccess }} />
                <Text type="secondary">当前排期与最近已确认基线一致，无未确认变更。</Text>
              </Space>
            ) : (
              <Space wrap>
                <AlertOutlined style={{ color: token.colorWarning }} />
                <Text strong>
                  存在 {impactItems.length} 项待确认变更需求（延期 {delayedImpactCount} 项，最大延期{' '}
                  {maxDelayDays} 工作日）
                </Text>
                <Text type="secondary">
                  示例：{impactItems[0].reqId} {impactItems[0].name}
                </Text>
              </Space>
            )}
          </Col>
          <Col>
            <Space>
              <Button
                size="small"
                disabled={impactItems.length === 0}
                onClick={() => setImpactModalOpen(true)}
                data-action-id="open_impact_analysis"
                data-control-id="open_impact_analysis-control"
                data-ui-effect="打开排期变更影响分析弹窗查看明细"
              >
                查看影响明细
              </Button>
              <Button
                size="small"
                type="primary"
                disabled={impactItems.length === 0}
                onClick={() => setImpactModalOpen(true)}
                data-action-id="open_impact_analysis"
                data-control-id="open_impact_analysis-control"
                data-ui-effect="打开排期变更影响分析弹窗并确认回写"
              >
                确认并回写
              </Button>
            </Space>
          </Col>
        </Row>
      </ProCard>

      {/* 右侧抽屉式需求详情侧栏 */}
      <Drawer
        title={
          activeSelectedReq ? (
            <Space>
              <Tag color={activeSelectedReq.priority === 'P0' ? 'red' : 'blue'}>
                {activeSelectedReq.priority}
              </Tag>
              <span>
                {activeSelectedReq.reqId} {activeSelectedReq.name}
              </span>
            </Space>
          ) : (
            '需求详情'
          )
        }
        placement="right"
        width={520}
        open={Boolean(activeSelectedReq)}
        onClose={() => {
          setSelectedReqId(null);
          setSelectedSegId(null);
        }}
        closeIcon={
          <CloseOutlined
            data-action-id="close_detail_panel"
            data-control-id="close_detail_panel-control"
            data-ui-effect="关闭右侧需求详情侧栏并取消选中"
          />
        }
        extra={
          activeSelectedReq && (
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              disabled={lockedTeams.includes(activeSelectedReq.team)}
              onClick={() => {
                addForm.setFieldsValue({
                  assignee: ALL_ASSIGNEES.find((a) => a.team === activeSelectedReq.team)?.name,
                  role: '后端开发',
                  startDate: TODAY_STR,
                  endDate: addWorkdays(TODAY_STR, 5),
                });
                setAddModalOpen(true);
              }}
              data-action-id="open_add_segment_dialog"
              data-control-id="open_add_segment_dialog-control"
              data-ui-effect="打开新增排期段弹窗"
            >
              新增排期段
            </Button>
          )
        }
      >
        {activeSelectedReq && (() => {
const reqSegs = segments.filter((s) => s.reqId === activeSelectedReq.reqId);
const estDelivery = getReqDeliveryDate(activeSelectedReq.reqId, reqSegs);
const diffToTarget =
            getWorkdayIndex(estDelivery) - getWorkdayIndex(activeSelectedReq.targetDeliveryDate);
const reqImpact = impactItems.find((i) => i.reqId === activeSelectedReq.reqId);
const reqEffort = reqSegs.reduce((sum, s) => sum + s.effort, 0);
const reqPeopleCount = new Set(reqSegs.map((s) => s.assignee)).size;
const isLocked = lockedTeams.includes(activeSelectedReq.team);

          return (
            <div
              data-information-item-id="requirement_detail_panel"
              data-control-id="requirement_detail_panel-display"
            >
              <ProDescriptions column={2} size="small" title="基本信息与业务属性">
                <ProDescriptions.Item label="派生状态">
                  <Tag color="processing">{activeSelectedReq.status}</Tag>
                </ProDescriptions.Item>
                <ProDescriptions.Item label="段数 / 人数">
                  {reqSegs.length} 段 / {reqPeopleCount} 人
                </ProDescriptions.Item>
                <ProDescriptions.Item label="业务条线">
                  {activeSelectedReq.businessLine}
                </ProDescriptions.Item>
                <ProDescriptions.Item label="需求部门">
                  {activeSelectedReq.department}
                </ProDescriptions.Item>
                <ProDescriptions.Item label="需求负责人">
                  {activeSelectedReq.owner}
                </ProDescriptions.Item>
                <ProDescriptions.Item label="需求对接人">
                  {activeSelectedReq.liaison}
                </ProDescriptions.Item>
                <ProDescriptions.Item label="实施组">
                  {activeSelectedReq.team}
                </ProDescriptions.Item>
                <ProDescriptions.Item label="总工作量">{reqEffort} 人天</ProDescriptions.Item>
              </ProDescriptions>

              <Divider style={{ margin: '12px 0' }} />

              <Descriptions column={2} size="small" title="交付信息">
                <Descriptions.Item label="目标交付日">
                  {activeSelectedReq.targetDeliveryDate}
                </Descriptions.Item>
                <Descriptions.Item label="预计交付日">
                  <Text strong type={diffToTarget > 0 ? 'danger' : 'success'}>
                    {estDelivery}
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="交付偏差" span={2}>
                  {diffToTarget > 0 ? (
                    <Tag color="error">超期 {diffToTarget} 个工作日</Tag>
                  ) : (
                    <Tag color="success">距目标交付余量 {Math.abs(diffToTarget)} 个工作日</Tag>
                  )}
                </Descriptions.Item>
              </Descriptions>

              {reqImpact && (
                <Alert
                  style={{ marginTop: 12 }}
                  type={reqImpact.overTarget || reqImpact.diffDays > 0 ? 'warning' : 'info'}
                  showIcon
                  message={`本次调整影响：${reqImpact.changeType}（${reqImpact.baseDelivery} → ${reqImpact.newDelivery}）`}
                  description={`风险标签：${reqImpact.riskTags.join('、')}`}
                />
              )}

              <Divider style={{ margin: '12px 0' }} />

              <Title level={5} style={{ marginBottom: 8 }}>
                排期明细
              </Title>
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                {reqSegs.map((seg) => (
                  <Card
                    key={seg.id}
                    size="small"
                    style={{
                      borderColor:
                        selectedSegId === seg.id ? token.colorPrimary : token.colorBorderSecondary,
                    }}
                    onClick={() => setSelectedSegId(seg.id)}
                  >
                    <Row justify="space-between" align="middle">
                      <Col>
                        <Space size={6} wrap>
                          <Text strong>{seg.scheduleNo}</Text>
                          <Tag>{seg.assignee}</Tag>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {seg.role}
                          </Text>
                          {seg.hardConstraint && <Tag icon={<LockOutlined />}>强约束</Tag>}
                          {seg.isModified && <Tag color="purple">已修改</Tag>}
                          {seg.isManualSplit && <Tag color="cyan">手动拆分</Tag>}
                          {seg.isAutoRelease && <Tag color="green">自动上线</Tag>}
                        </Space>
                        <div style={{ fontSize: 12, color: token.colorTextSecondary, marginTop: 4 }}>
                          {seg.startDate} ~ {seg.endDate}（{seg.workdays} 工作日 / {seg.effort} 人天 ·{' '}
                          {seg.team}）
                        </div>
                      </Col>
                      <Col>
                        {!seg.isAutoRelease && (
                          <Space size={2}>
                            <Tooltip title="编辑试算">
                              <Button
                                type="text"
                                size="small"
                                icon={<EditOutlined />}
                                disabled={isLocked}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditDialog(seg);
                                }}
                                data-action-id="open_edit_segment_dialog"
                                data-control-id="open_edit_segment_dialog-control"
                                data-ui-effect="打开编辑排期段试算弹窗"
                              />
                            </Tooltip>
                            <Tooltip title="拆分排期段">
                              <Button
                                type="text"
                                size="small"
                                icon={<SplitCellsOutlined />}
                                disabled={isLocked}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openSplitDialog(seg);
                                }}
                                data-action-id="open_split_segment_dialog"
                                data-control-id="open_split_segment_dialog-control"
                                data-ui-effect="打开拆分排期段弹窗"
                              />
                            </Tooltip>
                            {seg.isModified && (
                              <Tooltip title="撤回此段修改">
                                <Button
                                  type="text"
                                  size="small"
                                  icon={<RollbackOutlined />}
                                  disabled={isLocked}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRevertSegment(seg);
                                  }}
                                  data-action-id="revert_segment_change"
                                  data-control-id="revert_segment_change-control"
                                />
                              </Tooltip>
                            )}
                            <Tooltip title="删除排期段">
                              <Button
                                type="text"
                                danger
                                size="small"
                                icon={<DeleteOutlined />}
                                disabled={isLocked}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteModalSeg(seg);
                                }}
                                data-action-id="delete_schedule_segment"
                                data-control-id="delete_schedule_segment-control"
                              />
                            </Tooltip>
                          </Space>
                        )}
                      </Col>
                    </Row>
                  </Card>
                ))}
              </Space>
            </div>
          );
        })()}
      </Drawer>

      {/* 弹窗 1：编辑排期段 · 试算 */}
      <Modal
        title={`编辑排期段 · 试算（${editModalSeg?.scheduleNo || ''}）`}
        open={Boolean(editModalSeg)}
        onCancel={() => setEditModalSeg(null)}
        footer={[
          editModalSeg?.isModified && (
            <Button
              key="revert"
              onClick={() => editModalSeg && handleRevertSegment(editModalSeg)}
              data-action-id="revert_segment_change"
              data-control-id="revert_segment_change-control"
            >
              撤回此段修改
            </Button>
          ),
          <Button
            key="cancel"
            onClick={() => setEditModalSeg(null)}
            data-action-id="open_edit_segment_dialog"
            data-control-id="open_edit_segment_dialog-control"
            data-ui-effect="取消并关闭编辑排期段试算弹窗"
          >
            取消
          </Button>,
          <Button
            key="apply"
            type="primary"
            onClick={handleApplyEdit}
            data-action-id="apply_segment_edit"
            data-control-id="apply_segment_edit-control"
          >
            确认应用试算
          </Button>,
        ]}
      >
        {editModalSeg && (
          <Form form={editForm} layout="vertical">
            <Alert
              style={{ marginBottom: 12 }}
              type="info"
              showIcon
              message={`原排期：${editModalSeg.assignee} | ${editModalSeg.startDate} ~ ${editModalSeg.endDate}（${editModalSeg.effort} 人天）`}
            />
            <Form.Item label="实施人员" name="assignee" rules={[{ required: true }]}>
              <Select
                options={ALL_ASSIGNEES.map((a) => ({
                  label: `${a.name}（${a.team}）`,
                  value: a.name,
                }))}
              />
            </Form.Item>
            <Form.Item label="开始日期（工作日）" name="startDate" rules={[{ required: true }]}>
              <Select options={WORKDAYS.map((d) => ({ label: d, value: d }))} />
            </Form.Item>
            <Form.Item label="工作量（人天）" name="effort" rules={[{ required: true }]}>
              <InputNumber min={1} max={30} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="noRelease" valuePropName="checked">
              <Checkbox>不涉及上线投产（跳过自动生成封网上线子段）</Checkbox>
            </Form.Item>
          </Form>
        )}
      </Modal>

      {/* 弹窗 2：新增排期段 */}
      <Modal
        title="新增排期段"
        open={addModalOpen}
        onCancel={() => setAddModalOpen(false)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setAddModalOpen(false)}
            data-action-id="open_add_segment_dialog"
            data-control-id="open_add_segment_dialog-control"
            data-ui-effect="取消并关闭新增排期段弹窗"
          >
            取消
          </Button>,
          <Button
            key="confirm"
            type="primary"
            onClick={handleConfirmAdd}
            data-action-id="confirm_add_segment"
            data-control-id="confirm_add_segment-control"
          >
            确认新增
          </Button>,
        ]}
      >
        <Form form={addForm} layout="vertical">
          <Form.Item label="实施人员" name="assignee" rules={[{ required: true }]}>
            <Select
              options={ALL_ASSIGNEES.map((a) => ({
                label: `${a.name}（${a.team}）`,
                value: a.name,
              }))}
            />
          </Form.Item>
          <Form.Item label="角色" name="role" rules={[{ required: true }]}>
            <Select
              options={[
                { label: '后端开发', value: '后端开发' },
                { label: '前端开发', value: '前端开发' },
                { label: '测试工程师', value: '测试工程师' },
                { label: '大数据开发', value: '大数据开发' },
              ]}
            />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="开始日期" name="startDate" rules={[{ required: true }]}>
                <Select options={WORKDAYS.map((d) => ({ label: d, value: d }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="结束日期" name="endDate" rules={[{ required: true }]}>
                <Select options={WORKDAYS.map((d) => ({ label: d, value: d }))} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 弹窗 3：拆分排期段 */}
      <Modal
        title={`拆分排期段（${splitModalSeg?.scheduleNo || ''}）`}
        open={Boolean(splitModalSeg)}
        onCancel={() => setSplitModalSeg(null)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setSplitModalSeg(null)}
            data-action-id="open_split_segment_dialog"
            data-control-id="open_split_segment_dialog-control"
            data-ui-effect="取消并关闭拆分排期段弹窗"
          >
            取消
          </Button>,
          <Button
            key="confirm"
            type="primary"
            onClick={handleConfirmSplit}
            data-action-id="confirm_split_segment"
            data-control-id="confirm_split_segment-control"
          >
            确认拆分
          </Button>,
        ]}
      >
        {splitModalSeg && (
          <Form form={splitForm} layout="vertical">
            <Alert
              style={{ marginBottom: 12 }}
              type="info"
              message={`原段范围：${splitModalSeg.startDate} ~ ${splitModalSeg.endDate}（共 ${splitModalSeg.workdays} 个工作日）`}
            />
            <Form.Item label="第二段开始日期（拆分日）" name="splitDate" rules={[{ required: true }]}>
              <Select
                options={WORKDAYS.filter(
                  (d) => d > splitModalSeg.startDate && d <= splitModalSeg.endDate,
                ).map((d) => ({ label: d, value: d }))}
              />
            </Form.Item>
          </Form>
        )}
      </Modal>

      {/* 弹窗 4：删除排期段确认 */}
      <Modal
        title="确认删除排期段"
        open={Boolean(deleteModalSeg)}
        onCancel={() => setDeleteModalSeg(null)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setDeleteModalSeg(null)}
            data-action-id="delete_schedule_segment"
            data-control-id="delete_schedule_segment-control"
          >
            取消
          </Button>,
          <Button
            key="delete"
            type="primary"
            danger
            onClick={handleConfirmDelete}
            data-action-id="delete_schedule_segment"
            data-control-id="delete_schedule_segment-control"
          >
            确认删除
          </Button>,
        ]}
      >
        <p>
          确定删除排期段 <Text strong>{deleteModalSeg?.scheduleNo}</Text>（{deleteModalSeg?.assignee}{' '}
          {deleteModalSeg?.startDate} ~ {deleteModalSeg?.endDate}）吗？删除后将自动尝试前贴补位并重算交付日。
        </p>
      </Modal>

      {/* 弹窗 5：放弃变更确认 */}
      <Modal
        title="确认放弃全部未确认变更"
        open={discardModalOpen}
        onCancel={() => setDiscardModalOpen(false)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setDiscardModalOpen(false)}
            data-action-id="discard_all_changes"
            data-control-id="discard_all_changes-control"
          >
            取消
          </Button>,
          <Button
            key="confirm"
            type="primary"
            danger
            onClick={handleDiscardAll}
            data-action-id="discard_all_changes"
            data-control-id="discard_all_changes-control"
          >
            确认放弃
          </Button>,
        ]}
      >
        <p>
          当前共有 <Text strong>{impactItems.length}</Text> 项未确认变更需求。放弃后将整体恢复至最近已确认基线并清空撤销栈。
        </p>
      </Modal>

      {/* 弹窗 6：排期变更影响分析 */}
      <Modal
        title="排期变更影响分析"
        width={880}
        open={impactModalOpen}
        onCancel={() => setImpactModalOpen(false)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setImpactModalOpen(false)}
            data-action-id="open_impact_analysis"
            data-control-id="open_impact_analysis-control"
            data-ui-effect="关闭排期变更影响分析弹窗继续调整"
          >
            继续调整
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleConfirmWriteback}
            data-action-id="confirm_writeback_and_submit"
            data-control-id="confirm_writeback_and_submit-control"
          >
            确认回写并提交审批
          </Button>,
        ]}
      >
        <div
          data-information-item-id="impact_analysis_summary"
          data-control-id="impact_analysis_summary-display"
        >
          <Row gutter={12} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Card size="small">
                <Statistic title="受影响需求数" value={impactItems.length} suffix="项" />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="交付延期数"
                  value={delayedImpactCount}
                  suffix="项"
                  valueStyle={{ color: delayedImpactCount > 0 ? token.colorError : undefined }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic title="最大延期工作日" value={maxDelayDays} suffix="天" />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="超出目标交付数"
                  value={overTargetImpactCount}
                  suffix="项"
                  valueStyle={{ color: overTargetImpactCount > 0 ? token.colorWarning : undefined }}
                />
              </Card>
            </Col>
          </Row>

          <Table
            size="small"
            rowKey="reqId"
            pagination={false}
            dataSource={impactItems}
            columns={[
              { title: '需求编号', dataIndex: 'reqId', width: 130 },
              { title: '需求名称', dataIndex: 'name' },
              { title: '变更类型', dataIndex: 'changeType', width: 100 },
              { title: '原交付日', dataIndex: 'baseDelivery', width: 105 },
              { title: '新交付日', dataIndex: 'newDelivery', width: 105 },
              {
                title: '变化工作日',
                dataIndex: 'diffDays',
                width: 95,
                render: (v: number) => (
                  <Text type={v > 0 ? 'danger' : v < 0 ? 'success' : undefined}>
                    {v > 0 ? `+${v}` : v} 天
                  </Text>
                ),
              },
              { title: '影响人员', dataIndex: 'assignees', width: 110 },
              {
                title: '风险标签',
                dataIndex: 'riskTags',
                render: (tags: string[]) => (
                  <Space size={4} wrap>
                    {tags.map((t) => (
                      <Tag
                        key={t}
                        color={
                          t.includes('超目标') || t.includes('冲突')
                            ? 'error'
                            : t.includes('延期')
                              ? 'warning'
                              : 'default'
                        }
                      >
                        {t}
                      </Tag>
                    ))}
                  </Space>
                ),
              },
            ]}
          />
        </div>
      </Modal>

      {/* 弹窗 7：排期变更审批展示 */}
      <Modal
        title="排期变更审批单"
        width={680}
        open={approvalModalOpen}
        onCancel={() => setApprovalModalOpen(false)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setApprovalModalOpen(false)}
            data-action-id="confirm_writeback_and_submit"
            data-control-id="confirm_writeback_and_submit-control"
          >
            知道了
          </Button>,
        ]}
      >
        <div
          data-information-item-id="approval_and_change_logs"
          data-control-id="approval_and_change_logs-display"
        >
          {latestApproval && (
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Descriptions bordered size="small" column={2}>
                <Descriptions.Item label="申请编号">{latestApproval.applyNo}</Descriptions.Item>
                <Descriptions.Item label="提交时间">{latestApproval.time}</Descriptions.Item>
                <Descriptions.Item label="回写汇总" span={2}>
                  {latestApproval.summary}
                </Descriptions.Item>
              </Descriptions>
              <Steps
                size="small"
                current={1}
                items={[
                  { title: '发起排期变更申请', description: '已提交' },
                  { title: '需求评审委员审批', description: '审核中' },
                  { title: '研发负责人审批', description: '待处理' },
                  { title: '发布执行排期', description: '待执行' },
                ]}
              />
              <Card size="small" title="本次影响明细">
                <Space direction="vertical" size={4}>
                  {latestApproval.details.map((d, idx) => (
                    <Text key={idx}>{d}</Text>
                  ))}
                </Space>
              </Card>
            </Space>
          )}
        </div>
      </Modal>

      {/* 弹窗 8：排期变更日志 */}
      <Modal
        title="排期变更日志（最近 40 次）"
        width={680}
        open={logsModalOpen}
        onCancel={() => setLogsModalOpen(false)}
        footer={[
          <Button
            key="close"
            onClick={() => setLogsModalOpen(false)}
            data-action-id="open_change_logs"
            data-control-id="open_change_logs-control"
            data-ui-effect="关闭排期变更日志弹窗"
          >
            关闭
          </Button>,
        ]}
      >
        <div
          data-information-item-id="approval_and_change_logs"
          data-control-id="approval_and_change_logs-display"
        >
          {changeLogs.length === 0 ? (
            <Empty description="暂无历史回写变更日志" />
          ) : (
            <Timeline
              items={changeLogs.map((log) => ({
                children: (
                  <Card size="small" style={{ marginBottom: 8 }}>
                    <Row justify="space-between">
                      <Text strong>
                        {log.applyNo} · {log.operator}
                      </Text>
                      <Text type="secondary">{log.time}</Text>
                    </Row>
                    <div style={{ margin: '6px 0' }}>{log.summary}</div>
                    <Space direction="vertical" size={2}>
                      {log.details.map((d, idx) => (
                        <Text key={idx} type="secondary" style={{ fontSize: 12 }}>
                          • {d}
                        </Text>
                      ))}
                    </Space>
                  </Card>
                ),
              }))}
            />
          )}
        </div>
      </Modal>

      {/* 弹窗 9：导出与导入 JSON/CSV 排期数据 */}
      <Modal
        title="导出与导入排期数据"
        open={dataModalOpen}
        onCancel={() => setDataModalOpen(false)}
        footer={[
          <Button
            key="close"
            onClick={() => setDataModalOpen(false)}
            data-action-id="open_data_exchange_dialog"
            data-control-id="open_data_exchange_dialog-control"
            data-ui-effect="关闭导出与导入排期数据弹窗"
          >
            关闭
          </Button>,
        ]}
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Card size="small" title="导出全量工作副本（不受当前筛选影响）">
            <Space>
              <Button
                icon={<FileTextOutlined />}
                onClick={handleExportJson}
                data-action-id="export_schedule_json"
                data-control-id="export_schedule_json-control"
              >
                导出排期 JSON
              </Button>
              <Button
                icon={<FileExcelOutlined />}
                onClick={handleExportCsv}
                data-action-id="export_schedule_csv"
                data-control-id="export_schedule_csv-control"
              >
                导出 18 列明细 CSV
              </Button>
            </Space>
          </Card>
          <Card size="small" title="导入外部排期 JSON 替换当前工作副本">
            <Upload
              accept=".json"
              showUploadList={false}
              beforeUpload={handleImportJson}
              data-action-id="import_schedule_json"
              data-control-id="import_schedule_json-control"
            >
              <Button
                icon={<UploadOutlined />}
                data-action-id="import_schedule_json"
                data-control-id="import_schedule_json-control"
              >
                选择 JSON 文件导入
              </Button>
            </Upload>
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                导入后将整体替换当前工作副本（保留原已确认基线与撤销机会），并自动重算全部派生字段与影响差异。
              </Text>
            </div>
          </Card>
        </Space>
      </Modal>
    </div>
  );
};

export default RdScheduleReviewWorkbench;