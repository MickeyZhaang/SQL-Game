import styled from "styled-components";
import {
  Button,
  Modal,
  ModalContent,
  ModalHeading,
  ModalTitle,
  theme,
} from "../ui";
import { ShopItem } from "./ShopItem";

export function ShopModal({
  currency,
  protections,
  cost,
  onPurchase,
  onClose,
}: {
  currency: number;
  protections: number;
  cost: number;
  onPurchase: () => void;
  onClose: () => void;
}) {
  return (
    <Modal labelledBy="shop-title" onClose={onClose}>
      <ModalContent>
        <ModalHeading>
          <ModalTitle id="shop-title">Shop</ModalTitle>
        </ModalHeading>
        <BalanceCard>
          <TrendIcon viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 17l6-6 4 4 8-8M16 7h5v5" />
          </TrendIcon>
          <BalanceCopy>Equip for the next challenge</BalanceCopy>
          <Balance>{currency} credits available</Balance>
        </BalanceCard>
        <ShopItem
          currency={currency}
          protections={protections}
          cost={cost}
          onPurchase={onPurchase}
        />
        <CloseButton onClick={onClose}>Return to run</CloseButton>
      </ModalContent>
    </Modal>
  );
}

const BalanceCard = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.space.md};
  padding: ${theme.space.lg};
  border: 1px solid ${theme.color.border};
  border-radius: ${theme.radius.default};
`;

const TrendIcon = styled.svg`
  width: 20px;
  height: 20px;
  fill: none;
  stroke: ${theme.color.accent};
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

const BalanceCopy = styled.span`
  color: ${theme.color.textMuted};
  font-size: ${theme.font.size.small};
`;

const Balance = styled.strong`
  margin-left: auto;
  color: ${theme.color.accent};
  font-size: ${theme.font.size.detail};
`;

const CloseButton = styled(Button)`
  align-self: flex-end;
`;
