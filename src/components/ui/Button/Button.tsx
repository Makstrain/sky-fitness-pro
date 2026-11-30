import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary'; // primary - зеленая, secondary - белая (если понадобится)
}

export function Button({ children, variant = 'primary', className, ...props }: ButtonProps) {
  const classNames = [styles.button, styles[variant], className].filter(Boolean).join(' ');
  
  return (
    <button className={classNames} {...props}>
      {children}
    </button>
  );
}