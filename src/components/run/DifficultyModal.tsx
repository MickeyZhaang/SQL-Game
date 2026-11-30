import styled from "styled-components";
import type { Difficulty } from "../../game/types";
import { Button } from "../ui/Button";
import { Eyebrow } from "../ui/Eyebrow";
import { Modal } from "../ui/Modal";
import { Body, HeadingTwo, Stack } from "../ui/Structure";
import { useEffect } from "react";

const modes: Array<{ id: Difficulty; label: string; detail: string }> = [
  { id: "easy", label: "Easy", detail: "Selects and basic joins" },
  { id: "medium", label: "Medium", detail: "Joins and aggregations" },
  { id: "hard", label: "Hard", detail: "Investigations and query repair" },
];

type DifficultyModalProps = {
  onCancel: () => void;
  onSelect: (mode: Difficulty) => void;
};

export function DifficultyModal({ onCancel, onSelect }: DifficultyModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <Modal labelledBy="difficulty-title">
      <Dialog>
        <DialogHeading>
          <Eyebrow>NEW INVESTIGATION</Eyebrow>
          <ModalTitle id="difficulty-title">Choose difficulty</ModalTitle>
          <ModalCopy>Every option starts a new seeded world.</ModalCopy>
        </DialogHeading>
        <Options>
          {modes.map((option) => (
            <OptionButton key={option.id} onClick={() => onSelect(option.id)}>
              <OptionLabel>{option.label}</OptionLabel>
              <OptionDetail>{option.detail}</OptionDetail>
            </OptionButton>
          ))}
        </Options>
        <Button onClick={onCancel}>Cancel</Button>
      </Dialog>
    </Modal>
  );
}

const Dialog = styled(Stack)`
  gap: 22px;
  padding: 26px;
`;
const ModalTitle = styled(HeadingTwo)``;
const ModalCopy = styled(Body)`
  color: #9da594;
`;
const Options = styled(Stack)`
  gap: 8px;
`;
const OptionButton = styled(Button)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 15px;
  text-align: left;

  @media (max-width: 720px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
`;
const OptionLabel = styled.strong``;
const OptionDetail = styled.span`
  color: #9da594;
  font-size: 0.8rem;
`;

const DialogHeading = styled(Stack)`
  gap: 9px;
`;
