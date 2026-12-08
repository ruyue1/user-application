import React from 'react';
import { ProCard } from '@ant-design/pro-components';
import { theme, Typography } from 'antd';

const WelcomeGreetingPage: React.FC = () => {
const { token } = theme.useToken();

  return (
    <div style={{ padding: 24 }}>
      <ProCard
        bordered
        style={{
          maxWidth: 960,
          margin: '0 auto',
          background: token.colorBgContainer,
          borderRadius: token.borderRadiusLG,
        }}
        bodyStyle={{
          minHeight: 320,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '64px 24px',
        }}
      >
        <Typography.Title
          level={1}
          data-information-item-id="greeting_text"
          data-control-id="greeting_text-display"
          style={{
            margin: 0,
            color: token.colorText,
            fontSize: 'clamp(32px, 6vw, 56px)',
            fontWeight: 600,
            lineHeight: 1.3,
            textAlign: 'center',
          }}
        >
          hello world
        </Typography.Title>
      </ProCard>
    </div>
  );
};

export default WelcomeGreetingPage;