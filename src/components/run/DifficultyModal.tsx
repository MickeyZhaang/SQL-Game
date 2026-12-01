import styled from "styled-components";
import { useState } from "react";
import type { PlayMode } from "../../game/progression/types";
import type { Difficulty } from "../../game/types";
import {
  Body,
  Button,
  Eyebrow,
  Modal,
  ModalContent,
  ModalHeading,
  ModalTitle,
  Stack,
  Tag,
  theme,
} from "../ui";

const modes: Array<{ id: Difficulty; label: string; detail: string }> = [
  { id: "easy", label: "Easy", detail: "Selects and basic joins" },
  { id: "medium", label: "Medium", detail: "Joins and aggregations" },
  { id: "hard", label: "Hard", detail: "Investigations and query repair" },
];

type DifficultyModalProps = {
  initialMode: PlayMode;
  onCancel: () => void;
  onSelect: (mode: PlayMode, difficulty?: Difficulty) => void;
};

export function DifficultyModal({
  initialMode,
  onCancel,
  onSelect,
}: DifficultyModalProps) {
  const [playMode, setPlayMode] = useState<PlayMode>(initialMode);
  return (
    <Modal labelledBy="difficulty-title" onClose={onCancel}>
      <Dialog>
        <ModalHeading>
          <Eyebrow>NEW INVESTIGATION</Eyebrow>
          <ModalTitle id="difficulty-title">Change Game</ModalTitle>
          <ModalCopy>Choose how you want to play.</ModalCopy>
        </ModalHeading>
        <Options>
          <OptionButton
            onClick={() => setPlayMode("game")}
            aria-pressed={playMode === "game"}
          >
            <OptionLabel>
              Roguelite <Tag>Beta</Tag>
            </OptionLabel>
            <OptionDetail>
              Build a streak, earn credits, and face changing difficulty
            </OptionDetail>
          </OptionButton>
          <OptionButton
            onClick={() => setPlayMode("zen")}
            aria-pressed={playMode === "zen"}
          >
            <OptionLabel>Zen mode</OptionLabel>
            <OptionDetail>
              Practice at your chosen difficulty without stakes
            </OptionDetail>
          </OptionButton>
        </Options>
        <Options>
          {playMode === "game" ? (
            <OptionButton onClick={() => onSelect("game")}>
              <OptionLabel>Start roguelite</OptionLabel>
              <OptionDetail>
                Mostly medium cases, with easy and hard mixed in
              </OptionDetail>
            </OptionButton>
          ) : (
            modes.map((option) => (
              <OptionButton
                key={option.id}
                onClick={() => onSelect("zen", option.id)}
              >
                <OptionLabel>{option.label}</OptionLabel>
                <OptionDetail>{option.detail}</OptionDetail>
              </OptionButton>
            ))
          )}
        </Options>
        <Button onClick={onCancel}>Cancel</Button>
      </Dialog>
    </Modal>
  );
}

const Dialog = styled(ModalContent)`
  gap: ${theme.space.xl};
`;
const ModalCopy = styled(Body)`
  color: ${theme.color.textMuted};
`;
const Options = styled(Stack)`
  gap: ${theme.space.sm};
`;
const OptionButton = styled(Button)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: ${theme.space.lg};
  text-align: left;
  &[aria-pressed="true"] {
    border-color: ${theme.color.accent};
  }

  @media (max-width: ${theme.breakpoint.mobile}) {
    flex-direction: column;
    align-items: flex-start;
    gap: ${theme.space.sm};
  }
`;
const OptionLabel = styled.strong`
  display: inline-flex;
  align-items: center;
  gap: ${theme.space.sm};
`;
const OptionDetail = styled.span`
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.detail};
  font-weight: 400;
  letter-spacing: normal;
  text-transform: none;
`;
