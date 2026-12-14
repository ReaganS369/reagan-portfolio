/** @format */

import NextLink from 'next/link';
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import './button.css';

/** The site's only three buttons: hero Primary, hero Secondary, orange arrow Link. */
export type ButtonVariant = 'primary' | 'secondary' | 'link';
export type ButtonSize = 'md' | 'lg';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Leading icon (decorative; the label carries the meaning). */
  icon?: ReactNode;
  /** Trailing icon, e.g. an arrow. */
  iconEnd?: ReactNode;
  /** Stretch to the container's width. */
  block?: boolean;
  className?: string;
  children?: ReactNode;
}

type AsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined };
type AsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & {
    href: string;
    /** Open in a new tab (adds rel="noopener noreferrer"). */
    external?: boolean;
  };

export type ButtonProps = AsButton | AsLink;

export function buttonClass({
  variant = 'primary',
  size = 'md',
  block,
  className,
}: Pick<CommonProps, 'variant' | 'size' | 'block' | 'className'> = {}) {
  return ['btn', `btn--${variant}`, `btn--${size}`, block && 'btn--block', className]
    .filter(Boolean)
    .join(' ');
}

function Inner({ icon, iconEnd, children }: Pick<CommonProps, 'icon' | 'iconEnd' | 'children'>) {
  return (
    <>
      {icon && (
        <span className="btn__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children != null && <span className="btn__label">{children}</span>}
      {iconEnd && (
        <span className="btn__icon btn__icon--end" aria-hidden="true">
          {iconEnd}
        </span>
      )}
    </>
  );
}

/**
 * The site's one button. Renders a `<button>`, an internal `<Link>`, or an
 * external `<a>` depending on `href`. Primary and Secondary are the homepage
 * hero's two faces; Link is the orange arrow text link (button.css). The press
 * ripple comes from ButtonRipple, mounted once in the root layout.
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const { variant, size, icon, iconEnd, block, className, children, ...rest } = props;
    const cls = buttonClass({ variant, size, block, className });

    if (typeof rest.href === 'string') {
      const { href, external, ...anchor } = rest as AsLink;
      // Off-site URLs (and mailto/tel) are plain anchors; `external` only
      // decides whether they open in a new tab (default: yes for http(s)).
      const offSite = /^(https?:|mailto:|tel:)/.test(href);
      if (offSite) {
        const newTab = external ?? /^https?:/.test(href);
        return (
          <a
            ref={ref as Ref<HTMLAnchorElement>}
            href={href}
            className={cls}
            {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            {...anchor}
          >
            <Inner icon={icon} iconEnd={iconEnd}>
              {children}
            </Inner>
          </a>
        );
      }
      return (
        <NextLink ref={ref as Ref<HTMLAnchorElement>} href={href} className={cls} {...anchor}>
          <Inner icon={icon} iconEnd={iconEnd}>
            {children}
          </Inner>
        </NextLink>
      );
    }

    const { type = 'button', ...button } = rest as AsButton;
    return (
      <button ref={ref as Ref<HTMLButtonElement>} type={type} className={cls} {...button}>
        <Inner icon={icon} iconEnd={iconEnd}>
          {children}
        </Inner>
      </button>
    );
  },
);
