import React from 'react';
import { ProCard, ProDescriptions, ProTable } from '@ant-design/pro-components';
import type { ProColumns } from '@ant-design/pro-components';
import { Button, Col, Empty, Input, Row, Space, Statistic, Tag, Typography, theme } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

type Requirement = {
  requirementNo: string;
  name: string;
  businessLine: string;
  department: string;
  owner: string;
  contact: string;
  priority: string;
  targetDate: string;
  expectedDate: string;
  status: string;
};

type Segment = Requirement & {
  segmentNo: string;
  group: string;
  person: string;
  role: string;
  startDate: string;
  endDate: string;
  workdays: number;
  workload: number;
  risk: string;
};

const requirements: Requirement[] = [
  { requirementNo: 'RD2026001', name: '手机银行转账体验优化', businessLine: '零售金融', department: '个人金融部', owner: '刘敏', contact: '赵欣', priority: '高', targetDate: '2026-07-24', expectedDate: '2026-07-24', status: '实施中' },
  { requirementNo: 'RD2026002', name: '企业网银批量付款升级', businessLine: '公司金融', department: '公司金融部', owner: '王涛', contact: '陈晨', priority: '高', targetDate: '2026-07-31', expectedDate: '2026-08-04', status: '实施中' },
  { requirementNo: 'RD2026003', name: '运营对账异常自动识别', businessLine: '运营管理', department: '运营管理部', owner: '李静', contact: '周宁', priority: '中', targetDate: '2026-08-07', expectedDate: '2026-08-07', status: '排期中' },
  { requirementNo: 'RD2026004', name: '零售信贷申请流程优化', businessLine: '零售金融', department: '消费金融部', owner: '张颖', contact: '孙悦', priority: '高', targetDate: '2026-08-14', expectedDate: '2026-08-14', status: '排期中' },
  { requirementNo: 'RD2026005', name: '企业客户信息核验', businessLine: '公司金融', department: '交易银行部', owner: '陈磊', contact: '吴桐', priority: '中', targetDate: '2026-08-21', expectedDate: '2026-08-21', status: '待评审' },
  { requirementNo: 'RD2026006', name: '管理报表数据质量校验', businessLine: '数据管理', department: '数字金融部', owner: '杨帆', contact: '何佳', priority: '中', targetDate: '2026-08-28', expectedDate: '2026-08-28', status: '待评审' },
];

const mockData: Segment[] = [
  { ...requirements[0], segmentNo: 'PQ2026001', group: '零售应用组', person: '张伟', role: '实施负责人', startDate: '2026-07-06', endDate: '2026-07-10', workdays: 5, workload: 5, risk: '多段排期' },
  { ...requirements[0], segmentNo: 'PQ2026002', group: '零售应用组', person: '李娜', role: '实施参与人', startDate: '2026-07-13', endDate: '2026-07-24', workdays: 10, workload: 8, risk: '多段排期' },
  { ...requirements[1], segmentNo: 'PQ2026003', group: '批发应用组', person: '王强', role: '实施负责人', startDate: '2026-07-06', endDate: '2026-07-17', workdays: 10, workload: 10, risk: '人员冲突' },
  { ...requirements[1], segmentNo: 'PQ2026004', group: '批发应用组', person: '刘洋', role: '实施参与人', startDate: '2026-07-20', endDate: '2026-08-04', workdays: 12, workload: 10, risk: '超期' },
  { ...requirements[2], segmentNo: 'PQ2026005', group: '中后台应用组', person: '陈静', role: '实施负责人', startDate: '2026-07-20', endDate: '2026-07-31', workdays: 10, workload: 8, risk: '多段排期' },
  { ...requirements[2], segmentNo: 'PQ2026006', group: '中后台应用组', person: '赵敏', role: '实施参与人', startDate: '2026-08-03', endDate: '2026-08-07', workdays: 5, workload: 5, risk: '多段排期' },
  { ...requirements[3], segmentNo: 'PQ2026007', group: '零售应用组', person: '孙磊', role: '实施负责人', startDate: '2026-08-03', endDate: '2026-08-14', workdays: 10, workload: 10, risk: '无风险' },
  { ...requirements[4], segmentNo: 'PQ2026008', group: '批发应用组', person: '周婷', role: '实施负责人', startDate: '2026-08-10', endDate: '2026-08-14', workdays: 5, workload: 4, risk: '多段排期' },
  { ...requirements[4], segmentNo: 'PQ2026009', group: '批发应用组', person: '王强', role: '实施参与人', startDate: '2026-08-17', endDate: '2026-08-21', workdays: 5, workload: 5, risk: '多段排期' },
  { ...requirements[5], segmentNo: 'PQ2026010', group: '中后台应用组', person: '吴昊', role: '实施负责人', startDate: '2026-08-17', endDate: '2026-08-28', workdays: 10, workload: 8, risk: '无风险' },
];

const matches = (row: Segment, keyword: string) => {
const value = keyword.trim().toLowerCase();
  return !value || [row.requirementNo, row.name, row.person, row.group]
    .some((field) => field.toLowerCase().includes(value));
};

const statusTag = (status: string) => (
  <Tag color={status === '实施中' ? 'processing' : status === '排期中' ? 'default' : 'warning'}>
    {status}
  </Tag>
);

const riskTag = (risk: string) => (
  <Tag color={risk === '无风险' ? 'success' : risk === '超期' ? 'error' : risk === '人员冲突' ? 'warning' : 'default'}>
    {risk}
  </Tag>
);

const requirementCell = (content: React.ReactNode) => (
  <span data-information-item-id="segment_requirements" data-control-id="segment_requirements-display">{content}</span>
);
const assignmentCell = (content: React.ReactNode) => (
  <span data-information-item-id="segment_assignments" data-control-id="segment_assignments-display">{content}</span>
);
const scheduleCell = (content: React.ReactNode) => (
  <span data-information-item-id="segment_schedule" data-control-id="segment_schedule-display">{content}</span>
);

const BoundRow = (props: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    {...props}
    data-action-id="select_row"
    data-control-id="select_row-control"
    data-ui-effect="在表格下方展示所选需求与当前排期段详情"
  />
);

const RAndDRequirementScheduleReviewDashboard: React.FC = () => {
const { token } = theme.useToken();
const [keyword, setKeyword] = React.useState('');
const [selected, setSelected] = React.useState<Segment | null>(null);
const visibleData = React.useMemo(() => mockData.filter((row) => matches(row, keyword)), [keyword]);
const requirementCount = new Set(visibleData.map((row) => row.requirementNo)).size;
const totalWorkload = visibleData.reduce((sum, row) => sum + row.workload, 0);

const changeKeyword = (value: string) => {
    setKeyword(value);
    setSelected((current) => current && matches(current, value) ? current : null);
  };

const columns: ProColumns<Segment>[] = [
    { title: '需求编号', dataIndex: 'requirementNo', width: 132, render: (_, row) => requirementCell(row.requirementNo) },
    { title: '需求名称', dataIndex: 'name', width: 220, render: (_, row) => requirementCell(row.name) },
    { title: '实施组', dataIndex: 'group', width: 136, render: (_, row) => assignmentCell(row.group) },
    { title: '实施人员', dataIndex: 'person', width: 95, render: (_, row) => assignmentCell(row.person) },
    { title: '角色', dataIndex: 'role', width: 120, render: (_, row) => assignmentCell(row.role) },
    { title: '开始日期', dataIndex: 'startDate', width: 116, render: (_, row) => scheduleCell(row.startDate) },
    { title: '结束日期', dataIndex: 'endDate', width: 116, render: (_, row) => scheduleCell(row.endDate) },
    { title: '工作日', dataIndex: 'workdays', width: 80, align: 'right', render: (_, row) => scheduleCell(row.workdays) },
    { title: '工作量', dataIndex: 'workload', width: 108, align: 'right', render: (_, row) => scheduleCell(`${row.workload} 人天`) },
    { title: '需求状态', dataIndex: 'status', width: 105, render: (_, row) => requirementCell(statusTag(row.status)) },
    { title: '预计交付', dataIndex: 'expectedDate', width: 116, render: (_, row) => requirementCell(row.expectedDate) },
    { title: '风险提示', dataIndex: 'risk', width: 112, render: (_, row) => scheduleCell(riskTag(row.risk)) },
  ];

const cardStyle: React.CSSProperties = {
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: token.borderRadiusLG,
    background: token.colorBgContainer,
  };

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        <div data-information-item-id="app_identity" data-control-id="app_identity-display">
          <Typography.Text type="secondary">西安分行 · 数字金融委员会</Typography.Text>
          <Typography.Title level={3} style={{ margin: '6px 0 8px' }}>研发需求排期评审台</Typography.Title>
          <Space size={12} wrap>
            <Typography.Text strong>研发人员排期总表</Typography.Text>
            <Typography.Text type="secondary">基础排期表格视图</Typography.Text>
          </Space>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <ProCard style={cardStyle}>
              <Statistic data-information-item-id="requirement_count" data-control-id="requirement_count-display" title="需求总数" value={requirementCount} suffix="项" />
            </ProCard>
          </Col>
          <Col xs={24} sm={8}>
            <ProCard style={cardStyle}>
              <Statistic data-information-item-id="segment_count" data-control-id="segment_count-display" title="排期段数" value={visibleData.length} suffix="段" />
            </ProCard>
          </Col>
          <Col xs={24} sm={8}>
            <ProCard style={cardStyle}>
              <Statistic data-information-item-id="total_workload" data-control-id="total_workload-display" title="总工作量" value={totalWorkload} suffix="人天" />
            </ProCard>
          </Col>
        </Row>

        <ProCard style={cardStyle} bodyStyle={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div data-information-item-id="keyword" data-control-id="keyword-display" style={{ flex: '1 1 320px', maxWidth: 560 }}>
              <Input
                data-action-id="filter"
                data-control-id="filter-control"
                aria-label="关键词筛选条件"
                prefix={<SearchOutlined style={{ color: token.colorTextPlaceholder }} />}
                placeholder="搜索需求编号、名称、实施人员或实施组"
                value={keyword}
                onChange={(event) => changeKeyword(event.target.value)}
              />
            </div>
            {keyword.trim() && (
              <Button data-action-id="reset_filter" data-control-id="reset_filter-control" onClick={() => changeKeyword('')}>
                重置筛选
              </Button>
            )}
            <Typography.Text
              type="secondary"
              data-information-item-id="result_summary"
              data-control-id="result_summary-display"
              style={{ marginLeft: 'auto' }}
            >
              筛出 {requirementCount} 项需求、{visibleData.length} 个排期段
            </Typography.Text>
          </div>
        </ProCard>

        <ProCard style={cardStyle} bodyStyle={{ padding: 0 }}>
          <ProTable<Segment>
            data-information-item-id="segment_requirements"
            data-control-id="segment_requirements-display"
            columns={columns}
            dataSource={visibleData}
            rowKey="segmentNo"
            search={false}
            options={false}
            pagination={false}
            toolBarRender={false}
            size="small"
            cardProps={false}
            scroll={{ x: 1556, y: 360 }}
            components={{ body: { row: BoundRow } }}
            onRow={(record) => ({
              onClick: () => setSelected(record),
              onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelected(record);
                }
              },
              tabIndex: 0,
              'aria-label': `查看 ${record.requirementNo} ${record.segmentNo} 详情`,
              style: {
                cursor: 'pointer',
                background: selected?.segmentNo === record.segmentNo ? token.colorPrimaryBg : undefined,
              },
            })}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    <span data-information-item-id="viewing_messages" data-control-id="viewing_messages-display">
                      当前筛选条件下没有排期数据
                    </span>
                  }
                />
              ),
            }}
          />
        </ProCard>

        {selected ? (
          <ProCard
            style={cardStyle}
            title="所属需求详情"
            extra={
              <Button
                type="link"
                data-action-id="collapse_details"
                data-control-id="collapse_details-control"
                data-ui-effect="收起需求及排期段详情并清除当前选择"
                onClick={() => setSelected(null)}
              >
                收起详情
              </Button>
            }
          >
            <ProDescriptions
              data-information-item-id="requirement_details"
              data-control-id="requirement_details-display"
              column={{ xs: 1, sm: 2, md: 3, xl: 4 }}
              size="small"
            >
              <ProDescriptions.Item label="需求编号">{selected.requirementNo}</ProDescriptions.Item>
              <ProDescriptions.Item label="需求名称">{selected.name}</ProDescriptions.Item>
              <ProDescriptions.Item label="业务条线">{selected.businessLine}</ProDescriptions.Item>
              <ProDescriptions.Item label="需求部门">{selected.department}</ProDescriptions.Item>
              <ProDescriptions.Item label="需求负责人">{selected.owner}</ProDescriptions.Item>
              <ProDescriptions.Item label="需求对接人">{selected.contact}</ProDescriptions.Item>
              <ProDescriptions.Item label="优先级">{selected.priority}</ProDescriptions.Item>
              <ProDescriptions.Item label="目标交付日">{selected.targetDate}</ProDescriptions.Item>
              <ProDescriptions.Item label="预计交付日">{selected.expectedDate}</ProDescriptions.Item>
              <ProDescriptions.Item label="需求状态">{statusTag(selected.status)}</ProDescriptions.Item>
            </ProDescriptions>
            <div style={{ borderTop: `1px solid ${token.colorBorderSecondary}`, marginTop: 8, paddingTop: 20 }}>
              <ProDescriptions
                title="当前排期段详情"
                data-information-item-id="segment_details"
                data-control-id="segment_details-display"
                column={{ xs: 1, sm: 2, md: 3, xl: 4 }}
                size="small"
              >
                <ProDescriptions.Item label="排期编号">{selected.segmentNo}</ProDescriptions.Item>
                <ProDescriptions.Item label="实施组">{selected.group}</ProDescriptions.Item>
                <ProDescriptions.Item label="实施人员">{selected.person}</ProDescriptions.Item>
                <ProDescriptions.Item label="角色">{selected.role}</ProDescriptions.Item>
                <ProDescriptions.Item label="开始日期">{selected.startDate}</ProDescriptions.Item>
                <ProDescriptions.Item label="结束日期">{selected.endDate}</ProDescriptions.Item>
                <ProDescriptions.Item label="工作日">{selected.workdays}</ProDescriptions.Item>
                <ProDescriptions.Item label="工作量">{selected.workload} 人天</ProDescriptions.Item>
                <ProDescriptions.Item label="风险提示">{riskTag(selected.risk)}</ProDescriptions.Item>
              </ProDescriptions>
            </div>
          </ProCard>
        ) : (
          <ProCard style={cardStyle} bodyStyle={{ padding: '18px 24px', textAlign: 'center' }}>
            <Typography.Text type="secondary" data-information-item-id="viewing_messages" data-control-id="viewing_messages-display">
              点击表格行查看需求与排期详情
            </Typography.Text>
          </ProCard>
        )}
      </Space>
    </div>
  );
};

export default RAndDRequirementScheduleReviewDashboard;