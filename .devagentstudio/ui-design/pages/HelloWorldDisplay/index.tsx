import React from 'react';
import { ProCard } from '@ant-design/pro-components';
import { Typography } from 'antd';

const { Title, Text, Paragraph } = Typography;

const HelloWorldDisplay: React.FC = () => {
  return (
    <div style={{ padding: 24 }}>
      <ProCard
        bordered
        style={{ width: '100%' }}
        bodyStyle={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px' }}
      >
        <Title
          data-information-item-id="hello_world_text"
          data-control-id="hello_world_text-display"
          level={2}
          style={{ marginBottom: 24, textAlign: 'center', wordBreak: 'break-word' }}
        >
          hello world
        </Title>
        <Paragraph
          data-information-item-id="page_purpose_statement"
          data-control-id="page_purpose_statement-display"
          style={{ marginBottom: 0, textAlign: 'center', maxWidth: 560 }}
        >
          <Text type="secondary">
            本页面为仅用于展示的示例页面，核心内容为固定写死的字符串“hello world”，不提供数据维护或编辑能力。
          </Text>
        </Paragraph>
      </ProCard>
    </div>
  );
};

export default HelloWorldDisplay;