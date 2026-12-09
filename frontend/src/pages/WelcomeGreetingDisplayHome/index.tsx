import { PageContainer, ProCard } from '@ant-design/pro-components';
import { Empty, Typography } from 'antd';

const { Title } = Typography;

/** 欢迎页问候语，页面契约未声明接口依赖，直接展示固定问候字符串 */
const GREETING_TEXT = '中午好！';

/**
 * 欢迎页：应用首页与唯一业务页面，展示问候字符串，不提供编辑、保存等业务操作。
 */
const WelcomeGreetingDisplayHome = () => {
  // 无数据或异常时给出可见提示，避免出现空白页
  const hasGreeting = Boolean(GREETING_TEXT.trim());

  return (
    <PageContainer
      ghost
      header={{
        title: '欢迎页',
      }}
    >
      <ProCard bordered>
        {hasGreeting ? (
          <Title level={3} style={{ margin: 0, textAlign: 'center' }}>
            {GREETING_TEXT}
          </Title>
        ) : (
          <Empty description="暂未获取到问候语，请稍后重试" />
        )}
      </ProCard>
    </PageContainer>
  );
};

export default WelcomeGreetingDisplayHome;
