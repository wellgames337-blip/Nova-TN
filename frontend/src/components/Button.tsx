// src/components/Button.tsx
import React, { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
};

export const Button: React.FC<Props> = ({ children, className, ...rest }) => (
  <button className={`${styles.button} ${className ?? ''}`} {...rest}>
    {children}
  </button>
);
