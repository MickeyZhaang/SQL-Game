import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import styled from "styled-components";
import { HeadingTwo, Stack } from "./Structure";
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
  z-index: ${theme.modal.backdrop.zIndex};
  inset: 0;
  display: grid;
  overflow-y: auto;
  padding: ${theme.modal.backdrop.padding};
  background: ${theme.modal.backdrop.background};
  place-items: center;
`;

const Dialog = styled.section<{ $size: "standard" | "wide" }>`
  width: min(
    100%,
    ${({ $size }) =>
      $size === "wide"
        ? theme.modal.dialog.wideWidth
        : theme.modal.dialog.standardWidth}
  );
  max-height: calc(100dvh - ${theme.modal.dialog.viewportInset});
  overflow: auto;
  border: 1px solid ${theme.modal.dialog.border};
  background: ${theme.modal.dialog.background};
  box-shadow: ${theme.modal.dialog.shadow};
`;

export const ModalContent = styled(Stack)`
  padding: ${theme.modal.content.padding};
`;

export const ModalHeading = styled(Stack)`
  gap: ${theme.modal.heading.gap};
`;

export const ModalTitle = styled(HeadingTwo)``;
