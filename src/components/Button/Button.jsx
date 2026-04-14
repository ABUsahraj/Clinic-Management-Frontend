import styled, { css } from "styled-components";

const variants = {
  primary: css`
    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
    color: white;
    box-shadow: 0 4px 15px var(--primary-glow);
    &:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px var(--primary-glow); }
  `,
  secondary: css`
    background: var(--accent-light); color: var(--primary);
    border: 1.5px solid var(--accent);
    &:hover:not(:disabled) { background: var(--accent); color: white; }
  `,
  ghost: css`
    background: transparent; color: var(--text-secondary);
    border: 1.5px solid var(--border);
    &:hover:not(:disabled) { background: var(--surface-2); border-color: var(--primary); color: var(--primary); }
  `,
  danger: css`
    background: linear-gradient(135deg, #ef4444, #dc2626); color: white;
    &:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(239,68,68,0.35); }
  `,
  outline: css`
    background: transparent; color: var(--primary);
    border: 2px solid var(--primary);
    &:hover:not(:disabled) { background: var(--primary); color: white; }
  `,
};

const sizes = {
  sm:   css` padding: 8px 16px; font-size: 0.8rem; `,
  md:   css` padding: 12px 24px; font-size: 0.9rem; `,
  lg:   css` padding: 15px 32px; font-size: 0.96rem; `,
  full: css` padding: 14px 24px; font-size: 0.96rem; width: 100%; `,
};

const StyledButton = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  gap: 8px; border: none; border-radius: var(--radius-full);
  font-family: 'Cairo', 'Inter', sans-serif; font-weight: 700;
  cursor: pointer; transition: var(--transition);
  white-space: nowrap; position: relative; overflow: hidden;
  ${({ $variant }) => variants[$variant] || variants.primary}
  ${({ $size }) => sizes[$size] || sizes.md}
  &:disabled { opacity: 0.52; cursor: not-allowed; transform: none !important; }
  &:active:not(:disabled) { transform: scale(0.97); }
`;

const Button = ({ children, text, variant="primary", size="md", icon, onClick, type="button", disabled=false, className }) => (
  <StyledButton type={type} $variant={variant} $size={size} onClick={onClick} disabled={disabled} className={className}>
    {icon && <span>{icon}</span>}
    {text || children}
  </StyledButton>
);

export default Button;
