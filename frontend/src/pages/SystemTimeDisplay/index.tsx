import { ProCard } from '@ant-design/pro-components';
import { Space, Typography } from 'antd';
import { useEffect, useState } from 'react';

const { Paragraph, Text, Title } = Typography;

/** 时间格式化器：统一输出 24 小时制的时分秒 */
const TIME_FORMATTER = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

/** 日期格式化器：输出年月日与星期 */
const DATE_FORMATTER = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'long',
});

/**
 * 系统时间展示页：面向 PC 终端的只读页面，展示当前系统时间并每秒自动更新。
 * 页面不包含数据录入、编辑、删除等业务操作，也不展示业务实体数据。
 */
const SystemTimeDisplay = () => {
  // 页面加载后立即呈现系统当前时间，之后由定时器持续同步
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  useEffect(() => {
    // 定时同步系统时间；页面重新可见时立即校准，避免后台节流导致展示滞后
    const syncTime = () => {
      setCurrentTime(new Date());
    };

    const timer = window.setInterval(syncTime, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncTime();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <ProCard bordered headerBordered>
      <Space direction="vertical" size={8}>
        <Title level={2} style={{ margin: 0 }}>
          当前系统时间
        </Title>
        <Text strong style={{ fontSize: 48, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}>
          {TIME_FORMATTER.format(currentTime)}
        </Text>
        <Paragraph type="secondary" style={{ margin: 0 }}>
          {DATE_FORMATTER.format(currentTime)}
        </Paragraph>
      </Space>
    </ProCard>
  );
};

export default SystemTimeDisplay;
