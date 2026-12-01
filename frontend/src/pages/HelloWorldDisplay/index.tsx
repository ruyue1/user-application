import { PageContainer } from '@ant-design/pro-components';

/**
 * Hello World 展示页
 * 纯展示页面：不包含任何按钮、表单或交互控件，也不调用任何后端接口。
 */
const HelloWorldDisplay: React.FC = () => {
  return (
    <PageContainer title="Hello World">
      <div>hello world</div>
    </PageContainer>
  );
};

export default HelloWorldDisplay;
