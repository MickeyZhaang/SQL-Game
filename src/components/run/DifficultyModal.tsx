import styled from "styled-components";
import type { Difficulty } from "../../game/types";
import { Body, Button, Eyebrow, HeadingTwo, Modal, Stack, theme } from "../ui";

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
  return (
    <Modal labelledBy="difficulty-title" onClose={onCancel}>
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
  gap: ${theme.space[22]};
  padding: ${theme.space[26]};
`;
const ModalTitle = styled(HeadingTwo)``;
const ModalCopy = styled(Body)`
  color: ${theme.color.textSubtle};
`;
const Options = styled(Stack)`
  gap: ${theme.space[8]};
`;
const OptionButton = styled(Button)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: ${theme.space[15]};
  text-align: left;

  @media (max-width: ${theme.breakpoint.mobile}) {
    flex-direction: column;
    align-items: flex-start;
    gap: ${theme.space[5]};
  }
`;
const OptionLabel = styled.strong``;
const OptionDetail = styled.span`
  color: ${theme.color.textSubtle};
  font-size: ${theme.fontSize.body};
`;

const DialogHeading = styled(Stack)`
  gap: ${theme.space[9]};
`;
