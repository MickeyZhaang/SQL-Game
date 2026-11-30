import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import styled from "styled-components";
import { theme } from "./theme";

type ModalProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  labelledBy: string;
  onClose: () => void;
  size?: "standard" | "wide";
};

export function Modal({
  children,
  labelledBy,
  onClose,
  size = "standard",
  ...props
}: ModalProps) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !dialogRef.current?.contains(event.target)
      )
        onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onClose]);

  return (
    <Backdrop role="presentation">
      <Dialog
        aria-labelledby={labelledBy}
        aria-modal="true"
        ref={dialogRef}
        role="dialog"
        $size={size}
        {...props}
      >
        {children}
      </Dialog>
    </Backdrop>
  );
}

const Backdrop = styled.div`
  position: fixed;
  z-index: 10;
  inset: 0;
  display: grid;
  overflow-y: auto;
  padding: ${theme.space[20]};
  background: rgba(4, 5, 4, 0.72);
  place-items: center;
`;

const Dialog = styled.section<{ $size: "standard" | "wide" }>`
  width: min(100%, ${({ $size }) => ($size === "wide" ? "760px" : "620px")});
  max-height: calc(100dvh - 40px);
  overflow: auto;
  border: 1px solid ${theme.color.borderModal};
  background: ${theme.color.surfaceRaised};
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45);
`;
