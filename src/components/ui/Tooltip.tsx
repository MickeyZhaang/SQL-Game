import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styled from "styled-components";
import { theme } from "./theme";

export function Tooltip({
  label,
  children,
  focusable = true,
}: {
  label: string;
  children: ReactNode;
  focusable?: boolean;
}) {
  const id = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);
  const [placement, setPlacement] = useState<{
    vertical: "above" | "below";
    horizontal: "left" | "right";
  }>({ vertical: "above", horizontal: "left" });

  function updatePlacement() {
    const bounds = anchorRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setPlacement({
      vertical:
        bounds.top + bounds.height / 2 < window.innerHeight / 2
          ? "below"
          : "above",
      horizontal:
        bounds.left + bounds.width / 2 < window.innerWidth / 2
          ? "right"
          : "left",
    });
  }

  useEffect(() => {
    if (!active) return;
    window.addEventListener("resize", updatePlacement);
    window.addEventListener("scroll", updatePlacement, true);
    return () => {
      window.removeEventListener("resize", updatePlacement);
      window.removeEventListener("scroll", updatePlacement, true);
    };
  }, [active]);

  function show() {
    updatePlacement();
    setActive(true);
  }

  return (
    <Anchor
      ref={anchorRef}
      onPointerEnter={show}
      onPointerLeave={() => setActive(false)}
      onFocusCapture={show}
      onBlurCapture={() => setActive(false)}
    >
      <Trigger
        tabIndex={focusable ? 0 : undefined}
        aria-label={focusable ? label : undefined}
        aria-describedby={focusable ? id : undefined}
      >
        {children}
      </Trigger>
      <Tip
        id={id}
        role="tooltip"
        $active={active}
        $vertical={placement.vertical}
        $horizontal={placement.horizontal}
      >
        {label}
      </Tip>
    </Anchor>
  );
}

const Anchor = styled.span`
  position: relative;
  display: inline-flex;
`;

const Trigger = styled.span`
  display: inline-flex;
  align-items: center;
  cursor: help;
  &:focus-visible {
    outline: 1px solid ${theme.color.accent};
    outline-offset: ${theme.space.xs};
  }
`;

const Tip = styled.span<{
  $active: boolean;
  $vertical: "above" | "below";
  $horizontal: "left" | "right";
}>`
  position: absolute;
  z-index: 3;
  top: ${({ $vertical }) =>
    $vertical === "below" ? `calc(100% + ${theme.space.sm})` : "auto"};
  bottom: ${({ $vertical }) =>
    $vertical === "above" ? `calc(100% + ${theme.space.sm})` : "auto"};
  left: ${({ $horizontal }) => ($horizontal === "right" ? "0" : "auto")};
  right: ${({ $horizontal }) => ($horizontal === "left" ? "0" : "auto")};
  width: max-content;
  max-width: min(16rem, 80vw);
  padding: ${theme.space.sm} ${theme.space.md};
  color: ${theme.color.text};
  border: 1px solid ${theme.color.borderStrong};
  border-radius: ${theme.radius.default};
  background: ${theme.color.surfaceRaised};
  font-size: ${theme.font.size.small};
  line-height: ${theme.font.lineHeight.body};
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  pointer-events: none;
  visibility: ${({ $active }) => ($active ? "visible" : "hidden")};
`;
