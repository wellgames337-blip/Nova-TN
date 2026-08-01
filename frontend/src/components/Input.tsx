// src/components/Input.tsx
import React, { InputHTMLAttributes } from 'react';
import styles from './Input.module.css';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export const Input: React.FC<Props> = ({ label, className, ...rest }) => (
  <div className={className} style={{ marginBottom: 'calc(var(--spacing-unit) * 2)' }}>
    {label && (
      <label
        htmlFor={rest.id}
        style={{
          display: 'block',
          marginBottom: 'calc(var(--spacing-unit) * 0.5)',
          color: 'var(--color-text-secondary)',
          fontSize: '0.9rem',
        }}
      >
        {label}
      </label>
    )}
    <input className={styles.input} {...rest} />
  </div>
);
