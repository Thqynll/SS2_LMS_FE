import React, { useState, useEffect } from 'react';
import {
  Modal,
  Progress } from 'antd';
import {
  CheckCircleFilled,
  ClockCircleOutlined,
  LoadingOutlined
} from '@ant-design/icons';

const AIGeneratingModal = ({ open = true, onCancel }) => {
  const [progress, setProgress] = useState(75);

  const steps = [
    {
      title: 'Reading document',
      description: 'Content extraction complete',
      status: 'completed',
    },
    {
      title: 'Processing content',
      description: 'Semantic analysis successful',
      status: 'completed',
    },
    {
      title: 'Generating output',
      description: 'Building executive summary...',
      status: 'active',
    },
    {
      title: 'Finalizing',
      description: 'Applying formatting',
      status: 'pending',
    },
  ];

  const getStepIcon = (status) => {
    if (status === 'completed') {
      return <CheckCircleFilled style={{ color: '#52c41a', fontSize: 24 }} />;
    }
    if (status === 'active') {
      return (
        <div style={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          border: '2.5px solid #1890ff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#fff'
        }}>
          <ClockCircleOutlined style={{ color: '#1890ff', fontSize: 12 }} />
        </div>
      );
    }
    return (
      <div style={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        backgroundColor: '#f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: '#d9d9d9'
        }} />
      </div>
    );
  };

  return (
    <Modal
      open={open}
      footer={null}
      closable={false}
      centered
      width={420}
      styles={{
        body: { padding: '32px 28px 24px' },
        mask: { backgroundColor: 'rgba(0, 0, 0, 0.3)' },
      }}
      style={{ borderRadius: 16 }}
    >
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24
      }}>
        <h3 style={{ margin: 0, fontWeight: 700, fontSize: 18, color: '#111' }}>
          AI is generating content...
        </h3>
        <div style={{
          width: 32,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
          color: '#1890ff'
        }}>
          ✨
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: 28 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8
        }}>
          <span style={{ color: '#1890ff', fontWeight: 600, fontSize: 13 }}>Progress</span>
          <span style={{ color: '#1890ff', fontWeight: 700, fontSize: 14 }}>{progress}%</span>
        </div>
        <Progress
          percent={progress}
          showInfo={false}
          strokeColor="#1890ff"
          trailColor="#e6f0ff"
          strokeWidth={10}
          style={{ marginBottom: 0 }}
        />
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 28 }}>
        {steps.map((step, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {getStepIcon(step.status)}
            <div>
              <div style={{
                fontWeight: step.status === 'active' ? 700 : 600,
                fontSize: 14,
                color: step.status === 'pending' ? '#bbb' : step.status === 'active' ? '#1890ff' : '#333'
              }}>
                {step.title}
              </div>
              <div style={{
                fontSize: 12,
                color: step.status === 'pending' ? '#d9d9d9' : step.status === 'active' ? '#91caff' : '#999',
                marginTop: 2
              }}>
                {step.description}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cancel button */}
      <div style={{ textAlign: 'center' }}>
        <span
          onClick={onCancel}
          style={{
            color: '#1890ff',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            userSelect: 'none'
          }}
        >
          Cancel Analysis
        </span>
      </div>
    </Modal>
  );
};

export default AIGeneratingModal;
