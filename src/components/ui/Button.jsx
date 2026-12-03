export default function Button({ children, href, variant = 'primary', onClick, type = 'button', disabled = false, className = '' }) {
  const classes = `button button-${variant} ${className}`;
  if (href) return <a className={classes} href={href}>{children}</a>;
  return <button className={classes} type={type} onClick={onClick} disabled={disabled}>{children}</button>;
}
