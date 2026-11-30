import { useEffect, type HTMLAttributes, type ReactNode } from "react";
import styled from "styled-components";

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
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <Backdrop role="presentation">
      <Dialog
        aria-labelledby={labelledBy}
        aria-modal="true"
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
  padding: 20px;
  background: rgba(4, 5, 4, 0.72);
  place-items: center;
`;

const Dialog = styled.section<{ $size: "standard" | "wide" }>`
  width: min(100%, ${({ $size }) => ($size === "wide" ? "760px" : "620px")});
  max-height: calc(100dvh - 40px);
  overflow: auto;
  border: 1px solid #4a5141;
  background: #191c17;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45);
`;
