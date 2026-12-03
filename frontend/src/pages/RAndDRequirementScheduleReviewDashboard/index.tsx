import { useState } from 'react';
import type { CSSProperties } from 'react';
import { ProCard, ProTable } from '@ant-design/pro-components';
import type { ProColumns } from '@ant-design/pro-components';
import { Button, Col, Descriptions, Empty, Input, Row, Space, Statistic, Tag, Typography, theme } from 'antd';

type RequirementStatus = '实施中' | '排期中' | '待评审' | '已完成';
type RequirementPriority = '高' | '中' | '低';
type ScheduleRisk = '无风险' | '多段排期' | '人员冲突' | '超期';

type Requirement = {
  requirementNo: string;
  name: string;
  businessLine: string;
  department: string;
  owner: string;
  contact: string;
  priority: RequirementPriority;
  targetDate: string;
  expectedDate: string;
  status: RequirementStatus;
};

type ScheduleSegment = {
  segmentNo: string;
  requirement: Requirement;
  group: string;
  person: string;
  role: '实施负责人' | '实施参与人';
  startDate: string;
  endDate: string;
  workdays: number;
  workload: number;
  risk: ScheduleRisk;
};

// 契约指定本地示例数据，同一需求的多个排期段共享所属需求信息。
const REQUIREMENTS: Record<'retailService' | 'corporatePayment' | 'operationReview' | 'creditNotice' | 'customerProfile' | 'reportCheck', Requirement> = {
  retailService: {
    requirementNo: 'RD-2026-101', name: '手机银行便民缴费升级', businessLine: '零售金融',
    department: '个人金融部', owner: '何敏', contact: '许宁', priority: '高',
    targetDate: '2026-11-20', expectedDate: '2026-11-20', status: '实施中',
  },
  corporatePayment: {
    requirementNo: 'RD-2026-102', name: '对公预约付款服务优化', businessLine: '公司金融',
    department: '公司金融部', owner: '赵磊', contact: '林悦', priority: '高',
    targetDate: '2026-11-20', expectedDate: '2026-11-27', status: '实施中',
  },
  operationReview: {
    requirementNo: 'RD-2026-103', name: '运营凭证复核流程升级', businessLine: '运营管理',
    department: '运营管理部', owner: '周宁', contact: '高洁', priority: '中',
    targetDate: '2026-11-27', expectedDate: '2026-11-27', status: '排期中',
  },
  creditNotice: {
    requirementNo: 'RD-2026-104', name: '个人贷款进度通知优化', businessLine: '零售金融',
    department: '消费金融部', owner: '陈薇', contact: '罗晨', priority: '中',
    targetDate: '2026-11-20', expectedDate: '2026-11-20', status: '已完成',
  },
  customerProfile: {
    requirementNo: 'RD-2026-105', name: '企业客户档案核验服务', businessLine: '公司金融',
    department: '交易银行部', owner: '马涛', contact: '沈佳', priority: '中',
    targetDate: '2026-11-27', expectedDate: '2026-11-27', status: '待评审',
  },
  reportCheck: {
    requirementNo: 'RD-2026-106', name: '经营分析报表口径校验', businessLine: '数据管理',
    department: '数字金融部', owner: '吴昕', contact: '方远', priority: '低',
    targetDate: '2026-11-27', expectedDate: '2026-11-27', status: '排期中',
  },
};

const SCHEDULE_SEGMENTS: ScheduleSegment[] = [
  { segmentNo: 'PQ-2026-001', requirement: REQUIREMENTS.retailService, group: '零售应用组', person: '张辰', role: '实施负责人', startDate: '2026-11-02', endDate: '2026-11-06', workdays: 5, workload: 5, risk: '多段排期' },
  { segmentNo: 'PQ-2026-002', requirement: REQUIREMENTS.retailService, group: '零售应用组', person: '李欣', role: '实施参与人', startDate: '2026-11-09', endDate: '2026-11-20', workdays: 10, workload: 8, risk: '多段排期' },
  { segmentNo: 'PQ-2026-003', requirement: REQUIREMENTS.corporatePayment, group: '批发应用组', person: '王凯', role: '实施负责人', startDate: '2026-11-02', endDate: '2026-11-13', workdays: 10, workload: 10, risk: '人员冲突' },
  { segmentNo: 'PQ-2026-004', requirement: REQUIREMENTS.corporatePayment, group: '批发应用组', person: '刘畅', role: '实施参与人', startDate: '2026-11-16', endDate: '2026-11-27', workdays: 10, workload: 8, risk: '超期' },
  { segmentNo: 'PQ-2026-005', requirement: REQUIREMENTS.operationReview, group: '中后台应用组', person: '陈安', role: '实施负责人', startDate: '2026-11-09', endDate: '2026-11-20', workdays: 10, workload: 8, risk: '多段排期' },
  { segmentNo: 'PQ-2026-006', requirement: REQUIREMENTS.operationReview, group: '中后台应用组', person: '赵琪', role: '实施参与人', startDate: '2026-11-23', endDate: '2026-11-27', workdays: 5, workload: 5, risk: '多段排期' },
  { segmentNo: 'PQ-2026-007', requirement: REQUIREMENTS.creditNotice, group: '零售应用组', person: '孙越', role: '实施负责人', startDate: '2026-11-09', endDate: '2026-11-20', workdays: 10, workload: 10, risk: '无风险' },
  { segmentNo: 'PQ-2026-008', requirement: REQUIREMENTS.customerProfile, group: '批发应用组', person: '周璐', role: '实施负责人', startDate: '2026-11-23', endDate: '2026-11-27', workdays: 5, workload: 4, risk: '无风险' },
  { segmentNo: 'PQ-2026-009', requirement: REQUIREMENTS.reportCheck, group: '中后台应用组', person: '吴航', role: '实施负责人', startDate: '2026-11-16', endDate: '2026-11-20', workdays: 5, workload: 5, risk: '多段排期' },
  { segmentNo: 'PQ-2026-010', requirement: REQUIREMENTS.reportCheck, group: '中后台应用组', person: '郑颖', role: '实施参与人', startDate: '2026-11-23', endDate: '2026-11-27', workdays: 5, workload: 4, risk: '多段排期' },
];

const STATUS_COLORS: Record<RequirementStatus, string> = {
  实施中: 'processing', 排期中: 'default', 待评审: 'warning', 已完成: 'success',
};
const RISK_COLORS: Record<ScheduleRisk, string> = {
  无风险: 'success', 多段排期: 'default', 人员冲突: 'warning', 超期: 'error',
};

/** 仅匹配契约指定的四个字段，关键词由调用方统一去空格并转小写。 */
function matchesKeyword(segment: ScheduleSegment, normalizedKeyword: string): boolean {
  return !normalizedKeyword || [
    segment.requirement.requirementNo,
    segment.requirement.name,
    segment.person,
    segment.group,
  ].some((field) => field.toLowerCase().includes(normalizedKeyword));
}

/** 用语义颜色展示需求状态，兼容明暗主题。 */
function renderStatus(status: RequirementStatus) {
  return <Tag color={STATUS_COLORS[status]}>{status}</Tag>;
}

/** 用语义颜色区分正常、一般提示、警告和交付风险。 */
function renderRisk(risk: ScheduleRisk) {
  return <Tag color={RISK_COLORS[risk]}>{risk}</Tag>;
}

const COLUMNS: ProColumns<ScheduleSegment>[] = [
  { title: '需求编号', dataIndex: ['requirement', 'requirementNo'], width: 144 },
  { title: '需求名称', dataIndex: ['requirement', 'name'], width: 216 },
  { title: '实施组', dataIndex: 'group', width: 136 },
  { title: '实施人员', dataIndex: 'person', width: 96 },
  { title: '角色', dataIndex: 'role', width: 120 },
  { title: '开始日期', dataIndex: 'startDate', width: 116 },
  { title: '结束日期', dataIndex: 'endDate', width: 116 },
  { title: '工作日', dataIndex: 'workdays', width: 80, align: 'right' },
  { title: '工作量', dataIndex: 'workload', width: 108, align: 'right', render: (_, row) => `${row.workload} 人天` },
  { title: '需求状态', dataIndex: ['requirement', 'status'], width: 112, render: (_, row) => renderStatus(row.requirement.status) },
  { title: '预计交付', dataIndex: ['requirement', 'expectedDate'], width: 116 },
  { title: '风险提示', dataIndex: 'risk', width: 112, render: (_, row) => renderRisk(row.risk) },
];

/** 研发排期只读评审台：关键词、统计和详情均来自同一组本地排期记录。 */
export default function RAndDRequirementScheduleReviewDashboard() {
  const { token } = theme.useToken();
  const [keyword, setKeyword] = useState('');
  const [selectedSegmentNo, setSelectedSegmentNo] = useState<string | null>(null);
  const normalizedKeyword = keyword.trim().toLowerCase();
  const visibleSegments = SCHEDULE_SEGMENTS.filter((segment) => matchesKeyword(segment, normalizedKeyword));
  const requirementCount = new Set(visibleSegments.map((segment) => segment.requirement.requirementNo)).size;
  const totalWorkload = visibleSegments.reduce((total, segment) => total + segment.workload, 0);
  const selectedSegment = visibleSegments.find((segment) => segment.segmentNo === selectedSegmentNo);
  const selectedRequirement = selectedSegment?.requirement;
  const cardStyle: CSSProperties = {
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: token.borderRadiusLG,
    background: token.colorBgContainer,
  };

  /** 筛除已选排期时永久清除选择，避免清空关键词后意外恢复旧详情。 */
  function handleKeywordChange(value: string) {
    const nextKeyword = value.trim().toLowerCase();
    setKeyword(value);
    setSelectedSegmentNo((current) => {
      const segment = SCHEDULE_SEGMENTS.find((item) => item.segmentNo === current);
      return segment && matchesKeyword(segment, nextKeyword) ? segment.segmentNo : null;
    });
  }

  /** 重置仅清空关键词，保留当前有效的排期选择。 */
  function handleResetFilter() {
    setKeyword('');
  }

  /** 以稳定排期编号切换唯一一份内联详情。 */
  function handleSelectSegment(segmentNo: string) {
    setSelectedSegmentNo(segmentNo);
  }

  /** 收起详情不改变关键词、统计或排期记录。 */
  function handleCollapseDetails() {
    setSelectedSegmentNo(null);
  }

  return (
    <main style={{ padding: 16, background: token.colorBgLayout, color: token.colorText, minWidth: 0 }}>
      <Space direction="vertical" size={12} style={{ width: '100%' }}>
        <header>
          <Typography.Text type="secondary">西安分行 · 数字金融委员会</Typography.Text>
          <Typography.Title level={3} style={{ margin: '4px 0 8px', color: token.colorText }}>研发需求排期评审台</Typography.Title>
          <Space size={12} wrap>
            <Typography.Text strong>研发人员排期总表</Typography.Text>
            <Typography.Text type="secondary">基础排期表格视图</Typography.Text>
          </Space>
        </header>

        <Row gutter={[12, 12]}>
          <Col xs={24} sm={8}>
            <ProCard style={cardStyle} bodyStyle={{ padding: '12px 20px' }}>
              <Statistic title="需求总数" value={requirementCount} suffix="项" valueStyle={{ color: token.colorPrimary }} />
            </ProCard>
          </Col>
          <Col xs={24} sm={8}>
            <ProCard style={cardStyle} bodyStyle={{ padding: '12px 20px' }}>
              <Statistic title="排期段数" value={visibleSegments.length} suffix="段" valueStyle={{ color: token.colorPrimary }} />
            </ProCard>
          </Col>
          <Col xs={24} sm={8}>
            <ProCard style={cardStyle} bodyStyle={{ padding: '12px 20px' }}>
              <Statistic title="总工作量" value={totalWorkload} suffix="人天" valueStyle={{ color: token.colorPrimary }} />
            </ProCard>
          </Col>
        </Row>

        <ProCard style={cardStyle} bodyStyle={{ padding: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Input
              aria-label="搜索需求编号、名称、实施人员或实施组"
              placeholder="搜索需求编号、名称、实施人员或实施组"
              value={keyword}
              onChange={(event) => handleKeywordChange(event.target.value)}
              style={{ flex: '1 1 320px', maxWidth: 560 }}
            />
            {normalizedKeyword && <Button onClick={handleResetFilter}>重置筛选</Button>}
            <Typography.Text type="secondary" aria-live="polite" style={{ marginLeft: 'auto' }}>
              筛出 {requirementCount} 项需求、{visibleSegments.length} 个排期段
            </Typography.Text>
          </div>
        </ProCard>

        <ProCard style={cardStyle} bodyStyle={{ padding: 0 }}>
          <ProTable<ScheduleSegment>
            columns={COLUMNS}
            dataSource={visibleSegments}
            rowKey="segmentNo"
            search={false}
            options={false}
            pagination={false}
            toolBarRender={false}
            cardProps={false}
            size="small"
            scroll={{ x: 1572, y: 224 }}
            onRow={(record) => ({
              onClick: () => handleSelectSegment(record.segmentNo),
              onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleSelectSegment(record.segmentNo);
                }
              },
              tabIndex: 0,
              'aria-label': `查看 ${record.requirement.requirementNo} ${record.segmentNo} 详情`,
              'aria-selected': selectedSegmentNo === record.segmentNo,
              style: {
                cursor: 'pointer',
                background: selectedSegmentNo === record.segmentNo ? token.colorPrimaryBg : undefined,
              },
            })}
            locale={{
              emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前筛选条件下没有排期数据" />,
            }}
          />
        </ProCard>

        {selectedSegment && selectedRequirement ? (
          <ProCard
            title="所属需求详情"
            style={cardStyle}
            extra={<Button type="link" onClick={handleCollapseDetails}>收起详情</Button>}
          >
            <Descriptions size="small" column={{ xs: 1, sm: 2, md: 3, xl: 4 }}>
              <Descriptions.Item label="需求编号">{selectedRequirement.requirementNo}</Descriptions.Item>
              <Descriptions.Item label="需求名称">{selectedRequirement.name}</Descriptions.Item>
              <Descriptions.Item label="业务条线">{selectedRequirement.businessLine}</Descriptions.Item>
              <Descriptions.Item label="需求部门">{selectedRequirement.department}</Descriptions.Item>
              <Descriptions.Item label="需求负责人">{selectedRequirement.owner}</Descriptions.Item>
              <Descriptions.Item label="需求对接人">{selectedRequirement.contact}</Descriptions.Item>
              <Descriptions.Item label="优先级">
                <Tag color={selectedRequirement.priority === '高' ? 'warning' : 'default'}>{selectedRequirement.priority}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="目标交付日">{selectedRequirement.targetDate}</Descriptions.Item>
              <Descriptions.Item label="预计交付日">{selectedRequirement.expectedDate}</Descriptions.Item>
              <Descriptions.Item label="需求状态">{renderStatus(selectedRequirement.status)}</Descriptions.Item>
            </Descriptions>
            <div style={{ borderTop: `1px solid ${token.colorBorderSecondary}`, paddingTop: 16, marginTop: 8 }}>
              <Descriptions title="当前排期段详情" size="small" column={{ xs: 1, sm: 2, md: 3, xl: 4 }}>
                <Descriptions.Item label="排期编号">{selectedSegment.segmentNo}</Descriptions.Item>
                <Descriptions.Item label="实施组">{selectedSegment.group}</Descriptions.Item>
                <Descriptions.Item label="实施人员">{selectedSegment.person}</Descriptions.Item>
                <Descriptions.Item label="角色">{selectedSegment.role}</Descriptions.Item>
                <Descriptions.Item label="开始日期">{selectedSegment.startDate}</Descriptions.Item>
                <Descriptions.Item label="结束日期">{selectedSegment.endDate}</Descriptions.Item>
                <Descriptions.Item label="工作日">{selectedSegment.workdays}</Descriptions.Item>
                <Descriptions.Item label="工作量">{selectedSegment.workload} 人天</Descriptions.Item>
                <Descriptions.Item label="风险提示">{renderRisk(selectedSegment.risk)}</Descriptions.Item>
              </Descriptions>
            </div>
          </ProCard>
        ) : (
          <ProCard style={cardStyle} bodyStyle={{ padding: '12px 16px', textAlign: 'center' }}>
            <Typography.Text type="secondary">点击表格行查看需求与排期详情</Typography.Text>
          </ProCard>
        )}
      </Space>
    </main>
  );
}
