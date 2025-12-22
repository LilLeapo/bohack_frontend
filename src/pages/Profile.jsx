import React from 'react';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';

const PersonalCenter = () => {
  const navigate = useNavigate();

  return (
    <div>
      <h1>个人中心</h1>
      {/* 将原本跳转到"/dashboard"的展板按钮改为跳转到"/live" */}
      <Button onClick={() => navigate('/live')}>展板</Button>
    </div>
  );
};

export default PersonalCenter;